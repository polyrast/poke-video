import { Composition } from "remotion";
import { ZombieFortress } from "./Video";
import { DURATION_IN_FRAMES, FPS } from "./data/timeline";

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
    </>
  );
};
