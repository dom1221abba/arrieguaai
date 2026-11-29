#!/usr/bin/env python3
"""Whisper: transcreve um vídeo/áudio e gera legendas.

Saídas (em media/work/):
  <nome>.srt            legenda clássica (para FFmpeg ou players)
  <nome>.captions.json  palavras com tempos (usado pelo Remotion)

Uso: python3 scripts/legendas.py media/input/video.mp4 [--modelo small] [--lingua pt]
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np

from faster_whisper import WhisperModel


def ts(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def load_audio(path: Path) -> np.ndarray:
    """Decodifica com FFmpeg para mono 16 kHz (o formato que o Whisper espera)."""
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("ficheiro")
    p.add_argument("--modelo", default="small", help="tiny, base, small, medium, large-v3")
    p.add_argument("--lingua", default="pt")
    p.add_argument("--vocabulario", default="Claude, Claude Code, yt-dlp, Whisper, FFmpeg, Remotion, HyperFrames",
                   help="nomes próprios/termos para o Whisper acertar a grafia")
    p.add_argument("--palavras-por-legenda", type=int, default=4)
    a = p.parse_args()

    src = Path(a.ficheiro)
    out = Path(__file__).resolve().parent.parent / "media" / "work"
    out.mkdir(parents=True, exist_ok=True)

    model = WhisperModel(a.modelo, device="auto", compute_type="int8")
    segments, info = model.transcribe(load_audio(src), language=a.lingua, word_timestamps=True, vad_filter=True,
                                      initial_prompt=a.vocabulario or None)

    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})

    # Agrupa palavras em legendas curtas (estilo Reels/TikTok)
    n = a.palavras_por_legenda
    chunks = [words[i:i + n] for i in range(0, len(words), n)]
    captions = [
        {"text": " ".join(w["text"] for w in c), "start": c[0]["start"], "end": c[-1]["end"], "words": c}
        for c in chunks if c
    ]

    srt = "\n".join(
        f"{i}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n" for i, c in enumerate(captions, 1)
    )
    (out / f"{src.stem}.srt").write_text(srt, encoding="utf-8")
    (out / f"{src.stem}.captions.json").write_text(
        json.dumps({"language": info.language, "duration": info.duration, "captions": captions},
                   ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    print(f"{len(captions)} legendas -> {out / (src.stem + '.srt')}")


if __name__ == "__main__":
    main()
