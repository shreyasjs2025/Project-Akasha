import { getRiskColor } from "./data";

/* Shared speedometer-style risk score used across alert surfaces. */
export function RiskGauge({ score, size = 34 }: { score: number; size?: number }) {
  const color = getRiskColor(score);
  const cx = size / 2;
  const cy = size / 2 + 1;
  const r = size / 2 - 4;
  const strokeW = 3;

  const arcPath = (startDeg: number, endDeg: number, radius: number) => {
    const s = Math.PI - (startDeg * Math.PI) / 180;
    const e = Math.PI - (endDeg * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(s);
    const y1 = cy - radius * Math.sin(s);
    const x2 = cx + radius * Math.cos(e);
    const y2 = cy - radius * Math.sin(e);
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };

  const needleAngle = Math.PI - ((score / 100) * 180 * Math.PI) / 180;
  const needleLen = r - 2;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy - needleLen * Math.sin(needleAngle);

  return (
    <div className="flex items-center shrink-0" style={{ gap: "5px" }}>
      <svg width={size} height={size / 2 + 4} viewBox={`0 0 ${size} ${size / 2 + 4}`}>
        <path d={arcPath(0, 180, r)} fill="none" stroke="var(--border)" strokeWidth={strokeW} strokeLinecap="round" />
        <path d={arcPath(0, (score / 100) * 180, r)} fill="none" stroke={color} strokeWidth={strokeW} strokeLinecap="round" opacity={0.9} />
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth={1.2} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={1.5} fill={color} />
      </svg>
      <div className="flex flex-col" style={{ gap: "0px" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color, fontFamily: "var(--font-mono)", lineHeight: 1.2 }}>{score}</span>
        <span style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1, whiteSpace: "nowrap" }}>Risk Score</span>
      </div>
    </div>
  );
}
