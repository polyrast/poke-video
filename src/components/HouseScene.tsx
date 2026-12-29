import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { CUE, FPS, SHOTS, appearAt, sec } from "../data/timeline";
import { SceneDefs } from "./scene/Defs";
import { Sky, Rain, lightningAt, stormAmount } from "./scene/Sky";
import { House } from "./scene/House";
import { Perimeter, StreetProps, Zombies } from "./scene/Street";

const cameraAt = (frame: number, t: number, fps: number) => {
  let prev = SHOTS[0];
  let cur = SHOTS[0];
  for (let i = 0; i < SHOTS.length; i++) {
    if (t >= SHOTS[i].at) {
      prev = cur;
      cur = SHOTS[i];
    }
  }
  const p =
    cur === prev
      ? 1
      : spring({
          frame: frame - sec(cur.at),
          fps,
          durationInFrames: 46,
          config: { damping: 30, stiffness: 90, mass: 1.1 },
        });
  const clamped = Math.max(0, Math.min(1, p));
  return {
    x: interpolate(clamped, [0, 1], [prev.x, cur.x]),
    y: interpolate(clamped, [0, 1], [prev.y, cur.y]),
    scale: interpolate(clamped, [0, 1], [prev.scale, cur.scale]),
  };
};

export const HouseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cam = cameraAt(frame, t, fps);
  const driftX = Math.sin(frame / 130) * 3;
  const driftY = Math.cos(frame / 160) * 2.4;
  const shake =
    t > CUE.spike92
      ? Math.sin(frame * 1.9) * Math.max(0, 3.4 - (t - CUE.spike92) * 0.7)
      : 0;

  const storm = stormAmount(t);
  const flash = lightningAt(t) * storm;

  const wall = appearAt(frame, CUE.buyWall - 0.15, { durInFrames: 46, damping: 22, stiffness: 80 });
  const shutters = appearAt(frame, CUE.buyShutters, { durInFrames: 40, damping: 22 });
  const foam = appearAt(frame, CUE.buyFoam, { durInFrames: 46 });
  const pump = appearAt(frame, CUE.buyPump, { durInFrames: 34 });
  const hydro = appearAt(frame, CUE.buyHydro, { durInFrames: 46 });
  const tank = appearAt(frame, 54.45, { durInFrames: 32 });
  const rations = appearAt(frame, 58.95, { durInFrames: 40 });
  const meds = appearAt(frame, 60.35, { durInFrames: 40 });
  const solar = appearAt(frame, 61.3, { durInFrames: 38 });
  const cameras = appearAt(frame, CUE.buyCameras, { durInFrames: 38 });
  const generator = appearAt(frame, CUE.generator - 0.1, { durInFrames: 26 });
  const solarFail = appearAt(frame, CUE.solarFail + 0.4, { durInFrames: 22, damping: 26 });
  const lightsOut = appearAt(frame, CUE.lightsDie, { durInFrames: 20, damping: 26 });

  const infected =
    t < CUE.outbreak17 - 0.1
      ? 0
      : t < CUE.storm
        ? 0.16
        : t < CUE.cam1
          ? interpolate(t, [CUE.storm, CUE.cam1], [0.3, 0.9], { extrapolateRight: "clamp" })
          : 1;
  const turn = appearAt(frame, CUE.turnGate - 0.2, { durInFrames: 30, damping: 20 });

  const spikeT = t - CUE.spike92;
  const alertPulse = spikeT > 0 ? 0.5 + 0.5 * Math.sin(spikeT * 9) : 0;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <SceneDefs />

        {/* sky with a light parallax */}
        <g transform={`translate(0 ${cam.y * 0.06}) scale(${1 + (cam.scale - 1) * 0.12}) translate(540 ${960 * 0}) translate(-540 0)`}>
          <Sky storm={storm} lightsOut={lightsOut} />
        </g>

        {/* world group with the camera move */}
        <g
          transform={`translate(${540 + driftX + shake} ${960 + driftY}) scale(${cam.scale}) translate(${-cam.x - 540 * 0} ${-cam.y})`}
        >
          {/* full-bleed yard so no transparent gaps show at high zoom */}
          <rect x={-520} y={1000} width={2120} height={250} fill="#101d18" />
          <rect x={-520} y={1000} width={2120} height={250} fill="url(#soilGrad)" opacity={0.35} />
          {new Array(11).fill(0).map((_, i) => (
            <rect
              key={`mow${i}`}
              x={-520}
              y={1006 + i * 22}
              width={2120}
              height={11}
              fill="#1b3026"
              opacity={0.5}
            />
          ))}

          {/* distant trees / hedges behind the house */}
          <g opacity={0.9}>
            {new Array(16).fill(0).map((_, i) => (
              <ellipse
                key={i}
                cx={-40 + i * 76}
                cy={1006}
                rx={44}
                ry={30}
                fill="#0b1a16"
              />
            ))}
            {[
              { x: 214, s: 1.05 },
              { x: 962, s: 0.9 },
            ].map((tr, i) => (
              <g key={`tr${i}`} transform={`translate(${tr.x} 1004) scale(${tr.s})`}>
                <rect x={-6} y={-96} width={12} height={98} fill="#1a2620" />
                <ellipse cx={0} cy={-118} rx={48} ry={40} fill="#0e2019" />
                <ellipse cx={-26} cy={-96} rx={34} ry={28} fill="#0c1b16" />
                <ellipse cx={28} cy={-100} rx={32} ry={26} fill="#0c1b16" />
              </g>
            ))}
          </g>

          {/* lawn edge */}
          <rect x={-520} y={996} width={2120} height={14} fill="#13221b" />
          <rect x={-520} y={996} width={2120} height={3} fill="#31513f" opacity={0.8} />

          <StreetProps cameras={cameras} generator={generator} generatorOn={generator} t={t} />

          <House
            t={t}
            shutters={shutters}
            foam={foam}
            pump={pump}
            hydro={hydro}
            tank={tank}
            solar={solar}
            rations={rations}
            meds={meds}
            solarFail={solarFail}
            lightsOut={lightsOut}
            storm={storm}
            callouts
          />

          <Perimeter wall={wall} t={t} storm={storm} />

          <Zombies infected={infected} turn={turn} />
        </g>

        {/* rain over everything */}
        <Rain storm={storm} t={t} />

        {/* night darkening after the solar failure */}
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          fill="#02050a"
          opacity={0.42 * lightsOut}
        />

        {/* red emergency wash + strobe */}
        {spikeT > 0 ? (
          <g>
            <rect
              x={-100}
              y={-100}
              width={1280}
              height={2120}
              fill="url(#coralPulse)"
              opacity={0.22 + 0.3 * alertPulse}
            />
            <rect
              x={0}
              y={0}
              width={1080}
              height={1920}
              fill={C.coral}
              opacity={0.05 + 0.05 * alertPulse}
            />
            {/* emergency strobes on the wall */}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={i}
                cx={60 + i * 240}
                cy={1236}
                r={26}
                fill={C.coral}
                opacity={0.35 * alertPulse}
                filter="url(#glowMd)"
              />
            ))}
          </g>
        ) : null}

        {/* lightning flash wash */}
        <rect
          x={0}
          y={0}
          width={1080}
          height={1920}
          fill="#dff4ff"
          opacity={flash * 0.18}
        />

        {/* vignette */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
        <rect x={0} y={1660} width={1080} height={260} fill="url(#fadeBottom)" opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

export const sceneFps = FPS;
