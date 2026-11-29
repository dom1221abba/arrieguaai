#!/usr/bin/env bash
# yt-dlp: baixa vídeos de referência para media/refs/
# Uso: scripts/baixar.sh <url> [mais urls...]
# YouTube a partir de servidores na nuvem pode pedir login: exporte cookies do
# navegador para media/cookies.txt (extensão "Get cookies.txt") e serão usados.
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -ge 1 ] || { echo "Uso: $0 <url> [url...]"; exit 1; }
extra=()
[ -f media/cookies.txt ] && extra+=(--cookies media/cookies.txt)
yt-dlp --js-runtimes node "${extra[@]}" \
  -f "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080]/b" \
  --merge-output-format mp4 \
  -o "media/refs/%(title).80B [%(id)s].%(ext)s" \
  --restrict-filenames --no-playlist "$@"
ls -1 media/refs
