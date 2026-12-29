import { interpolate, spring, useCurrentFrame } from "remotion";
import { C, shadowCard } from "../theme";
import {
  BUDGET_EVENTS,
  BUDGET_START,
  CUE,
  DAY_EVENTS,
  FPS,
  sec,
} from "../data/timeline";

const money = (n: number) =>
  "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const moneyCompact = (delta: number) => {
  const sign = delta < 0 ? "−" : "+";
  const v = Math.abs(delta);
  return `${sign}$${v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
};

const CardShell: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  accent?: string;
  glow?: number;
}> = ({ children, style, accent = C.mint, glow = 0 }) => (
  <div
    style={{
      position: "relative",
      borderRadius: 24,
      padding: "16px 24px 14px",
      background:
        "linear-gradient(165deg, rgba(24,38,54,0.94) 0%, rgba(9,17,26,0.96) 62%, rgba(6,12,19,0.98) 100%)",
      border: `1.5px solid ${accent}44`,
      boxShadow: `${shadowCard}, 0 0 ${40 + glow * 50}px ${accent}${glow > 0.2 ? "55" : "22"}`,
      overflow: "hidden",
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 1,
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
      }}
    />
    {children}
  </div>
);

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = "rgba(255,255,255,0.62)",
}) => (
  <div
    style={{
      fontFamily: C.fontUi,
      fontWeight: 800,
      fontSize: 19,
      letterSpacing: 3.4,
      textTransform: "uppercase",
      color,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ DAY ---- */

const DayCard: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();

  let index = -1;
  for (let i = 0; i < DAY_EVENTS.length; i++) {
    if (t >= DAY_EVENTS[i].at) index = i;
  }
  if (index === -1) return null;

  const current = DAY_EVENTS[index];
  const prev = index > 0 ? DAY_EVENTS[index - 1] : null;
  const p = spring({
    frame: frame - sec(current.at),
    fps: FPS,
    durationInFrames: 16,
    config: { damping: 14, stiffness: 140, mass: 0.5 },
  });
  const alert = current.tone === "alert";
  const accent = alert ? C.coral : C.mint;
  const pulse = alert ? 0.5 + 0.5 * Math.sin((t - current.at) * 8) : 0;

  const big = current.value.length > 8 ? 46 : 60;

  return (
    <div style={{ position: "absolute", left: 44, top: 52 }}>
      <CardShell accent={accent} glow={alert ? pulse * 0.9 : 0.1} style={{ minWidth: 236 }}>
        <Label color={alert ? C.coralSoft : "rgba(72,229,182,0.85)"}>{current.label}</Label>
        <div style={{ position: "relative", height: big * 1.24, marginTop: 2 }}>
          {prev && p < 1 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: C.fontDisplay,
                fontSize: big,
                color: "rgba(255,255,255,0.55)",
                transform: `translateY(${-p * big * 1.1}px)`,
                opacity: 1 - p,
              }}
            >
              {prev.value}
            </div>
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: C.fontDisplay,
              fontSize: big,
              color: alert ? C.coral : "#FFFFFF",
              transform: `perspective(420px) translateY(${(1 - p) * big * 1.05}px) rotateX(${
                (1 - p) * -62
              }deg)`,
              opacity: p,
              textShadow: alert
                ? "0 0 26px rgba(255,91,78,0.55)"
                : "0 0 22px rgba(72,229,182,0.22)",
            }}
          >
            {current.value}
          </div>
        </div>
        <div
          style={{
            marginTop: 4,
            height: 3,
            borderRadius: 3,
            width: 64 + 24 * p,
            background: accent,
            opacity: 0.75,
          }}
        />
      </CardShell>

      {alert ? (
        <div
          style={{
            marginTop: 12,
            marginLeft: 6,
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            padding: "8px 14px",
            borderRadius: 999,
            background: "rgba(255,91,78,0.14)",
            border: `1.5px solid ${C.coral}88`,
            opacity: 0.55 + 0.45 * pulse,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 10,
              background: C.coral,
              boxShadow: `0 0 12px ${C.coral}`,
            }}
          />
          <span
            style={{
              fontFamily: C.fontUi,
              fontWeight: 900,
              fontSize: 17,
              letterSpacing: 2.6,
              color: C.coralSoft,
            }}
          >
            LOCKDOWN
          </span>
        </div>
      ) : null}
    </div>
  );
};

/* --------------------------------------------------------------- BUDGET ---- */

const BudgetCard: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  if (t < CUE.budget - 0.1) return null;

  const intro = spring({
    frame: frame - sec(CUE.budget),
    fps: FPS,
    durationInFrames: 26,
    config: { damping: 16, stiffness: 110, mass: 0.6 },
  });

  let balance = BUDGET_START;
  let pulse = 0;
  let activeEvent: (typeof BUDGET_EVENTS)[number] | null = null;

  for (const e of BUDGET_EVENTS) {
    if (t >= e.at) {
      const from = balance;
      const k = interpolate(t, [e.at, e.at + 0.5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const eased = 1 - Math.pow(1 - k, 3);
      balance = from + (e.balance - from) * eased;
      if (t - e.at < 0.9) {
        activeEvent = e;
        pulse = 1 - (t - e.at) / 0.9;
      }
    }
  }

  const pct = balance / BUDGET_START;

  return (
    <div
      style={{
        position: "absolute",
        right: 44,
        top: 52,
        transform: `translateY(${(1 - intro) * -26}px) scale(${0.94 + intro * 0.06})`,
        opacity: intro,
      }}
    >
      <CardShell accent={C.mint} glow={0.12 + pulse * 0.5} style={{ minWidth: 300 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <Label color="rgba(72,229,182,0.85)">BUDGET</Label>
          <span
            style={{
              fontFamily: C.fontUi,
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: 1.6,
              color: "rgba(255,255,255,0.38)",
            }}
          >
            {Math.round(pct * 100)}% LEFT
          </span>
        </div>
        <div
          style={{
            fontFamily: C.fontDisplay,
            fontSize: 52,
            color: C.mint,
            lineHeight: 1.06,
            marginTop: 2,
            letterSpacing: 0.5,
            textShadow: `0 0 ${18 + pulse * 26}px rgba(72,229,182,${0.25 + pulse * 0.4})`,
          }}
        >
          {money(balance)}
        </div>
        <div
          style={{
            marginTop: 8,
            height: 6,
            borderRadius: 6,
            background: "rgba(255,255,255,0.09)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${pct * 100}%`,
              height: "100%",
              borderRadius: 6,
              background: `linear-gradient(90deg, ${C.mintDeep}, ${C.mint})`,
              boxShadow: `0 0 14px ${C.mint}88`,
            }}
          />
        </div>
      </CardShell>

      {activeEvent ? (
        <div
          style={{
            position: "absolute",
            right: 12,
            top: "calc(100% + 10px)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 18px",
            borderRadius: 999,
            background: activeEvent.pocket ? "rgba(72,229,182,0.16)" : "rgba(255,91,78,0.16)",
            border: `1.5px solid ${activeEvent.pocket ? C.mint : C.coral}99`,
            opacity: pulse,
            transform: `translateY(${(1 - pulse) * -14}px) scale(${1 + pulse * 0.04})`,
            boxShadow: `0 10px 30px rgba(0,0,0,0.5)`,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: C.fontDisplay,
              fontSize: 30,
              color: activeEvent.pocket ? C.mint : C.coral,
            }}
          >
            {moneyCompact(activeEvent.delta)}
          </span>
          <span
            style={{
              fontFamily: C.fontUi,
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: 1.7,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            {activeEvent.label}
          </span>
        </div>
      ) : null}
    </div>
  );
};

export const Hud: React.FC<{ t: number }> = ({ t }) => (
  <>
    <DayCard t={t} />
    <BudgetCard t={t} />
  </>
);
