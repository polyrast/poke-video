import { random, useCurrentFrame } from "remotion";
import { C } from "../../theme";
import { Callout } from "./Callout";

/* ---------------------------------------------------------------- ZOMBIES --- */

export const Zombie: React.FC<{
  x: number;
  y: number;
  s: number;
  ph: number;
  turn: number;
  dim?: number;
}> = ({ x, y, s, ph, turn, dim = 1 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 26 + ph) * 1.6;
  const lean = Math.sin(frame / 44 + ph) * 2;
  const body = "#080f15";
  const rim = "#24404f";

  return (
    <g
      transform={`translate(${x} ${y}) scale(${s}) rotate(${lean + turn * 4})`}
      opacity={dim}
    >
      <ellipse cx={0} cy={2} rx={18} ry={4.5} fill="#000" opacity={0.45} />
      <g transform={`translate(0 ${sway * 0.3})`}>
        {/* legs */}
        <path
          d={`M-5 -34 L${-6 - sway} -2 M5 -34 L${6 + sway} -2`}
          stroke={body}
          strokeWidth={9}
          strokeLinecap="round"
          fill="none"
        />
        {/* torso */}
        <path
          d={`M-11 -56 C -13 -46, -10 -36, -8 -32 L8 -32 C 10 -38, 12 -46, 10 -56 Z`}
          fill={body}
        />
        <path
          d={`M-11 -56 C -13 -46, -10 -36, -8 -32`}
          stroke={rim}
          strokeWidth={1.6}
          fill="none"
          opacity={0.8}
        />
        {/* arms: reach forward, swing when turning */}
        <path
          d={`M-9 -53 C -20 -50, ${-26 + turn * 4} -44, ${-22 + turn * 8} -36`}
          stroke={body}
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M9 -53 C 20 -50, ${26 - turn * 4} -44, ${22 - turn * 8} -36`}
          stroke={body}
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
        />
        {/* head */}
        <circle cx={turn * 4} cy={-65} r={9.5} fill={body} />
        <path
          d={`M${-8 + turn * 4} -68 C ${-8 + turn * 4} -78, ${8 + turn * 4} -78, ${8 + turn * 4} -68`}
          stroke={rim}
          strokeWidth={1.4}
          fill="none"
          opacity={0.55}
        />
        {/* eyes glow once they notice the noise */}
        <circle cx={-2 + turn * 4} cy={-66} r={1.9} fill={C.coral} opacity={0.25 + turn * 0.75} />
        <circle cx={3.4 + turn * 4} cy={-66} r={1.9} fill={C.coral} opacity={0.25 + turn * 0.75} />
      </g>
    </g>
  );
};

const HORDE = new Array(30).fill(0).map((_, i) => ({
  x: 46 + random(`zx${i}`) * 990,
  y: 1400 + random(`zy${i}`) * 150,
  s: 0.95 + random(`zs${i}`) * 0.75,
  ph: random(`zp${i}`) * 6.2,
}));

export const Zombies: React.FC<{ infected: number; turn: number }> = ({ infected, turn }) => {
  const count = Math.round(infected * HORDE.length);
  return (
    <g>
      {HORDE.slice(0, count).map((z, i) => (
        <Zombie key={i} x={z.x} y={z.y} s={z.s} ph={z.ph} turn={turn} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------ PERIMETER ---- */

export const Perimeter: React.FC<{ wall: number; t: number; storm: number }> = ({
  wall,
  t,
  storm,
}) => {
  const frame = useCurrentFrame();
  if (wall <= 0.001) return null;
  const wallTop = 1368;
  const wallH = 128;
  const h = wallH * Math.min(1, wall);
  const y = wallTop - h;
  const panels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <g>
      {/* gate opening shadow */}
      <rect x={430} y={wallTop - wallH} width={220} height={wallH} fill="#05080c" />

      {/* wall body */}
      <rect x={-10} y={y} width={1100} height={h} fill="url(#wallGrad)" />
      <rect x={-10} y={y} width={1100} height={h} fill="#0b1a24" opacity={0.28} />
      {/* panel joints */}
      {panels.map((i) => (
        <line
          key={i}
          x1={-10 + i * 100}
          y1={y}
          x2={-10 + i * 100}
          y2={wallTop}
          stroke="#1e2830"
          strokeWidth={2.5}
          opacity={0.5 * Math.min(1, wall)}
        />
      ))}
      {/* rebar mesh showing through the concrete */}
      <g opacity={0.22 * Math.min(1, wall)}>
        {new Array(11).fill(0).map((_, i) => (
          <line key={`h${i}`} x1={-10} y1={y + 12 + i * 11} x2={1090} y2={y + 12 + i * 11} stroke="#33424f" strokeWidth={1.2} />
        ))}
        {new Array(22).fill(0).map((_, i) => (
          <line key={`v${i}`} x1={i * 52} y1={y} x2={i * 52} y2={wallTop} stroke="#33424f" strokeWidth={1.2} />
        ))}
      </g>
      {/* cap */}
      <rect x={-10} y={y - 10} width={1100} height={14} rx={3} fill="url(#concreteGrad)" />
      <rect x={-10} y={y - 10} width={1100} height={4} fill="#e8f2fa" opacity={0.35} />
      {/* posts */}
      {[90, 330, 650, 890].map((px, i) => (
        <g key={i}>
          <rect x={px} y={y - 20} width={26} height={h + 20} fill="url(#concreteGrad)" />
          <rect x={px} y={y - 20} width={26} height={5} fill="#e8f2fa" opacity={0.35} />
          <circle cx={px + 13} cy={y + 18} r={3.4} fill="#2b3742" />
        </g>
      ))}
      {/* wall wash light */}
      <rect x={-10} y={y} width={1100} height={46} fill="#bfe9ff" opacity={0.07} />

      {/* gate */}
      <g>
        <rect x={430} y={y} width={220} height={wallH} fill="#070d12" />
        <rect x={434} y={y + 4} width={212} height={wallH - 4} fill="#0a141c" />
        {new Array(14).fill(0).map((_, i) => (
          <rect
            key={i}
            x={438 + i * 15}
            y={y + 6}
            width={6}
            height={wallH - 10}
            fill="url(#steelGrad)"
            opacity={0.95}
            stroke="#080f14"
            strokeWidth={1.2}
          />
        ))}
        <rect x={434} y={y + 40} width={212} height={9} fill="url(#steelGrad)" />
        <rect x={434} y={y + 92} width={212} height={9} fill="url(#steelGrad)" />
        {new Array(14).fill(0).map((_, i) => (
          <path
            key={`sp${i}`}
            d={`M${438 + i * 15} ${y + 4} l3 -9 l3 9 Z`}
            fill="#9fb0be"
            opacity={0.85}
          />
        ))}
        <circle cx={430} cy={y + 20} r={5} fill="#5f6d79" />
        <circle cx={650} cy={y + 20} r={5} fill="#5f6d79" />
        <circle cx={540} cy={y + 64} r={4.4} fill={C.coral} opacity={0.5 + 0.5 * Math.sin(frame / 10)} />
      </g>

      {/* reinforcement bolts */}
      {new Array(9).fill(0).map((_, i) => (
        <circle key={`b${i}`} cx={60 + i * 120} cy={y + 4} r={3} fill="#8d9aa6" opacity={0.7 * Math.min(1, wall)} />
      ))}

      {/* wall foot + curb */}
      <rect x={-10} y={wallTop - 4} width={1100} height={10} fill="#1a232b" />
      <rect x={-10} y={wallTop + 6} width={1100} height={26} fill="#2a3238" />
      <rect x={-10} y={wallTop + 6} width={1100} height={4} fill="#6a7780" opacity={0.4} />
      {storm > 0.2 ? (
        <rect x={-10} y={wallTop + 26} width={1100} height={10} fill="#8fc9de" opacity={0.1 * storm} />
      ) : null}
      <Callout x={250} y={y - 34} tx={180} ty={y + 46} text="CONCRETE WALL" progress={Math.min(1, wall * 1.2)} />
    </g>
  );
};

/* ------------------------------------------------------------ STREET PROPS - */

export const StreetProps: React.FC<{
  cameras: number;
  generator: number;
  generatorOn: number;
  t: number;
}> = ({ cameras, generator, generatorOn, t }) => {
  const frame = useCurrentFrame();
  const vib = generatorOn > 0.4 ? Math.sin(frame * 2.6) * 1.4 : 0;

  return (
    <g>
      {/* road */}
      <rect x={-20} y={1394} width={1120} height={230} fill="url(#asphalt)" />
      <ellipse cx={286} cy={1486} rx={54} ry={16} fill="#0a1014" stroke="#1d2830" strokeWidth={2} />
      <ellipse cx={286} cy={1486} rx={40} ry={10} fill="#131c22" />
      {new Array(9).fill(0).map((_, i) => (
        <ellipse
          key={`db${i}`}
          cx={60 + random(`dbx${i}`) * 960}
          cy={1420 + random(`dby${i}`) * 160}
          rx={4 + random(`dbr${i}`) * 9}
          ry={2 + random(`dbr2${i}`) * 4}
          fill="#253037"
          opacity={0.6}
        />
      ))}
      <g opacity={0.85}>
        <rect x={760} y={1408} width={9} height={46} rx={3} fill="#26313a" />
        <rect x={756} y={1446} width={17} height={9} rx={4} fill="#26313a" />
        <circle cx={764} cy={1408} r={6} fill="#33404a" />
      </g>
      <rect x={-20} y={1394} width={1120} height={3} fill="#7e8b93" opacity={0.35} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-10 + i * 200} y={1502} width={96} height={9} rx={4} fill="#8e9aa0" opacity={0.22} />
      ))}
      <rect x={-20} y={1596} width={1120} height={60} fill="#080c10" />

      {/* street lights */}
      {[
        { x: 116, flip: 1 },
        { x: 964, flip: -1 },
      ].map((p, i) => (
        <g key={i} opacity={0.92}>
          <rect x={p.x - 4} y={1150} width={8} height={250} fill="#111a20" />
          <rect x={p.x - 4} y={1150} width={2} height={250} fill="#4c5c68" opacity={0.5} />
          <path
            d={`M${p.x} 1150 L${p.x + p.flip * 54} 1136`}
            stroke="#111a20"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <ellipse cx={p.x + p.flip * 58} cy={1137} rx={16} ry={6} fill="#1b262d" />
          <ellipse cx={p.x + p.flip * 58} cy={1140} rx={30} ry={14} fill="#ffd79a" opacity={0.22} filter="url(#blur2)" />
          <path
            d={`M${p.x + p.flip * 58} 1142 L${p.x + p.flip * 58 + 90} 1400 L${p.x + p.flip * 58 - 96} 1400 Z`}
            fill="url(#beamGrad)"
            opacity={0.16}
          />
        </g>
      ))}

      {/* security camera poles + night-vision cones */}
      <g opacity={Math.min(1, cameras * 1.4)}>
        {[
          { x: 210, dir: 1 },
          { x: 540, dir: 1 },
          { x: 876, dir: -1 },
        ].map((c, i) => (
          <g key={i} transform={`translate(0 ${(1 - cameras) * 26})`}>
            <rect x={c.x - 3} y={1206} width={6} height={190} fill="#0f181e" />
            <rect x={c.x - 14} y={1196} width={28} height={16} rx={5} fill="#1c2a33" />
            <rect x={c.x - 14} y={1196} width={28} height={5} rx={2} fill="#516b78" opacity={0.6} />
            <circle cx={c.x + c.dir * 15} cy={1204} r={3.6} fill="#0a1217" />
            <circle cx={c.x + c.dir * 15} cy={1204} r={1.7} fill={C.coral} opacity={0.85} />
            {/* scan cone */}
            <path
              d={`M${c.x + c.dir * 16} 1206 L${c.x + c.dir * 120} 1420 L${c.x - c.dir * 86} 1420 Z`}
              fill="url(#beamGrad)"
              opacity={0.13 + 0.05 * Math.sin(frame / 18 + i)}
            />
            <path
              d={`M${c.x + c.dir * 16} 1206 L${c.x + c.dir * 90} 1420`}
              stroke={C.mint}
              strokeWidth={1.4}
              opacity={0.18}
            />
          </g>
        ))}
        <Callout x={660} y={1148} tx={590} ty={1200} text="CAM GRID" progress={cameras} />
      </g>

      {/* yard strip */}
      <rect x={-20} y={1238} width={1120} height={130} fill="#0e1a14" />
      <rect x={-20} y={1238} width={1120} height={6} fill="#20402f" opacity={0.8} />

      {/* backup generator at the side of the house */}
      <g
        opacity={Math.min(1, generator * 1.5)}
        transform={`translate(${vib} ${(1 - generator) * 18})`}
      >
        <rect x={896} y={980} width={126} height={16} rx={3} fill="#2a3238" />
        <rect x={904} y={906} width={110} height={82} rx={8} fill="#22303a" stroke="#3d4f5b" strokeWidth={2} />
        <rect x={904} y={906} width={110} height={22} rx={6} fill="#2e4049" />
        {/* vents */}
        {new Array(5).fill(0).map((_, i) => (
          <rect key={i} x={914} y={938 + i * 9} width={56} height={5} rx={2} fill="#101a20" />
        ))}
        <rect x={980} y={940} width={26} height={32} rx={3} fill="#16232b" />
        <circle cx={993} cy={956} r={8} fill="#2b3b45" stroke="#0d151a" strokeWidth={2} />
        {/* exhaust with a missing muffler */}
        <path d="M1014 918 L1014 872 L1028 872" stroke="#5d6b76" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M1014 918 L1014 872 L1028 872" stroke="#aab7c1" strokeWidth={2} fill="none" opacity={0.35} />
        <rect x={1020} y={866} width={18} height={13} rx={3} fill="#3a474f" />
        {/* status led */}
        <circle cx={912} cy={916} r={3.4} fill={generatorOn > 0.4 ? C.coral : C.mint} opacity={0.6 + 0.4 * Math.sin(frame / 6)} />
        {/* vibration / heat glow when running */}
        {generatorOn > 0.3 ? (
          <g>
            <ellipse cx={995} cy={920} rx={70} ry={40} fill={C.coral} opacity={0.14 * generatorOn} filter="url(#softBlur)" />
            {[0, 1, 2].map((i) => {
              const p = ((frame / 26 + i / 3) % 1);
              return (
                <circle
                  key={i}
                  cx={1030}
                  cy={860 - p * 40}
                  r={8 + p * 22}
                  fill="none"
                  stroke={C.coralSoft}
                  strokeWidth={2}
                  opacity={(1 - p) * 0.35 * generatorOn}
                />
              );
            })}
            {new Array(4).fill(0).map((_, i) => (
              <circle
                key={`sp${i}`}
                cx={1028 + random(`gg${i}`) * 14 - 6}
                cy={858 - ((frame * 3 + i * 30) % 50)}
                r={1.6}
                fill="#ffcf7a"
                opacity={0.6 * generatorOn}
              />
            ))}
          </g>
        ) : null}
        <Callout
          x={1014}
          y={1052}
          tx={950}
          ty={978}
          text={generatorOn > 0.4 ? "NO MUFFLER" : "BACKUP GEN"}
          progress={generator}
          color={generatorOn > 0.4 ? C.coral : C.mint}
          align="right"
        />
      </g>

      {/* curb shadow */}
      <rect x={-20} y={1368} width={1120} height={26} fill="#141c22" />
      <rect x={-20} y={1368} width={1120} height={3} fill="#66757e" opacity={0.4} />
    </g>
  );
};

export const streetBudgetNote = (t: number) => t;
