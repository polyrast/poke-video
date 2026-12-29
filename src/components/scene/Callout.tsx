import { C } from "../../theme";

/** Small in-scene label chip with a leader line, appears with its upgrade. */
export const Callout: React.FC<{
  x: number;
  y: number;
  tx: number;
  ty: number;
  text: string;
  progress: number;
  color?: string;
  align?: "left" | "right";
}> = ({ x, y, tx, ty, text, progress, color = C.mint, align = "left" }) => {
  if (progress <= 0.001) return null;
  const p = Math.min(1, progress);
  const opacity = Math.min(1, (p - 0.55) / 0.45);
  const width = text.length * 8.4 + 30;
  const chipX = align === "left" ? x : x - width;

  return (
    <g opacity={opacity}>
      <line
        x1={x + (align === "left" ? 0 : 0)}
        y1={y}
        x2={tx}
        y2={ty}
        stroke={color}
        strokeWidth={2}
        opacity={0.55}
        strokeDasharray="5 5"
        pathLength={1}
        strokeDashoffset={0}
      />
      <circle cx={tx} cy={ty} r={7} fill={color} opacity={0.9} />
      <circle cx={tx} cy={ty} r={13} fill="none" stroke={color} strokeWidth={1.4} opacity={0.4} />
      <rect
        x={chipX}
        y={y - 14}
        width={width}
        height={28}
        rx={14}
        fill="rgba(6,14,20,0.86)"
        stroke={`${color}aa`}
        strokeWidth={1.6}
      />
      <text
        x={chipX + width / 2}
        y={y + 5}
        textAnchor="middle"
        fill={color}
        fontFamily={C.fontUi}
        fontWeight={800}
        fontSize={13}
        letterSpacing={1.6}
      >
        {text}
      </text>
    </g>
  );
};
