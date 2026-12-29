import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { CUE, FPS, appearAt, sec } from "../data/timeline";

const CROWD = new Array(84).fill(0).map((_, i) => {
  const depth = random(`cd${i}`);
  return {
    x: 40 + random(`cx${i}`) * 1000,
    y: 760 + depth * 700,
    s: 0.5 + (1 - depth * 0.55) * 0.9,
    ph: random(`cp${i}`) * 6.2,
  };
});

const FeedFigure: React.FC<{
  x: number;
  y: number;
  s: number;
  ph: number;
  turn: number;
  bright: number;
}> = ({ x, y, s, ph, turn, bright }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 30 + ph) * 1.8;
  const body = "#0c2b23";
  const glow = `rgba(120,255,205,${0.1 + bright * 0.35})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${turn * 3})`}>
      <ellipse cx={0} cy={1} rx={15} ry={3.6} fill="#02100b" opacity={0.75} />
      {/* legs */}
      <path
        d={`M-5 -14 L${-6 - sway * 0.6} -1 M5 -14 L${6 + sway * 0.6} -1`}
        stroke={body}
        strokeWidth={6.5}
        strokeLinecap="round"
        fill="none"
      />
      {/* torso */}
      <path
        d={`M-14 -52 C -16 -38, -13 -22, -11 -14 L11 -14 C 13 -22, 16 -38, 14 -52 Z`}
        fill={body}
        stroke={glow}
        strokeWidth={1.5}
      />
      {/* arms reaching */}
      <path
        d={`M-12 -48 C -22 -44, ${-28 + turn * 4} -34, ${-25 + turn * 8} -25`}
        stroke={body}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M12 -48 C 22 -44, ${28 - turn * 4} -34, ${25 - turn * 8} -25`}
        stroke={body}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      {/* head */}
      <circle cx={turn * 3} cy={-62} r={9} fill={body} stroke={glow} strokeWidth={1.4} />
      <circle cx={-3 + turn * 4} cy={-63} r={1.8} fill="#b9ffe6" opacity={0.45 + turn * 0.55} />
      <circle cx={3 + turn * 4} cy={-63} r={1.8} fill="#b9ffe6" opacity={0.45 + turn * 0.55} />
    </g>
  );
};

export const CameraFeed: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const open = spring({
    frame: frame - sec(CUE.cam1),
    fps,
    durationInFrames: 24,
    config: { damping: 16, stiffness: 120, mass: 0.6 },
  });
  const staticBurst = Math.max(0, 1 - (t - CUE.cam1) / 0.55);
  const camZoom = interpolate(t, [CUE.turnGate, CUE.end + 0.3], [1, 1.14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const turn = appearAt(frame, CUE.turnGate, { durInFrames: 26, damping: 16 });
  const counter = appearAt(frame, CUE.infected400 - 0.15, { durInFrames: 22, damping: 13 });
  const stopP = appearAt(frame, 102.8, { durInFrames: 18, damping: 24 });
  const escape = interpolate(t, [CUE.end - 0.2, CUE.end + 0.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const timecode = (() => {
    const base = 3 * 3600 + 41 * 60 + 7 + Math.max(0, t - CUE.cam1);
    const h = Math.floor(base / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((base % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(base % 60)
      .toString()
      .padStart(2, "0");
    return `${h}:${m}:${s}`;
  })();

  const scanY = ((t - CUE.cam1) * 260) % 1500;

  return (
    <AbsoluteFill style={{ background: "#020705" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${camZoom})`,
          filter: "saturate(0.9) contrast(1.06)",
          opacity: Math.min(1, open),
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="irGlow" cx="50%" cy="78%" r="58%">
              <stop offset="0%" stopColor="#8affd4" stopOpacity="0.34" />
              <stop offset="45%" stopColor="#3d8f77" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#02110c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="feedBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#03120d" />
              <stop offset="45%" stopColor="#072019" />
              <stop offset="100%" stopColor="#041712" />
            </linearGradient>
            <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect x={0} y={0} width={6} height={3} fill="#000" opacity={0.16} />
            </pattern>
            <radialGradient id="feedVig" cx="50%" cy="50%" r="68%">
              <stop offset="50%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
            </radialGradient>
          </defs>

          <rect x={0} y={0} width={1080} height={1920} fill="url(#feedBg)" />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#irGlow)" />

          {/* ground texture */}
          {new Array(70).fill(0).map((_, i) => (
            <line
              key={i}
              x1={random(`gx${i}`) * 1080}
              y1={760 + random(`gy${i}`) * 800}
              x2={random(`gx2${i}`) * 1080}
              y2={760 + random(`gy2${i}`) * 800}
              stroke="#7dffcf"
              strokeWidth={1}
              opacity={0.05}
            />
          ))}

          {/* road / wall at the bottom of the feed */}
          <rect x={0} y={1440} width={1080} height={160} fill="#06231b" />
          <rect x={0} y={1440} width={1080} height={4} fill="#8dffd6" opacity={0.28} />
          <rect x={330} y={1462} width={420} height={210} fill="#04140f" stroke="#63ffc9" strokeWidth={2} opacity={0.9} />
          {new Array(13).fill(0).map((_, i) => (
            <rect
              key={i}
              x={344 + i * 31}
              y={1470}
              width={8}
              height={195}
              fill="#2effb4"
              opacity={0.28}
            />
          ))}
          <rect x={330} y={1500} width={420} height={10} fill="#2effb4" opacity={0.3} />
          <text
            x={540}
            y={1630}
            textAnchor="middle"
            fontFamily={C.fontUi}
            fontWeight={800}
            fontSize={19}
            letterSpacing={7}
            fill="#8dffd6"
            opacity={0.5}
          >
            PERIMETER GATE
          </text>

          {/* horde */}
          <g>
            {CROWD.map((c, i) => {
              const near = Math.max(0, 1 - (c.y - 760) / 760);
              return (
                <FeedFigure
                  key={i}
                  x={c.x}
                  y={c.y - stopP * (i % 3) * 2}
                  s={c.s}
                  ph={c.ph}
                  turn={turn}
                  bright={near * (0.4 + counter * 0.6)}
                />
              );
            })}
          </g>

          {/* the pack turning: ripple rings from the gate */}
          <g opacity={turn}>
            {[0, 1, 2].map((i) => {
              const p = ((t - CUE.turnGate + i * 0.25) % 0.9) / 0.9;
              if (p < 0) return null;
              return (
                <circle
                  key={i}
                  cx={540}
                  cy={1460}
                  r={90 + p * 620}
                  fill="none"
                  stroke="#b9ffe6"
                  strokeWidth={2.4}
                  opacity={(1 - p) * 0.28}
                />
              );
            })}
          </g>

          {/* IR scanner sweep */}
          <rect x={0} y={620 + scanY} width={1080} height={3} fill="#b9ffe6" opacity={0.16} />
          <rect x={0} y={620 + scanY} width={1080} height={40} fill="#63ffc9" opacity={0.03} />

          {/* scanlines + vignette + grain */}
          <rect x={0} y={0} width={1080} height={1920} fill="url(#scan)" />
          <rect x={0} y={0} width={1080} height={1920} fill="#0affc0" opacity={0.045} />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#feedVig)" />

          {/* static burst on cut-in */}
          <rect
            x={0}
            y={0}
            width={1080}
            height={1920}
            fill="#b9ffe6"
            opacity={staticBurst * 0.16}
          />
          {staticBurst > 0.05
            ? new Array(90).fill(0).map((_, i) => (
                <rect
                  key={i}
                  x={0}
                  y={random(`st${i}`) * 1920}
                  width={1080}
                  height={1 + random(`sth${i}`) * 7}
                  fill="#d9fff1"
                  opacity={staticBurst * random(`sto${i}`) * 0.35}
                />
              ))
            : null}
        </svg>
      </div>

      {/* ---------------------------------------------------------- feed HUD -- */}
      <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, open) }}>
        {/* corner brackets */}
        {[
          { top: 118, left: 60, rotate: 0 },
          { top: 118, right: 60, rotate: 90 },
          { bottom: 300, left: 60, rotate: -90 },
          { bottom: 300, right: 60, rotate: 180 },
        ].map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 44,
              height: 44,
              borderTop: "3px solid rgba(141,255,214,0.7)",
              borderLeft: "3px solid rgba(141,255,214,0.7)",
              top: b.top,
              left: b.left,
              right: b.right,
              bottom: b.bottom,
              transform: `rotate(${b.rotate}deg)`,
            }}
          />
        ))}

        <div
          style={{
            position: "absolute",
            top: 300,
            right: 74,
            textAlign: "right",
            fontFamily: C.fontUi,
            fontWeight: 800,
            letterSpacing: 3,
            color: "rgba(200,255,232,0.85)",
          }}
        >
          <div style={{ fontSize: 26 }}>CAM 1 · GATE</div>
          <div style={{ fontSize: 17, opacity: 0.7, marginTop: 4 }}>
            OUTBREAK DAY 18 · {timecode}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 138,
            left: 74,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 13,
              height: 13,
              borderRadius: 13,
              background: C.coral,
              opacity: 0.55 + 0.45 * Math.sin(frame / 7),
              boxShadow: `0 0 14px ${C.coral}`,
            }}
          />
          <span
            style={{
              fontFamily: C.fontUi,
              fontWeight: 900,
              fontSize: 20,
              letterSpacing: 4,
              color: "rgba(255,140,126,0.9)",
            }}
          >
            REC
          </span>
        </div>

        {/* infected counter */}
        <div
          style={{
            position: "absolute",
            top: 250,
            left: "50%",
            transform: `translateX(-50%) scale(${0.85 + counter * 0.15})`,
            opacity: counter,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 28px",
            borderRadius: 18,
            background: "rgba(4,16,12,0.8)",
            border: `2px solid ${C.coral}aa`,
            boxShadow: `0 0 40px rgba(255,91,78,${0.25 + 0.3 * Math.sin(t * 6)})`,
          }}
        >
          <span
            style={{
              fontFamily: C.fontDisplay,
              fontSize: 70,
              color: C.coral,
              lineHeight: 0.9,
            }}
          >
            400
          </span>
          <div
            style={{
              fontFamily: C.fontUi,
              fontWeight: 900,
              fontSize: 17,
              letterSpacing: 3,
              color: "rgba(255,255,255,0.8)",
              lineHeight: 1.35,
            }}
          >
            INFECTED
            <br />
            DETECTED
          </div>
        </div>

        {/* motion / target lock */}
        <div
          style={{
            position: "absolute",
            bottom: 300,
            left: "50%",
            transform: `translateX(-50%)`,
            opacity: turn * (1 - escape),
            padding: "12px 26px",
            borderRadius: 999,
            border: `2px solid ${C.coral}`,
            background: "rgba(30,4,2,0.75)",
            fontFamily: C.fontUi,
            fontWeight: 900,
            fontSize: 20,
            letterSpacing: 4,
            color: C.coralSoft,
            boxShadow: `0 0 34px rgba(255,91,78,${0.3 + 0.3 * Math.sin(t * 9)})`,
          }}
        >
          ▲ TURNED TOWARD GATE
        </div>

        {/* end fade */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 70%, rgba(255,91,78,${0.16 * escape}) 0%, rgba(0,0,0,${0.92 * escape}) 70%)`,
          }}
        />
      </div>

      <AbsoluteFill
        style={{
          background: "#020705",
          opacity: Math.max(0, 1 - open),
        }}
      />
    </AbsoluteFill>
  );
};

export const feedFps = FPS;
