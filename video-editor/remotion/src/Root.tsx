import { Composition, staticFile } from "remotion";
import { Edit, editSchemaDefaults, type EditProps } from "./Edit";

const FPS = 30;

export const Root = () => (
  <Composition
    id="Edit"
    component={Edit}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={FPS * 10}
    defaultProps={editSchemaDefaults}
    // Duração automática: a partir das legendas (ou dos clipes, se definidos)
    calculateMetadata={async ({ props }) => {
      let captions = props.captions;
      if (!captions.length && props.captionsFile) {
        const res = await fetch(staticFile(props.captionsFile));
        captions = (await res.json()).captions;
      }
      const clipsDur = props.clips.reduce((s, c) => s + (c.to - c.from), 0);
      const capsDur = captions.length ? captions[captions.length - 1].end + 0.5 : 0;
      const seconds = Math.max(clipsDur, capsDur, 1) + props.introSeconds;
      return {
        durationInFrames: Math.ceil(seconds * FPS),
        width: props.width,
        height: props.height,
        props: { ...props, captions } satisfies EditProps,
      };
    }}
  />
);
