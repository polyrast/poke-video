import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { CUE, FPS, appearAt } from "../data/timeline";

const STARS = new Array(80).fill(0).map((_, i) => ({
  x: random(`isx${i}`) * 1080,
  y: random(`isy${i}`) * 1200,
  r: 0.7 + random(`isr${i}`) * 2,
  a: 0.2 + random(`isa${i}`) * 0.65,
}));

const SKYLINE = new Array(22).fill(0).map((_, i) => {
  const w = 40 + random(`bw${i}`) * 70;
  return {
    x: -40 + i * 54,
    w,
    h: 120 + random(`bh${i}`) * 380,
    lit: random(`bl${i}`) > 0.45,
  };
});

const CityBackdrop: React.FC<{ dim: number }> = ({ dim }) => (
  <g opacity={0.9 - dim * 0.4}>
    {STARS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#dff5ff" opacity={s.a * 0.8} />
    ))}
            <circle cx={938} cy={318} r={110} fill="url(#moonGlow)" opacity={0.4} />
    <circle cx={938} cy={318} r={28} fill="url(#moonGrad)" opacity={0.7} />
    {SKYLINE.map((b, i) => (
      <g key={i}>
        <rect
          x={b.x}
          y={1560 - b.h}
          width={b.w}
          height={b.h}
          fill="#070f18"
          stroke="#12222e"
          strokeWidth={1.2}
        />
        {new Array(Math.max(3, Math.floor(b.h / 46))).fill(0).map((_, k) => (
          <rect
            key={k}
            x={b.x + 8 + (k % 3) * 16}
            y={1568 - b.h + Math.floor(k / 3) * 42}
            width={7}
            height={9}
            fill={b.lit && random(`iw${i}-${k}`) > 0.4 ? "#ffd79a" : "#0d1a24"}
            opacity={0.55}
          />
        ))}
      </g>
    ))}
    <rect x={0} y={1400} width={1080} height={520} fill="url(#fadeBottom)" opacity={0.9} />
    <ellipse cx={540} cy={1440} rx={620} ry={120} fill="#2a6a86" opacity={0.16} filter="url(#softBlur)" />
  </g>
);

const MemoCard: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const p = spring({
    frame: frame - 26,
    fps: FPS,
    durationInFrames: 34,
    config: { damping: 18, stiffness: 90, mass: 0.8 },
  });
  const out = interpolate(t, [CUE.budget - 0.5, CUE.budget], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (p <= 0.001 || out <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 1010,
        width: 620,
        transform: `translate(-50%, ${(1 - p) * 120}px) rotate(${-4 + (1 - p) * 6}deg)`,
        opacity: p * out,
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 18,
          background: "linear-gradient(168deg, #e9eef2 0%, #cfd8de 100%)",
          padding: "30px 34px 26px",
          boxShadow: "0 34px 70px rgba(0,0,0,0.62), 0 2px 0 rgba(255,255,255,0.5) inset",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: C.fontUi,
            fontWeight: 800,
            fontSize: 17,
            letterSpacing: 3,
            color: "#3f4b55",
          }}
        >
          <span>CDC // INTERNAL MEMO</span>
          <span style={{ color: C.coral }}>EYES ONLY</span>
        </div>
        <div
          style={{
            height: 2,
            background: "#3f4b55",
            opacity: 0.35,
            margin: "14px 0 18px",
          }}
        />
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              height: 12,
              marginBottom: 12,
              borderRadius: 3,
              background: "#5c6a74",
              opacity: 0.28 + i * 0.05,
              width: `${[100, 92, 96, 62][i]}%`,
            }}
          />
        ))}
        <div
          style={{
            marginTop: 20,
            fontFamily: C.fontUi,
            fontWeight: 900,
            fontSize: 15,
            letterSpacing: 2.4,
            color: "#2b3742",
            opacity: 0.75,
          }}
        >
          SHELTER-IN-PLACE WINDOW: 100 DAYS
        </div>
        <div
          style={{
            position: "absolute",
            right: -18,
            bottom: -22,
            transform: "rotate(-8deg)",
            border: `4px solid ${C.coral}`,
            borderRadius: 8,
            color: C.coral,
            fontFamily: C.fontDisplay,
            fontSize: 40,
            letterSpacing: 4,
            padding: "4px 16px",
            opacity: 0.85,
            background: "rgba(255,255,255,0.1)",
          }}
        >
          LEAKED
        </div>
      </div>
    </div>
  );
};

export const Intro: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(t, [CUE.budget - 0.6, CUE.budget - 0.1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (out <= 0) return null;
  const titleIn = appearAt(frame, 0.35, { durInFrames: 30 });
  const kickerIn = appearAt(frame, 0.12, { durInFrames: 24 });
  const badgeIn = appearAt(frame, 2.5, { durInFrames: 26 });
  const zoom = spring({ frame, fps, durationInFrames: 200, config: { damping: 200 }, from: 1.06, to: 1.0 });

  return (
    <AbsoluteFill style={{ opacity: out, transform: `scale(${zoom})`, background: "#04070c" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={0} y={0} width={1080} height={1920} fill="url(#skyGrad)" />
        <CityBackdrop dim={0} />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 168,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        <div
          style={{
            fontFamily: C.fontUi,
            fontWeight: 900,
            fontSize: 22,
            letterSpacing: 7,
            color: C.mint,
            opacity: kickerIn,
            transform: `translateY(${(1 - kickerIn) * 20}px)`,
          }}
        >
          CLASSIFIED LEAK
        </div>
        <div
          style={{
            fontFamily: C.fontDisplay,
            fontSize: 96,
            lineHeight: 0.98,
            letterSpacing: 1,
            color: "#ffffff",
            textAlign: "center",
            textTransform: "uppercase",
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 30}px)`,
            textShadow: "0 18px 40px rgba(0,0,0,0.8)",
            marginTop: 8,
          }}
        >
          You have
        </div>
        <div
          style={{
            fontFamily: C.fontDisplay,
            fontSize: 210,
            lineHeight: 0.9,
            letterSpacing: 1,
            color: C.mint,
            textAlign: "center",
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 30}px) scale(${0.94 + titleIn * 0.06})`,
            textShadow: `0 0 60px rgba(72,229,182,0.45), 0 18px 40px rgba(0,0,0,0.8)`,
          }}
        >
          100 DAYS
        </div>
        <div
          style={{
            marginTop: 2,
            padding: "12px 30px",
            borderRadius: 999,
            border: `2px solid ${C.mint}88`,
            background: "rgba(9,26,32,0.75)",
            fontFamily: C.fontUi,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.9)",
            opacity: badgeIn,
            transform: `translateY(${(1 - badgeIn) * 18}px)`,
          }}
        >
          BEFORE THE OUTBREAK ARRIVES
        </div>
      </div>

      <MemoCard t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ BUDGET BEAT -- */

export const BudgetBeat: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const inP = appearAt(frame, CUE.budget, { durInFrames: 34 });
  const outP = interpolate(t, [CUE.rule - 0.45, CUE.rule], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (inP <= 0.001 || outP <= 0) return null;
  const count = interpolate(t, [CUE.budget + 0.1, CUE.budget + 1.35], [0, 750000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shown = "$" + Math.round(count).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const ring = 0.5 + 0.5 * Math.sin(frame / 14);

  return (
    <AbsoluteFill style={{ opacity: outP }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="budgetGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.mint} stopOpacity="0.3" />
            <stop offset="70%" stopColor={C.mint} stopOpacity="0.03" />
            <stop offset="100%" stopColor={C.mint} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={540} cy={860} r={520} fill="url(#budgetGlow)" opacity={0.5 + ring * 0.5} />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={540}
            cy={860}
            r={250 + i * 90 + ring * 14}
            fill="none"
            stroke={C.mint}
            strokeWidth={1.4}
            opacity={0.14 - i * 0.03}
          />
        ))}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 600,
          width: "100%",
          textAlign: "center",
          opacity: inP,
          transform: `translateY(${(1 - inP) * 40}px) scale(${0.92 + inP * 0.08})`,
        }}
      >
        <div
          style={{
            fontFamily: C.fontUi,
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: 8,
            color: "rgba(72,229,182,0.9)",
          }}
        >
          YOUR BUDGET
        </div>
        <div
          style={{
            fontFamily: C.fontDisplay,
            fontSize: 168,
            lineHeight: 1,
            color: C.mint,
            letterSpacing: 1,
            textShadow: `0 0 70px rgba(72,229,182,0.5), 0 20px 40px rgba(0,0,0,0.8)`,
            marginTop: 10,
          }}
        >
          {shown}
        </div>
        <div
          style={{
            margin: "20px auto 0",
            width: 520,
            height: 10,
            borderRadius: 10,
            background: "rgba(255,255,255,0.12)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${(count / 750000) * 100}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${C.mintDeep}, ${C.mint})`,
              boxShadow: `0 0 20px ${C.mint}`,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: C.fontUi,
            fontWeight: 800,
            fontSize: 19,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.45)",
          }}
        >
          EVERY DOLLAR MUST BUY SILENCE
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- RULE BEAT -- */

export const RuleBeat: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const inP = appearAt(frame, CUE.rule, { durInFrames: 30 });
  const outP = interpolate(t, [CUE.day1 - 0.4, CUE.day1 - 0.02], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (inP <= 0.001 || outP <= 0) return null;

  const fiftyP = appearAt(frame, CUE.fifty - 0.2, { durInFrames: 26, damping: 14 });
  const rings = [0, 1, 2, 3, 4];

  return (
    <AbsoluteFill style={{ opacity: outP, background: "#04070b" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={0} y={0} width={1080} height={1920} fill="url(#skyGrad)" />
        <rect x={0} y={0} width={1080} height={1920} fill="#02060a" opacity={0.45} />

        {/* pulsing sound rings from the street */}
        <g opacity={inP}>
          {rings.map((i) => {
            const p = ((frame / 60 + i / rings.length) % 1);
            return (
              <circle
                key={i}
                cx={620}
                cy={900}
                r={80 + p * 470}
                fill="none"
                stroke={C.coral}
                strokeWidth={2.4}
                opacity={(1 - p) * 0.28}
              />
            );
          })}
          <ellipse cx={620} cy={900} rx={170} ry={44} fill={C.coral} opacity={0.09} filter="url(#softBlur)" />
        </g>

        {/* street + perimeter wall silhouette */}
        <g opacity={inP}>
          <rect x={0} y={1180} width={1080} height={320} fill="#070d11" />
          <rect x={0} y={1268} width={1080} height={232} fill="#243440" stroke="#071016" strokeWidth={2.4} />
          <rect x={0} y={1258} width={1080} height={14} fill="#31424f" />
          {new Array(11).fill(0).map((_, i) => (
            <line key={i} x1={i * 100} y1={1268} x2={i * 100} y2={1500} stroke="#0a151b" strokeWidth={2.4} opacity={0.6} />
          ))}
          {[110, 320, 760, 960].map((px, i) => (
            <rect key={i} x={px} y={1248} width={22} height={252} fill="#3a4b57" />
          ))}
          <rect x={0} y={1268} width={1080} height={26} fill="#bfe9ff" opacity={0.06} />
        </g>

        {/* infected silhouettes behind the wall, heads turning to the sound */}
        <g opacity={inP * 0.96}>
          {[
            { x: 268, s: 1.15 },
            { x: 452, s: 1.32 },
            { x: 646, s: 1.05 },
            { x: 848, s: 1.24 },
          ].map((z, i) => {
            const turnP = Math.max(0, Math.min(1, (t - CUE.sound - i * 0.16) / 0.5));
            return (
              <g key={i} transform={`translate(${z.x} 1276) scale(${z.s})`}>
                <path
                  d="M-22 -118 C -40 -110, -46 -86, -40 -70"
                  stroke="#05090d"
                  strokeWidth={13}
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M22 -118 C 40 -110, 46 -86, 40 -70"
                  stroke="#05090d"
                  strokeWidth={13}
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M-36 -96 C -38 -52, -30 -10, -22 6 L22 6 C 30 -10, 38 -52, 36 -96 Z"
                  fill="#05090d"
                  stroke="#254150"
                  strokeWidth={1.7}
                />
                <circle cx={0} cy={-124} r={24} fill="#05090d" stroke="#254150" strokeWidth={1.7} />
                <g transform={`translate(${turnP * 7} -126)`}>
                  <circle cx={-8} cy={0} r={3.4} fill={C.coral} opacity={0.2 + turnP * 0.8} />
                  <circle cx={8} cy={0} r={3.4} fill={C.coral} opacity={0.2 + turnP * 0.8} />
                </g>
              </g>
            );
          })}
        </g>

        {/* the 50 dB line */}
        <g opacity={fiftyP}>
          <line
            x1={230}
            y1={800}
            x2={1010}
            y2={800}
            stroke={C.coral}
            strokeWidth={3}
            strokeDasharray="16 12"
            opacity={0.85}
          />
          <circle cx={230} cy={800} r={7} fill={C.coral} />
          <rect x={610} y={760} width={300} height={82} rx={18} fill="rgba(6,12,18,0.92)" stroke={`${C.coral}aa`} strokeWidth={2} />
          <text
            x={760}
            y={818}
            textAnchor="middle"
            fill={C.coral}
            fontFamily={C.fontDisplay}
            fontSize={52}
            letterSpacing={2}
          >
            50 dB = DEATH
          </text>
        </g>

        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 240,
          width: "100%",
          textAlign: "center",
          opacity: inP,
          transform: `translateY(${(1 - inP) * 30}px)`,
        }}
      >
        <div
          style={{
            fontFamily: C.fontUi,
            fontWeight: 900,
            fontSize: 22,
            letterSpacing: 8,
            color: C.coralSoft,
          }}
        >
          THE ONLY RULE
        </div>
        <div
          style={{
            fontFamily: C.fontDisplay,
            fontSize: 118,
            lineHeight: 0.95,
            color: "#fff",
            textTransform: "uppercase",
            marginTop: 10,
            textShadow: "0 20px 50px rgba(0,0,0,0.9)",
          }}
        >
          They hunt
          <br />
          by <span style={{ color: C.coral }}>sound</span>
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: C.fontUi,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 3,
            color: "rgba(255,255,255,0.5)",
          }}
        >
          NOT BY SIGHT · ANYTHING LOUDER THAN 50 dB
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const introFps = FPS;
