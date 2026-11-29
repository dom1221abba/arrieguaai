#!/usr/bin/env bash
# FFmpeg: corta um trecho (re-encode preciso ao frame)
# Uso: scripts/cortar.sh <entrada> <inicio> <fim> [saida]
#   ex: scripts/cortar.sh media/input/bruto.mp4 00:00:05 00:00:42
set -euo pipefail
[ $# -ge 3 ] || { echo "Uso: $0 <entrada> <inicio> <fim> [saida]"; exit 1; }
in="$1"; ini="$2"; fim="$3"
out="${4:-$(dirname "$0")/../media/work/$(basename "${in%.*}")_${ini//:/}-${fim//:/}.mp4}"
ffmpeg -hide_banner -loglevel error -y -ss "$ini" -to "$fim" -i "$in" \
  -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k -movflags +faststart "$out"
echo "$out"
