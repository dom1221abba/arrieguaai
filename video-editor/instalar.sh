#!/usr/bin/env bash
# Instala as 5 ferramentas. Requer: Node >= 22, Python >= 3.10, FFmpeg.
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Instale o FFmpeg primeiro (ex: apt-get install -y ffmpeg / brew install ffmpeg)"; exit 1; }
pip install -r requirements.txt
npm install
echo "Pronto. Abra o Claude Code nesta pasta e peça o vídeo."
