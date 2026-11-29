#!/usr/bin/env bash
# FFmpeg: lista os silêncios (para o Claude decidir onde cortar "jump cuts")
# Uso: scripts/silencios.sh <entrada> [limiar_dB=-35] [duracao_min=0.5]
set -euo pipefail
ffmpeg -hide_banner -i "$1" -af "silencedetect=noise=${2:--35}dB:d=${3:-0.5}" -f null - 2>&1 \
  | grep -oE 'silence_(start|end): [0-9.]+' | paste - - | awk '{print $2" -> "$4}'
