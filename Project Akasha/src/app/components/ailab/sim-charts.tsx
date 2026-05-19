import React, { useMemo } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  RadarChart, Radar as RechartsRadar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
} from "recharts";
import type { Strategy, SimResult } from "./sim-types";

/* ─── Severity Distribution Pie ─── */
export function SeverityPie() {
  const data = [{ name: "Critical", value: 2, color: "#EF4444" }, { name: "Warning", value: 3, color: "#F59E0B" }, { name: "Info", value: 5, color: "#10B981" }];
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>SEVERITY DISTRIBUTION</div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <PieChart width={80} height={80}>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={20} outerRadius={35} strokeWidth={0}>
            {data.map(d => <Cell key={d.name} fill={d.color} />)}
          </Pie>
        </PieChart>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {data.map(d => (<div key={d.name} className="flex items-center" style={{ gap: "6px" }}><div style={{ width: "6px", height: "6px", borderRadius: "2px", background: d.color }} /><span style={{ fontSize: "10px", color: "var(--el-text-secondary)" }}>{d.name}</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)" }}>{d.value}</span></div>))}
        </div>
      </div>
    </div>
  );
}

/* ─── Risk Heatmap Matrix ─── */
export function RiskMatrix({ selectedProjectIds, allProjects }: { selectedProjectIds?: string[]; allProjects?: boolean }) {
  const rows = ["Schedule", "Cost", "Quality", "Resource"];
  const allCols = ["TN-01", "GJ-01", "RJ-02"];
  const cols = (allProjects || !selectedProjectIds || selectedProjectIds.length === 0) ? allCols : allCols.filter(c => selectedProjectIds.includes(c));
  const values: Record<string, Record<string, number>> = {
    Schedule: { "TN-01": 85, "GJ-01": 45, "RJ-02": 20 }, Cost: { "TN-01": 70, "GJ-01": 30, "RJ-02": 15 },
    Quality: { "TN-01": 40, "GJ-01": 25, "RJ-02": 10 }, Resource: { "TN-01": 60, "GJ-01": 55, "RJ-02": 30 },
  };
  const getColor = (v: number) => v >= 70 ? "#EF444480" : v >= 40 ? "#F59E0B60" : "#10B98140";
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>RISK HEATMAP</div>
      <div style={{ display: "grid", gridTemplateColumns: `60px repeat(${cols.length}, 1fr)`, gap: "2px" }}>
        <div />
        {cols.map(c => <div key={c} style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", textAlign: "center", padding: "2px" }}>{c}</div>)}
        {rows.map(r => (<div style={{ display: "contents" }} key={r}>
          <div style={{ fontSize: "9px", color: "var(--muted-foreground)", display: "flex", alignItems: "center", paddingRight: "4px" }}>{r}</div>
          {cols.map(c => { const v = values[r]?.[c] ?? 0; return (
            <div key={`${r}-${c}`} style={{ height: "24px", borderRadius: "3px", background: getColor(v), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)" }}>{v}</span>
            </div>
          ); })}
        </div>))}
      </div>
    </div>
  );
}

/* ─── Strategy Radar Chart ─── */
export function StrategyRadar({ strategies, selectedId }: { strategies: Strategy[]; selectedId: string | null }) {
  const selected = strategies.find(s => s.id === selectedId);
  if (!selected) return null;
  const data = [
    { axis: "Cost", value: Math.max(0, 100 - parseFloat(selected.costDelta.replace(/[^0-9.]/g, "")) * 5) },
    { axis: "Speed", value: selected.timeDelta.startsWith("−") ? 85 : 40 },
    { axis: "Risk ↓", value: selected.riskReduction },
    { axis: "Confidence", value: selected.confidence },
    { axis: "Feasibility", value: selected.recommended ? 90 : 60 },
  ];
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>STRATEGY PROFILE — {selected.name.toUpperCase()}</div>
      <ResponsiveContainer width="100%" height={160}>
        <RadarChart data={data}>
          <PolarGrid key="polar-grid" stroke="var(--grid-line)" />
          <PolarAngleAxis key="polar-angle" dataKey="axis" tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} />
          <PolarRadiusAxis key="polar-radius" domain={[0, 100]} tick={false} axisLine={false} />
          <RechartsRadar key="radar-data" dataKey="value" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.15} strokeWidth={1.5} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ─── Monte Carlo Convergence Chart ─── */
export function ConvergenceChart({ progress, iterations }: { progress: number; iterations: number }) {
  const points = useMemo(() => {
    const pts = []; const n = Math.max(2, Math.round((progress / 100) * 30));
    for (let i = 0; i < n; i++) { const x = Math.round((i / 30) * iterations); const noise = 15 * Math.exp(-i * 0.12); const base = 78 + 14 * (1 - Math.exp(-i * 0.15)); pts.push({ idx: i, iter: x, confidence: Math.round(base + (Math.random() - 0.5) * noise * 2) }); }
    return pts;
  }, [progress, iterations]);
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>CONVERGENCE CURVE</div>
      <ResponsiveContainer width="100%" height={100}>
        <AreaChart data={points}>
          <CartesianGrid key="cg" strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis key="x" dataKey="iter" tick={{ fontSize: 8, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
          <YAxis key="y" domain={[60, 100]} tick={{ fontSize: 8, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={25} />
          <Area key="area" type="monotone" dataKey="confidence" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.1} strokeWidth={1.5} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ─── Distribution Histogram ─── */
export function DistributionHistogram() {
  const data = Array.from({ length: 15 }, (_, i) => ({ bin: `${-15 + i * 2}d`, count: Math.round(20 + 80 * Math.exp(-((i - 7) ** 2) / 8)) }));
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>SCHEDULE IMPACT DISTRIBUTION</div>
      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={data}>
          <CartesianGrid key="cg" strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis key="x" dataKey="bin" tick={{ fontSize: 7, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} interval={2} />
          <YAxis key="y" tick={{ fontSize: 7, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={20} />
          <Bar key="bar" dataKey="count" fill="#3B82F6" fillOpacity={0.6} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ─── Impact Waterfall (for report) ─── */
export function ImpactWaterfall({ result }: { result: SimResult }) {
  const data = [
    { name: "Baseline", value: 100, fill: "var(--muted-foreground)" },
    { name: "Risk ↓", value: -parseInt(result.riskReduction.replace(/[^0-9]/g, "") || "0"), fill: "#10B981" },
    { name: "Schedule", value: result.completionDelta.startsWith("−") ? -8 : 5, fill: result.completionDelta.startsWith("−") ? "#10B981" : "#EF4444" },
    { name: "Cost Δ", value: result.costDelta.startsWith("+") ? 12 : -5, fill: result.costDelta.startsWith("+") ? "#F59E0B" : "#10B981" },
    { name: "Net Score", value: 85, fill: "#A78BFA" },
  ];
  return (
    <div style={{ padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>IMPACT ANALYSIS</div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={data}>
          <CartesianGrid key="cg" strokeDasharray="3 3" stroke="var(--grid-line)" />
          <XAxis key="x" dataKey="name" tick={{ fontSize: 8, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
          <YAxis key="y" tick={{ fontSize: 8, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={25} />
          <Tooltip key="tooltip" contentStyle={{ background: "var(--card-bg)", border: "1px solid var(--grid-line)", borderRadius: "6px", fontSize: "10px" }} />
          <Bar key="bar" dataKey="value" radius={[3, 3, 0, 0]}>{data.map((d, i) => <Cell key={i} fill={d.fill} />)}</Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
