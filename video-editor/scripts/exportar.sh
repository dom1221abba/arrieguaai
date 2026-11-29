#!/usr/bin/env bash
# FFmpeg: exporta para redes sociais
# Uso: scripts/exportar.sh <entrada> [vertical|horizontal|quadrado] [legenda.srt]
#   vertical   = 1080x1920 (Reels, TikTok, Shorts)
#   horizontal = 1920x1080 (YouTube)
#   quadrado   = 1080x1080
set -euo pipefail
in="$1"; fmt="${2:-vertical}"; srt="${3:-}"
case "$fmt" in
  vertical) W=1080; H=1920;; horizontal) W=1920; H=1080;; quadrado) W=1080; H=1080;;
  *) echo "formato inválido: $fmt"; exit 1;;
esac
vf="scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30"
if [ -n "$srt" ]; then
  vf="$vf,subtitles='${srt}':force_style='FontName=DejaVu Sans,Bold=1,FontSize=14,PrimaryColour=&H00FFFFFF,BorderStyle=3,BackColour=&H00332A24,Outline=8,Shadow=0,Alignment=2,MarginV=120'"
fi
out="$(dirname "$0")/../media/output/$(basename "${in%.*}")_${fmt}.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$in" -vf "$vf" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 -movflags +faststart "$out"
echo "$out"
