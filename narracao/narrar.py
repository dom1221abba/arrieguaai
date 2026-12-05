#!/usr/bin/env python3
"""Narrador offline em português (Piper TTS).

Lê um roteiro com as marcações da skill `narracao` e gera um arquivo de áudio.

Marcações entendidas:
  /        pausa curta        //      pausa longa
  [+]      acelerar           [-]     desacelerar      [=] ritmo normal
  **x**    ênfase (a palavra é lida com uma micro-pausa antes)
  [tom: …] [↑] [↓] (resp)     ignorados na fala (são direção para humanos)

Uso:
  python narracao/narrar.py roteiro.txt -o saida.mp3 --voz faber
  echo "Olá, / mundo." | python narracao/narrar.py - -o ola.mp3
"""
import argparse
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np
from piper import PiperVoice, SynthesisConfig

VOZES = {"faber": "faber", "cadu": "cadu", "jeff": "jeff"}
BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/{v}/medium/pt_BR-{v}-medium.onnx"
CACHE = Path.home() / ".cache" / "narrador-vozes"

PAUSA_CURTA = 0.35
PAUSA_LONGA = 0.9
PAUSA_PARAGRAFO = 1.2
PAUSA_ENFASE = 0.18
RITMOS = {"+": 0.88, "-": 1.18, "=": 1.0}  # length_scale: menor = mais rápido


def carregar_voz(nome: str) -> PiperVoice:
    v = VOZES[nome]
    CACHE.mkdir(parents=True, exist_ok=True)
    onnx = CACHE / f"pt_BR-{v}-medium.onnx"
    for caminho, url in ((onnx, BASE.format(v=v)), (Path(f"{onnx}.json"), BASE.format(v=v) + ".json")):
        if not caminho.exists():
            print(f"Baixando voz {nome}…", file=sys.stderr)
            urllib.request.urlretrieve(url, caminho)
    return PiperVoice.load(str(onnx))


def tokenizar(roteiro: str):
    """Transforma o roteiro em uma lista de ('fala', texto, ritmo) e ('pausa', segundos)."""
    texto = re.sub(r"\[tom:[^\]]*\]|\[[↑↓]\]|\(resp\)", " ", roteiro, flags=re.I)
    texto = re.sub(r"\*\*(.+?)\*\*", r"<enf> \1", texto)  # micro-pausa antes da ênfase
    itens, ritmo = [], RITMOS["="]
    for par in re.split(r"\n\s*\n", texto):
        partes = re.split(r"(<enf>|//|/|\[[+\-=]\])", par)
        for p in partes:
            p = p.strip()
            if not p:
                continue
            if p == "<enf>":
                itens.append(("pausa", PAUSA_ENFASE))
            elif p == "//":
                itens.append(("pausa", PAUSA_LONGA))
            elif p == "/":
                itens.append(("pausa", PAUSA_CURTA))
            elif re.fullmatch(r"\[[+\-=]\]", p):
                ritmo = RITMOS[p[1]]
            else:
                itens.append(("fala", " ".join(p.split()), ritmo))
        itens.append(("pausa", PAUSA_PARAGRAFO))
    return itens


def narrar(roteiro: str, voz: PiperVoice, velocidade: float) -> np.ndarray:
    sr = voz.config.sample_rate
    blocos = []
    for item in tokenizar(roteiro):
        if item[0] == "pausa":
            blocos.append(np.zeros(int(sr * item[1]), dtype=np.int16))
            continue
        _, frase, ritmo = item
        cfg = SynthesisConfig(length_scale=ritmo / velocidade, sentence_silence=0.25)
        for chunk in voz.synthesize(frase, syn_config=cfg):
            blocos.append(chunk.audio_int16_array)
    return np.concatenate(blocos) if blocos else np.zeros(1, dtype=np.int16)


def salvar(audio: np.ndarray, sr: int, saida: Path):
    saida.parent.mkdir(parents=True, exist_ok=True)
    wav = saida.with_suffix(".wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(audio.tobytes())
    if saida.suffix.lower() == ".wav":
        return
    # leve compressão e normalização de volume, como uma locução finalizada
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
         "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=3,loudnorm=I=-16",
         "-ar", "44100", str(saida)],
        check=True,
    )
    wav.unlink()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro", help="arquivo de texto, ou - para ler da entrada")
    ap.add_argument("-o", "--saida", default="narracao.mp3")
    ap.add_argument("--voz", choices=VOZES, default="faber")
    ap.add_argument("--velocidade", type=float, default=1.0, help="1.0 normal, 1.1 mais rápido, 0.9 mais lento")
    a = ap.parse_args()

    roteiro = sys.stdin.read() if a.roteiro == "-" else Path(a.roteiro).read_text(encoding="utf-8")
    voz = carregar_voz(a.voz)
    audio = narrar(roteiro, voz, a.velocidade)
    salvar(audio, voz.config.sample_rate, Path(a.saida))
    print(f"{a.saida}  ({len(audio) / voz.config.sample_rate:.1f} s)")


if __name__ == "__main__":
    main()
