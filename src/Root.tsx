import { Composition } from "remotion";
import { ZombieFortress } from "./Video";
import { DURATION_IN_FRAMES, FPS } from "./data/timeline";
import { AbandonedMall } from "./components/MallVideo";
import {
  DURATION_IN_FRAMES as MALL_DURATION_IN_FRAMES,
  FPS as MALL_FPS,
} from "./data/mallTimeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ZombieFortress"
        component={ZombieFortress}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AbandonedMall"
        component={AbandonedMall}
        durationInFrames={MALL_DURATION_IN_FRAMES}
        fps={MALL_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
