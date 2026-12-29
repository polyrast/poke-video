import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, shadowCard } from "../theme";
import { words } from "../data/words";
import { FPS } from "../data/timeline";

type Token = { text: string; s: number; e: number; accent: "mint" | "coral" | null };
type Line = { words: Token[]; s: number; e: number };

const clean = (t: string) =>
  t
    .replace(/\.{2,}/g, "")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();

const ACCENT_MINT = /^[$€]|^day$/i;
const ACCENT_CORAL = /^(92|400|hundred|four)$/i;

const accentFor = (text: string): "mint" | "coral" | null => {
  const t = text.replace(/[.,!?]/g, "");
  if (ACCENT_CORAL.test(t)) return "coral";
  if (ACCENT_MINT.test(t)) return "mint";
  if (/^\d/.test(t) && !/^1$/.test(t)) return "mint";
  return null;
};

/** Turn the whisper-aligned word list into short, punchy caption lines. */
const buildLines = (): Line[] => {
  const raw: Token[] = words.map((w) => ({
    text: clean(w.t),
    s: w.s,
    e: w.e,
    accent: accentFor(clean(w.t)),
  }));

  // "CAM" + "1..." -> "CAM 1", "No" + "echo" style merging of split words
  const merged: Token[] = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    if (w.text === "CAM" && raw[i + 1]) {
      merged.push({ text: "CAM 1", s: w.s, e: raw[i + 1].e, accent: "coral" });
      i++;
      continue;
    }
    if (!w.text) continue;
    merged.push(w);
  }

  const lines: Line[] = [];
  let buf: Token[] = [];
  const flush = () => {
    if (buf.length === 0) return;
    lines.push({
      words: buf,
      s: buf[0].s,
      e: buf[buf.length - 1].e,
    });
    buf = [];
  };

  for (const w of merged) {
    buf.push(w);
    const chars = buf.reduce((a, b) => a + b.text.length + 1, 0);
    const endsSentence = /[.!?:]$/.test(w.text);
    const endsClause = /,$/.test(w.text);
    if (
      endsSentence ||
      (endsClause && buf.length >= 2) ||
      buf.length >= 4 ||
      chars > 18
    ) {
      flush();
    }
  }
  flush();

  // Never let a line linger past the next line by more than a few frames.
  for (let i = 0; i < lines.length; i++) {
    const next = lines[i + 1];
    if (next) {
      lines[i].e = Math.min(lines[i].e + 0.12, next.s - 0.02);
    }
  }
  return lines;
};

const LINES = buildLines();

const fontSizeFor = (line: Line) => {
  const chars = line.words.reduce((a, b) => a + b.text.length + 1, 0);
  if (chars > 24) return 62;
  if (chars > 19) return 72;
  if (chars > 14) return 80;
  return 92;
};

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const index = LINES.findIndex((l) => t >= l.s - 0.08 && t <= l.e + 0.14);
  if (index === -1) return null;
  const line = LINES[index];
  const size = fontSizeFor(line);
  const localT = t - line.s;

  const fadeOut = Math.min(1, Math.max(0, (line.e + 0.14 - t) / 0.16));

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 172,
        display: "flex",
        justifyContent: "center",
        paddingLeft: 60,
        paddingRight: 60,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "8%",
          right: "8%",
          top: "50%",
          height: size * 1.5,
          transform: "translateY(-50%)",
          background:
            "radial-gradient(60% 60% at 50% 50%, rgba(2,5,9,0.72) 0%, rgba(2,5,9,0.38) 55%, rgba(2,5,9,0) 100%)",
          filter: "blur(10px)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: `${size * 0.2}px`,
          maxWidth: 960,
        }}
      >
        {line.words.map((w, i) => {
          const wordT = (t - w.s) * fps;
          const shown = Math.max(0, Math.min(1, wordT / 5));
          const pop = shown * shown * (3 - 2 * shown);
          const active = t >= w.s - 0.03 && t <= w.e + 0.05;
          const color = w.accent === "coral" ? C.coral : w.accent === "mint" ? C.mint : "#FFFFFF";
          return (
            <span
              key={`${w.text}-${i}`}
              style={{
                display: "inline-block",
                fontFamily: C.fontDisplay,
                fontSize: size,
                lineHeight: 1.02,
                letterSpacing: 0.5,
                textTransform: "uppercase",
                color,
                opacity: shown * (active ? 1 : 0.94),
                transform: `translateY(${(1 - pop) * 22}px) scale(${active ? 1.045 : 1})`,
                WebkitTextStroke: `${Math.round(size * 0.14)}px #04070b`,
                paintOrder: "stroke fill",
                textShadow: `${0} ${size * 0.045}px 0 rgba(0,0,0,0.85), 0 0 ${
                  size * 0.5
                }px rgba(0,0,0,0.65)`,
                filter:
                  w.accent === "coral"
                    ? "drop-shadow(0 0 22px rgba(255,91,78,0.45))"
                    : w.accent === "mint"
                      ? "drop-shadow(0 0 18px rgba(72,229,182,0.35))"
                      : undefined,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: -34,
          left: "50%",
          transform: "translateX(-50%)",
          width: 320,
          height: 3,
          borderRadius: 3,
          background: `linear-gradient(90deg, transparent, ${C.mint}55, transparent)`,
          opacity: 0.5 + 0.2 * Math.sin(localT * 3),
        }}
      />
    </div>
  );
};

export const captionLineCount = LINES.length;
export const captionStyleNote = shadowCard;
export const captionFps = FPS;
