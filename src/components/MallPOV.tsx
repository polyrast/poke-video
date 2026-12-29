import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CUE, FPS, clamp } from "../data/mallTimeline";

const grain = (frame: number) => {
  const s = Math.sin(frame * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

const Shake: React.FC<{ f0: number; len?: number; amp?: number; children: React.ReactNode }> = ({
  f0,
  len = 3,
  amp = 10,
  children,
}) => {
  const frame = useCurrentFrame();
  const on = frame >= f0 && frame < f0 + len;
  const k = on ? (frame - f0 + 1) / len : 0;
  const dx = on ? Math.sin((frame - f0) * 9.1) * amp * k : 0;
  const dy = on ? Math.cos((frame - f0) * 7.7) * amp * 0.7 * k : 0;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)`, willChange: "transform" }}>{children}</div>;
};

const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.14 }) => {
  const frame = useCurrentFrame();
  const g = grain(frame);
  return (
    <div
      style={{
        position: "absolute",
        inset: -40,
        opacity,
        pointerEvents: "none",
        mixBlendMode: "overlay",
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\")",
        transform: `translate(${g * 24 - 12}px, ${((g * 977) % 1) * 24 - 12}px)`,
      }}
    />
  );
};

const Vignette: React.FC<{ color?: string; strength?: number }> = ({ color = "0,0,0", strength = 0.85 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse at 50% 52%, rgba(${color},0) 34%, rgba(${color},${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/* ------------------------------------------------------------------ */
/* POV 1 — fitting room curtain, night 14                              */
/* ------------------------------------------------------------------ */
export const POV_FittingRoom: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const sway = Math.sin(t * 0.9) * 6;
  const flicker = 0.55 + Math.abs(Math.sin(frame * 0.7) * Math.sin(frame * 0.13)) * 0.45;
  const drop = Math.sin(frame * 1.9) > 0.86 ? 0.25 : 0; // low battery stutter
  const beam = Math.max(0.12, flicker - drop);
  const jitter = Math.sin(frame * 11.3) * 0.6;

  return (
    <div style={{ position: "absolute", inset: 0, background: "#04080A", overflow: "hidden" }}>
      {/* corridor beyond the curtain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${sway}px, ${Math.sin(t * 0.6) * 4}px) scale(1.04)`,
        }}
      >
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <defs>
            <radialGradient id="pv-corridor" cx="0.5" cy="0.46" r="0.55">
              <stop offset="0%" stopColor="#1B2C2E" />
              <stop offset="55%" stopColor="#0B1518" />
              <stop offset="100%" stopColor="#03070A" />
            </radialGradient>
            <linearGradient id="pv-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#28383A" stopOpacity={0.85} />
              <stop offset="60%" stopColor="#0D1719" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#050B0D" />
            </linearGradient>
            <linearGradient id="pv-curtain" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0A1416" />
              <stop offset="45%" stopColor="#1D2D31" />
              <stop offset="100%" stopColor="#0A1214" />
            </linearGradient>
            <radialGradient id="pv-beam" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFDDA6" stopOpacity={0.95} />
              <stop offset="45%" stopColor="#F2AE56" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#F2AE56" stopOpacity={0} />
            </radialGradient>
            <filter id="pv-blur">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <linearGradient id="pv-door" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3A5050" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#0B1416" stopOpacity={0.1} />
            </linearGradient>
          </defs>

          <rect width={1080} height={1920} fill="url(#pv-corridor)" />

          {/* corridor walls in perspective */}
          <path d="M150 300 L930 300 L830 620 L250 620 Z" fill="#0A1417" />
          <path d="M60 1920 L1020 1920 L860 700 L220 700 Z" fill="url(#pv-floor)" />
          {/* ceiling */}
          <path d="M150 300 L930 300 L1000 120 L80 120 Z" fill="#080F12" />
          {/* ceiling light panels, dead */}
          {[
            [430, 250, 220, 34],
            [452, 186, 176, 26],
          ].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx={4} fill="#101B1E" />
              <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill="#172629" opacity={0.7} />
            </g>
          ))}
          {/* floor tile lines */}
          <g stroke="#4A6668" strokeWidth={1.4} opacity={0.16}>
            <line x1={220} y1={700} x2={60} y2={1920} />
            <line x1={420} y1={700} x2={330} y2={1920} />
            <line x1={540} y1={700} x2={540} y2={1920} />
            <line x1={660} y1={700} x2={750} y2={1920} />
            <line x1={860} y1={700} x2={1020} y2={1920} />
            {[760, 860, 1000, 1180, 1420, 1720].map((y, i) => (
              <line key={i} x1={260 - i * 12} y1={y} x2={840 + i * 14} y2={y} />
            ))}
          </g>

          {/* shop doorways on the left */}
          {[
            [240, 760, 120, 260],
            [180, 1050, 170, 300],
          ].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill="url(#pv-door)" opacity={0.8} />
              <rect x={x} y={y} width={w} height={4} fill="#6F8A88" opacity={0.18} />
            </g>
          ))}

          {/* flashlight pool on the floor */}
          <g opacity={beam}>
            <g filter="url(#pv-blur)">
              <polygon points="470,1180 620,1180 900,1820 220,1820" fill="url(#pv-beam)" opacity={0.4} />
              <ellipse cx={540} cy={1560} rx={330} ry={220} fill="url(#pv-beam)" opacity={0.42} />
            </g>
            {/* dust motes */}
            {Array.from({ length: 26 }, (_, i) => {
              const r = Math.abs(Math.sin(i * 41.2)) % 1;
              const r2 = Math.abs(Math.cos(i * 17.4)) % 1;
              const px = 300 + r * 480 + Math.sin(t * 0.8 + i) * 14;
              const py = 900 + r2 * 700 - ((t * 26 + r * 400) % 700);
              return <circle key={i} cx={px} cy={py} r={1.4 + r2 * 2.6} fill="#FFF3D6" opacity={0.16 + r2 * 0.34} />;
            })}
          </g>

          {/* a shape at the end of the corridor, barely there */}
          <g opacity={0.5 + Math.sin(t * 0.7) * 0.06}>
            <ellipse cx={540} cy={1000} rx={46} ry={16} fill="#000" opacity={0.5} />
            <path d="M516 995 C512 960 566 956 566 995 Z" fill="#0A1214" />
            <path d="M524 940 C524 924 552 924 552 940 Z" fill="#0B1315" />
          </g>

          {/* curtain: two heavy panels with a ripped gap */}
          <g>
            <path
              d="M0 60 C120 120 150 300 120 560 C96 780 150 1080 110 1400 C82 1640 130 1800 90 1920 L0 1920 Z"
              fill="url(#pv-curtain)"
            />
            <path
              d="M1080 40 C960 140 940 380 968 620 C992 860 930 1120 972 1420 C1000 1660 950 1800 990 1920 L1080 1920 Z"
              fill="url(#pv-curtain)"
            />
            {/* fabric folds */}
            <g stroke="#58787C" strokeWidth={2.6} opacity={0.3} fill="none">
              <path d="M40 100 C70 420 44 780 66 1200 C80 1520 58 1740 72 1920" />
              <path d="M150 120 C176 460 146 800 168 1220" />
              <path d="M1020 120 C996 420 1024 760 1002 1180 C988 1480 1010 1720 996 1920" />
              <path d="M930 160 C906 470 936 820 914 1240" />
            </g>
            {/* rim light on the inner curtain edges */}
            <path d="M120 560 C96 780 150 1080 110 1400 C82 1640 130 1800 90 1920" stroke="#8FB2B4" strokeWidth={6} opacity={0.16} fill="none" />
            <path d="M968 620 C992 860 930 1120 972 1420 C1000 1660 950 1800 990 1920" stroke="#8FB2B4" strokeWidth={6} opacity={0.13} fill="none" />
            {/* mounting rail */}
            <rect x={0} y={52} width={1080} height={14} fill="#22343A" />
            <rect x={0} y={52} width={1080} height={4} fill="#516B70" opacity={0.4} />
            {/* curtain hooks */}
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x={40 + i * 92} y={44} width={8} height={26} rx={2} fill="#31474C" />
            ))}
          </g>

          {/* flashlight body held by the viewer, bottom center */}
          <g transform={`translate(540, ${1760 + jitter})`}>
            <ellipse cx={0} cy={120} rx={190} ry={60} fill="#000" opacity={0.55} />
            <rect x={-34} y={-40} width={68} height={150} rx={18} fill="#2B3C40" />
            <rect x={-26} y={-52} width={52} height={26} rx={8} fill="#405458" />
            <rect x={-30} y={-70} width={60} height={22} rx={7} fill="#9FB1B0" opacity={0.7} />
            <circle cx={0} cy={-78} r={16} fill="#FFE7B2" opacity={0.8 * beam} />
            <circle cx={0} cy={-78} r={40} fill="#FFD79A" opacity={0.16 * beam} />
            {/* hands */}
            <path d="M-40 40 C-96 54 -120 110 -96 150 L-40 150 Z" fill="#2B3A3A" />
            <path d="M40 40 C96 54 120 110 96 150 L40 150 Z" fill="#263434" />
          </g>
        </svg>
      </div>

      {/* in-world sleep readout */}
      <div
        style={{
          position: "absolute",
          left: 54,
          top: 650,
          padding: "12px 16px 13px",
          borderRadius: 14,
          background: "rgba(10,18,20,0.62)",
          border: "1px solid rgba(150,200,200,0.18)",
          boxShadow: "0 14px 40px rgba(0,0,0,0.5)",
          transform: `translate(${Math.sin(frame * 5.7) * 1.6}px, ${Math.cos(frame * 4.3) * 1.2}px)`,
        }}
      >
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 2.6, color: "rgba(200,226,226,0.55)" }}>
          SLEEP
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontFamily: "Anton, Inter, sans-serif", fontSize: 34, color: "#FF6157", lineHeight: 1.1 }}>4.2</span>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 600, color: "rgba(200,226,226,0.5)" }}>HRS</span>
        </div>
      </div>

      {/* low battery warning */}
      <div style={{ position: "absolute", right: 54, top: 652, display: "flex", alignItems: "center", gap: 8, opacity: Math.floor(frame / 12) % 2 === 0 ? 1 : 0.35 }}>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: "#FF6157", boxShadow: "0 0 12px #FF6157" }} />
        <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 800, letterSpacing: 2.4, color: "#FFB3AD" }}>LOW BATTERY</span>
      </div>

      <Vignette strength={0.92} />
      <Grain opacity={0.18} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* POV 2 — looking down into the atrium, day 29 climax                 */
/* ------------------------------------------------------------------ */
export const POV_AtriumBeam: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const hitFrame = Math.round(CUE.red * 30);

  const sweep = interpolate(t, [CUE.beam, CUE.security, CUE.security + 1.1], [-30, 30, 11], clamp);
  const lock = interpolate(t, [CUE.security + 0.2, CUE.security + 1.4], [0, 1], clamp);
  const zoom = interpolate(frame, [Math.round(CUE.security * 30), Math.round(CUE.security * 30) + 70], [1, 1.12], clamp);
  const breathe = Math.sin(t * 1.7) * 0.004;

  const ledOn = frame >= hitFrame;
  const ledPulse = ledOn ? interpolate(frame, [hitFrame, hitFrame + 3, hitFrame + 30], [1.8, 1, 0.4], clamp) : 0;
  const redWash = interpolate(frame, [hitFrame - 4, hitFrame + 4, hitFrame + 40], [0, 1, 0.3], clamp);
  const blink = Math.floor(frame / 8) % 2 === 0 || frame > hitFrame + 18;

  // beam pool travels left to right with the sweep
  const poolX = 540 + sweep * 11;
  const poolY = 1010 - Math.abs(sweep) * 1.2;

  return (
    <div style={{ position: "absolute", inset: 0, background: "#04070A", overflow: "hidden" }}>
      <Shake f0={hitFrame} len={3} amp={13}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${zoom + breathe})`,
            transformOrigin: "56% 52%",
          }}
        >
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id="pa-floor" cx="0.55" cy="0.45" r="0.75">
                <stop offset="0%" stopColor="#2E4144" />
                <stop offset="42%" stopColor="#182528" />
                <stop offset="100%" stopColor="#060C0F" />
              </radialGradient>
              <linearGradient id="pa-cone" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFF0CC" stopOpacity={0.34} />
                <stop offset="45%" stopColor="#FFCF86" stopOpacity={0.17} />
                <stop offset="100%" stopColor="#F5B45C" stopOpacity={0} />
              </linearGradient>
              <radialGradient id="pa-spot" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#FFE2AD" stopOpacity={0.5} />
                <stop offset="55%" stopColor="#F5B45C" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#F5B45C" stopOpacity={0} />
              </radialGradient>
              <radialGradient id="pa-red" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#FF5546" stopOpacity={0.9} />
                <stop offset="30%" stopColor="#FF5546" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#FF5546" stopOpacity={0} />
              </radialGradient>
              <linearGradient id="pa-desk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#63757A" />
                <stop offset="45%" stopColor="#3A4B50" />
                <stop offset="100%" stopColor="#162226" />
              </linearGradient>
              <linearGradient id="pa-esc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3E5257" />
                <stop offset="100%" stopColor="#0D1619" />
              </linearGradient>
              <linearGradient id="pa-esc2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#33474C" />
                <stop offset="100%" stopColor="#0A1215" />
              </linearGradient>
              <linearGradient id="pa-rail" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93A8AA" />
                <stop offset="100%" stopColor="#1D2B30" />
              </linearGradient>
              <linearGradient id="pa-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1417" />
                <stop offset="100%" stopColor="#111E22" />
              </linearGradient>
              <radialGradient id="pa-shadow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#000" stopOpacity={0.42} />
                <stop offset="70%" stopColor="#000" stopOpacity={0.14} />
                <stop offset="100%" stopColor="#000" stopOpacity={0} />
              </radialGradient>
              <radialGradient id="pa-skylight" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#9FD0DA" stopOpacity={0.16} />
                <stop offset="100%" stopColor="#9FD0DA" stopOpacity={0} />
              </radialGradient>
            </defs>

            <rect width={1080} height={1920} fill="#05090C" />
            {/* opposite storefronts at the top of the view */}
            <rect x={0} y={0} width={1080} height={300} fill="url(#pa-wall)" />
            <g opacity={0.5}>
              {[60, 300, 700, 920].map((sx, i) => (
                <g key={sx}>
                  <rect x={sx} y={90} width={140} height={170} rx={4} fill="#0A1418" stroke="#24383D" strokeWidth={2} />
                  <rect x={sx + 10} y={104} width={120} height={6} rx={3} fill="#4B6A6A" opacity={0.5} />
                  <rect x={sx + 20} y={150} width={70} height={4} rx={2} fill="#3C565C" opacity={0.4} />
                  <rect x={sx + 20} y={166} width={90} height={4} rx={2} fill="#3C565C" opacity={0.3} />
                </g>
              ))}
            </g>
            <rect x={0} y={286} width={1080} height={16} fill="#1A262B" />
            <rect x={0} y={286} width={1080} height={3} fill="#7E9A9A" opacity={0.25} />

            {/* atrium floor, seen from the second-floor railing */}
            <path d="M-120 300 L1200 300 L1440 1920 L-360 1920 Z" fill="url(#pa-floor)" />
            {/* skylight reflection far below */}
            <ellipse cx={560} cy={470} rx={340} ry={120} fill="url(#pa-skylight)" />

            {/* tile grid */}
            <g stroke="#93B2B2" strokeWidth={1.5} opacity={0.16}>
              {Array.from({ length: 17 }, (_, i) => {
                const xTop = -60 + i * 74;
                const xBot = -420 + i * 116;
                return <line key={`v${i}`} x1={xTop} y1={300} x2={xBot} y2={1920} />;
              })}
              {Array.from({ length: 13 }, (_, i) => {
                const p = i / 12;
                const y = 310 + Math.pow(p, 1.55) * 1580;
                return <line key={`h${i}`} x1={-200} y1={y} x2={1280} y2={y} opacity={0.75} />;
              })}
            </g>
            {/* tiled border strip in the middle of the floor */}
            <path d="M300 700 L780 700 L700 1020 L380 1020 Z" fill="none" stroke="#8FB0AE" strokeWidth={2} opacity={0.12} />

            {/* dead escalators, wide, running away from camera */}
            <g>
              {/* wells */}
              <path d="M120 1920 L468 640 L604 640 L336 1920 Z" fill="url(#pa-esc2)" opacity={0.92} />
              <path d="M760 1920 L800 660 L920 660 L1020 1920 Z" fill="url(#pa-esc)" opacity={0.7} />
              {/* glass balustrades */}
              <path d="M92 1920 L446 626 L470 640 L120 1920 Z" fill="#A8C6CA" opacity={0.08} />
              <path d="M330 1920 L592 626 L612 640 L350 1920 Z" fill="#A8C6CA" opacity={0.07} />
              <path d="M744 1920 L786 646 L800 660 L762 1920 Z" fill="#A8C6CA" opacity={0.06} />
              <path d="M1020 1920 L914 646 L926 660 L1046 1920 Z" fill="#A8C6CA" opacity={0.05} />
              {/* crisp handrails */}
              <path d="M116 1920 L466 640" stroke="#C9E0E2" strokeWidth={5} opacity={0.32} />
              <path d="M334 1920 L600 640" stroke="#C9E0E2" strokeWidth={4} opacity={0.16} />
              <path d="M762 1920 L798 660" stroke="#C9E0E2" strokeWidth={4} opacity={0.15} />
              <path d="M1020 1920 L920 660" stroke="#C9E0E2" strokeWidth={3} opacity={0.1} />
              {/* fine step texture on the left well, denser as it recedes */}
              {Array.from({ length: 30 }, (_, i) => {
                const p = i / 29;
                const y = 1900 - Math.pow(p, 1.35) * 1230;
                const k = (1920 - y) / 1280;
                const xL = 120 + (468 - 120) * k;
                const xR = 336 + (604 - 336) * k;
                return <rect key={`l${i}`} x={xL + 8} y={y} width={xR - xL - 16} height={3} rx={1} fill="#93AFB2" opacity={0.1} />;
              })}
              {Array.from({ length: 20 }, (_, i) => {
                const p = i / 19;
                const y = 1890 - Math.pow(p, 1.3) * 1180;
                const k = (1920 - y) / 1260;
                const xL = 762 + (800 - 762) * k;
                const xR = 1020 + (920 - 1020) * k;
                return <rect key={`r${i}`} x={xL + 8} y={y} width={xR - xL - 16} height={3} rx={1} fill="#93AFB2" opacity={0.07} />;
              })}
            </g>

            {/* atrium furniture */}
            <g opacity={0.9}>
              {/* round planter + bench, left */}
              <ellipse cx={238} cy={1218} rx={92} ry={40} fill="#000" opacity={0.4} />
              <ellipse cx={238} cy={1208} rx={84} ry={34} fill="#27383D" />
              <ellipse cx={238} cy={1202} rx={64} ry={24} fill="#1A282C" />
              <path d="M198 1194 q-14 -40 10 -52 q14 22 30 6 q16 26 2 44 Z" fill="#2C4A3C" opacity={0.65} />
              <path d="M214 1200 C218 1150 258 1146 262 1200" stroke="#3E5F50" strokeWidth={5} fill="none" opacity={0.55} />

              {/* information kiosk, right */}
              <ellipse cx={930} cy={1320} rx={70} ry={26} fill="#000" opacity={0.4} />
              <rect x={896} y={1258} width={68} height={56} rx={6} fill="#22343A" />
              <rect x={902} y={1264} width={56} height={18} rx={3} fill="#0C1619" />
              <rect x={902} y={1264} width={56} height={18} rx={3} fill="url(#pa-skylight)" opacity={0.6} />
              <rect x={912} y={1314} width={8} height={10} fill="#152226" />
              <rect x={940} y={1314} width={8} height={10} fill="#152226" />

              {/* twin benches, centre-left */}
              {[0, 1].map((i) => (
                <g key={i} transform={`translate(${330 + i * 240}, ${1390 + i * 34})`}>
                  <ellipse cx={44} cy={22} rx={54} ry={14} fill="#000" opacity={0.4} />
                  <rect x={0} y={0} width={88} height={22} rx={5} fill="#2F4247" />
                  <rect x={0} y={0} width={88} height={6} rx={3} fill="#506A6E" opacity={0.7} />
                  <rect x={8} y={20} width={8} height={12} fill="#162226" />
                  <rect x={72} y={20} width={8} height={12} fill="#162226" />
                </g>
              ))}
            </g>

            {/* debris on the floor */}
            <g opacity={0.55}>
              <path d="M250 1420 L340 1390 L370 1440 L286 1470 Z" fill="#0C1619" />
              <path d="M300 1380 L350 1368 L360 1390 L312 1404 Z" fill="#23343A" />
              <rect x={840} y={1280} width={80} height={16} rx={3} fill="#1D2B2F" transform="rotate(-14 840 1280)" />
              <ellipse cx={200} cy={1600} rx={90} ry={26} fill="#0B1417" />
              <ellipse cx={930} cy={1500} rx={70} ry={20} fill="#0A1215" />
              {/* upside-down trolley sign */}
              <g transform="rotate(-22 620 1560)">
                <rect x={560} y={1530} width={120} height={54} rx={4} fill="#1A282C" stroke="#324A4F" strokeWidth={2} />
                <rect x={572} y={1544} width={60} height={6} rx={3} fill="#7E9C9B" opacity={0.4} />
                <rect x={572} y={1558} width={84} height={5} rx={2.5} fill="#7E9C9B" opacity={0.25} />
              </g>
            </g>

            {/* security desk */}
            <g>
              <rect x={548} y={716} width={306} height={252} rx={14} fill="#0E1A1E" opacity={0.75} />
              <rect x={548} y={716} width={306} height={252} rx={14} fill="none" stroke="#2C4247" strokeWidth={2} opacity={0.6} />
              <text x={701} y={950} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={10} letterSpacing={3.5} fill="#9BB8B5" opacity={0.45}>SECURITY</text>
              <ellipse cx={706} cy={905} rx={250} ry={86} fill="url(#pa-shadow)" />
              {/* office chair tucked behind the desk */}
              <rect x={674} y={890} width={104} height={60} rx={18} fill="#101A1D" />
              <rect x={690} y={900} width={72} height={16} rx={8} fill="#22343A" />
              <rect x={652} y={918} width={148} height={10} rx={5} fill="#0B1316" />
              {/* low front face + legs */}
              <rect x={590} y={866} width={224} height={22} rx={5} fill="#1B282C" />
              <rect x={590} y={866} width={224} height={3} fill="#3A4E52" opacity={0.8} />
              <rect x={602} y={888} width={10} height={12} fill="#111B1F" />
              <rect x={792} y={888} width={10} height={12} fill="#111B1F" />

              {/* desk top, reached by the beam */}
              <rect x={576} y={742} width={250} height={128} rx={10} fill="url(#pa-desk)" />
              <rect x={576} y={742} width={250} height={3} fill="#C9DEDC" opacity={0.3} />
              <rect x={584} y={752} width={234} height={2} fill="#0A1215" opacity={0.5} />

              {/* monitor, keyboard, phone and papers, thin slabs from above */}
              <rect x={600} y={770} width={96} height={9} rx={3} fill="#22343A" />
              <rect x={602} y={772} width={92} height={5} rx={2} fill="#3F7F7C" opacity={0.75} />
              <rect x={708} y={770} width={58} height={7} rx={2} fill="#1C2B2F" />
              <rect x={708} y={783} width={58} height={2} fill="#0A1215" />
              <rect x={782} y={770} width={26} height={16} rx={3} fill="#0E1A1E" />
              <rect x={784} y={772} width={22} height={6} rx={2} fill="#2F5C5C" opacity={0.55} />
              <rect x={602} y={812} width={78} height={14} rx={2} fill="#101B1F" />
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} x={606 + k * 14} y={815} width={10} height={8} rx={1} fill="#2A3C41" />
              ))}
              <circle cx={742} cy={820} r={9} fill="#2A3B40" />
              <circle cx={742} cy={820} r={4} fill="#7C9494" opacity={0.4} />
              <rect x={602} y={838} width={40} height={18} rx={2} fill="#93A9A6" opacity={0.16} transform="rotate(9 602 838)" />

              {/* loose papers */}
              <rect x={608} y={884} width={46} height={30} rx={2} fill="#93A9A6" opacity={0.14} transform="rotate(12 608 884)" />
              <rect x={744} y={896} width={38} height={26} rx={2} fill="#93A9A6" opacity={0.1} transform="rotate(-16 744 896)" />

              {/* the backup camera, with its LED */}
              <g transform="translate(792,752)">
                <rect x={-20} y={-24} width={40} height={34} rx={6} fill="#31464C" />
                <rect x={-15} y={-20} width={30} height={9} rx={3} fill="#7D979A" opacity={0.45} />
                <circle cx={0} cy={-7} r={8} fill="#081012" stroke="#61797E" strokeWidth={2} />
                <circle cx={0} cy={-7} r={3} fill="#1E3A3F" />
                {ledOn && (
                  <g opacity={blink ? 1 : 0.45}>
                    <circle cx={11} cy={4} r={26 * ledPulse} fill="url(#pa-red)" />
                    <circle cx={11} cy={4} r={4.5} fill="#FF5C50" />
                    <circle cx={11} cy={4} r={1.8} fill="#FFD7D2" />
                  </g>
                )}
              </g>
            </g>

            {/* flashlight pool + cone sweeping the floor */}
            <g>
              <ellipse cx={poolX} cy={poolY} rx={300} ry={190} fill="url(#pa-spot)" opacity={0.42 + lock * 0.1} />
              <polygon
                points={`${540 + sweep * 2},1880 ${poolX - 360},${poolY - 210} ${poolX + 360},${poolY - 210}`}
                fill="url(#pa-cone)"
                opacity={0.55}
              />
              <ellipse cx={700} cy={830} rx={230} ry={130} fill="url(#pa-spot)" opacity={lock * 0.42} />
            </g>

            {/* dust motes */}
            {Array.from({ length: 38 }, (_, i) => {
              const r = Math.abs(Math.sin(i * 29.7)) % 1;
              const r2 = Math.abs(Math.cos(i * 13.1)) % 1;
              const px = 300 + r * 480 + Math.sin(t * 0.6 + i) * 22 + sweep * 8;
              const py = 500 + r2 * 1050 + ((t * 16 + r * 260) % 320);
              return <circle key={i} cx={px} cy={py} r={1.4 + r2 * 2.8} fill="#FFEFD0" opacity={0.08 + r2 * 0.26} />;
            })}

            {/* red wash across the atrium after the blink */}
            <ellipse cx={700} cy={850} rx={430} ry={320} fill="url(#pa-red)" opacity={redWash * 0.17} />

            {/* foreground railing of the second floor */}
            <g>
              <rect x={-40} y={1668} width={1160} height={30} rx={8} fill="url(#pa-rail)" />
              <rect x={-40} y={1698} width={1160} height={252} fill="#050B0E" />
              <rect x={-40} y={1698} width={1160} height={10} fill="#0A1519" />
              {Array.from({ length: 10 }, (_, i) => (
                <rect key={i} x={30 + i * 118} y={1708} width={9} height={180} rx={3} fill="#26383D" />
              ))}
              <rect x={-40} y={1860} width={1160} height={14} fill="#1B2A2F" />
              <rect x={-40} y={1860} width={1160} height={3} fill="#7E9698" opacity={0.25} />
            </g>
          </svg>

          {/* first-person forearms + flashlight */}
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <g transform={`translate(${540 + sweep * 1.2}, 1960) scale(1.3)`}>
              <ellipse cx={0} cy={120} rx={280} ry={70} fill="#000" opacity={0.55} />
              <path d="M-34 60 C-210 96 -280 260 -232 380 L-34 340 Z" fill="#22302F" />
              <path d="M34 60 C210 96 280 260 232 380 L34 340 Z" fill="#1B2827" />
              <rect x={-52} y={-80} width={104} height={230} rx={30} fill="#354A4E" />
              <rect x={-60} y={-108} width={120} height={38} rx={14} fill="#4E6468" />
              <rect x={-44} y={-140} width={88} height={34} rx={12} fill="#AFC0BE" opacity={0.85} />
              <circle cx={0} cy={-150} r={26} fill="#FFF1CF" opacity={0.95} />
              <circle cx={0} cy={-150} r={74} fill="#FFDCA2" opacity={0.2} />
              <path d="M-62 30 C-124 48 -140 120 -108 156 L-64 148 Z" fill="#2E3E3C" />
              <path d="M62 30 C124 48 140 120 108 156 L64 148 Z" fill="#273634" />
              <rect x={-70} y={-92} width={16} height={44} rx={6} fill="#22343A" />
            </g>
          </svg>
        </div>
      </Shake>

      {/* REC indicator */}
      <div style={{ position: "absolute", left: 54, top: 168, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: "#FF4A3D", boxShadow: "0 0 16px #FF4A3D", opacity: blink ? 1 : 0.45 }} />
        <span style={{ fontFamily: "Inter, sans-serif", fontSize: 16, fontWeight: 800, letterSpacing: 3, color: "rgba(240,240,240,0.8)" }}>
          REC
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          right: 54,
          top: 646,
          fontFamily: "Inter, sans-serif",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2.2,
          color: lock > 0.9 ? "#FFB0A8" : "rgba(200,226,226,0.45)",
          opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0.6,
        }}
      >
        CAM 04 · SECURITY DESK
      </div>

      {/* red vignette pulse on the hit */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 63% 47%, rgba(255,70,58,0) 32%, rgba(255,70,58,0.22) 100%)",
          opacity: interpolate(frame, [hitFrame - 3, hitFrame + 3, hitFrame + 34], [0, 1, 0.16], clamp),
          pointerEvents: "none",
        }}
      />

      <Vignette strength={0.86} />
      <Grain opacity={0.13} />
    </div>
  );
};

export const usePovFade = (start: number, len = 12) => {
  const frame = useCurrentFrame();
  return spring({ frame: frame - Math.round(start * FPS), durationInFrames: len, fps: FPS, config: { damping: 200 } });
};
