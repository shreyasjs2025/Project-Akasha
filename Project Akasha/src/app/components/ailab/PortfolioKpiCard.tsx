import React, { useState, useEffect } from "react";
import { type PortfolioKPI, getSparkColor } from "./ailab-data";

/* ═══════════════════════════════════════════════════════════════ */
/* Hover Visualization Components — contextual per KPI type       */
/* ═══════════════════════════════════════════════════════════════ */

/* Completion: bar — solid=current, tonal=expected, dashed vertical=last run */
function HoverCompletion({ data }: { data: Record<string, number> }) {
  const { actual, expected, lastRun } = data;
  const gap = actual - expected;
  const barColor = gap >= 0 ? "#10B981" : gap >= -5 ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", flex: 1 }}>
      <div style={{ width: "100%", height: "6px", borderRadius: "3px", background: "var(--accent)", position: "relative" }}>
        {/* Expected — tonal */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${expected}%`, borderRadius: "3px", background: "var(--border)" }} />
        {/* Current — solid fill */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${actual}%`, borderRadius: "3px", background: barColor }} />
        {/* Last run — dashed vertical line */}
        {lastRun > 0 && (
          <div style={{ position: "absolute", left: `${lastRun}%`, top: "-2px", bottom: "-2px", width: "0px", borderLeft: "1.5px dashed var(--muted-foreground)" }} />
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
          <div style={{ width: "8px", height: "0px", borderTop: "1.5px dashed var(--muted-foreground)" }} />
          <span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>Prev {lastRun}%</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
          <div style={{ width: "5px", height: "5px", borderRadius: "1px", background: "var(--border)" }} />
          <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Exp {expected}%</span>
        </div>
      </div>
    </div>
  );
}

/* Budget: pie chart — used amount vs total budget */
function HoverBudget({ data }: { data: Record<string, number> }) {
  const { used, total } = data;
  const usedAmt = Math.round((used / 100) * total);
  const cx = 22; const cy = 22; const r = 16;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const usedAngle = (used / 100) * 360;
  const startA = -90; const endA = startA + usedAngle;
  const arcPt = (a: number) => ({ x: cx + r * Math.cos(toRad(a)), y: cy + r * Math.sin(toRad(a)) });
  const s = arcPt(startA); const e = arcPt(endA);
  const usedPath = `M${cx},${cy} L${s.x},${s.y} A${r},${r} 0 ${usedAngle > 180 ? 1 : 0},1 ${e.x},${e.y} Z`;
  const s2 = arcPt(endA); const e2 = arcPt(startA + 360);
  const remPath = `M${cx},${cy} L${s2.x},${s2.y} A${r},${r} 0 ${(360 - usedAngle) > 180 ? 1 : 0},1 ${e2.x},${e2.y} Z`;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
      <svg width="44" height="44" viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
        <path d={remPath} fill="var(--accent)" />
        <path d={usedPath} fill="var(--el-text-tertiary)" />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, fill: "var(--foreground)" }}>
          {used}%
        </text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>
          <span style={{ color: "var(--foreground)", fontWeight: 600 }}>₹{usedAmt.toLocaleString()} Cr</span> used
        </span>
        <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>
          of ₹{total.toLocaleString()} Cr total
        </span>
      </div>
    </div>
  );
}

/* Cost Variance: single bar — planned baseline with variance segment */
function HoverVariance({ data }: { data: Record<string, number> }) {
  const { planned, actual, variance } = data;
  const plannedPct = (planned / actual) * 100;
  const variancePct = 100 - plannedPct;
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", flex: 1 }}>
      <div style={{ display: "flex", height: "6px", borderRadius: "3px", overflow: "hidden", background: "var(--accent)" }}>
        <div style={{ width: `${plannedPct}%`, height: "100%", background: "var(--border)" }} />
        <div style={{ width: `${variancePct}%`, height: "100%", background: "#EF4444" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
          <div style={{ width: "5px", height: "5px", borderRadius: "1px", background: "var(--border)" }} />
          <span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>Planned</span>
        </div>
        <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--el-text-secondary)" }}>₹{planned} Cr</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
          <div style={{ width: "5px", height: "5px", borderRadius: "1px", background: "#EF4444" }} />
          <span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>Overrun</span>
        </div>
        <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "#EF4444", fontWeight: 600 }}>+₹{variance} Cr</span>
      </div>
    </div>
  );
}

/* SPI: riskometer / gauge-needle style indicator */
function HoverSPI({ data }: { data: Record<string, number> }) {
  const { current, target, previous } = data;
  const spiVal = current / 100;
  const prevVal = (previous || current) / 100;
  const minSpi = 0.7; const maxSpi = 1.1;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const spiToPct = (v: number) => (Math.max(minSpi, Math.min(maxSpi, v)) - minSpi) / (maxSpi - minSpi);
  const pct = spiToPct(spiVal);
  const prevPct = spiToPct(prevVal);
  const needleAngle = 180 - pct * 180;
  const prevNeedleAngle = 180 - prevPct * 180;
  const cx = 40; const cy = 36; const r = 28;
  const arcD = (sDeg: number, eDeg: number) => {
    const s = { x: cx + r * Math.cos(toRad(180 - sDeg)), y: cy - r * Math.sin(toRad(180 - sDeg)) };
    const e = { x: cx + r * Math.cos(toRad(180 - eDeg)), y: cy - r * Math.sin(toRad(180 - eDeg)) };
    return `M${s.x},${s.y} A${r},${r} 0 0,1 ${e.x},${e.y}`;
  };
  const needleLen = r - 4;
  const nx = cx + needleLen * Math.cos(toRad(180 - needleAngle));
  const ny = cy - needleLen * Math.sin(toRad(180 - needleAngle));
  const pnx = cx + needleLen * Math.cos(toRad(180 - prevNeedleAngle));
  const pny = cy - needleLen * Math.sin(toRad(180 - prevNeedleAngle));
  const color = spiVal >= 0.95 ? "#10B981" : spiVal >= 0.90 ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <svg width="80" height="44" viewBox="0 0 80 44" style={{ overflow: "visible" }}>
        <path d={arcD(0, 60)} fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" opacity={0.5} />
        <path d={arcD(60, 120)} fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" opacity={0.5} />
        <path d={arcD(120, 180)} fill="none" stroke="#10B981" strokeWidth="4" strokeLinecap="round" opacity={0.5} />
        {/* Previous — dashed needle */}
        <line x1={cx} y1={cy} x2={pnx} y2={pny} stroke="var(--el-text-tertiary)" strokeWidth="1" strokeLinecap="round" strokeDasharray="3 2" />
        {/* Current — solid needle */}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={2.5} fill={color} />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%", marginTop: "2px" }}>
        <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>0.70</span>
        <span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>Prev {prevVal.toFixed(2)}</span>
        <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>1.10</span>
      </div>
    </div>
  );
}

/* Alerts: single vertical stacked bar with labels on right */
function HoverAlerts({ data }: { data: Record<string, number> }) {
  const { critical, high, medium } = data;
  const total = critical + high + medium;
  const items = [
    { label: "Critical", count: critical, color: "#EF4444" },
    { label: "High", count: high, color: "#F59E0B" },
    { label: "Medium", count: medium, color: "#10B981" },
  ];
  const barH = 38;
  return (
    <div style={{ display: "flex", alignItems: "stretch", gap: "8px", width: "100%" }}>
      {/* Single vertical stacked bar */}
      <div style={{ width: "16px", height: `${barH}px`, borderRadius: "3px", overflow: "hidden", display: "flex", flexDirection: "column", flexShrink: 0, background: "var(--accent)" }}>
        {items.map((it, i) => {
          const h = (it.count / total) * 100;
          return (
            <div key={it.label} style={{
              width: "100%", height: `${h}%`,
              background: it.color, opacity: 0.85,
              borderBottom: i < items.length - 1 ? "1px solid rgba(0,0,0,0.3)" : "none",
            }} />
          );
        })}
      </div>
      {/* Labels on the right */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        {items.map(it => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "4px", height: "4px", borderRadius: "1px", background: it.color, flexShrink: 0 }} />
            <span style={{ fontSize: "9px", color: "var(--el-text-secondary)", flex: 1 }}>{it.label}</span>
            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, color: it.color }}>{it.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Value at Risk: pie chart with VaR segment exploded */
function HoverRisk({ data }: { data: Record<string, number> }) {
  const { varValue, totalPortfolio } = data;
  const varPct = (varValue / totalPortfolio) * 100;

  const cx = 22; const cy = 22; const r = 16;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPt = (angle: number, radius: number, cX: number, cY: number) => ({
    x: cX + radius * Math.cos(toRad(angle)),
    y: cY + radius * Math.sin(toRad(angle)),
  });

  const startAngle = -90;
  const varAngle = (varPct / 100) * 360;
  const varEnd = startAngle + varAngle;
  const safeEnd = varEnd + (360 - varAngle);

  /* Exploded VaR segment — offset outward */
  const midAngle = startAngle + varAngle / 2;
  const explodeD = 2.5;
  const ecx = cx + explodeD * Math.cos(toRad(midAngle));
  const ecy = cy + explodeD * Math.sin(toRad(midAngle));

  const vs = arcPt(startAngle, r, ecx, ecy);
  const ve = arcPt(varEnd, r, ecx, ecy);
  const largeVar = varAngle > 180 ? 1 : 0;
  const varPath = `M${ecx},${ecy} L${vs.x},${vs.y} A${r},${r} 0 ${largeVar},1 ${ve.x},${ve.y} Z`;

  const ss = arcPt(varEnd, r, cx, cy);
  const se = arcPt(safeEnd, r, cx, cy);
  const largeSafe = (360 - varAngle) > 180 ? 1 : 0;
  const safePath = `M${cx},${cy} L${ss.x},${ss.y} A${r},${r} 0 ${largeSafe},1 ${se.x},${se.y} Z`;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
      <svg width="44" height="44" viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
        <path d={safePath} fill="var(--accent)" />
        <path d={varPath} fill="#EF4444" opacity={0.85} />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 700, fill: "var(--foreground)" }}>
          {varPct.toFixed(0)}%
        </text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
        <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>
          of ₹{totalPortfolio.toLocaleString()} Cr
        </span>
      </div>
    </div>
  );
}

/* ─── Hover visualization router ─── */
function KpiHoverViz({ kpi }: { kpi: PortfolioKPI }) {
  const d = kpi.hoverData || {};
  switch (kpi.hoverType) {
    case "completion": return <HoverCompletion data={d} />;
    case "budget":     return <HoverBudget data={d} />;
    case "variance":   return <HoverVariance data={d} />;
    case "spi":        return <HoverSPI data={d} />;
    case "alerts":     return <HoverAlerts data={d} />;
    case "risk":       return <HoverRisk data={d} />;
    default:           return null;
  }
}

/* ═══════════════════════════════════════════════��═══════════════ */
/* Single Portfolio KPI Card — contextual hover + last-run info   */
/* ═══════════════════════════════════════════════════════════════ */
export function PortfolioKpiCard({ kpi }: { kpi: PortfolioKPI }) {
  const [hovered, setHovered] = useState(false);
  const [showAlt, setShowAlt] = useState(false);
  const Icon = kpi.icon;
  const trendColor = getSparkColor(kpi.trend);
  const ease = "cubic-bezier(0.4,0,0.2,1)";

  /* #3 — Budget Used: toggle absolute value every 15s */
  useEffect(() => {
    if (!kpi.altValue) return;
    const iv = setInterval(() => setShowAlt(p => !p), 15000);
    return () => clearInterval(iv);
  }, [kpi.altValue]);

  const displayValue = (kpi.altValue && showAlt) ? kpi.altValue : kpi.value;
  /* #4 — Budget last-run toggles format with the main value */
  const displayLastRun = (kpi.altLastRun && showAlt) ? kpi.altLastRun : kpi.lastRunInfo;
  const isAlerts = kpi.hoverType === "alerts";

  return (
    <div
      className="relative rounded-lg border overflow-hidden shrink-0"
      style={{
        flex: "1 1 0%",
        minWidth: 0,
        height: "100%",
        background: "var(--card)",
        borderColor: hovered ? "var(--border)" : "var(--el-border)",
        transition: "border-color 0.2s ease",
        cursor: "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Layer 1: Default ── */}
      <div
        style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          padding: "10px 12px",
          transform: hovered ? "translateY(-14px)" : "translateY(0)",
          opacity: hovered ? 0 : 1,
          pointerEvents: hovered ? "none" : "auto",
          transition: `transform 0.3s ${ease}, opacity 0.2s ${ease}`,
        }}
      >
        {/* Icon + Label */}
        <div className="flex items-center" style={{ gap: "5px" }}>
          <Icon style={{ fontSize: 14, color: "var(--el-text-secondary)" }} />
          <span className="truncate" style={{ fontSize: "10px", fontWeight: 500, color: "var(--el-text-secondary)", lineHeight: 1.2 }}>
            {kpi.label}
          </span>
        </div>
        <div style={{ flex: 1 }} />
        {/* Value — with crossfade for Budget Used alt toggle */}
        <span style={{ fontSize: "17px", fontWeight: 700, fontFamily: "var(--font-mono)", lineHeight: 1.1, color: "var(--foreground)", transition: "opacity 0.3s ease" }}>
          {displayValue}
        </span>
        {/* Last Run info row — empty for Active Alerts (#5) */}
        <div style={{ marginTop: "5px", minHeight: "16px" }}>
          {!isAlerts && displayLastRun ? (
            <span style={{
              fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 500,
              color: "var(--muted-foreground)", lineHeight: 1.3, whiteSpace: "nowrap",
            }}>
              {displayLastRun}
            </span>
          ) : null}
        </div>
      </div>

      {/* ── Layer 2: Hover — contextual visualization ── */}
      <div
        style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          padding: "8px 10px 6px",
          transform: hovered ? "translateY(0)" : "translateY(14px)",
          opacity: hovered ? 1 : 0,
          pointerEvents: hovered ? "auto" : "none",
          transition: `transform 0.3s ${ease}, opacity 0.25s ${ease}`,
        }}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: "6px" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, fontFamily: "var(--font-mono)", lineHeight: 1.1, color: "var(--foreground)" }}>
            {displayValue}
          </span>
          {kpi.hoverType === "completion" ? (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "1px",
              fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600,
              color: "var(--el-text-secondary)", lineHeight: 1.3, whiteSpace: "nowrap",
            }}>
              +{Math.abs(kpi.trend)}%
            </span>
          ) : (kpi.hoverType === "spi") ? (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "2px",
              fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600,
              color: trendColor, lineHeight: 1.3, whiteSpace: "nowrap",
            }}>
              <span style={{ fontSize: "9px" }}>{kpi.trend > 0 ? "↑" : "↓"}</span>
              {Math.abs(kpi.trend)}%
            </span>
          ) : null}
        </div>
        {/* Contextual hover viz */}
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <KpiHoverViz kpi={kpi} />
        </div>
      </div>
    </div>
  );
}