import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Word = { text: string; start: number; end: number };
export type Caption = { text: string; start: number; end: number; words?: Word[] };
/** Um trecho de um ficheiro em media/ (segundos). */
export type Clip = { src: string; from: number; to: number };

export type EditProps = {
  width: number;
  height: number;
  /** Clipes montados em sequência. Vazio = fundo quadriculado. */
  clips: Clip[];
  /** Ficheiro gerado por scripts/legendas.py, relativo a media/ */
  captionsFile: string | null;
  captions: Caption[];
  /** Título opcional mostrado em cima (estilo "PASSO 4 · ...") */
  badge: string | null;
  title: string | null;
  titleAccent: string | null;
  introSeconds: number;
  accent: string;
};

export const editSchemaDefaults: EditProps = {
  width: 1080,
  height: 1920,
  clips: [],
  captionsFile: null,
  captions: [
    { text: "Um editor de vídeo", start: 0.3, end: 1.6 },
    { text: "inteiro dentro", start: 1.6, end: 2.6 },
    { text: "do Claude Code.", start: 2.6, end: 4 },
  ],
  badge: "PASSO 1 · EDITOR",
  title: "Editor de",
  titleAccent: "vídeo",
  introSeconds: 0,
  accent: "#2563eb",
};

const GridBg = () => (
  <AbsoluteFill
    style={{
      backgroundColor: "#eceef1",
      backgroundImage:
        "linear-gradient(#d9dce1 2px, transparent 2px), linear-gradient(90deg, #d9dce1 2px, transparent 2px)",
      backgroundSize: "60px 60px",
    }}
  />
);

const Header = ({ badge, title, titleAccent, accent }: EditProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  if (!badge && !title) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, gap: 40, transform: `translateY(${(1 - s) * -60}px)`, opacity: s }}>
      {badge && (
        <div style={{ background: accent, color: "white", fontFamily: "Inter, sans-serif", fontWeight: 800,
          fontSize: 44, letterSpacing: 4, padding: "18px 48px", borderRadius: 999 }}>{badge}</div>
      )}
      {title && (
        <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 96, color: "#1f2430" }}>
          {title}{" "}
          {titleAccent && <span style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 400, color: accent }}>{titleAccent}</span>}
        </div>
      )}
    </AbsoluteFill>
  );
};

const CaptionPill = ({ c, accent }: { c: Caption; accent: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + c.start;
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const words = c.words?.length ? c.words : [{ text: c.text, start: c.start, end: c.end }];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 560 }}>
      <div style={{
        background: "#262b36", borderRadius: 28, padding: "26px 52px", maxWidth: "86%", textAlign: "center",
        boxShadow: "0 18px 40px rgba(0,0,0,.25)", transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
        fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: "white",
      }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: t >= w.start && t < w.end + 0.05 && words.length > 1 ? "#fbbf24" : "white" }}>
            {w.text}{i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Edit = (props: EditProps) => {
  const { fps } = useVideoConfig();
  const intro = Math.round(props.introSeconds * fps);
  let cursor = intro;
  return (
    <AbsoluteFill>
      <GridBg />
      {props.clips.map((clip, i) => {
        const dur = Math.round((clip.to - clip.from) * fps);
        const from = cursor;
        cursor += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <OffthreadVideo src={staticFile(clip.src)} startFrom={Math.round(clip.from * fps)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        );
      })}
      <Header {...props} />
      {props.captions.map((c, i) => (
        <Sequence key={i} from={intro + Math.round(c.start * fps)} durationInFrames={Math.max(1, Math.round((c.end - c.start) * fps))}>
          <CaptionPill c={c} accent={props.accent} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
