import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CUE, DURATION_IN_FRAMES, clamp, sec } from "../data/mallTimeline";
import { ensureFonts } from "../fonts";
import { MallCutaway } from "./scene/MallCutaway";
import { MallHUD } from "./hud/MallHUD";
import { MallCaptions } from "./MallCaptions";
import { POV_AtriumBeam, POV_FittingRoom } from "./MallPOV";

const AMBER = "#F2B860";
const MINT = "#5FE0C8";
const CORAL = "#FF6157";
const TEXT = "#EAF4F4";

/** Short lens flash used to hide hard scene swaps. */
const CutFlash: React.FC<{ at: number; color?: string; width?: number }> = ({
  at,
  color = "#CFE9E6",
  width = 8,
}) => {
  const frame = useCurrentFrame();
  const k = 1 - (frame - sec(at)) / width;
  if (k <= 0 || frame < sec(at)) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: Math.min(1, k) * 0.4 }} />;
};

/** Black dip used in and out of the POV inserts. */
const Dip: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const f = sec(at);
  const o = interpolate(frame, [f - 8, f, f + 8], [0, 1, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "#020506", opacity: o }} />;
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const g = Math.sin(frame * 12.9898) * 43758.5453;
  const r = g - Math.floor(g);
  return (
    <AbsoluteFill
      style={{
        opacity: 0.1,
        mixBlendMode: "overlay",
        pointerEvents: "none",
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
        transform: `translate(${r * 20 - 10}px, ${((r * 733) % 1) * 20 - 10}px)`,
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.55) 78%, rgba(0,0,0,0.9) 100%)",
    }}
  />
);

/** Cold-open type stack, 0 – 13.2 s. */
const IntroMall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lines: { t: number; big: string; small?: string; color: string }[] = [
    { t: 0.22, big: "$5,000,000", small: "THE PRIZE", color: AMBER },
    { t: 2.08, big: "30 DAYS", small: "TO STAY INSIDE", color: TEXT },
    { t: 3.34, big: "1 ABANDONED MALL", small: "NO STAFF · NO CROWD", color: TEXT },
    { t: 5.02, big: "0 ELECTRICITY", small: "ONE FLASHLIGHT", color: CORAL },
    { t: 7.04, big: "ON PAPER,", small: "A FREE VACATION", color: TEXT },
  ];

  const onPaper = t >= 7.04;
  const checklist = [
    { label: "200 STORES", at: 9.76 },
    { label: "0 RENT", at: 11.48 },
    { label: "ROOFTOP SKYLIGHT", at: 12.4 },
  ];

  const out = interpolate(t, [12.9, 13.9], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,8,10,0.86) 0%, rgba(4,8,10,0.25) 34%, rgba(4,8,10,0.92) 100%), linear-gradient(96deg, rgba(3,7,9,0.94) 0%, rgba(3,7,9,0.72) 42%, rgba(3,7,9,0.08) 72%, rgba(3,7,9,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 60, top: 640, width: 900 }}>
        <div
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 5,
            color: "rgba(95,224,200,0.75)",
            marginBottom: 18,
          }}
        >
          SURVIVAL TRIAL
        </div>
        {lines.map((l) => {
          const p = spring({
            frame: frame - sec(l.t),
            fps,
            config: { damping: 18, mass: 0.9, stiffness: 120 },
            durationInFrames: 24,
          });
          if (t < l.t - 0.05) return null;
          return (
            <div key={l.big} style={{ opacity: Math.min(1, p * 1.2), transform: `translateY(${(1 - p) * 34}px)` }}>
              <div
                style={{
                  fontFamily: "Anton, Inter, sans-serif",
                  fontSize: l.big.length > 12 ? 78 : 96,
                  lineHeight: 1.02,
                  letterSpacing: 0.5,
                  color: l.color,
                  textShadow: "0 10px 40px rgba(0,0,0,0.75)",
                }}
              >
                {l.big}
              </div>
              {l.small && (
                <div
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 4,
                    color: "rgba(226,242,241,0.6)",
                    marginTop: 6,
                    marginBottom: 10,
                  }}
                >
                  {l.small}
                </div>
              )}
            </div>
          );
        })}

        {onPaper && (
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 12 }}>
            {checklist.map((c) => {
              const p = spring({ frame: frame - sec(c.at), fps, config: { damping: 22, stiffness: 160 }, durationInFrames: 18 });
              return (
                <div
                  key={c.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    opacity: t >= c.at - 0.05 ? Math.min(1, p * 1.3) : 0,
                    transform: `translateX(${(1 - p) * -26}px)`,
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: MINT, boxShadow: `0 0 12px ${MINT}88` }} />
                  <span style={{ fontFamily: "Inter, sans-serif", fontSize: 22, fontWeight: 700, letterSpacing: 1.6, color: "rgba(234,244,244,0.9)" }}>
                    {c.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const AbandonedMall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const [handle] = useState(() => delayRender("Loading Anton + Inter fonts"));
  useEffect(() => {
    ensureFonts()
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  const inFittingPOV = t >= CUE.settling && t < CUE.sleep42;
  const inAtriumPOV = t >= CUE.check;

  const fadeOut = interpolate(frame, [DURATION_IN_FRAMES - 10, DURATION_IN_FRAMES - 1], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#04080A", overflow: "hidden" }}>
      {/* master narration, untouched */}
      <Audio src={staticFile("mall_voice.mp3")} />

      {/* ambience bed, kept far below the voice */}
      <Audio src={staticFile("sfx/mall_drone.wav")} loop volume={0.11} />
      <Audio src={staticFile("sfx/mall_wind.wav")} loop volume={0.05} />

      {/* subtle heartbeat under the silence beat */}
      <Sequence from={sec(CUE.day14)} durationInFrames={DURATION_IN_FRAMES - sec(CUE.day14)} layout="none">
        <Audio
          src={staticFile("sfx/heartbeat.wav")}
          loop
          volume={(f) =>
            interpolate(f, [0, 40, 200, 260], [0, 0.14, 0.14, 0], clamp)
          }
        />
      </Sequence>

      {/* flashlight click + LED hit */}
      <Sequence from={sec(CUE.beam) - 2} durationInFrames={20} layout="none">
        <Audio src={staticFile("sfx/click.wav")} volume={0.2} />
      </Sequence>
      <Sequence from={sec(CUE.red)} durationInFrames={40} layout="none">
        <Audio
          src={staticFile("sfx/click.wav")}
          volume={(f) => interpolate(f, [0, 3, 30], [0.28, 0.16, 0], clamp)}
        />
      </Sequence>

      {/* scene stack */}
      {!inFittingPOV && !inAtriumPOV && <MallCutaway />}
      {inFittingPOV && <POV_FittingRoom />}
      {inAtriumPOV && <POV_AtriumBeam />}

      {t < CUE.day1 + 0.4 && <IntroMall />}

      <MallHUD />
      <MallCaptions />

      {/* transitions */}
      <CutFlash at={CUE.day1} color="#BFE7E2" />
      <CutFlash at={CUE.day14} color="#7FE0D6" />
      <CutFlash at={CUE.day29} color="#F2C07A" />
      <Dip at={CUE.settling} />
      <Dip at={CUE.sleep42} />
      <Dip at={CUE.check} />

      <Grain />
      <Vignette />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeOut, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
