import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Survivor } from "./Survivor";
import { CUE, SHOTS, SURVIVOR, clamp, sec, type Pose } from "../../data/mallTimeline";

/**
 * Side cutaway of the dead mall: roof, second floor and ground floor, with a
 * camera rig that follows the survivor. Everything is vector art with SVG
 * gradients, so nothing reads as a flat rectangle.
 */

export const MALL = {
  left: 70,
  right: 1010,
  roofTop: 336,
  roofDeck: 520,
  secondCeil: 540,
  secondFloor: 858,
  groundCeil: 880,
  groundFloor: 1238,
  base: 1290,
};

const easeAt = (f: number, start: number, fps: number, dur = 30) =>
  spring({ frame: f - start, fps, config: { damping: 200, mass: 1.2 }, durationInFrames: dur });

/** Sample the camera keyframes with a spring per segment. */
const useCamera = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (SHOTS[k].t <= t) i = k;
  const cur = SHOTS[i];
  const prev = SHOTS[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : Math.min(1, Math.max(0, easeAt(frame, sec(cur.t), fps)));
  const drift = Math.sin(t * 0.35) * 3;
  const x = prev.x + (cur.x - prev.x) * p + drift;
  const y = prev.y + (cur.y - prev.y) * p + Math.cos(t * 0.28) * 2;
  const scale = prev.scale + (cur.scale - prev.scale) * p;
  return { x, y, scale, t, frame };
};

const SurvivorAt: React.FC<{ t: number }> = ({ t }) => {
  let i = 0;
  for (let k = 0; k < SURVIVOR.length; k++) if (SURVIVOR[k].t <= t) i = k;
  const cur = SURVIVOR[i];
  const next = SURVIVOR[Math.min(SURVIVOR.length - 1, i + 1)];
  const p = interpolate(t, [cur.t, Math.max(cur.t + 0.01, next.t)], [0, 1], clamp);
  const x = cur.x + (next.x - cur.x) * p;
  const y = cur.y + (next.y - cur.y) * p;
  const scale = cur.scale + (next.scale - cur.scale) * p;
  const beam = (cur.beam ?? 10) + ((next.beam ?? cur.beam ?? 10) - (cur.beam ?? 10)) * p;
  const headTurn = Math.sin(t * 0.5) * 0.4;
  return (
    <Survivor
      pose={cur.pose as Pose}
      x={x}
      y={y}
      scale={scale}
      facing={cur.facing}
      beamDeg={beam}
      headTurn={headTurn}
    />
  );
};

const Skylight: React.FC<{ x: number; y: number; w: number; h: number; tarp: number; seed: number }> = ({
  x,
  y,
  w,
  h,
  tarp,
  seed,
}) => (
  <g>
    <rect x={x - 10} y={y - 8} width={w + 20} height={h + 16} rx={5} fill="#111A1E" />
    <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#ml-skyglass)" />
    <path
      d={`M${x + 8} ${y + h} L${x + w * 0.42} ${y} L${x + w * 0.56} ${y} L${x + w * 0.24} ${y + h} Z`}
      fill="#BFE4EF"
      opacity={0.09}
    />
    {/* mullions */}
    {[0.25, 0.5, 0.75].map((f) => (
      <rect key={f} x={x + w * f - 2} y={y} width={4} height={h} fill="#0B1216" opacity={0.85} />
    ))}
    {tarp > 0 && (
      <g opacity={tarp}>
        <path
          d={`M${x - 14} ${y + 4} Q${x + w * 0.4} ${y - 18 + seed} ${x + w + 16} ${y + 10} L${x + w + 22} ${y + h + 14} Q${x + w * 0.55} ${y + h + 30} ${x - 18} ${y + h + 8} Z`}
          fill="url(#ml-tarp)"
        />
        <path
          d={`M${x - 10} ${y + h * 0.4} L${x + w + 18} ${y + h * 0.46}`}
          stroke="#9FC3D4"
          strokeWidth={2}
          opacity={0.4}
        />
        {/* sag + tie-down ropes */}
        <path d={`M${x - 6} ${y + 16} Q${x + w * 0.5} ${y + h * 0.7} ${x + w + 10} ${y + 18}`} stroke="#173241" strokeWidth={2} fill="none" opacity={0.55} />
        <path d={`M${x + 6} ${y + h + 10} L${x - 26} ${y + h + 34}`} stroke="#5C8A9E" strokeWidth={1.6} opacity={0.5} />
        <path d={`M${x + w - 6} ${y + h + 12} L${x + w + 26} ${y + h + 30}`} stroke="#5C8A9E" strokeWidth={1.6} opacity={0.5} />
        <path d={`M${x + w * 0.5} ${y + h * 0.55} L${x + w * 0.5} ${y + h + 26}`} stroke="#3E6B80" strokeWidth={2} opacity={0.5} />
        <path
          d={`M${x + w * 0.3} ${y - 6} L${x + w * 0.34} ${y + h + 16}`}
          stroke="#0C1620"
          strokeWidth={2}
          opacity={0.3}
        />
      </g>
    )}
  </g>
);

const Rack: React.FC<{ x: number; y: number; h: number; clothes: string[] }> = ({ x, y, h, clothes }) => (
  <g>
    <rect x={x} y={y - h} width={4} height={h} fill="#2B3A40" />
    <rect x={x + 78} y={y - h} width={4} height={h} fill="#252F35" />
    <rect x={x} y={y - h - 4} width={82} height={4} rx={2} fill="#3B4C53" />
    {clothes.map((c, i) => (
      <path
        key={i}
        d={`M${x + 8 + i * 15} ${y - h + 2} l10 0 l3 ${h * 0.5} l-16 0 Z`}
        fill={c}
        opacity={0.55 + (i % 3) * 0.1}
      />
    ))}
    <ellipse cx={x + 42} cy={y + 2} rx={52} ry={5} fill="#000" opacity={0.3} />
  </g>
);

export const MallCutaway: React.FC = () => {
  const { x: camX, y: camY, scale, t, frame } = useCamera();

  const tarp = interpolate(t, [CUE.tarps, CUE.tarps + 1.2], [0, 1], clamp);
  const bio = interpolate(t, [CUE.day3, CUE.day3 + 2.5], [0, 1], clamp);
  const dark = interpolate(t, [CUE.freezing, CUE.freezing + 3], [0, 1], clamp);
  const strobing = interpolate(t, [CUE.day14, CUE.day14 + 1], [0, 1], clamp);

  // Survivor lamp spill on the floor.
  const lamp = 0.18 + Math.sin(frame * 0.7) * 0.02;

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="ml-bg" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#0A1015" />
          <stop offset="45%" stopColor="#0D151A" />
          <stop offset="100%" stopColor="#050A0D" />
        </linearGradient>
        <radialGradient id="ml-horizon" cx="0.5" cy="0.42" r="0.6">
          <stop offset="0%" stopColor="#1B3A3C" stopOpacity={0.55} />
          <stop offset="70%" stopColor="#0A1418" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ml-exterior" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A2529" />
          <stop offset="60%" stopColor="#111A1E" />
          <stop offset="100%" stopColor="#070C0F" />
        </linearGradient>
        <linearGradient id="ml-wall2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#33474E" />
          <stop offset="55%" stopColor="#24343B" />
          <stop offset="100%" stopColor="#182228" />
        </linearGradient>
        <linearGradient id="ml-wallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#33454B" />
          <stop offset="60%" stopColor="#223137" />
          <stop offset="100%" stopColor="#131E23" />
        </linearGradient>
        <linearGradient id="ml-floor2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C6067" />
          <stop offset="100%" stopColor="#25343A" />
        </linearGradient>
        <linearGradient id="ml-floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#41545B" />
          <stop offset="100%" stopColor="#1D2A30" />
        </linearGradient>
        <linearGradient id="ml-slab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#45565C" />
          <stop offset="100%" stopColor="#2A373D" />
        </linearGradient>
        <linearGradient id="ml-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6FA3AD" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#2A4249" stopOpacity={0.1} />
        </linearGradient>
        <linearGradient id="ml-skyglass" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#7FB6C6" stopOpacity={0.5} />
          <stop offset="55%" stopColor="#2E5560" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#13252B" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id="ml-tarp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4F7E96" stopOpacity={0.92} />
          <stop offset="55%" stopColor="#2D5A73" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#1D3E52" stopOpacity={0.92} />
        </linearGradient>
        <linearGradient id="ml-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A5A5E" />
          <stop offset="100%" stopColor="#222D31" />
        </linearGradient>
        <linearGradient id="ml-escal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3C4C52" />
          <stop offset="100%" stopColor="#182226" />
        </linearGradient>
        <linearGradient id="ml-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CFE8EC" stopOpacity={0.24} />
          <stop offset="100%" stopColor="#CFE8EC" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="ml-bio" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#7FCB52" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#3E7A2A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ml-amber" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#F4B45E" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#F4B45E" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ml-teal" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#54A7A2" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#54A7A2" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ml-atrium" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#21313A" />
          <stop offset="100%" stopColor="#0C1418" />
        </linearGradient>
        <linearGradient id="ml-rain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8D6E4" stopOpacity={0} />
          <stop offset="35%" stopColor="#A8D6E4" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#A8D6E4" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* background */}
      <rect width={1080} height={1920} fill="url(#ml-bg)" />
      <rect width={1080} height={1920} fill="url(#ml-horizon)" />
      {/* distant skyline blocks behind the mall */}
      <g opacity={0.5}>
        {[
          [40, 1120, 120, 190],
          [170, 1160, 90, 150],
          [900, 1100, 140, 220],
          [960, 1180, 110, 160],
        ].map(([bx, by, bw, bh], i) => (
          <rect key={i} x={bx} y={by - bh} width={bw} height={bh} fill="#0B1418" />
        ))}
      </g>

      <g transform={`translate(${540 - camX * scale}, ${960 - camY * scale}) scale(${scale})`}>
        {/* ============ BUILDING SHELL ============ */}
        <g>
          <rect x={MALL.left - 22} y={MALL.roofTop - 30} width={MALL.right - MALL.left + 44} height={20} rx={3} fill="#1A262B" />
          <rect x={MALL.left - 14} y={MALL.secondCeil - 18} width={MALL.right - MALL.left + 28} height={18} rx={3} fill="url(#ml-slab)" />
          <rect x={MALL.left - 14} y={MALL.groundCeil - 14} width={MALL.right - MALL.left + 28} height={16} fill="url(#ml-slab)" />
          <rect x={MALL.left - 16} y={MALL.groundFloor} width={MALL.right - MALL.left + 32} height={26} fill="url(#ml-exterior)" />
          <rect x={MALL.left - 16} y={MALL.groundFloor + 26} width={MALL.right - MALL.left + 32} height={24} fill="#0B1215" />

          {/* roof deck */}
          <rect x={MALL.left} y={MALL.secondCeil - 6} width={MALL.right - MALL.left} height={22} fill="url(#ml-exterior)" />
          <rect x={MALL.left} y={MALL.roofTop} width={16} height={MALL.secondCeil - MALL.roofTop} fill="#18242A" />
          <rect x={MALL.right - 16} y={MALL.roofTop} width={16} height={MALL.secondCeil - MALL.roofTop} fill="#131F24" />

          {/* 2nd floor interior */}
          <rect x={MALL.left} y={MALL.secondCeil} width={MALL.right - MALL.left} height={MALL.secondFloor - MALL.secondCeil} fill="url(#ml-wall2)" />
          {/* ground floor interior */}
          <rect x={MALL.left} y={MALL.groundCeil} width={MALL.right - MALL.left} height={MALL.groundFloor - MALL.groundCeil} fill="url(#ml-wallG)" />

          {/* interior wall texture: tile grout lines */}
          <g opacity={0.12} stroke="#9FB7BB" strokeWidth={1}>
            {Array.from({ length: 9 }, (_, i) => (
              <line key={i} x1={MALL.left + 100 + i * 100} y1={MALL.secondCeil} x2={MALL.left + 100 + i * 100} y2={MALL.groundFloor} />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <line key={i} x1={MALL.left} y1={MALL.secondCeil + 20 + i * 65} x2={MALL.right} y2={MALL.secondCeil + 20 + i * 65} />
            ))}
          </g>
        </g>

        {/* dead ceiling strip lights */}
        <g>
          {[180, 420, 640, 860].map((lx) => (
            <g key={lx}>
              <rect x={lx} y={MALL.secondCeil + 16} width={78} height={7} rx={3} fill="#3D565C" />
              <rect x={lx + 4} y={MALL.secondCeil + 18} width={70} height={3} rx={1.5} fill="#BFE0DC" opacity={0.35} />
              <ellipse cx={lx + 39} cy={MALL.secondCeil + 26} rx={70} ry={26} fill="url(#ml-teal)" opacity={0.35} />
            </g>
          ))}
          {[160, 470, 720, 890].map((lx) => (
            <g key={lx}>
              <rect x={lx} y={MALL.groundCeil + 14} width={84} height={7} rx={3} fill="#3A5157" />
              <rect x={lx + 4} y={MALL.groundCeil + 16} width={76} height={3} rx={1.5} fill="#BFE0DC" opacity={0.28} />
              <ellipse cx={lx + 42} cy={MALL.groundCeil + 24} rx={74} ry={26} fill="url(#ml-amber)" opacity={0.22} />
            </g>
          ))}
        </g>

        {/* ============ GROUND FLOOR ============ */}
        <g>
          <rect x={MALL.left} y={MALL.groundCeil + 14} width={MALL.right - MALL.left} height={MALL.groundFloor - MALL.groundCeil - 14} fill="#0F181D" />

          {/* food court, x 90..430 */}
          <g>
            <rect x={100} y={MALL.groundCeil + 20} width={330} height={MALL.groundFloor - MALL.groundCeil - 26} fill="url(#ml-wallG)" opacity={0.65} />
            <rect x={100} y={MALL.groundFloor - 8} width={330} height={10} fill="#26343A" />
            {/* counter */}
            <rect x={112} y={1150} width={120} height={14} rx={3} fill="#3C4B4A" />
            <rect x={112} y={1164} width={120} height={70} fill="#1A2429" />
            <rect x={112} y={1150} width={120} height={3} fill="#8FA6A2" opacity={0.4} />
            {/* tiled serving hatch */}
            <rect x={248} y={1040} width={150} height={96} rx={4} fill="#0F1A1E" />
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={254 + i * 24} y={1046} width={18} height={84} fill="#1E2B31" opacity={0.8} />
            ))}
            {/* menu boards */}
            <rect x={248} y={980} width={150} height={46} rx={3} fill="#152025" />
            <rect x={254} y={986} width={44} height={7} rx={3} fill="#C8843C" opacity={0.6} />
            <rect x={254} y={998} width={92} height={5} rx={2} fill="#7E9490" opacity={0.3} />
            <rect x={254} y={1008} width={70} height={5} rx={2} fill="#7E9490" opacity={0.25} />
            {/* tables */}
            {[
              [150, 1178],
              [240, 1188],
              [330, 1180],
            ].map(([tx, ty], i) => (
              <g key={i}>
                <ellipse cx={tx} cy={ty + 46} rx={36} ry={7} fill="#000" opacity={0.4} />
                <rect x={tx - 3} y={ty + 16} width={6} height={30} fill="#2C3A3C" />
                <ellipse cx={tx} cy={ty + 14} rx={34} ry={11} fill="#45565A" />
                <path d={`M${tx - 34} ${ty + 14} q34 12 68 0`} fill="#2C3A3C" />
                <rect x={tx - 26} y={ty + 28} width={10} height={14} fill="#222E31" />
                <rect x={tx + 16} y={ty + 28} width={10} height={14} fill="#222E31" />
                {/* tray / rotten leftovers */}
                <ellipse cx={tx} cy={ty + 10} rx={16} ry={5} fill="#5A6A5C" opacity={0.7} />
                <ellipse cx={tx + 3} cy={ty + 9} rx={7} ry={3} fill="#7FA24F" opacity={0.8} />
              </g>
            ))}
            {/* biohazard tint over the food court */}
            {bio > 0 && (
              <g opacity={bio}>
                <rect x={100} y={MALL.groundCeil + 14} width={330} height={MALL.groundFloor - MALL.groundCeil - 14} fill="url(#ml-bio)" />
                <ellipse cx={215} cy={1160} rx={120} ry={70} fill="url(#ml-bio)" />
                {/* hazard tape on the counter */}
                <path d="M112 1144 L232 1144" stroke="#E0D14A" strokeWidth={4} opacity={0.5} strokeDasharray="10 8" />
              </g>
            )}
            {/* food court sign */}
            <rect x={126} y={MALL.groundCeil + 34} width={126} height={36} rx={5} fill="#132026" stroke="#2D4749" strokeWidth={2} />
            <text x={189} y={MALL.groundCeil + 58} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={15} letterSpacing={3} fill="#8FBFB6" opacity={0.85}>
              FOOD COURT
            </text>
          </g>

          {/* atrium floor + escalators */}
          <g>
            <path d="M430 1238 L430 880 L800 880 L800 1238 Z" fill="url(#ml-atrium)" />
            {/* floor tile grid in perspective-ish rows */}
            <g opacity={0.16} stroke="#9FC0C2" strokeWidth={1}>
              {Array.from({ length: 6 }, (_, i) => (
                <line key={i} x1={430 + i * 62} y1={880} x2={430 + i * 62} y2={1238} />
              ))}
              {Array.from({ length: 6 }, (_, i) => (
                <line key={i} x1={430} y1={880 + i * 60} x2={800} y2={880 + i * 60} />
              ))}
            </g>
            {/* skylight beam into the atrium */}
            <polygon points="330,520 700,520 760,1238 300,1238" fill="url(#ml-beam)" opacity={0.55 - tarp * 0.35} />

            {/* dead escalators */}
            <g>
              <path d="M470 1210 L690 940 L706 952 L486 1222 Z" fill="url(#ml-escal)" />
              <path d="M500 1222 L716 962 L730 974 L514 1236 Z" fill="#141E22" />
              {Array.from({ length: 14 }, (_, i) => {
                const p = i / 13;
                const ex = 486 + (700 - 486) * p;
                const ey = 1216 - (1216 - 946) * p;
                return <rect key={i} x={ex} y={ey} width={26} height={4} rx={1} fill="#6E838A" opacity={0.4} transform={`rotate(-49 ${ex} ${ey})`} />;
              })}
              {/* escalator glass rail */}
              <path d="M470 1206 L686 936 L696 942 L480 1210 Z" fill="url(#ml-glass)" />
              {/* dead light strip */}
              <rect x={560} y={1060} width={90} height={4} rx={2} fill="#54696D" opacity={0.25} transform="rotate(-49 560 1060)" />
            </g>

            {/* planters */}
            {[
              [452, 1200],
              [780, 1196],
            ].map(([px, py], i) => (
              <g key={i}>
                <ellipse cx={px} cy={py + 6} rx={30} ry={6} fill="#000" opacity={0.4} />
                <path d={`M${px - 24} ${py} L${px + 24} ${py} L${px + 18} ${py + 30} L${px - 18} ${py + 30} Z`} fill="#2C3A3A" />
                <path d={`M${px - 16} ${py - 6} q-12 -26 6 -34 q6 18 16 4 q10 20 -2 30 Z`} fill="#2C4A3C" opacity={0.7} />
              </g>
            ))}

            {/* ground entrance doors */}
            <g>
              <rect x={430} y={1150} width={96} height={88} fill="#0B1317" />
              <rect x={436} y={1156} width={80} height={76} fill="url(#ml-glass)" />
              <rect x={474} y={1156} width={4} height={76} fill="#1B262B" />
              <path d="M436 1190 L516 1190" stroke="#26363A" strokeWidth={3} opacity={0.7} />
            </g>
          </g>

          {/* security desk, right of atrium */}
          <g>
            <rect x={796} y={MALL.groundFloor - 96} width={164} height={96} rx={4} fill="#18232A" />
            <rect x={806} y={MALL.groundFloor - 88} width={144} height={14} fill="url(#ml-desk)" />
            <rect x={806} y={MALL.groundFloor - 88} width={144} height={3} fill="#9BB0AE" opacity={0.4} />
            {/* monitor bank */}
            <g>
              <rect x={816} y={MALL.groundFloor - 124} width={44} height={30} rx={2} fill="#0C1519" stroke="#31444A" strokeWidth={2} />
              <rect x={868} y={MALL.groundFloor - 120} width={34} height={26} rx={2} fill="#0C1519" stroke="#2A3B41" strokeWidth={2} />
              <rect x={908} y={MALL.groundFloor - 124} width={30} height={30} rx={2} fill="#0C1519" stroke="#2A3B41" strokeWidth={2} />
              <rect x={820} y={MALL.groundFloor - 120} width={22} height={3} fill="#3B7F7A" opacity={0.5} />
              {/* camera light on the desk */}
              <circle cx={936} cy={MALL.groundFloor - 106} r={3} fill="#D9453B" />
              <circle cx={936} cy={MALL.groundFloor - 106} r={9} fill="#D9453B" opacity={0.18} />
            </g>
            {/* desk poster */}
            <rect x={856} y={MALL.groundFloor - 72} width={54} height={40} rx={2} fill="#22303A" />
            <rect x={862} y={MALL.groundFloor - 66} width={42} height={4} fill="#7FA6A0" opacity={0.4} />
            <rect x={862} y={MALL.groundFloor - 58} width={30} height={4} fill="#7FA6A0" opacity={0.25} />
          </g>

          {/* emergency exit glows */}
          <g opacity={0.75}>
            <rect x={436} y={900} width={26} height={12} rx={2} fill="#1C4A44" />
            <text x={449} y={910} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={8} fill="#8EF0D8">EXIT</text>
            <ellipse cx={449} cy={910} rx={34} ry={16} fill="url(#ml-teal)" />
          </g>
        </g>

        {/* ============ SECOND FLOOR ============ */}
        <g>
          <rect x={MALL.left} y={MALL.secondCeil + 10} width={MALL.right - MALL.left} height={MALL.secondFloor - MALL.secondCeil - 10} fill="#131E24" />

          {/* boutique, x 90..440 */}
          <g>
            <rect x={100} y={MALL.secondCeil + 18} width={340} height={MALL.secondFloor - MALL.secondCeil - 24} fill="url(#ml-wall2)" opacity={0.6} />
            {/* fitting rooms */}
            <g>
              <rect x={104} y={680} width={96} height={178} fill="#0C1519" />
              <rect x={104} y={680} width={96} height={6} fill="#2B3B40" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={106 + i * 31} y={686} width={28} height={168} fill={i === 1 ? "#1A2A2F" : "#142024"} />
              ))}
              {/* curtain slits */}
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M${120 + i * 31} 686 q4 84 -3 168`} stroke="#2C4247" strokeWidth={2} fill="none" opacity={0.8} />
              ))}
              <text x={152} y={874} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={9} letterSpacing={1.4} fill="#7FA3A0" opacity={0.6}>
                FITTING
              </text>
            </g>

            {/* storefront glass + mullions */}
            <rect x={96} y={560} width={9} height={298} fill="#2C3E44" />
            <rect x={96} y={560} width={9} height={298} fill="url(#ml-glass)" />

            {/* steel racks */}
            <Rack x={226} y={MALL.secondFloor - 4} h={120} clothes={["#4A6B6E", "#61797A", "#3B545B", "#7C8E8A"]} />
            <Rack x={322} y={MALL.secondFloor - 4} h={112} clothes={["#6C7F7D", "#48605F", "#7E8F88", "#3B4F55"]} />
            {/* toppled rack after barricade */}
            <g transform="rotate(-12 380 830)" opacity={0.9}>
              <Rack x={340} y={MALL.secondFloor - 10} h={100} clothes={["#5A6F6E", "#40565A"]} />
            </g>

            {/* boutique sign */}
            <rect x={224} y={MALL.secondCeil + 26} width={150} height={34} rx={4} fill="#122025" stroke="#2E474A" strokeWidth={2} />
            <text x={299} y={MALL.secondCeil + 49} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={13} letterSpacing={3} fill="#A9CFC8" opacity={0.85}>
              ATELIER
            </text>

            {/* storefront glass on the atrium side */}
            <rect x={430} y={600} width={8} height={258} fill="url(#ml-glass)" />
          </g>

          {/* sporting goods, x 470..660 */}
          <g>
            <rect x={448} y={MALL.secondCeil + 18} width={196} height={MALL.secondFloor - MALL.secondCeil - 24} fill="url(#ml-wall2)" opacity={0.5} />
            {/* shelving */}
            {[0, 1, 2].map((r) => (
              <g key={r}>
                <rect x={466} y={690 + r * 52} width={150} height={8} rx={2} fill="#3A4B51" />
                <rect x={466} y={698 + r * 52} width={150} height={4} fill="#243238" opacity={0.8} />
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={472 + i * 36} y={676 + r * 52} width={26} height={18} rx={3} fill={["#4C6A5C", "#6A5B3C", "#3C5560", "#5F6E52"][i]} opacity={0.75} />
                ))}
              </g>
            ))}
            {/* bike silhouette */}
            <g stroke="#2D4147" strokeWidth={3} fill="none" opacity={0.85}>
              <circle cx={540} cy={810} r={17} />
              <circle cx={596} cy={810} r={17} />
              <path d="M540 810 L562 782 L590 782 L596 810 M562 782 L572 810" />
            </g>
            <text x={546} y={MALL.secondCeil + 40} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={10} letterSpacing={2} fill="#7FA3A0" opacity={0.5}>
              SPORTING GOODS
            </text>
          </g>

          {/* camping aisle, x 690..820 */}
          <g>
            <rect x={674} y={MALL.secondCeil + 18} width={150} height={MALL.secondFloor - MALL.secondCeil - 24} fill="url(#ml-wall2)" opacity={0.5} />
            {/* tent on a shelf */}
            <path d="M700 716 L750 660 L800 716 Z" fill="#33514C" />
            <path d="M750 660 L750 716" stroke="#1E3330" strokeWidth={2} />
            <path d="M735 716 L750 690 L765 716 Z" fill="#162826" />
            {/* shelving of freeze-dried meals */}
            {[0, 1, 2].map((r) => (
              <g key={r}>
                <rect x={692} y={740 + r * 34} width={124} height={7} rx={2} fill="#37484E" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <rect key={i} x={698 + i * 23} y={728 + r * 34} width={16} height={12} rx={2} fill={["#7B6540", "#5E7050", "#8A6A42", "#4E6B62"][(i + r) % 4]} opacity={0.7} />
                ))}
              </g>
            ))}
            <text x={750} y={MALL.secondCeil + 40} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={10} letterSpacing={2} fill="#C8A56B" opacity={0.55}>
              CAMPING
            </text>
          </g>

          {/* roof stairwell, x 836..980 */}
          <g>
            <rect x={836} y={MALL.secondCeil + 18} width={150} height={MALL.secondFloor - MALL.secondCeil - 24} fill="#0E181D" />
            {/* stairs */}
            {Array.from({ length: 10 }, (_, i) => (
              <rect key={i} x={850 + i * 7} y={MALL.secondFloor - 12 - i * 28} width={90 - i * 3} height={10} fill={i % 2 ? "#2E3F45" : "#25343A"} />
            ))}
            <path d="M850 846 L936 566" stroke="#405258" strokeWidth={4} opacity={0.7} />
            {/* stair rail */}
            <path d="M846 838 L932 556" stroke="#5C7076" strokeWidth={3} opacity={0.5} />
            {/* door to roof */}
            <rect x={864} y={MALL.roofTop + 40} width={54} height={MALL.secondCeil - MALL.roofTop - 52} fill="#1B292E" />
            <rect x={870} y={MALL.roofTop + 46} width={42} height={MALL.secondCeil - MALL.roofTop - 64} fill="url(#ml-glass)" opacity={0.5} />
            <text x={911} y={MALL.secondFloor - 40} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={8} letterSpacing={2} fill="#8FB0AE" opacity={0.5}>
              ROOF
            </text>
          </g>
        </g>

        {/* ============ ROOF ============ */}
        <g>
          <rect x={MALL.left} y={MALL.roofTop} width={MALL.right - MALL.left} height={MALL.secondCeil - MALL.roofTop} fill="#0F181C" />
          <rect x={MALL.left} y={MALL.secondCeil - 10} width={MALL.right - MALL.left} height={12} fill="url(#ml-exterior)" />
          {/* skylights */}
          <Skylight x={250} y={400} w={170} h={86} tarp={tarp} seed={6} />
          <Skylight x={480} y={396} w={150} h={80} tarp={tarp} seed={-4} />
          {/* stair head house */}
          <rect x={840} y={372} width={140} height={MALL.secondCeil - MALL.roofTop - 34} fill="#1A272C" />
          <rect x={840} y={372} width={140} height={10} fill="#2D3E44" />
          <rect x={852} y={420} width={42} height={94} rx={2} fill="#0D171B" />
          <path d="M852 420 L852 514 L880 514 L880 420 Z" fill="url(#ml-glass)" opacity={0.4} />
          {/* parapet */}
          <rect x={MALL.left} y={MALL.roofTop - 4} width={MALL.right - MALL.left} height={8} fill="#2A3A40" />
          {/* AC units / vents */}
          <g>
            <rect x={680} y={470} width={58} height={34} rx={3} fill="#26343A" />
            <rect x={668} y={476} width={12} height={22} rx={2} fill="#1B272C" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={690 + i * 10} y={480} width={6} height={14} fill="#374A50" opacity={0.8} />
            ))}
            <ellipse cx={709} cy={504} rx={34} ry={4} fill="#000" opacity={0.4} />
          </g>
          {/* rain collecting in the tarp pools */}
          {tarp > 0.4 && (
            <g opacity={(tarp - 0.4) * 0.8}>
              <ellipse cx={330} cy={496} rx={42} ry={6} fill="#5C93A8" opacity={0.45} />
              <ellipse cx={556} cy={492} rx={32} ry={5} fill="#5C93A8" opacity={0.4} />
            </g>
          )}
        </g>

        {/* ============ SURVIVOR + LIGHT ============ */}
        <g>
          <SurvivorAt t={t} />
        </g>

        {/* ============ ATMOSPHERE ============ */}
        {/* silence ripples on day 14 */}
        {strobing > 0 && t < CUE.settling && (
          <g>
            {[0, 1, 2].map((i) => {
              const p = ((t - CUE.day14) * 0.35 + i * 0.33) % 1;
              return (
                <ellipse
                  key={i}
                  cx={500}
                  cy={1170}
                  rx={70 + p * 380}
                  ry={16 + p * 60}
                  fill="none"
                  stroke="#7FE0D6"
                  strokeWidth={1.6}
                  opacity={(1 - p) * 0.34 * strobing}
                />
              );
            })}
          </g>
        )}
        {/* dust motes in the light shaft */}
        <g opacity={0.6}>
          {Array.from({ length: 46 }, (_, i) => {
            const seed = Math.sin(i * 91.7) * 43758.5453;
            const r = seed - Math.floor(seed);
            const r2 = Math.abs(Math.sin(i * 12.3)) % 1;
            const px = 320 + r * 400 + Math.sin(t * 0.4 + i) * 18;
            const py = 620 + r2 * 560 - ((t * 12 + r * 300) % 560);
            return <circle key={i} cx={px} cy={py} r={1.2 + r2 * 2.2} fill="#CFE8E4" opacity={0.05 + r2 * 0.16} />;
          })}
        </g>
        {/* lamp spill on the floor */}
        <ellipse cx={640} cy={1238} rx={150} ry={26} fill="url(#ml-amber)" opacity={lamp} />
        {/* teal ambient fills */}
        <ellipse cx={300} cy={700} rx={300} ry={220} fill="url(#ml-teal)" opacity={0.42 - dark * 0.18} />
        <ellipse cx={180} cy={980} rx={220} ry={150} fill="url(#ml-teal)" opacity={0.26} />
        <ellipse cx={720} cy={960} rx={280} ry={210} fill="url(#ml-amber)" opacity={0.18 + dark * 0.06} />
        {/* ceiling dust shadow */}
        <rect x={MALL.left} y={MALL.secondCeil + 4} width={MALL.right - MALL.left} height={70} fill="#000" opacity={0.28} />

        {/* plaza below the mall: wet concrete, fog, cold exterior lamps */}
        <g>
          <rect x={-260} y={MALL.groundFloor + 50} width={1600} height={640} fill="#070D10" />
          <path d={`M-260 ${MALL.groundFloor + 52} L1340 ${MALL.groundFloor + 52} L1600 1920 L-520 1920 Z`} fill="#0B1418" />
          <g stroke="#6D8787" strokeWidth={1.2} opacity={0.08}>
            {Array.from({ length: 8 }, (_, i) => (
              <line key={i} x1={-200 + i * 200} y1={MALL.groundFloor + 52} x2={-420 + i * 280} y2={1920} />
            ))}
          </g>
          <ellipse cx={540} cy={1340} rx={420} ry={40} fill="#7FB6B0" opacity={0.05} />
          <ellipse cx={900} cy={1370} rx={260} ry={30} fill="#F2B860" opacity={0.05} />
          {/* cold fog banks */}
          <ellipse cx={200} cy={1500} rx={420} ry={120} fill="#2F4F52" opacity={0.16} />
          <ellipse cx={880} cy={1620} rx={480} ry={140} fill="#26464B" opacity={0.13} />
          {/* exterior bollard lamps */}
          {[120, 300, 780, 960].map((lx, i) => (
            <g key={lx}>
              <rect x={lx - 3} y={MALL.groundFloor + 30} width={6} height={40} fill="#1A2428" />
              <circle cx={lx} cy={MALL.groundFloor + 28} r={4} fill={i % 2 ? "#F2B860" : "#7FE0D6"} opacity={0.5} />
              <circle cx={lx} cy={MALL.groundFloor + 28} r={16} fill={i % 2 ? "#F2B860" : "#7FE0D6"} opacity={0.08} />
              <ellipse cx={lx} cy={MALL.groundFloor + 76} rx={26} ry={8} fill={i % 2 ? "#F2B860" : "#7FE0D6"} opacity={0.05} />
            </g>
          ))}
          {/* "MALL" fascia sign above the entrance, unlit */}
          <g opacity={0.6}>
            <rect x={410} y={MALL.groundFloor + 4} width={140} height={22} rx={3} fill="#111C20" stroke="#2A4147" strokeWidth={1.5} />
            <text x={480} y={MALL.groundFloor + 21} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={11} letterSpacing={6} fill="#7EA3A2" opacity={0.7}>
              MERIDIAN
            </text>
          </g>
        </g>
      </g>

      {/* foreground vignette over the whole cutaway */}
      <rect width={1080} height={1920} fill="url(#ml-horizon)" opacity={0.35} />
    </svg>
  );
};
