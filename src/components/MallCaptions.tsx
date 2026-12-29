import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { mallWords } from "../data/mallWords";
import { FPS, clamp } from "../data/mallTimeline";

type Token = { text: string; s: number; e: number; accent: "amber" | "mint" | "coral" | "ice" | null };
type Line = { words: Token[]; s: number; e: number };

const stripTags = (raw: string) => raw.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();

const accentFor = (word: string): Token["accent"] => {
  const w = word.replace(/[.,!?]/g, "");
  if (/red/i.test(w)) return "coral";
  if (/^(cam|rec)$/i.test(w)) return "coral";
  if (/^[$]/.test(w) || /^\d{1,3}(,\d{3})+$/.test(w)) return "amber";
  if (/^\d+(\.\d+)?$/.test(w)) return "amber";
  if (/^(day|week)$/i.test(w)) return "mint";
  return null;
};

const buildLines = (): Line[] => {
  const tokens: Token[] = mallWords
    .map((w) => ({ text: stripTags(w.t), s: w.s, e: w.e, accent: accentFor(stripTags(w.t)) }))
    .filter((w) => w.text.length > 0);

  const lines: Line[] = [];
  let buf: Token[] = [];

  const flush = () => {
    if (!buf.length) return;
    lines.push({ words: buf, s: buf[0].s, e: buf[buf.length - 1].e });
    buf = [];
  };

  tokens.forEach((tok, i) => {
    const prev = buf[buf.length - 1];
    const gap = prev ? tok.s - prev.e : 0;
    if (prev && gap > 0.42) flush();
    buf.push(tok);
    const text = buf.map((b) => b.text).join(" ");
    const endsSentence = /[.!?]$/.test(tok.text);
    const next = tokens[i + 1];
    const nextGap = next ? next.s - tok.e : 99;
    const commaBreak = /,$/.test(tok.text) && buf.length >= 2;
    if (endsSentence || commaBreak || buf.length >= 3 || text.length >= 20 || nextGap > 0.42) flush();
  });
  flush();
  return lines;
};

const LINES = buildLines();

const ACCENT: Record<NonNullable<Token["accent"]>, string> = {
  amber: "#F5BE6C",
  mint: "#6FE6CD",
  coral: "#FF6B60",
  ice: "#8FDCF2",
};

export const MallCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const line =
    LINES.find((l) => t >= l.s - 0.12 && t <= l.e + 0.24) ??
    LINES.filter((l) => l.s <= t).slice(-1)[0];

  const enter = line ? spring({ frame: frame - Math.round((line.s - 0.12) * FPS), fps, config: { damping: 18, stiffness: 160, mass: 0.8 }, durationInFrames: 14 }) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 196,
        display: "flex",
        justifyContent: "center",
        padding: "0 44px",
        pointerEvents: "none",
      }}
    >
      {line && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "2px 14px",
            maxWidth: 980,
            transform: `translateY(${(1 - enter) * 16}px)`,
            opacity: Math.max(0, Math.min(1, enter * 1.2)),
          }}
        >
          {line.words.map((w, i) => {
            const shown = t >= w.s - 0.06;
            const active = t >= w.s - 0.02 && t <= w.e + 0.08;
            const isNow = active;
            const popScale = shown
              ? interpolate(t, [w.s - 0.06, w.s + 0.12], [0.9, 1], clamp)
              : 0.9;
            return (
              <span
                key={`${line.s}-${i}`}
                style={{
                  fontFamily: "Anton, Inter, sans-serif",
                  fontSize: 60,
                  lineHeight: 1.06,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  color: w.accent ? ACCENT[w.accent] : "#F3F8F8",
                  opacity: shown ? (isNow ? 1 : 0.86) : 0,
                  transform: `scale(${popScale})`,
                  display: "inline-block",
                  textShadow:
                    "0 3px 0 rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.75), 0 0 40px rgba(0,0,0,0.5)",
                  WebkitTextStroke: "2px rgba(4,10,12,0.55)",
                  paintOrder: "stroke fill",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
