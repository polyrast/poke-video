import React from "react";
import { useCurrentFrame } from "remotion";
import type { Pose } from "../../data/mallTimeline";

/**
 * Stylised 2D survivor operator, drawn in local units.
 * Origin = feet, character is ~150 units tall and faces +x by default.
 * Every pose is a function of the current frame, so the rig always breathes.
 */

type Props = {
  pose: Pose;
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  /** Flashlight angle: 0 = straight ahead, 90 = straight down. */
  beamDeg?: number;
  /** -1..1 head turn, used for tracking the narration focus. */
  headTurn?: number;
  /** Hides the beam cone for POV frames or when the light is off. */
  showBeam?: boolean;
  dim?: number;
};

const rand = (i: number, salt = 1) => {
  const x = Math.sin(i * 127.1 * salt + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Beam: React.FC<{
  originX: number;
  originY: number;
  deg: number;
  length: number;
  spread: number;
  frame: number;
  strength?: number;
}> = ({ originX, originY, deg, length, spread, frame, strength = 1 }) => {
  const a = (deg * Math.PI) / 180;
  const half = (spread * Math.PI) / 180;
  const point = (ang: number, len: number) => ({
    x: originX + Math.cos(a + ang) * len,
    y: originY + Math.sin(a + ang) * len,
  });
  const nearL = point(-half, length * 0.06);
  const nearR = point(half, length * 0.06);
  const farL = point(-half, length);
  const farR = point(half, length);
  const midL = point(-half * 0.45, length * 0.55);
  const midR = point(half * 0.45, length * 0.55);

  const motes = Array.from({ length: 18 }, (_, i) => {
    const frac = 0.08 + rand(i + 1) * 0.9;
    const side = (rand(i + 3) - 0.5) * 2 * (1 - frac * 0.35);
    const drift = Math.sin(frame * 0.02 + i) * 12;
    const x = originX + Math.cos(a) * length * frac + Math.cos(a + Math.PI / 2) * side * 90 + drift;
    const y = originY + Math.sin(a) * length * frac + Math.sin(a + Math.PI / 2) * side * 90 - drift * 0.4;
    const size = 1.6 + rand(i + 7) * 3.4;
    const twinkle = 0.18 + Math.abs(Math.sin(frame * 0.05 + i * 1.7)) * 0.5;
    return { x, y, size, o: twinkle * strength * (1 - frac * 0.3) };
  });

  return (
    <g style={{ mixBlendMode: "screen" }} opacity={strength}>
      <g filter="url(#sv-soft)">
        <polygon
          points={`${nearL.x},${nearL.y} ${farL.x},${farL.y} ${midL.x},${midL.y} ${midR.x},${midR.y} ${farR.x},${farR.y} ${nearR.x},${nearR.y}`}
          fill="url(#sv-beam-far)"
        />
        <polygon
          points={`${nearL.x},${nearL.y} ${point(-half * 0.7, length * 0.55).x},${point(-half * 0.7, length * 0.55).y} ${point(half * 0.7, length * 0.55).x},${point(half * 0.7, length * 0.55).y} ${nearR.x},${nearR.y}`}
          fill="url(#sv-beam-near)"
        />
      </g>
      {motes.map((m, i) => (
        <circle key={i} cx={m.x} cy={m.y} r={m.size} fill="#FFE0A8" opacity={m.o} />
      ))}
    </g>
  );
};

const BreathPuffs: React.FC<{ mouthX: number; mouthY: number; frame: number; amount?: number }> = ({
  mouthX,
  mouthY,
  frame,
  amount = 1,
}) => (
  <g>
    {Array.from({ length: 4 }, (_, i) => {
      const phase = ((frame * 0.75 + i * 26) % 104) / 104;
      const r = 3 + phase * 11;
      const x = mouthX + phase * 30 + Math.sin(phase * 6 + i) * 4;
      const y = mouthY - phase * 26 - Math.cos(phase * 5 + i) * 2;
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#CDE9F2"
          opacity={Math.max(0, (1 - phase) * 0.2 * amount)}
        />
      );
    })}
  </g>
);

export const Survivor: React.FC<Props> = ({
  pose,
  x,
  y,
  scale = 1,
  facing = 1,
  beamDeg = 10,
  headTurn = 0,
  showBeam = true,
  dim = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  // Global rig values, per pose.
  let bob = 0;
  let lean = 0;
  let tremble = 0;
  let legA = 0;
  let legB = 0;
  let kneeA = 0;
  let kneeB = 0;
  let armA = 6;
  let armB = -6;
  let elbowA = 8;
  let elbowB = 8;
  let headDown = 0;
  let crouch = 0;

  const breath = Math.sin(t * 2.4) * 1.6;

  if (pose === "walking") {
    const swing = Math.sin(t * 6.4);
    legA = swing * 26;
    legB = -swing * 26;
    kneeA = Math.max(0, swing) * 16;
    kneeB = Math.max(0, -swing) * 16;
    armA = -swing * 18;
    armB = swing * 18;
    bob = Math.abs(Math.cos(t * 6.4)) * -3.2;
    lean = 4;
  } else if (pose === "hauling") {
    const step = Math.sin(t * 4.2);
    legA = step * 14;
    legB = -step * 14;
    kneeA = 8;
    kneeB = 8;
    lean = 17;
    bob = Math.abs(Math.cos(t * 4.2)) * -2;
    armA = -62;
    armB = -58;
    elbowA = 52;
    elbowB = 52;
    headDown = 5;
  } else if (pose === "shivering") {
    crouch = 34;
    tremble = Math.sin(t * 41) * 0.9;
    legA = 62;
    legB = 58;
    kneeA = 96;
    kneeB = 96;
    lean = 22;
    armA = 54;
    armB = 48;
    elbowA = 66;
    elbowB = 70;
    headDown = 12;
    bob = breath * 0.8;
  } else if (pose === "sleeping") {
    crouch = 0;
  } else if (pose === "climbing") {
    const step = Math.sin(t * 5.6);
    legA = 34 + step * 12;
    legB = 20 - step * 12;
    kneeA = 52;
    kneeB = 38;
    lean = 15;
    armA = -44;
    armB = -70;
    elbowA = 20;
    elbowB = 34;
    bob = step * -2;
    headDown = -4;
  } else if (pose === "aimingFlashlight") {
    armA = -104;
    armB = -98;
    elbowA = 14;
    elbowB = 18;
    legA = 10;
    legB = -8;
    lean = -2;
    bob = breath * 0.5;
  } else if (pose === "frozen") {
    armA = -104;
    armB = -98;
    elbowA = 14;
    elbowB = 18;
    legA = 8;
    legB = -6;
    lean = -2;
    bob = 0;
  }

  const laying = pose === "sleeping";
  const walking = pose === "walking" || pose === "hauling" || pose === "climbing";

  // Flashlight muzzle in local space (hand position).
  const shoulderX = 2;
  const shoulderY = -104;
  const armDir = ((armA - 90) * Math.PI) / 180;
  const upper = 27;
  const fore = 26;
  const elbowX = shoulderX + Math.cos(armDir) * upper;
  const elbowY = shoulderY + Math.sin(armDir) * upper;
  const foreDir = ((armA - 90 + elbowA) * Math.PI) / 180;
  const muzzleX = elbowX + Math.cos(foreDir) * fore;
  const muzzleY = elbowY + Math.sin(foreDir) * fore;

  const body = (
    <g transform={`translate(0,${crouch + bob + tremble})`}>
      {/* backpack */}
      <g>
        <rect x={-26} y={-110} width={20} height={40} rx={7} fill="url(#sv-pack)" />
        <rect x={-24} y={-104} width={5} height={22} rx={2.5} fill="#2B3A3E" />
        <rect x={-12} y={-101} width={5} height={20} rx={2.5} fill="#2B3A3E" opacity={0.7} />
      </g>

      {/* legs */}
      <g transform={`rotate(${legA} -2 -70)`}>
        <rect x={-7} y={-70} width={13} height={38} rx={6} fill="#1B2429" />
        <g transform={`rotate(${kneeA} 0 -34)`}>
          <rect x={-6} y={-36} width={11} height={36} rx={5} fill="#222D33" />
          <path d="M-9 -2 L8 -2 L10 2 L-11 2 Z" fill="#11181C" />
        </g>
      </g>
      <g transform={`rotate(${legB} 6 -70)`}>
        <rect x={1} y={-70} width={13} height={38} rx={6} fill="#151D21" />
        <g transform={`rotate(${kneeB} 8 -34)`}>
          <rect x={2} y={-36} width={11} height={36} rx={5} fill="#1B2429" />
          <path d="M-1 -2 L16 -2 L18 2 L-3 2 Z" fill="#0D1316" />
        </g>
      </g>

      {/* torso / hoodie */}
      <g transform={`rotate(${lean} 0 -72)`}>
        <path
          d="M-19 -72 C-24 -96 -22 -108 -14 -114 L10 -114 C18 -108 21 -96 17 -72 C6 -67 -8 -67 -19 -72 Z"
          fill="url(#sv-jacket)"
        />
        <path d="M13 -112 C19 -104 21 -94 17 -72" stroke="#9FC4C0" strokeWidth={2} fill="none" opacity={0.55} />
        {/* zip + pockets */}
        <path d="M0 -113 L1 -73" stroke="#0E1517" strokeWidth={1.6} opacity={0.8} />
        <path d="M-14 -86 L-3 -86 L-4 -76 L-14 -78 Z" fill="#131B1E" opacity={0.85} />
        <path d="M16 -86 L5 -86 L6 -76 L16 -78 Z" fill="#131B1E" opacity={0.7} />
        {/* hi-vis shoulder tape */}
        <path d="M-18 -100 L8 -100 L8 -94 L-18 -94 Z" fill="#F0A23C" opacity={0.85} />

        {/* head + hood */}
        <g transform={`translate(${3 + headTurn * 3},${-124 + headDown}) rotate(${lean * -0.6})`}>
          <path d="M-15 2 C-15 -12 13 -12 13 2 C13 14 -15 14 -15 2 Z" fill="url(#sv-hood)" />
          <circle cx={0} cy={-4} r={10.5} fill="#101C1F" />
          <path d="M-7 -1 C-4 -5 4 -5 7 -1" stroke="#26403F" strokeWidth={2} fill="none" opacity={0.9} />
          <circle cx={4.6} cy={-4} r={1.7} fill="#F4C877" opacity={0.9} />
          <path d="M-3 4 L7 4" stroke="#8FA9A6" strokeWidth={1.5} opacity={0.5} />
        </g>

        {/* arms */}
        <g transform={`rotate(${armA} 0 -106)`}>
          <rect x={-6} y={-108} width={11} height={30} rx={5.5} fill="url(#sv-arm)" />
          <g transform={`rotate(${elbowA} 0 -80)`}>
            <rect x={-5} y={-82} width={10} height={28} rx={5} fill="#2A3A3F" />
            <circle cx={0} cy={-56} r={5.4} fill="#16201F" />
          </g>
        </g>
        <g transform={`rotate(${armB} 4 -106)`} opacity={0.9}>
          <rect x={-2} y={-108} width={11} height={30} rx={5.5} fill="#243136" />
          <g transform={`rotate(${elbowB} 4 -80)`}>
            <rect x={-1} y={-82} width={10} height={28} rx={5} fill="#1E2B2F" />
          </g>
        </g>

      </g>
      {/* flashlight in the front hand, in body space (not tilted by torso lean) */}
      {!laying && pose !== "shivering" && (
        <g transform={`translate(${muzzleX},${muzzleY}) rotate(${beamDeg + lean * 0.4})`}>
          <rect x={-2} y={-4.5} width={22} height={9} rx={3} fill="#3C4A4E" />
          <rect x={16} y={-5.5} width={7} height={11} rx={2} fill="#B9C6C4" />
          <circle cx={24} cy={0} r={4.5} fill="#FFE7B0" />
          <circle cx={24} cy={0} r={8} fill="#FFC24C" opacity={0.25} />
          {showBeam && (
            <Beam
              originX={24}
              originY={0}
              deg={0}
              length={560}
              spread={9}
              frame={frame}
              strength={dim}
            />
          )}
        </g>
      )}
    </g>
  );

  const layingBody = (
    <g transform={`translate(-6,${-14}) rotate(-84)`}>
      {body}
      <path
        d="M-24 -6 C-24 -46 10 -52 24 -34 C30 -24 30 -6 24 2 L-20 2 Z"
        fill="url(#sv-blanket)"
        opacity={0.95}
      />
      <path d="M-18 -34 L14 -34 M-20 -24 L18 -24 M-16 -14 L16 -14" stroke="#7E9AA0" strokeWidth={1.6} opacity={0.25} />
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) scale(${scale * facing},${scale})`}>
      <defs>
        <filter id="sv-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <linearGradient id="sv-beam-far" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFD48A" stopOpacity={0.32} />
          <stop offset="45%" stopColor="#FFC46A" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#FFB35C" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="sv-beam-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF0C8" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#FFF0C8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="sv-jacket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#587C80" />
          <stop offset="55%" stopColor="#3D585E" />
          <stop offset="100%" stopColor="#233439" />
        </linearGradient>
        <linearGradient id="sv-arm" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4E6B70" />
          <stop offset="100%" stopColor="#2C3D42" />
        </linearGradient>
        <linearGradient id="sv-hood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C6D6C" />
          <stop offset="100%" stopColor="#263639" />
        </linearGradient>
        <linearGradient id="sv-pack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#42544F" />
          <stop offset="100%" stopColor="#1E2A29" />
        </linearGradient>
        <linearGradient id="sv-blanket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5C7C80" />
          <stop offset="100%" stopColor="#22343A" />
        </linearGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx={2} cy={0} rx={laying ? 62 : 30} ry={laying ? 8 : 5} fill="#000" opacity={0.45} />

      {laying ? layingBody : body}

      {/* hauling: pallet of water bottles */}
      {pose === "hauling" && (
        <g transform={`translate(26,${-52 + bob}) rotate(${lean * 0.3})`}>
          <rect x={-14} y={10} width={44} height={7} rx={2} fill="#6A5236" />
          <rect x={-12} y={2} width={40} height={9} rx={2} fill="#7B5F3E" />
          <g>
            <rect x={-9} y={-12} width={11} height={16} rx={3} fill="#9CC7CE" opacity={0.9} />
            <rect x={2} y={-12} width={11} height={16} rx={3} fill="#8FBAC2" opacity={0.9} />
            <rect x={13} y={-12} width={11} height={16} rx={3} fill="#9CC7CE" opacity={0.85} />
            <rect x={-9} y={-6} width={11} height={4} rx={2} fill="#E8F4F6" opacity={0.5} />
          </g>
        </g>
      )}

      {/* shivering: thermal wrap */}
      {pose === "shivering" && (
        <g transform={`translate(0,${-46 + tremble})`}>
          <path d="M-27 -12 C-27 -30 18 -33 25 -12 L23 3 L-23 3 Z" fill="#45666D" opacity={0.9} />
          <path d="M-18 -24 L-14 2 M-6 -28 L-4 2 M6 -28 L8 2 M16 -25 L18 2" stroke="#6E939A" strokeWidth={1.8} opacity={0.35} />
          <path d="M-23 3 L23 3" stroke="#8FB4B8" strokeWidth={2} opacity={0.25} />
        </g>
      )}

      {/* icicle breath on week 2 */}
      {(pose === "shivering" || pose === "sleeping") && (
        <BreathPuffs mouthX={laying ? 22 : 12} mouthY={laying ? -30 : -88} frame={frame} amount={laying ? 0.6 : 1} />
      )}

      {/* frozen sparkle-free stillness marker */}
      {pose === "frozen" && (
        <circle cx={2} cy={-150} r={2} fill="#F2C07A" opacity={0.5} />
      )}

      {/* ground contact dust when walking */}
      {walking &&
        [0, 1, 2].map((i) => {
          const p = ((frame * 1.4 + i * 12) % 36) / 36;
          return (
            <circle
              key={i}
              cx={-8 - p * 16}
              cy={-2 - p * 4}
              r={2 + p * 3}
              fill="#7F9490"
              opacity={(1 - p) * 0.16}
            />
          );
        })}
    </g>
  );
};
