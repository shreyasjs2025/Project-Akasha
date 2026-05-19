import React, { useState } from "react";
import { motion } from "motion/react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TuneIcon from "@mui/icons-material/Tune";
import AddIcon from "@mui/icons-material/Add";
import type { Strategy, ConstraintValues, Priority, Viability } from "./sim-types";
import { PRIORITY_PRESETS, viabilityConfig, cap, getRiskLabel } from "./sim-data";

/* ─── Next Step CTA ─── */
export function NextStepCTA({ label, sublabel, onClick, disabled, icon: Icon = ArrowForwardIcon }: {
  label: string; sublabel?: string; onClick: () => void; disabled?: boolean; icon?: React.ElementType;
}) {
  return (
    <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--divider-line)" }}>
      <button onClick={onClick} disabled={disabled} style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
        padding: "12px 20px", borderRadius: "8px", border: "none", cursor: disabled ? "default" : "pointer",
        background: disabled ? "var(--card-bg-sunken)" : "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)",
        color: disabled ? "var(--muted-foreground)" : "#FFF", fontSize: "12px", fontWeight: 600,
        opacity: disabled ? 0.5 : 1, transition: "opacity 0.2s",
      }}>
        <Icon style={{ fontSize: 16 }} /> {label}
      </button>
      {sublabel && <div style={{ fontSize: "10px", color: "#777", textAlign: "center", marginTop: "4px" }}>{sublabel}</div>}
    </div>
  );
}

/* ─── Toggle ─── */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className="flex items-center transition-colors" style={{ gap: "8px", padding: "6px 0", minHeight: "36px" }} onClick={() => onChange(!value)}>
      <div style={{ width: "32px", height: "18px", borderRadius: "9px", padding: "3px", background: value ? "#10B981" : "var(--toggle-off)", transition: "background 0.15s", display: "flex", alignItems: "center", justifyContent: value ? "flex-end" : "flex-start" }}>
        <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: value ? "var(--foreground)" : "var(--muted-foreground)" }} />
      </div>
      <span style={{ fontSize: "11px", color: value ? "var(--el-text-secondary)" : "var(--muted-foreground)" }}>{label}</span>
    </button>
  );
}

/* ─── LangGraph Decision Tree ─── */
export function LangGraphTree({ strategy }: { strategy: Strategy }) {
  const isHighConf = strategy.riskReduction >= 70;
  const nodeH = 26, gapY = 26, svgW = 240, midX = svgW / 2;
  const linearNodes = [{ label: "Detect Anomaly", color: "var(--muted-foreground)", border: "var(--card-border)" }, { label: "Evaluate Alternatives", color: "#A78BFA", border: "#A78BFA60" }];
  const actionLabel = strategy.name.length > 22 ? strategy.name.substring(0, 20) + "…" : strategy.name;
  const forkY = 8 + linearNodes.length * (nodeH + gapY);
  const totalH = forkY + nodeH + 16;
  return (
    <div style={{ marginTop: "10px", padding: "10px 8px", background: "var(--card-bg-deep)", borderRadius: "8px", border: "1px solid var(--card-border)" }}>
      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.08em", color: "var(--muted-foreground)", marginBottom: "6px", paddingLeft: "4px" }}>LANGGRAPH DECISION TREE</div>
      <svg width="100%" height={totalH} viewBox={`0 0 ${svgW} ${totalH}`} style={{ display: "block" }}>
        {linearNodes.map((node, i) => { const y = 8 + i * (nodeH + gapY); const w = Math.min(svgW - 20, Math.max(100, node.label.length * 7.2 + 28)); const x = midX - w / 2;
          return (<g key={i}>{i > 0 && <line x1={midX} y1={y - gapY + nodeH} x2={midX} y2={y} stroke="var(--svg-stroke-dim)" strokeWidth={1.5} />}<rect x={x} y={y} width={w} height={nodeH} rx={6} fill="var(--svg-fill-node)" stroke={node.border} strokeWidth={1.2} /><text x={midX} y={y + nodeH / 2 + 1} textAnchor="middle" dominantBaseline="central" fill={node.color} style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 500 }}>{node.label}</text></g>); })}
        <line x1={midX} y1={8 + (linearNodes.length - 1) * (nodeH + gapY) + nodeH} x2={midX} y2={forkY - 6} stroke="var(--svg-stroke-dim)" strokeWidth={1.5} />
        {isHighConf ? (() => { const w = Math.min(svgW - 20, Math.max(100, actionLabel.length * 7.2 + 28)); const x = midX - w / 2;
          return (<g><line x1={midX} y1={forkY - 6} x2={midX} y2={forkY} stroke="var(--svg-stroke-dim)" strokeWidth={1.5} /><rect x={x} y={forkY} width={w} height={nodeH} rx={6} fill="#10B98108" stroke="#10B98160" strokeWidth={1.2} /><text x={midX} y={forkY + nodeH / 2 + 1} textAnchor="middle" dominantBaseline="central" fill="#10B981" style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{actionLabel}</text></g>);
        })() : (() => { const fbW = 70; const actW = Math.min(svgW / 2 - 10, Math.max(80, actionLabel.length * 7 + 20)); const fbX = svgW * 0.22 - fbW / 2; const actX = svgW * 0.72 - actW / 2;
          return (<g><line x1={midX} y1={forkY - 6} x2={fbX + fbW / 2} y2={forkY} stroke="var(--svg-stroke-dim)" strokeWidth={1.5} /><line x1={midX} y1={forkY - 6} x2={actX + actW / 2} y2={forkY} stroke="var(--svg-stroke-dim)" strokeWidth={1.5} /><rect x={fbX} y={forkY} width={fbW} height={nodeH} rx={6} fill="var(--svg-fill-secondary)" stroke="var(--card-border)" strokeWidth={1.2} /><text x={fbX + fbW / 2} y={forkY + nodeH / 2 + 1} textAnchor="middle" dominantBaseline="central" fill="var(--muted-foreground)" style={{ fontSize: "9px", fontFamily: "var(--font-mono)" }}>Wait 48hrs</text><rect x={actX} y={forkY} width={actW} height={nodeH} rx={6} fill="#10B98108" stroke="#10B98160" strokeWidth={1.2} /><text x={actX + actW / 2} y={forkY + nodeH / 2 + 1} textAnchor="middle" dominantBaseline="central" fill="#10B981" style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{actionLabel}</text></g>);
        })()}
      </svg>
    </div>
  );
}

/* ─── Constraints Panel ─── */
export function ConstraintsPanel({ c, onChange, onGenerate, generating, genProgress, generated }: { c: ConstraintValues; onChange: (p: Partial<ConstraintValues>) => void; onGenerate: () => void; generating: boolean; genProgress: number; generated: boolean; }) {
  const slide = (p: Partial<ConstraintValues>) => onChange({ ...p, priority: "custom" as Priority });
  const applyPreset = (p: Exclude<Priority, "custom">) => onChange({ priority: p, ...PRIORITY_PRESETS[p] });
  const budgetColor = c.budget === 0 ? "var(--muted-foreground)" : c.budget <= 100 ? "#F59E0B" : "#10B981";
  const deadlineColor = c.deadline <= 7 ? "#EF4444" : c.deadline <= 14 ? "#F59E0B" : "#10B981";
  const riskColor = c.riskTolerance <= 35 ? "#10B981" : c.riskTolerance <= 65 ? "#F59E0B" : "#EF4444";
  const flatTrack = (color: string, pct: number) => `linear-gradient(to right, ${color} ${pct}%, var(--card-bg-sunken) ${pct}%)`;
  const presetTabs: Priority[] = c.priority === "custom" ? ["fastest", "balanced", "cheapest", "custom"] : ["fastest", "balanced", "cheapest"];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      <div style={{ marginBottom: "10px" }}>
        <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "5px" }}>RECOVERY PRIORITY</div>
        <div className="flex" style={{ gap: "4px", borderRadius: "6px" }}>
          {presetTabs.map((p) => { const sel = c.priority === p; return (
            <button key={p} className="flex-1 transition-colors" style={{ padding: "6px 0", fontSize: "11px", fontWeight: sel ? 600 : 400, borderRadius: "6px", background: sel ? "var(--accent)" : "var(--card-bg-elevated)", color: sel ? "var(--foreground)" : "var(--muted-foreground)", border: sel ? "1px solid var(--foreground)" : "1px solid var(--card-border)" }} onClick={() => p !== "custom" && applyPreset(p as Exclude<Priority, "custom">)}>{cap(p)}</button>
          ); })}
        </div>
      </div>
      {[
        { label: "Budget limit", value: c.budget === 0 ? "No limit" : `₹${c.budget} Cr`, desc: c.budget === 0 ? "No cap" : c.budget <= 50 ? "Very tight" : "Moderate", color: budgetColor, pct: (c.budget / 200) * 100, min: 0, max: 200, step: 5, field: "budget" as const, labels: ["No limit", "₹200 Cr"] },
        { label: "Must complete within", value: `${c.deadline} days`, desc: c.deadline <= 5 ? "Critical urgency" : c.deadline <= 10 ? "Tight" : "Standard", color: deadlineColor, pct: ((c.deadline - 3) / 27) * 100, min: 3, max: 30, step: 1, field: "deadline" as const, labels: ["3 days", "30 days"] },
        { label: "Risk tolerance", value: `${c.riskTolerance}%`, desc: getRiskLabel(c.riskTolerance), color: riskColor, pct: c.riskTolerance, min: 0, max: 100, step: 5, field: "riskTolerance" as const, labels: ["0%", "100%"] },
      ].map(s => (<div key={s.label} style={{ marginBottom: "10px" }}>
        <div className="flex items-center justify-between"><span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)" }}>{s.label}</span><span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 600, color: s.color }}>{s.value}</span></div>
        <div style={{ fontSize: "9px", color: "var(--muted-foreground)", marginBottom: "4px" }}>{s.desc}</div>
        <input type="range" min={s.min} max={s.max} step={s.step} value={c[s.field]} onChange={e => slide({ [s.field]: Number(e.target.value) })} className="w-full slider-themed" style={{ background: flatTrack(s.color, s.pct), "--thumb-color": s.color } as React.CSSProperties} />
        <div className="flex justify-between" style={{ marginTop: "1px" }}><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{s.labels[0]}</span><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{s.labels[1]}</span></div>
      </div>))}
      <div style={{ marginBottom: "8px" }}>
        <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "3px" }}>HARD CONSTRAINTS</div>
        <div className="flex flex-wrap" style={{ gap: "4px 10px" }}>
          <Toggle value={c.protectCriticalPath} onChange={v => onChange({ protectCriticalPath: v })} label="Protect critical path" />
          <Toggle value={c.allowOvertime} onChange={v => onChange({ allowOvertime: v })} label="Allow overtime shifts" />
        </div>
      </div>
      {generating ? (<div className="flex flex-col" style={{ gap: "4px" }}><div style={{ height: "3px", borderRadius: "2px", background: "var(--el-inner)", overflow: "hidden" }}><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(genProgress, 100)}%` }} transition={{ duration: 0.1 }} style={{ height: "100%", borderRadius: "2px", background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)" }} /></div><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#A78BFA", textAlign: "center" }}>Generating… {Math.round(Math.min(genProgress, 100))}%</span></div>
      ) : (<button onClick={onGenerate} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "8px", borderRadius: "6px", border: generated ? "1px solid #3A3A3A" : "none", background: generated ? "transparent" : "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", color: generated ? "var(--el-text-secondary)" : "#FFF", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}><AutoAwesomeIcon style={{ fontSize: 13 }} />{generated ? "Regenerate" : "Generate AI Strategies"}</button>)}
    </div>
  );
}

/* ─── Strategy Card ─── */
export function StrategyCard({ strategy, selected, onSelect, viability }: { strategy: Strategy; selected: boolean; onSelect: () => void; viability: Viability }) {
  const [expanded, setExpanded] = useState(false); const vc = viabilityConfig[viability];
  return (
    <div style={{ position: "relative" }}>
      <div onClick={onSelect} className="border transition-all cursor-pointer" style={{ borderRadius: "10px", overflow: "hidden", borderColor: selected ? "var(--foreground)" : "var(--border)", background: selected ? "var(--accent)" : "var(--el-inner)" }}>
        <div className="flex items-start" style={{ padding: "10px 12px", gap: "10px" }}>
          <div style={{ width: "16px", height: "16px", borderRadius: "50%", flexShrink: 0, marginTop: "1px", border: `2px solid ${selected ? "var(--foreground)" : "var(--border)"}`, background: selected ? "var(--foreground)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>{selected && <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--background)" }} />}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap" style={{ gap: "6px", marginBottom: "4px" }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>{strategy.name}</span>
              {strategy.recommended && (<span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: "4px", background: "#A78BFA20", color: "#A78BFA", border: "1px solid #A78BFA40" }}>AI RECOMMENDED</span>)}
              <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.05em", padding: "2px 6px", borderRadius: "3px", background: vc.bg, color: vc.color, border: `1px solid ${vc.border}` }}>{vc.label}</span>
            </div>
            <p style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.5 }}>{strategy.description}</p>
            <div className="flex items-center flex-wrap" style={{ gap: "6px", marginTop: "6px" }}>
              {[{ label: "Cost Δ", value: strategy.costDelta, color: strategy.costDelta.startsWith("−") || strategy.costDelta.startsWith("-") ? "#10B981" : "#F59E0B" }, { label: "Time Δ", value: strategy.timeDelta, color: strategy.timeDelta.startsWith("−") || strategy.timeDelta.startsWith("-") ? "#10B981" : "#F59E0B" }, { label: "Risk −", value: `${strategy.riskReduction}%`, color: "#10B981" }].map(chip => (<span key={chip.label} style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: `${chip.color}12`, color: chip.color, border: `1px solid ${chip.color}25` }}>{chip.label}: {chip.value}</span>))}
              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>AI {strategy.confidence}%</span>
            </div>
          </div>
          <button className="shrink-0 flex items-center justify-center" style={{ width: "32px", height: "32px", borderRadius: "6px", background: "var(--el-inner)", border: "1px solid var(--border)" }} onClick={e => { e.stopPropagation(); setExpanded(p => !p); }}><ExpandMoreIcon style={{ fontSize: 20, color: "var(--muted-foreground)", transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.15s" }} /></button>
        </div>
        {expanded && (<div style={{ padding: "0 12px 12px 38px", borderTop: "1px solid var(--card-border)" }}>
          <div style={{ marginTop: "10px" }}><div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: "#A78BFA", marginBottom: "4px" }}>AI RATIONALE</div><p style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.6 }}>{strategy.rationale}</p></div>
          <div style={{ marginTop: "8px" }}><div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: "#F59E0B", marginBottom: "4px" }}>TRADE-OFFS</div><p style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.6 }}>{strategy.tradeoffs}</p></div>
          {strategy.approvalRequired && (<div className="flex items-start" style={{ marginTop: "8px", gap: "5px", padding: "6px 8px", borderRadius: "6px", background: "#F59E0B08", border: "1px solid #F59E0B20" }}><WarningAmberIcon style={{ fontSize: 11, color: "#F59E0B", flexShrink: 0, marginTop: "1px" }} /><span style={{ fontSize: "9px", color: "#F59E0B", lineHeight: 1.5 }}>Approval: {strategy.approvers?.join(", ")}</span></div>)}
          <LangGraphTree strategy={strategy} />
        </div>)}
      </div>
    </div>
  );
}
