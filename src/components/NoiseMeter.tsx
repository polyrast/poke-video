import { useCurrentFrame } from "remotion";
import { C } from "../theme";
import { CUE, appearAt } from "../data/timeline";

export const getDb = (t: number): number => {
  if (t < CUE.sound) return 12;
  if (t < CUE.outbreak17) {
    return 13 + Math.sin(t * 5.1) * 1.6 + Math.sin(t * 11.3) * 0.8;
  }
  if (t < CUE.spike92) {
    return 22 + Math.sin(t * 2.2) * 0.35;
  }
  // the generator spike: hard slam, tiny overshoot, then hold at 92
  if (t < CUE.spike92 + 0.18) return 22 + (92 - 22) * ((t - CUE.spike92) / 0.18);
  if (t < CUE.spike92 + 0.5) return 92 + Math.sin((t - CUE.spike92) * 22) * 2.6;
  return 92 + Math.sin(t * 9) * 1.1;
};

const DB_MAX = 100;

export const NoiseMeter: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const show = appearAt(frame, CUE.sound - 0.1, { durInFrames: 26 });
  if (show <= 0.001) return null;

  const db = getDb(t);
  const level = Math.max(0.02, Math.min(1, db / DB_MAX));
  const danger = db > 50;
  const accent = danger ? C.coral : C.mint;
  const spikeT = t - CUE.spike92;
  const spike = spikeT > 0 ? Math.max(0, 1 - spikeT / 2.2) : 0;
  const pulse = danger ? 0.5 + 0.5 * Math.sin(t * 9) : 0;

  const tubeTop = 508;
  const tubeH = 520;
  const fillH = level * tubeH;

  const rings = [0, 1, 2, 3].map((i) => {
    const local = ((spikeT * 0.85 + i * 0.25) % 1 + 1) % 1;
    return { r: 60 + local * 240, o: (1 - local) * spike };
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: tubeTop - 58,
        opacity: show,
        transform: `translateX(${(1 - show) * -30}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 12,
          height: 26,
          marginBottom: 8,
          marginLeft: 2,
        }}
      >
        <span
          style={{
            fontFamily: C.fontUi,
            fontWeight: 800,
            fontSize: 19,
            letterSpacing: 3.6,
            color: "rgba(255,255,255,0.72)",
          }}
        >
          NOISE
        </span>
        <span
          style={{
            fontFamily: C.fontUi,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: 1.4,
            color: "rgba(255,255,255,0.32)",
            paddingBottom: 2,
          }}
        >
          LIVE
        </span>
      </div>

      <div style={{ position: "relative", width: 150, height: tubeH }}>
        {/* glow */}
        <div
          style={{
            position: "absolute",
            left: -70,
            top: tubeH * 0.25,
            width: 300,
            height: 320,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${accent}${danger ? "3a" : "1f"} 0%, transparent 68%)`,
            filter: "blur(14px)",
            opacity: 0.8 + pulse * 0.2,
          }}
        />
        {/* sound rings */}
        {danger ? (
          <svg
            width={520}
            height={520}
            style={{ position: "absolute", left: -186, top: tubeH - fillH - 200, pointerEvents: "none" }}
          >
            {rings.map((r, i) => (
              <circle
                key={i}
                cx={260}
                cy={260}
                r={r.r}
                fill="none"
                stroke={C.coral}
                strokeWidth={3}
                opacity={r.o * 0.55}
              />
            ))}
          </svg>
        ) : null}

        {/* tube */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 56,
            height: tubeH,
            borderRadius: 28,
            background: "linear-gradient(180deg, rgba(18,30,42,0.92), rgba(6,12,18,0.96))",
            border: `2px solid ${danger ? "rgba(255,91,78,0.55)" : "rgba(255,255,255,0.18)"}`,
            boxShadow: `inset 0 0 22px rgba(0,0,0,0.7), 0 0 26px ${
              danger ? "rgba(255,91,78,0.35)" : "rgba(72,229,182,0.16)"
            }`,
            overflow: "hidden",
          }}
        >
          {/* fill */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: fillH,
              background: danger
                ? "linear-gradient(180deg, #FF7A5E 0%, #FF4B3F 55%, #B3221B 100%)"
                : "linear-gradient(180deg, #58F0C4 0%, #2BCBA0 60%, #1a8f76 100%)",
              boxShadow: `0 0 26px ${accent}99`,
            }}
          />
          {/* equalizer bars */}
          <div
            style={{
              position: "absolute",
              inset: "10px 8px",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 4,
              mixBlendMode: "screen",
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const wave =
                0.3 +
                0.7 *
                  Math.abs(
                    Math.sin(
                      frame / (danger ? 3.2 : 11) + i * 0.9 + (danger ? t * 6 : 0),
                    ),
                  );
              const h = Math.min(1, wave * (danger ? 1 : 0.45)) * 0.9;
              return (
                <div
                  key={i}
                  style={{
                    width: 4,
                    height: `${h * 100}%`,
                    borderRadius: 2,
                    background:
                      i % 2 === 0 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.28)",
                  }}
                />
              );
            })}
          </div>
          {/* glass sheen */}
          <div
            style={{
              position: "absolute",
              left: 6,
              top: 6,
              width: 10,
              height: tubeH - 12,
              borderRadius: 8,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.46), rgba(255,255,255,0.04))",
              opacity: 0.5,
            }}
          />
        </div>

        {/* 50 dB danger line */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: tubeH * (1 - 50 / DB_MAX),
            width: 210,
            height: 0,
            borderTop: `2px dashed ${C.coral}aa`,
            display: "flex",
            alignItems: "center",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 208,
              top: -13,
              fontFamily: C.fontUi,
              fontWeight: 800,
              fontSize: 13,
              letterSpacing: 2.4,
              color: C.coralSoft,
              opacity: 0.85,
              whiteSpace: "nowrap",
            }}
          >
            THEY HEAR
          </span>
          <span
            style={{
              position: "absolute",
              left: 96,
              top: -11,
              padding: "3px 9px",
              borderRadius: 8,
              background: "rgba(255,91,78,0.2)",
              border: `1px solid ${C.coral}77`,
              fontFamily: C.fontUi,
              fontWeight: 900,
              fontSize: 15,
              letterSpacing: 1,
              color: C.coralSoft,
            }}
          >
            50 dB
          </span>
        </div>

        {/* live readout pill */}
        <div
          style={{
            position: "absolute",
            left: 66,
            top: tubeH - fillH - 20,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 16px",
            borderRadius: 14,
            background: "linear-gradient(160deg, rgba(16,26,38,0.95), rgba(6,12,18,0.95))",
            border: `1.5px solid ${accent}bb`,
            boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 ${18 + pulse * 26}px ${accent}66`,
            transform: `scale(${1 + (danger ? spike * 0.12 : 0)})`,
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: 9,
              background: accent,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
          <span
            style={{
              fontFamily: C.fontDisplay,
              fontSize: 27,
              color: danger ? C.coral : C.mint,
              lineHeight: 1,
            }}
          >
            {Math.round(db)} dB
          </span>
        </div>

        {/* scale ticks */}
        {[0, 50, 100].map((v) => (
          <span
            key={v}
            style={{
              position: "absolute",
              left: 64,
              top: tubeH * (1 - v / DB_MAX) - 8,
              fontFamily: C.fontUi,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
              color: "rgba(255,255,255,0.22)",
              display: v === 50 ? "none" : "block",
            }}
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
};
