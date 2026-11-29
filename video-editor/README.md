# 🎬 Editor de vídeo inteiro dentro do Claude Code

Cinco ferramentas, o Claude no centro:

```
            Remotion (monta o vídeo)
                     │
yt-dlp ──────── Claude ──────── HyperFrames
(referências)       │           (motion graphics)
            ┌───────┴───────┐
         Whisper          FFmpeg
        (legendas)    (corta e exporta)
```

## Instalar
```bash
cd video-editor
./instalar.sh
```

## Usar
Abra o Claude Code na pasta `video-editor/`, ponha o vídeo bruto em `media/input/` e peça, por ex.:

> "Corta os silêncios de `media/input/bruto.mp4`, põe legendas animadas em português,
> abre com o motion graphic das 5 ferramentas e exporta em vertical para Reels."

O `CLAUDE.md` ensina o Claude a usar cada ferramenta.

## Comandos manuais
```bash
scripts/baixar.sh <url>                                 # yt-dlp
python3 scripts/legendas.py media/input/video.mp4       # Whisper → .srt + .captions.json
scripts/silencios.sh media/input/video.mp4              # FFmpeg: onde cortar
scripts/cortar.sh media/input/video.mp4 00:00:05 00:00:40
npm run studio                                          # Remotion Studio (pré-visualização)
npx remotion render remotion/src/index.ts Edit media/output/edit.mp4 --props=media/work/props.json
npm run motion:render                                   # HyperFrames → media/output/motion.mp4
scripts/juntar.sh media/work/final.mp4 media/output/motion.mp4 media/output/edit.mp4
scripts/exportar.sh media/work/final.mp4 vertical       # 1080x1920, áudio normalizado
```

## E no telemóvel?
Sim: o Claude Code na app Claude (ou em claude.ai/code) corre numa máquina na nuvem com este
repositório — foi assim que isto foi montado e testado. Envie o vídeo para o repositório
(ou um link), peça a edição e descarregue o MP4 final. Limitação: o YouTube bloqueia downloads
a partir de servidores na nuvem sem cookies (`media/cookies.txt`).
