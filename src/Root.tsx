import "./index.css";
import { Composition } from "remotion";
import { MyComposition, LofiComposition, GdpComposition, LuminousComposition } from "./Composition";

const SONG_DURATION_FRAMES = 3244;
const PROJECT_76_DURATION_FRAMES = 3800;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VisualArt"
        component={MyComposition}
        durationInFrames={SONG_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LofiMv"
        component={LofiComposition}
        durationInFrames={SONG_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GdpBarRace"
        component={GdpComposition}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LuminousJourney"
        component={LuminousComposition}
        durationInFrames={PROJECT_76_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
