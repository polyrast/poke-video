import { random, useCurrentFrame } from "remotion";
import { C } from "../../theme";
import { CUE } from "../../data/timeline";

const STARS = new Array(120).fill(0).map((_, i) => ({
  x: random(`sx${i}`) * 1080,
  y: random(`sy${i}`) * 700,
  r: 0.7 + random(`sr${i}`) * 1.9,
  a: 0.25 + random(`sa${i}`) * 0.7,
  ph: random(`sp${i}`) * 6.28,
}));

const RAIN = new Array(110).fill(0).map((_, i) => ({
  x: random(`rx${i}`) * 1180 - 50,
  y: random(`ry${i}`) * 1500,
  len: 26 + random(`rl${i}`) * 54,
  speed: 16 + random(`rs${i}`) * 26,
  o: 0.18 + random(`ro${i}`) * 0.5,
}));

const DUST = new Array(46).fill(0).map((_, i) => ({
  x: random(`dx${i}`) * 1080,
  y: 300 + random(`dy${i}`) * 1200,
  r: 1 + random(`dr${i}`) * 2.6,
  sp: 0.12 + random(`ds${i}`) * 0.4,
  ph: random(`dp${i}`) * 6.28,
}));

const LIGHTNING = [88.78, 89.42, 90.55, 91.95, 93.35, 96.1, 98.2, 101.4];

export const lightningAt = (t: number) => {
  let v = 0;
  for (const at of LIGHTNING) {
    const d = t - at;
    if (d >= 0 && d < 0.55) {
      const f = Math.exp(-d * 9) * (0.6 + 0.4 * Math.sin(d * 70));
      v = Math.max(v, f);
    }
  }
  return Math.max(0, Math.min(1, v));
};

const Skyline: React.FC<{ dim: number }> = ({ dim }) => {
  const buildings = [
    { x: -20, w: 96, h: 250 },
    { x: 74, w: 72, h: 186 },
    { x: 148, w: 110, h: 320 },
    { x: 254, w: 78, h: 214 },
    { x: 780, w: 92, h: 286 },
    { x: 866, w: 70, h: 196 },
    { x: 930, w: 120, h: 336 },
    { x: 1034, w: 80, h: 240 },
  ];
  return (
    <g opacity={0.62 - dim * 0.3}>
      {buildings.map((b, i) => {
        const top = 1000 - b.h;
        const cols = Math.max(2, Math.floor(b.w / 26));
        const rows = Math.max(3, Math.floor(b.h / 42));
        return (
          <g key={i}>
            <rect
              x={b.x}
              y={top}
              width={b.w}
              height={b.h}
              fill="#08131c"
              stroke="#122733"
              strokeWidth={1.2}
            />
            {new Array(rows * cols).fill(0).map((_, k) => {
              const cx = b.x + 10 + (k % cols) * (b.w / cols);
              const cy = top + 14 + Math.floor(k / cols) * (b.h / rows);
              const lit = random(`bl-${i}-${k}`) > 0.55;
              return (
                <rect
                  key={k}
                  x={cx}
                  y={cy}
                  width={8}
                  height={11}
                  fill={lit ? "#f5d99a" : "#101f29"}
                  opacity={lit ? 0.38 : 0.4}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

export const Sky: React.FC<{ storm: number; lightsOut: number }> = ({
  storm,
  lightsOut,
}) => {
  const frame = useCurrentFrame();
  const flash = lightningAt(frame / 30) * storm;

  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2400} fill="url(#skyGrad)" />
      <rect x={-400} y={-400} width={1880} height={2400} fill="url(#skyGlow)" />

      {/* stars */}
      <g opacity={0.9 - storm * 0.75}>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#dff5ff"
            opacity={s.a * (0.55 + 0.45 * Math.sin(frame / 22 + s.ph))}
          />
        ))}
      </g>

      {/* moon */}
      <g opacity={0.95 - storm * 0.5}>
        <circle cx={858} cy={168} r={168} fill="url(#moonGlow)" />
        <circle cx={858} cy={168} r={44} fill="url(#moonGrad)" />
        <circle cx={844} cy={158} r={9} fill="#b9d8d3" opacity={0.5} />
        <circle cx={868} cy={182} r={6} fill="#b9d8d3" opacity={0.35} />
      </g>

      {/* distant skyline */}
      <Skyline dim={lightsOut} />

      {/* horizon haze */}
      <rect
        x={-400}
        y={700}
        width={1880}
        height={330}
        fill="url(#beamGrad)"
        opacity={0.22}
      />

      {/* storm cloud mass */}
      <g opacity={storm * 0.92}>
        {[0, 1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx={140 + i * 290 + Math.sin(frame / 60 + i) * 20}
            cy={90 + (i % 2) * 62}
            rx={330}
            ry={130}
            fill="#0a1119"
            opacity={0.85}
            filter="url(#softBlur)"
          />
        ))}
        <ellipse cx={540} cy={260} rx={720} ry={170} fill="#0b141c" opacity={0.55} filter="url(#softBlur)" />
      </g>

      {/* lightning flash */}
      <rect
        x={-400}
        y={-400}
        width={1880}
        height={1500}
        fill="#d9f2ff"
        opacity={flash * 0.55}
      />
      <rect
        x={-400}
        y={-400}
        width={1880}
        height={1500}
        fill={C.coral}
        opacity={flash * 0.12}
      />

      {/* floating dust / spores */}
      <g opacity={0.4}>
        {DUST.map((d, i) => (
          <circle
            key={i}
            cx={d.x + Math.sin(frame / 90 + d.ph) * 24}
            cy={((d.y - frame * d.sp * 2) % 1500 + 1500) % 1500}
            r={d.r}
            fill="#a9e8d4"
            opacity={0.3 + 0.3 * Math.sin(frame / 30 + d.ph)}
          />
        ))}
      </g>
    </g>
  );
};

export const Rain: React.FC<{ storm: number; t: number }> = ({ storm, t }) => {
  const frame = useCurrentFrame();
  if (storm <= 0.01) return null;
  return (
    <g opacity={storm} pointerEvents="none">
      {RAIN.map((r, i) => {
        const y = ((r.y + frame * r.speed) % 1600) - 100;
        return (
          <line
            key={i}
            x1={r.x}
            y1={y}
            x2={r.x - 13}
            y2={y + r.len}
            stroke="#cfe9f5"
            strokeWidth={1.5}
            opacity={r.o * 0.85}
          />
        );
      })}
      {/* splash mist near the street */}
      <rect x={-50} y={1330} width={1180} height={240} fill="#9fd4e6" opacity={0.05} />
      <ellipse cx={540} cy={1370} rx={620} ry={90} fill="#b6e2f0" opacity={0.06 * storm} filter="url(#softBlur)" />
    </g>
  );
};

export const stormAmount = (t: number) => {
  if (t < CUE.storm - 0.2) return 0;
  return Math.min(1, (t - (CUE.storm - 0.2)) / 1.4);
};
