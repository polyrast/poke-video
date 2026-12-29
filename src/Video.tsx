import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C } from "./theme";
import { CUE, FPS, sec } from "./data/timeline";
import { ensureFonts } from "./fonts";
import { Intro, BudgetBeat, RuleBeat } from "./components/Intro";
import { HouseScene } from "./components/HouseScene";
import { CameraFeed } from "./components/CameraFeed";
import { Hud } from "./components/Hud";
import { NoiseMeter } from "./components/NoiseMeter";
import { Captions } from "./components/Captions";

const CutFlash: React.FC<{ at: number; width?: number; color?: string }> = ({
  at,
  width = 7,
  color = "#ffffff",
}) => {
  const frame = useCurrentFrame();
  const k = 1 - (frame - sec(at)) / width;
  if (k <= 0 || frame < sec(at)) return null;
  return (
    <AbsoluteFill
      style={{ backgroundColor: color, opacity: Math.min(1, k) * 0.55 }}
    />
  );
};

const FocusPull: React.FC<{ at: number; dur?: number }> = ({ at, dur = 20 }) => {
  const frame = useCurrentFrame();
  const k = (frame - sec(at)) / dur;
  if (k <= 0 || k >= 1) return null;
  const blur = Math.sin(k * Math.PI) * 9;
  const bars = Math.sin(k * Math.PI) * 60;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: bars,
          background: "#04070b",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: bars,
          background: "#04070b",
        }}
      />
    </AbsoluteFill>
  );
};

export const ZombieFortress: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const [handle] = useState(() => delayRender("Loading Anton + Inter fonts"));
  useEffect(() => {
    ensureFonts()
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  const inColdOpen = t < CUE.day1;
  const inFeed = t >= CUE.cam1;

  const sceneOpacity = interpolate(t, [CUE.day1 - 0.25, CUE.day1 + 0.15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: C.fontUi }}>
      <Audio src={staticFile("voice_tight.mp3")} />

      {/* ----------------------------------------------------------- visuals */}
      {!inFeed ? (
        <AbsoluteFill style={{ opacity: inColdOpen ? 0 : sceneOpacity }}>
          <HouseScene />
        </AbsoluteFill>
      ) : null}

      {inColdOpen ? (
        <>
          <Intro t={t} />
          <BudgetBeat t={t} />
          <RuleBeat t={t} />
        </>
      ) : null}

      {inFeed ? <CameraFeed /> : null}

      {/* --------------------------------------------------------------- HUD */}
      {t >= CUE.day1 - 0.2 ? <Hud t={t} /> : null}
      <NoiseMeter t={t} />

      {/* ---------------------------------------------------------- captions */}
      <Captions />

      {/* --------------------------------------------------------- edit FX --- */}
      <CutFlash at={CUE.day1} width={6} color="#ffffff" />
      <CutFlash at={CUE.buyWall} width={4} color={C.mint} />
      <CutFlash at={CUE.spike92} width={9} color={C.coral} />
      <FocusPull at={CUE.cam1} dur={22} />
      <CutFlash at={CUE.cam1} width={5} color="#b9ffe6" />

      {/* soft edge darkening so captions and cards read cleanly */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          boxShadow: "inset 0 0 200px rgba(0,0,0,0.75)",
        }}
      />
    </AbsoluteFill>
  );
};

export const videoFps = FPS;
