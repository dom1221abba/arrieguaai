#!/usr/bin/env python3
"""Narrador em português.

Lê um roteiro com as marcações da skill `narracao` e gera um arquivo de áudio.

Motores:
  neural  (padrão) vozes neurais da Microsoft via edge-tts: soam humanas; precisa de internet.
  piper   vozes Piper locais: funcionam offline, mas soam mais robóticas.

Marcações entendidas:
  /        pausa curta (vira vírgula na voz neural, para não quebrar a entonação)
  //       pausa longa          linha em branco   pausa de parágrafo
  [+]      acelerar             [-] desacelerar   [=] ritmo normal
  **x**    ênfase (a voz neural lê normalmente; a Piper faz uma micro-pausa antes)
  [tom: …] [↑] [↓] (resp)  ignorados na fala (são direção para humanos)

Uso:
  python narracao/narrar.py roteiro.txt -o saida.mp3 --voz antonio
  echo "Olá, / mundo." | python narracao/narrar.py - -o ola.mp3
"""
import argparse
import asyncio
import os
import re
import ssl
import subprocess
import sys
import tempfile
import urllib.request
import wave
from pathlib import Path

import numpy as np

SR = 24000  # taxa de trabalho interna

VOZES_NEURAIS = {
    "antonio": "pt-BR-AntonioNeural",
    "francisca": "pt-BR-FranciscaNeural",
    "thalita": "pt-BR-ThalitaMultilingualNeural",
}
VOZES_PIPER = {"faber", "cadu", "jeff"}
PIPER_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/{v}/medium/pt_BR-{v}-medium.onnx"
CACHE = Path.home() / ".cache" / "narrador-vozes"

PAUSA_CURTA = 0.35
PAUSA_LONGA = 0.85
PAUSA_PARAGRAFO = 1.1
PAUSA_ENFASE = 0.18
RITMOS = {"+": 1.12, "-": 0.88, "=": 1.0}  # multiplicador de velocidade


# ---------------------------------------------------------------- roteiro

def tokenizar(roteiro: str, neural: bool):
    """Lista de ('fala', texto, ritmo) e ('pausa', segundos)."""
    texto = re.sub(r"\[tom:[^\]]*\]|\[[↑↓]\]|\(resp\)", " ", roteiro, flags=re.I)
    if neural:
        texto = re.sub(r"\*\*(.+?)\*\*", r"\1", texto)
        separadores = r"(//|\[[+\-=]\])"
    else:
        texto = re.sub(r"\*\*(.+?)\*\*", r"<enf> \1", texto)
        separadores = r"(<enf>|//|/|\[[+\-=]\])"
    itens, ritmo = [], RITMOS["="]
    for par in re.split(r"\n\s*\n", texto):
        for p in re.split(separadores, par):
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
    while itens and itens[-1][0] == "pausa":
        itens.pop()
    return itens


def barras_para_virgulas(roteiro: str) -> str:
    """Na voz neural, '/' vira vírgula, exceto onde já há pontuação."""
    def troca(m):
        antes = m.group(1)
        return antes if antes and antes in ",.;:!?…" else (antes or "") + ","
    return re.sub(r"([^\s/])?\s*(?<!/)/(?!/)", troca, roteiro)


# ---------------------------------------------------------------- áudio

def decodificar(caminho: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(caminho), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.int16)


def aparar(a: np.ndarray, limiar=300, margem=0.04) -> np.ndarray:
    """Remove silêncio do começo e do fim, para as pausas do roteiro mandarem."""
    idx = np.where(np.abs(a) > limiar)[0]
    if not len(idx):
        return a
    m = int(SR * margem)
    return a[max(0, idx[0] - m): idx[-1] + m]


def falar_neural(frase: str, voz: str, velocidade: float, tmp: Path) -> np.ndarray:
    import edge_tts
    import edge_tts.communicate as com

    if os.environ.get("SSL_CERT_FILE"):  # redes com proxy que usa CA própria
        com.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])
    pct = round((velocidade - 1) * 100)
    arq = tmp / "seg.mp3"
    asyncio.run(edge_tts.Communicate(frase, VOZES_NEURAIS[voz], rate=f"{pct:+d}%").save(str(arq)))
    return aparar(decodificar(arq))


_piper_cache = {}


def falar_piper(frase: str, voz: str, velocidade: float, tmp: Path) -> np.ndarray:
    from piper import PiperVoice, SynthesisConfig

    if voz not in _piper_cache:
        CACHE.mkdir(parents=True, exist_ok=True)
        onnx = CACHE / f"pt_BR-{voz}-medium.onnx"
        for caminho, url in ((onnx, PIPER_URL.format(v=voz)), (Path(f"{onnx}.json"), PIPER_URL.format(v=voz) + ".json")):
            if not caminho.exists():
                print(f"Baixando voz {voz}…", file=sys.stderr)
                urllib.request.urlretrieve(url, caminho)
        _piper_cache[voz] = PiperVoice.load(str(onnx))
    pv = _piper_cache[voz]
    cfg = SynthesisConfig(length_scale=1 / velocidade, sentence_silence=0.25)
    a = np.concatenate([c.audio_int16_array for c in pv.synthesize(frase, syn_config=cfg)])
    arq = tmp / "seg.wav"
    with wave.open(str(arq), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(pv.config.sample_rate), w.writeframes(a.tobytes())
    return aparar(decodificar(arq))


def narrar(roteiro: str, voz: str, velocidade: float) -> np.ndarray:
    neural = voz in VOZES_NEURAIS
    if neural:
        roteiro = barras_para_virgulas(roteiro)
    falar = falar_neural if neural else falar_piper
    blocos = []
    with tempfile.TemporaryDirectory() as t:
        for item in tokenizar(roteiro, neural):
            if item[0] == "pausa":
                blocos.append(np.zeros(int(SR * item[1]), dtype=np.int16))
            else:
                blocos.append(falar(item[1], voz, velocidade * item[2], Path(t)))
    return np.concatenate(blocos) if blocos else np.zeros(1, dtype=np.int16)


def salvar(audio: np.ndarray, saida: Path):
    saida.parent.mkdir(parents=True, exist_ok=True)
    cauda = np.zeros(int(SR * 0.4), dtype=np.int16)
    pcm = np.concatenate([cauda, audio, cauda]).tobytes()
    # leve compressão e normalização de volume, como uma locução finalizada
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
         "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5,loudnorm=I=-16",
         "-ar", "44100", str(saida)],
        input=pcm, check=True,
    )


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro", help="arquivo de texto, ou - para ler da entrada")
    ap.add_argument("-o", "--saida", default="narracao.mp3")
    ap.add_argument("--voz", choices=[*VOZES_NEURAIS, *sorted(VOZES_PIPER)], default="antonio")
    ap.add_argument("--velocidade", type=float, default=1.0, help="1.0 normal, 1.1 mais rápido, 0.9 mais lento")
    a = ap.parse_args()

    roteiro = sys.stdin.read() if a.roteiro == "-" else Path(a.roteiro).read_text(encoding="utf-8")
    audio = narrar(roteiro, a.voz, a.velocidade)
    salvar(audio, Path(a.saida))
    print(f"{a.saida}  ({len(audio) / SR:.1f} s)")


if __name__ == "__main__":
    main()
