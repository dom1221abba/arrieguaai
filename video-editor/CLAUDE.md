# Editor de vídeo dentro do Claude Code

Tu (Claude) és o editor. O utilizador descreve o vídeo em linguagem natural; tu usas as
5 ferramentas abaixo, verificas o resultado com frames extraídos e entregas o MP4.

## Ferramentas

| Ferramenta  | Função              | Como usar aqui |
|-------------|---------------------|----------------|
| yt-dlp      | baixa referências   | `scripts/baixar.sh <url>` → `media/refs/` |
| Whisper     | legendas            | `python3 scripts/legendas.py <video> [--modelo small] [--lingua pt]` → `media/work/<nome>.srt` + `.captions.json` |
| FFmpeg      | corta e exporta     | `scripts/cortar.sh`, `scripts/silencios.sh`, `scripts/juntar.sh`, `scripts/exportar.sh` |
| Remotion    | monta o vídeo       | `remotion/src/Edit.tsx` (clipes + título + legendas animadas) |
| HyperFrames | motion graphics     | `motion/index.html` (HTML + GSAP) → `cd motion && npx hyperframes render -o ../media/output/motion.mp4` |

## Pastas
- `media/input/`  material bruto do utilizador
- `media/refs/`   referências baixadas
- `media/work/`   intermédios (cortes, legendas, props.json)
- `media/output/` vídeos finais
- `media/` é o `publicDir` do Remotion: `staticFile("input/x.mp4")`.

## Fluxo padrão (vídeo falado para Reels/TikTok)
1. **Analisar**: `ffprobe` no bruto; `scripts/silencios.sh` para achar pausas/erros.
2. **Cortar**: `scripts/cortar.sh` por trecho bom (ou listar trechos como `clips` no props.json).
3. **Legendar**: `scripts/legendas.py` no vídeo já cortado (os tempos têm de bater com a montagem).
   Corrige erros de grafia no `.captions.json` antes de renderizar.
4. **Motion graphics** (opcional): editar `motion/index.html`; correr `npx hyperframes lint motion`.
5. **Montar** com Remotion: escrever `media/work/props.json` e
   `npx remotion render remotion/src/index.ts Edit media/output/edit.mp4 --props=media/work/props.json`
   Props: `clips[{src,from,to}]`, `captionsFile`, `badge`, `title`, `titleAccent`, `introSeconds`, `accent`, `width`, `height`.
6. **Juntar/Exportar**: `scripts/juntar.sh` (intro HyperFrames + edição), depois
   `scripts/exportar.sh <video> vertical|horizontal|quadrado [legenda.srt]` (normaliza áudio a -14 LUFS).
7. **Verificar** sempre: extrair frames (`ffmpeg -ss T -i out.mp4 -frames:v 1 f.png`) e olhar para eles
   antes de dizer que terminou. Confirmar duração com `ffprobe`.

## Regras
- Nunca apagar ficheiros de `media/input/`.
- Ficheiros de media não vão para o git (ver `.gitignore`).
- YouTube a partir de servidores na nuvem pede login: o utilizador pode pôr `media/cookies.txt`.
- Só baixar referências que o utilizador tem direito a usar.
