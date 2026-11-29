#!/usr/bin/env bash
# FFmpeg: junta vários clipes num só (normaliza resolução/fps; clipes sem áudio levam silêncio)
# Uso: scripts/juntar.sh <saida.mp4> <clipe1> <clipe2> ...
#   Resolução final = a do primeiro clipe.
set -euo pipefail
out="$1"; shift
[ $# -ge 2 ] || { echo "Uso: $0 <saida.mp4> <clipe1> <clipe2> ..."; exit 1; }
read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$1" | tr x ' ')
inputs=(); filters=""; concat=""; i=0
for f in "$@"; do
  inputs+=(-i "$f")
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  filters+="[$i:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p[v$i];"
  if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | grep -q .; then
    filters+="[$i:a]aformat=sample_rates=48000:channel_layouts=stereo[a$i];"
  else
    filters+="anullsrc=r=48000:cl=stereo,atrim=duration=${dur}[a$i];"
  fi
  concat+="[v$i][a$i]"; i=$((i+1))
done
ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" \
  -filter_complex "${filters}${concat}concat=n=${i}:v=1:a=1[v][a]" -map "[v]" -map "[a]" \
  -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k -movflags +faststart "$out"
echo "$out"
