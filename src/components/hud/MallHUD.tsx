import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BATTERY_EVENTS,
  CUE,
  DAY_EVENTS,
  SLEEP_EVENTS,
  TEMP_EVENTS,
  WATER_EVENTS,
  clamp,
  sec,
} from "../../data/mallTimeline";

const valueAt = (t: number, keys: { t: number; v: number }[]) => {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (keys[k].t <= t) i = k;
  const a = keys[i];
  const b = keys[Math.min(keys.length - 1, i + 1)];
  const p = interpolate(t, [a.t, Math.max(a.t + 0.01, b.t)], [0, 1], clamp);
  return a.v + (b.v - a.v) * p;
};

const dayAt = (t: number) => {
  let day = 1;
  for (const e of DAY_EVENTS) if (e.t <= t) day = e.day;
  return day;
};

const UI = "#E7F1F2";
const MINT = "#5FE0C8";
const AMBER = "#F2B860";
const CORAL = "#FF6157";
const ICE = "#7FD3F0";

const glass: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(22,34,40,0.78), rgba(10,17,21,0.72))",
  border: "1px solid rgba(160,210,214,0.16)",
  borderRadius: 18,
  boxShadow: "0 18px 44px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
};

const Card: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  enterAt: number;
  delay?: number;
  absolute?: boolean;
}> = ({ children, style, enterAt, delay = 0, absolute = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - enterAt - delay,
    fps,
    config: { damping: 17, mass: 0.9, stiffness: 130 },
  });
  return (
    <div
      style={{
        ...glass,
        ...style,
        position: absolute ? "absolute" : "relative",
        opacity: Math.min(1, Math.max(0, p * 1.1)),
        transform: `translateY(${(1 - p) * -22}px) scale(${0.94 + p * 0.06})`,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = "rgba(207,229,228,0.55)",
}) => (
  <div
    style={{
      fontFamily: "Inter, sans-serif",
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 2.4,
      color,
      textTransform: "uppercase",
      lineHeight: 1,
    }}
  >
    {children}
  </div>
);

const Gauge: React.FC<{
  label: string;
  value: string;
  unit?: string;
  ratio: number;
  color: string;
  enterAt: number;
  warn?: boolean;
  blink?: boolean;
  frame: number;
}> = ({ label, value, unit, ratio, color, enterAt, warn, blink, frame }) => {
  const flash = blink ? (Math.sin(frame * 0.55) > 0 ? 1 : 0.35) : 1;
  return (
    <Card enterAt={enterAt} absolute={false} style={{ width: 196, padding: "12px 14px 13px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <Label>{label}</Label>
        {warn && <div style={{ width: 6, height: 6, borderRadius: 3, background: CORAL, opacity: flash }} />}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 7 }}>
        <span
          style={{
            fontFamily: "Anton, Inter, sans-serif",
            fontSize: 27,
            lineHeight: 1,
            color: warn ? CORAL : UI,
            opacity: warn ? flash : 1,
            letterSpacing: 0.5,
          }}
        >
          {value}
        </span>
        {unit && (
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 600, color: "rgba(207,229,228,0.5)" }}>
            {unit}
          </span>
        )}
      </div>
      <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.09)", marginTop: 9, overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.max(2, Math.min(1, ratio) * 100)}%`,
            height: "100%",
            borderRadius: 2,
            background: `linear-gradient(90deg, ${color}66, ${color})`,
            boxShadow: `0 0 10px ${color}77`,
          }}
        />
      </div>
    </Card>
  );
};

const BatteryBars: React.FC<{ pct: number; frame: number; low: boolean }> = ({ pct, frame, low }) => {
  const segments = 10;
  const filled = Math.round((pct / 100) * segments);
  const blink = low ? (Math.floor(frame / 8) % 2 === 0 ? 1 : 0.32) : 1;
  return (
    <div style={{ display: "flex", gap: 3, marginTop: 9 }}>
      {Array.from({ length: segments }, (_, i) => (
        <div
          key={i}
          style={{
            width: 11,
            height: 13,
            borderRadius: 2,
            background: i < filled ? (low ? CORAL : MINT) : "rgba(255,255,255,0.08)",
            opacity: i < filled ? (low ? blink : 0.95) : 0.5,
            boxShadow: i < filled && !low ? "0 0 8px rgba(95,224,200,0.5)" : "none",
          }}
        />
      ))}
    </div>
  );
};

export const MallHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const day = dayAt(t);
  const temp = Math.round(valueAt(t, TEMP_EVENTS));
  const water = Math.round(valueAt(t, WATER_EVENTS));
  const battery = Math.round(valueAt(t, BATTERY_EVENTS));
  const sleep = valueAt(t, SLEEP_EVENTS);

  const cold = t >= CUE.fiftyFour;
  const sleepLow = sleep <= 4.5;
  const batteryLow = battery <= 22;

  const dayStart = DAY_EVENTS.filter((e) => e.t <= t).slice(-1)[0]?.t ?? 0;
  const dayPop = spring({
    frame: frame - sec(dayStart),
    fps,
    config: { damping: 12, mass: 0.6, stiffness: 180 },
    durationInFrames: 18,
  });

  const glitchStart = sec(CUE.blink);
  const hit = sec(CUE.red);
  const inWindow = (a: number, len: number) => frame >= a && frame < a + len;
  const glitch =
    inWindow(glitchStart, 10) || inWindow(hit, 9) ? 0.35 + Math.abs(Math.sin(frame * 2.7)) * 0.65 : 0;
  const live = t >= CUE.blink;
  const shake = frame >= hit && frame < hit + 3 ? (frame - hit + 1) * 3 : 0;
  const glitchX = glitch > 0.3 ? Math.sin(frame * 7.3) * 6 * glitch : 0;
  const dim = t >= CUE.blink ? 0.62 : 1;
  const camBlink = Math.floor(frame / 9) % 2 === 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: "Inter, sans-serif",
        transform: `translate(${glitchX + shake}px, ${shake * 0.4}px)`,
        opacity: dim,
        filter: glitch > 0.4 ? `saturate(${1 + glitch}) hue-rotate(${glitch * 12}deg)` : undefined,
      }}
    >
      {/* top bar: day + prize */}
      <Card enterAt={sec(0.3)} style={{ left: 30, top: 56, width: 236, padding: "12px 16px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Label color="rgba(207,229,228,0.5)">Day</Label>
          <Label color="rgba(207,229,228,0.35)">Mall</Label>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <span
            style={{
              fontFamily: "Anton, Inter, sans-serif",
              fontSize: 58,
              lineHeight: 0.94,
              color: UI,
              letterSpacing: 1,
              transform: `scale(${1 + (dayPop < 1 ? (1 - dayPop) * 0.22 : 0)})`,
              transformOrigin: "left bottom",
              display: "inline-block",
              textShadow: "0 4px 22px rgba(0,0,0,0.6)",
            }}
          >
            {String(day).padStart(2, "0")}
          </span>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, fontWeight: 600, color: "rgba(207,229,228,0.45)", marginBottom: 9 }}>
            / 30
          </span>
        </div>
      </Card>

      <Card enterAt={sec(0.5)} style={{ right: 30, top: 56, width: 300, padding: "12px 18px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Label color="rgba(242,184,96,0.7)">Prize</Label>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: MINT, boxShadow: `0 0 8px ${MINT}` }} />
            <Label color="rgba(95,224,200,0.75)">Unclaimed</Label>
          </div>
        </div>
        <div
          style={{
            fontFamily: "Anton, Inter, sans-serif",
            fontSize: 42,
            lineHeight: 1.05,
            color: AMBER,
            letterSpacing: 0.6,
            textShadow: "0 0 26px rgba(242,184,96,0.35)",
          }}
        >
          $5,000,000
        </div>
      </Card>

      {/* left rail gauges */}
      <div style={{ position: "absolute", left: 30, top: 208, display: "flex", flexDirection: "column", gap: 10 }}>
        <Gauge label="Temp" value={`${temp}°F`} ratio={(temp - 40) / 40} color={cold ? ICE : AMBER} enterAt={sec(6.6)} frame={frame} />
        <Gauge label="Calories" value="2,000" unit="/ day" ratio={0.72} color={MINT} enterAt={sec(6.8)} frame={frame} />
        <Gauge label="Water" value={`${water}`} unit="L stored" ratio={water / 320} color={ICE} enterAt={sec(7.0)} frame={frame} />
        <Gauge
          label="Sleep"
          value={sleep.toFixed(1)}
          unit="hrs"
          ratio={sleep / 8}
          color={sleepLow ? CORAL : MINT}
          enterAt={sec(7.2)}
          warn={sleepLow}
          blink={sleepLow}
          frame={frame}
        />
      </div>

      {/* flashlight battery, bottom left */}
      <Card enterAt={sec(14.0)} style={{ left: 30, bottom: 300, width: 196, padding: "12px 14px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Label color="rgba(207,229,228,0.55)">Flashlight</Label>
          <span
            style={{
              fontFamily: "Anton, Inter, sans-serif",
              fontSize: 20,
              color: batteryLow ? CORAL : MINT,
              opacity: batteryLow ? (Math.floor(frame / 8) % 2 === 0 ? 1 : 0.3) : 1,
            }}
          >
            {battery}%
          </span>
        </div>
        <BatteryBars pct={battery} frame={frame} low={batteryLow} />
      </Card>

      {/* CAM 04 live indicator, final beat */}
      {live && (
        <div
          style={{
            position: "absolute",
            right: 30,
            top: 178,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 13px",
            borderRadius: 10,
            background: "rgba(36,10,10,0.82)",
            border: "1px solid rgba(255,97,87,0.45)",
            boxShadow: "0 0 26px rgba(255,97,87,0.28)",
            opacity: camBlink ? 1 : 0.55,
            transform: `scale(${0.98 + (camBlink ? 0.02 : 0)})`,
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: 4, background: CORAL, boxShadow: `0 0 12px ${CORAL}` }} />
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: "#FFB7B0" }}>
            CAM 04: LIVE
          </span>
        </div>
      )}

      {/* red vignette pulse on the hit */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 58% 62%, rgba(255,70,58,0) 35%, rgba(255,70,58,0.22) 100%)",
          opacity: interpolate(frame, [hit - 8, hit + 2, hit + 24], [0, 1, 0], clamp),
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
