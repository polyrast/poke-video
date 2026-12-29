import { interpolate, random, useCurrentFrame } from "remotion";
import { C } from "../../theme";
import { Callout } from "./Callout";

export type HouseProps = {
  t: number;
  shutters: number;
  foam: number;
  pump: number;
  hydro: number;
  tank: number;
  solar: number;
  rations: number;
  meds: number;
  solarFail: number;
  lightsOut: number;
  storm: number;
  callouts: boolean;
};

const Shutter: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  p: number;
  rolls?: number;
}> = ({ x, y, w, h, p, rolls = 10 }) => {
  const hh = h * p;
  const slats = new Array(rolls).fill(0).map((_, i) => (i + 1) * (h / rolls));
  return (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill="url(#shutterGrad)" rx={3} />
      {slats.map((sy, i) =>
        sy <= hh ? (
          <line
            key={i}
            x1={x + 1}
            y1={y + sy}
            x2={x + w - 1}
            y2={y + sy}
            stroke="#2f3942"
            strokeWidth={2.2}
            opacity={0.75}
          />
        ) : null,
      )}
      <rect x={x + w / 2 - 5} y={y + 1} width={10} height={hh - 2} fill="#ffffff" opacity={0.06} />
      {p > 0.94 ? (
        <g>
          <rect x={x - 4} y={y + h - 12} width={w + 8} height={14} rx={4} fill="#39434e" />
          <rect x={x - 4} y={y + h - 12} width={w + 8} height={5} rx={2} fill="#c8d3df" opacity={0.5} />
        </g>
      ) : null}
      <rect
        x={x - 5}
        y={y - 12}
        width={w + 10}
        height={14}
        rx={5}
        fill="url(#steelGrad)"
      />
    </g>
  );
};

const FoamTiles: React.FC<{
  x: number;
  y: number;
  cols: number;
  rows: number;
  size: number;
  p: number;
}> = ({ x, y, cols, rows, size, p }) => (
  <g>
    {new Array(cols * rows).fill(0).map((_, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const order = (c + r) / (cols + rows);
      const vis = Math.max(0, Math.min(1, (p - order * 0.7) / 0.3));
      if (vis <= 0) return null;
      const px = x + c * size;
      const py = y + r * size;
      const s = size - 1.5;
      return (
        <g key={i} opacity={vis} transform={`translate(${px + s / 2} ${py + s / 2}) scale(${0.7 + 0.3 * vis}) translate(${-(px + s / 2)} ${-(py + s / 2)})`}>
          <rect x={px} y={py} width={s} height={s} fill="url(#foamGrad)" />
          <path
            d={`M${px} ${py} L${px + s} ${py + s} L${px + s} ${py} Z`}
            fill="#4d5b68"
            opacity={0.75}
          />
          <path d={`M${px} ${py} L${px} ${py + s} L${px + s} ${py + s} Z`} fill="#151d24" opacity={0.6} />
        </g>
      );
    })}
  </g>
);

const SolarPanel: React.FC<{ x: number; y: number; w: number; h: number; dead: number }> = ({
  x,
  y,
  w,
  h,
  dead,
}) => {
  const tl = { x, y: y + 10 };
  const tr = { x: x + w, y: y };
  const br = { x: x + w, y: y + h - 8 };
  const bl = { x, y: y + h - 2 };
  const pt = (u: number, v: number) => {
    const tx = tl.x + (tr.x - tl.x) * u;
    const ty = tl.y + (tr.y - tl.y) * u;
    const bx = bl.x + (br.x - bl.x) * u;
    const by = bl.y + (br.y - bl.y) * u;
    return { x: tx + (bx - tx) * v, y: ty + (by - ty) * v };
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) => {
    const a = pt(u0, v0);
    const b = pt(u1, v0);
    const c = pt(u1, v1);
    const d = pt(u0, v1);
    return `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`;
  };
  const cells: { u0: number; u1: number; v0: number; v1: number }[] = [];
  for (let cu = 0; cu < 3; cu++) {
    for (let cv = 0; cv < 4; cv++) {
      cells.push({ u0: cu / 3, u1: (cu + 1) / 3, v0: cv / 4, v1: (cv + 1) / 4 });
    }
  }
  const shade = (u: number, v: number) => 0.1 + 0.28 * (1 - v) * (1 - u);

  return (
    <g>
      {/* legs + rail */}
      <rect x={x + 6} y={y + h - 6} width={5} height={14} fill="#333d46" />
      <rect x={x + w - 12} y={y + h - 12} width={5} height={20} fill="#2a323a" />
      <path d={`M${x + 4} ${y + h - 4} L${x + w - 4} ${y + h - 12}`} stroke="#39434c" strokeWidth={4} />
      {/* frame */}
      <path d={quad(0, 0, 1, 1)} fill={dead > 0.5 ? "url(#panelDead)" : "url(#panelGrad)"} stroke="#0a141b" strokeWidth={2.4} />
      {cells.map((c, i) => (
        <path
          key={i}
          d={quad(c.u0 + 0.01, c.v0 + 0.01, c.u1 - 0.01, c.v1 - 0.01)}
          fill="#9be2f2"
          opacity={dead > 0.4 ? 0.02 : shade(c.u0, c.v0)}
        />
      ))}
      {[1 / 3, 2 / 3].map((u, i) => {
        const a = pt(u, 0);
        const b = pt(u, 1);
        return <line key={`u${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0b1a23" strokeWidth={1.6} opacity={0.8} />;
      })}
      {dead > 0.3 ? (
        <g opacity={dead}>
          <path
            d={`M${x + 10} ${y + 14} L${x + w - 16} ${y + h - 26} L${x + w - 30} ${y + h - 34}`}
            stroke="#02070a"
            strokeWidth={2.6}
            fill="none"
          />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={x + 16 + i * 12} cy={y + 6 + i * 5} r={2.2} fill="#ffcf7a" opacity={0.7} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

const Plant: React.FC<{ x: number; y: number; s: number; ph: number; p: number }> = ({ x, y, s, ph, p }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 34 + ph) * 2.4;
  const grow = Math.max(0, Math.min(1, p));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.4 + 0.6 * grow)})`} opacity={grow}>
      <path d={`M0 0 C ${-4 + sway} -10, ${-8 + sway} -18, ${-2 + sway} -26`} stroke="#2f8a5c" strokeWidth={2.4} fill="none" />
      <path d={`M0 0 C ${4 + sway} -9, ${9 + sway} -16, ${5 + sway} -24`} stroke="#2f8a5c" strokeWidth={2.4} fill="none" />
      <ellipse cx={-8 + sway} cy={-20} rx={9} ry={5.5} fill="url(#leafGrad)" transform={`rotate(-24 ${-8 + sway} -20)`} />
      <ellipse cx={8 + sway} cy={-18} rx={9} ry={5.5} fill="url(#leafGrad)" transform={`rotate(22 ${8 + sway} -18)`} />
      <ellipse cx={sway} cy={-27} rx={6.5} ry={1.6} fill="#9ff3c4" opacity={0.7} />
    </g>
  );
};

export const House: React.FC<HouseProps> = ({
  t,
  shutters,
  foam,
  pump,
  hydro,
  tank,
  solar,
  rations,
  meds,
  solarFail,
  lightsOut,
  storm,
  callouts,
}) => {
  const frame = useCurrentFrame();
  const lightLevel = 1 - lightsOut * 0.94;
  const flicker = lightsOut > 0.4 ? 0.55 + 0.45 * Math.sin(frame * 1.7) * Math.sin(frame * 0.41) : 1;
  const warm = Math.max(0, lightLevel * flicker);

  const dead = solarFail;

  return (
    <g>
      {/* ---------------------------------------------------------------- ROOF */}
      <g>
        {/* parapet */}
        <rect x={292} y={548} width={596} height={16} rx={4} fill="url(#concreteGrad)" stroke="#0a141b" strokeWidth={2.4} />
        <rect x={300} y={560} width={580} height={40} fill="url(#wallGrad)" stroke="#0a141b" strokeWidth={2.4} />
        <rect x={300} y={560} width={580} height={6} fill="#dde6ef" opacity={0.25} />
        <rect x={292} y={592} width={596} height={28} rx={3} fill="url(#roofGrad)" stroke="#0a141b" strokeWidth={2.4} />
        <rect x={292} y={592} width={596} height={4} fill="#aebac7" opacity={0.35} />
        <rect x={292} y={618} width={596} height={5} fill="#0a141b" opacity={0.8} />

        {/* rain tank */}
        <g opacity={Math.min(1, tank * 1.4)} transform={`translate(0 ${(1 - tank) * 26})`}>
          <ellipse cx={806} cy={502} rx={38} ry={10} fill="#4a5561" />
          <rect x={768} y={500} width={76} height={86} fill="#263541" />
          <rect x={768} y={500} width={76} height={86} fill="url(#waterGrad)" opacity={0.4} />
          <rect x={770} y={528} width={72} height={56} fill="url(#waterGrad)" opacity={0.75} />
          <ellipse cx={806} cy={584} rx={38} ry={9} fill="#1a252d" />
          <ellipse cx={806} cy={500} rx={38} ry={10} fill="#37444f" />
          <ellipse cx={806} cy={500} rx={31} ry={7} fill="#0d161c" />
          <rect x={768} y={500} width={8} height={86} fill="#ffffff" opacity={0.1} />
          <path d="M806 584 L806 592" stroke="#5c6a76" strokeWidth={4} />
          <path d={`M768 560 C 730 560, 720 572, 720 592`} stroke="#5c6a76" strokeWidth={5} fill="none" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={772} y1={520 + i * 22} x2={840} y2={520 + i * 22} stroke="#0e1a22" strokeWidth={1.6} opacity={0.5} />
          ))}
        </g>

        {/* hydroponics trays */}
        <g opacity={Math.min(1, hydro * 1.5)}>
          {[0, 1].map((row) => (
            <g key={row} transform={`translate(0 ${(1 - hydro) * 14})`}>
              <rect x={536} y={542 + row * 26} width={190} height={18} rx={4} fill="#2f3d47" />
              <rect x={536} y={542 + row * 26} width={190} height={5} rx={2} fill="#8fe8c2" opacity={0.35} />
              <rect x={540} y={547 + row * 26} width={182} height={9} fill="#12202a" />
              {new Array(9).fill(0).map((_, i) => (
                <Plant
                  key={i}
                  x={548 + i * 20}
                  y={547 + row * 26}
                  s={0.7 + random(`pl${row}${i}`) * 0.3}
                  ph={random(`pp${row}${i}`) * 6}
                  p={Math.max(0, Math.min(1, (hydro - i * 0.03) * 1.5))}
                />
              ))}
            </g>
          ))}
          <rect x={536} y={594} width={190} height={4} rx={2} fill="#2b333b" />
        </g>

        {/* solar array */}
        <g opacity={Math.min(1, solar * 1.5)} transform={`translate(0 ${(1 - solar) * 18})`}>
          {[0, 1, 2].map((i) => (
            <SolarPanel
              key={i}
              x={322 + i * 60}
              y={492 + i * 5}
              w={54}
              h={94}
              dead={dead}
            />
          ))}
          <rect x={316} y={586} width={196} height={8} rx={3} fill="#39434d" />
          {/* charge leds */}
          {[0, 1, 2].map((i) => (
            <circle
              key={`l${i}`}
              cx={330 + i * 62}
              cy={580}
              r={3.2}
              fill={dead > 0.4 ? "#5a2521" : C.mint}
              opacity={dead > 0.4 ? 0.5 : 0.5 + 0.5 * Math.sin(frame / 14 + i)}
            />
          ))}
        </g>
      </g>

      {/* ---------------------------------------------------------- HOUSE BODY */}
      {/* upper floor */}
      <rect x={300} y={618} width={580} height={188} fill="url(#wallGrad)" stroke="#0a141b" strokeWidth={2.6} />
      <rect x={300} y={618} width={580} height={188} fill="#0b1a26" opacity={0.18} />
      {/* siding seams */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={`sd${i}`} x1={302} y1={632 + i * 36} x2={878} y2={632 + i * 36} stroke="#0b141b" strokeWidth={1.6} opacity={0.22} />
      ))}

      {/* upper windows */}
      {[
        { x: 372, w: 96 },
        { x: 700, w: 96 },
      ].map((win, i) => (
        <g key={i}>
          <rect x={win.x - 8} y={640} width={win.w + 16} height={122} rx={3} fill="#d3dee8" stroke="#0a141b" strokeWidth={2.6} />
          <rect x={win.x - 4} y={646} width={win.w + 8} height={108} fill="#0a141c" />
          <rect x={win.x + 1} y={650} width={win.w - 2} height={100} fill="url(#glassGrad)" opacity={0.45} />
          <rect
            x={win.x + 1}
            y={650}
            width={win.w - 2}
            height={100}
            fill="url(#warmLight)"
            opacity={0.34 * warm}
          />
          <line x1={win.x + win.w / 2} y1={650} x2={win.x + win.w / 2} y2={750} stroke="#0b141b" strokeWidth={4} opacity={0.7} />
          <line x1={win.x} y1={700} x2={win.x + win.w} y2={700} stroke="#0b141b" strokeWidth={3.4} opacity={0.55} />
          <rect x={win.x - 12} y={752} width={win.w + 24} height={11} rx={2} fill="#cfdae4" stroke="#0a141b" strokeWidth={2.2} />
          <rect x={win.x - 10} y={632} width={win.w + 20} height={10} rx={2} fill="#a9b6c2" stroke="#0a141b" strokeWidth={2} />
          <Shutter x={win.x - 2} y={646} w={win.w + 4} h={106} p={shutters} />
        </g>
      ))}

      {/* floor slab */}
      <rect x={292} y={800} width={596} height={26} rx={2} fill="url(#concreteGrad)" stroke="#0a141b" strokeWidth={2.4} />
      <rect x={292} y={800} width={596} height={5} fill="#e6eef6" opacity={0.28} />
      <rect x={292} y={822} width={596} height={4} fill="#1d242b" opacity={0.5} />

      {/* ground floor interior cutaway */}
      <rect x={300} y={826} width={580} height={174} fill="url(#concreteDark)" stroke="#0a141b" strokeWidth={2.6} />
      <rect x={330} y={842} width={520} height={158} fill="url(#interiorGrad)" stroke="#060d12" strokeWidth={2} />
      {/* interior back wall light */}
      <rect x={330} y={842} width={520} height={70} fill="#3d5468" opacity={0.35} />
      <rect
        x={330}
        y={842}
        width={520}
        height={158}
        fill="url(#warmLight)"
        opacity={0.22 * warm}
      />
      {/* interior floor */}
      <rect x={330} y={962} width={520} height={38} fill="#0d161d" />
      <rect x={330} y={962} width={520} height={4} fill="#5d6f7d" opacity={0.5} />
      {new Array(9).fill(0).map((_, i) => (
        <line key={i} x1={352 + i * 58} y1={966} x2={344 + i * 58} y2={998} stroke="#1b2830" strokeWidth={1.4} />
      ))}

      {/* acoustic foam on interior wall */}
      <FoamTiles x={344} y={856} cols={7} rows={3} size={26} p={foam} />

      {/* pendant lights */}
      {[0, 1].map((i) => (
        <g key={`pend${i}`} opacity={0.9}>
          <line x1={470 + i * 220} y1={842} x2={470 + i * 220} y2={866} stroke="#3c4854" strokeWidth={2} />
          <path d={`M${458 + i * 220} 878 L${482 + i * 220} 878 L${476 + i * 220} 866 L${464 + i * 220} 866 Z`} fill="#39444f" />
          <ellipse cx={470 + i * 220} cy={880} rx={26} ry={22} fill="#ffd79a" opacity={0.35 * warm} filter="url(#blur2)" />
          <circle cx={470 + i * 220} cy={879} r={3.4} fill="#ffe3b0" opacity={0.15 + 0.85 * warm} />
        </g>
      ))}

      {/* pantry shelf + cans */}
      <g opacity={Math.min(1, rations * 1.6)}>
        <rect x={348} y={892} width={128} height={70} fill="#1a242d" stroke="#33424d" strokeWidth={2} />
        {[0, 1, 2].map((sh) => (
          <g key={sh}>
            <rect x={348} y={900 + sh * 23} width={128} height={4} fill="#4a5a66" />
            {new Array(6).fill(0).map((_, i) => {
              const appear = Math.max(0, Math.min(1, (rations - i * 0.04 - sh * 0.05) * 2));
              return (
                <g key={i} opacity={appear}>
                  <rect x={353 + i * 20} y={878 + sh * 23} width={13} height={20} rx={2} fill="#7f8b56" />
                  <rect x={353 + i * 20} y={878 + sh * 23} width={13} height={6} rx={1} fill="#c9d3a3" opacity={0.55} />
                  <rect x={353 + i * 20} y={886 + sh * 23} width={13} height={4} fill="#5d6a3c" />
                </g>
              );
            })}
          </g>
        ))}
        <Callout x={348} y={872} tx={424} ty={930} text="5-YR SUPPLY" progress={rations} />
      </g>

      {/* meds crate */}
      <g opacity={Math.min(1, meds * 1.6)} transform={`translate(0 ${(1 - meds) * 10})`}>
        <rect x={492} y={928} width={62} height={36} rx={3} fill="#d9e2ea" opacity={0.92} />
        <rect x={492} y={928} width={62} height={9} rx={2} fill="#b6c3cf" />
        <rect x={510} y={942} width={26} height={5} rx={2} fill={C.coral} opacity={0.85} />
        <rect x={520} y={934} width={5} height={21} rx={2} fill={C.coral} opacity={0.85} />
      </g>

      {/* battery bank */}
      <g opacity={Math.min(1, meds * 1.6)}>
        <rect x={686} y={898} width={96} height={64} rx={4} fill="#101b23" stroke="#3b4c58" strokeWidth={2} />
        {[0, 1, 2].map((b) => (
          <g key={b}>
            <rect x={692} y={906 + b * 18} width={64} height={13} rx={2} fill="#22323d" />
            <rect x={694} y={908 + b * 18} width={interpolate(meds, [0, 1], [4, 58])} height={9} rx={1.5} fill={C.mint} opacity={dead > 0.4 ? 0.25 : 0.75} />
            <circle cx={770} cy={912 + b * 18} r={2.6} fill={dead > 0.4 ? "#4a2a25" : C.mint} opacity={0.9} />
          </g>
        ))}
        <Callout x={600} y={872} tx={710} ty={902} text="SILENT POWER" progress={meds} />
      </g>

      {/* kitchen counter */}
      <g opacity={0.9}>
        <rect x={574} y={944} width={104} height={18} rx={2} fill="#2c3a45" stroke="#0a141b" strokeWidth={1.8} />
        <rect x={574} y={944} width={104} height={4} fill="#6f818e" opacity={0.6} />
        <rect x={578} y={962} width={96} height={34} fill="#1a262f" />
        {/* couch + low table so the cutaway reads as a room */}
        <rect x={516} y={926} width={54} height={36} rx={5} fill="#243440" stroke="#0a141b" strokeWidth={1.8} />
        <rect x={516} y={918} width={54} height={12} rx={4} fill="#2e404d" stroke="#0a141b" strokeWidth={1.6} />
        <rect x={574} y={938} width={4} height={24} fill="#182530" />
        <rect x={700} y={996} width={40} height={4} rx={2} fill="#1c2a34" />
      </g>

      {/* shuttered door */}
      <g>
        <rect x={762} y={872} width={70} height={122} rx={4} fill="#0c161d" />
        <rect x={766} y={876} width={62} height={114} fill="#1d2b34" />
        <Shutter x={762} y={872} w={70} h={122} p={shutters} rolls={9} />
      </g>

      {/* exterior wall cut edges */}
      <rect x={300} y={826} width={30} height={174} fill="url(#concreteGrad)" />
      <rect x={850} y={826} width={30} height={174} fill="url(#concreteGrad)" />
      <rect x={300} y={618} width={16} height={208} fill="#c7d2de" opacity={0.22} />
      <rect x={864} y={618} width={16} height={208} fill="#0b141b" opacity={0.35} />

      {/* foundation */}
      <rect x={300} y={1000} width={580} height={16} fill="url(#concreteDark)" />

      {/* ------------------------------------------------------------ BASEMENT */}
      {/* soil cut */}
      <rect x={320} y={1016} width={540} height={222} fill="url(#soilGrad)" />
      <path d="M320 1016 L320 1238 L860 1238 L860 1016" fill="none" stroke="#120c08" strokeWidth={3} />
      {new Array(26).fill(0).map((_, i) => (
        <ellipse
          key={i}
          cx={336 + random(`st${i}`) * 508}
          cy={1044 + random(`st2${i}`) * 180}
          rx={3 + random(`st3${i}`) * 10}
          ry={2 + random(`st4${i}`) * 6}
          fill="url(#stoneGrad)"
          opacity={0.5}
        />
      ))}
      {/* footings */}
      <rect x={356} y={1016} width={22} height={222} fill="url(#concreteDark)" opacity={0.9} />
      <rect x={806} y={1016} width={22} height={222} fill="url(#concreteDark)" opacity={0.9} />

      {/* basement room */}
      <rect x={378} y={1042} width={428} height={172} fill="url(#basementGrad)" stroke="#060d12" strokeWidth={2.2} />
      <rect x={378} y={1042} width={428} height={172} fill="#05090d" opacity={0.35} />
      {/* concrete ceiling + walls of the room */}
      <rect x={378} y={1016} width={428} height={26} fill="url(#concreteGrad)" />
      <rect x={378} y={1042} width={12} height={172} fill="#4c5966" opacity={0.7} />
      <rect x={794} y={1042} width={12} height={172} fill="#3a4653" opacity={0.7} />
      <rect x={378} y={1198} width={428} height={16} fill="#101a21" />
      {/* ceiling foam */}
      <FoamTiles x={392} y={1046} cols={12} rows={1} size={20} p={foam} />

      {/* water tank + silent pump */}
      <g opacity={Math.min(1, pump * 1.5)} transform={`translate(0 ${(1 - pump) * 12})`}>
        {/* tank */}
        <rect x={404} y={1108} width={54} height={86} rx={6} fill="#22323d" />
        <rect x={408} y={1132} width={46} height={58} rx={4} fill="url(#waterGrad)" opacity={0.8} />
        <rect x={408} y={1132} width={46} height={58} rx={4} fill="url(#waterGrad)" opacity={0.35} />
        <ellipse cx={431} cy={1108} rx={27} ry={7} fill="#3d4c57" />
        <ellipse cx={431} cy={1194} rx={27} ry={7} fill="#16212a" />
        <rect x={404} y={1108} width={6} height={86} fill="#fff" opacity={0.09} />

        {/* pump body */}
        <rect x={486} y={1136} width={80} height={62} rx={8} fill="url(#steelGrad)" />
        <rect x={492} y={1142} width={68} height={20} rx={4} fill="#2a3742" />
        <circle cx={526} cy={1172} r={14} fill="#39464f" stroke="#1a2229" strokeWidth={3} />
        <circle cx={526} cy={1172} r={5} fill={C.mint} opacity={0.55 + 0.35 * Math.sin(frame / 12)} />
        <rect x={494} y={1146} width={64} height={4} rx={2} fill={C.mint} opacity={0.35} />
        {/* pipe up through the slab */}
        <path d="M552 1136 L552 1042 L600 1042 L600 1016" stroke="#7d8b96" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M552 1136 L552 1042 L600 1042 L600 1016" stroke="#c3d0da" strokeWidth={3} fill="none" opacity={0.45} />
        <rect x={540} y={1128} width={24} height={12} rx={3} fill="#3a4750" />
        {/* sump */}
        <ellipse cx={470} cy={1198} rx={30} ry={7} fill="#0b1218" />
        <Callout x={596} y={1118} tx={540} ty={1160} text="SILENT PUMP" progress={pump} />
      </g>

      {/* basement ambient light */}
      <ellipse cx={560} cy={1080} rx={150} ry={70} fill={C.mint} opacity={0.07 * (0.4 + warm)} filter="url(#softBlur)" />

      {/* cool night grade over the whole house */}
      <rect
        x={300}
        y={618}
        width={580}
        height={382}
        fill="#0d2a3d"
        opacity={0.14 + storm * 0.1}
        pointerEvents="none"
      />
      {/* shadow under the roof slab */}
      <rect x={300} y={618} width={580} height={16} fill="#04090e" opacity={0.35} />

      {/* house edge highlight */}
      <rect x={300} y={618} width={580} height={2} fill="#ffffff" opacity={0.18} />
      <rect x={292} y={596} width={596} height={3} fill="#dff5ff" opacity={0.3} />

      {/* storm water running down the facade */}
      {storm > 0.2
        ? new Array(9).fill(0).map((_, i) => (
            <rect
              key={`w${i}`}
              x={306 + i * 64}
              y={620 + ((frame * 4 + i * 90) % 380)}
              width={2.4}
              height={30}
              fill="#bfe6f5"
              opacity={0.22 * storm}
            />
          ))
        : null}

      {callouts ? null : null}
    </g>
  );
};
