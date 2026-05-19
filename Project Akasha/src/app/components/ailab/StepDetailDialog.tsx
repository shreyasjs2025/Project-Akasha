import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Tip } from "../ui/tip";
import { useIsTablet } from "../useMediaQuery";
import {
  ICON_CLR, ICON_BD, STEP_DETAIL_DATA, STEP_ACTIONS, FILE_ICONS,
  type PipelineStep, type DialogTab,
} from "./ailab-data";

/* ── Severity Pie Chart — for risk distribution ── */
function SeverityPieChart({ risks }: { risks: { severity: string }[] }) {
  if (risks.length === 0) return null;
  const counts: Record<string, number> = {};
  risks.forEach(r => { counts[r.severity] = (counts[r.severity] || 0) + 1; });
  const SEV_COLORS: Record<string, string> = { critical: "#EF4444", high: "#F59E0B", medium: "#10B981" };
  const SEV_ORDER = ["critical", "high", "medium"];
  const data = SEV_ORDER.filter(s => counts[s]).map(s => ({ name: s, value: counts[s], color: SEV_COLORS[s] || "var(--muted-foreground)" }));
  const total = data.reduce((s, d) => s + d.value, 0);
  const size = 90;
  const r = 32;
  const strokeW = 12;
  let cumAngle = -90;
  const arcs = data.map(d => {
    const angle = (d.value / total) * 360;
    const startAngle = cumAngle;
    cumAngle += angle;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = ((startAngle + angle) * Math.PI) / 180;
    const largeArc = angle > 180 ? 1 : 0;
    const x1 = size / 2 + r * Math.cos(startRad);
    const y1 = size / 2 + r * Math.sin(startRad);
    const x2 = size / 2 + r * Math.cos(endRad);
    const y2 = size / 2 + r * Math.sin(endRad);
    return { ...d, path: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`, pct: Math.round((d.value / total) * 100) };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {arcs.map((a, i) => (
          <motion.path
            key={i} d={a.path} fill="none" stroke={a.color} strokeWidth={strokeW} strokeLinecap="butt"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
          />
        ))}
        <text x={size / 2} y={size / 2 - 1} textAnchor="middle" style={{ fontSize: "14px", fontWeight: 700, fontFamily: "var(--font-mono)", fill: "var(--foreground)" }}>{total}</text>
        <text x={size / 2} y={size / 2 + 11} textAnchor="middle" style={{ fontSize: "9px", fill: "var(--muted-foreground)" }}>risks</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
        {arcs.map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: a.color, flexShrink: 0 }} />
            <span style={{ fontSize: "11px", color: "var(--el-text-secondary)", flex: 1, textTransform: "capitalize" }}>{a.name}</span>
            <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)", flexShrink: 0 }}>{a.value}</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>{a.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Findings pie chart — SVG donut ── */
function FindingsPieChart({ findings }: { findings: { category: string; items: { severity?: string }[] }[] }) {
  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4", "#EF4444"];
  const data = findings.map((c, i) => ({ name: c.category, value: c.items.length, color: COLORS[i % COLORS.length] }));
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;
  const size = 100;
  const r = 36;
  const strokeW = 14;
  let cumAngle = -90;
  const arcs = data.map(d => {
    const angle = (d.value / total) * 360;
    const startAngle = cumAngle;
    cumAngle += angle;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = ((startAngle + angle) * Math.PI) / 180;
    const largeArc = angle > 180 ? 1 : 0;
    const x1 = size / 2 + r * Math.cos(startRad);
    const y1 = size / 2 + r * Math.sin(startRad);
    const x2 = size / 2 + r * Math.cos(endRad);
    const y2 = size / 2 + r * Math.sin(endRad);
    return { ...d, path: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`, pct: Math.round((d.value / total) * 100) };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {arcs.map((a, i) => (
          <motion.path
            key={i} d={a.path} fill="none" stroke={a.color} strokeWidth={strokeW} strokeLinecap="butt"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
          />
        ))}
        <text x={size / 2} y={size / 2 - 2} textAnchor="middle" style={{ fontSize: "14px", fontWeight: 700, fontFamily: "var(--font-mono)", fill: "var(--foreground)" }}>{total}</text>
        <text x={size / 2} y={size / 2 + 10} textAnchor="middle" style={{ fontSize: "9px", fill: "var(--muted-foreground)" }}>findings</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "3px", flex: 1, minWidth: 0 }}>
        {arcs.map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: a.color, flexShrink: 0 }} />
            <span style={{ fontSize: "11px", color: "var(--el-text-secondary)", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</span>
            <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)", flexShrink: 0 }}>{a.value}</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>{a.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Step Detail Dialog                                               */
/* ═══════════════════════════════════════════════════════════════ */
export function StepDetailDialog({ stepIdx, onClose, onNavigate, steps }: {
  stepIdx: number;
  onClose: () => void;
  onNavigate: (idx: number) => void;
  steps: PipelineStep[];
}) {
  const step = steps[stepIdx];
  const isTabletSD = useIsTablet();
  const [activeTab, setActiveTab] = useState<DialogTab>("overview");
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());
  if (!step) return null;
  const StepIcon = step.icon;
  const canPrev = stepIdx > 0;
  const canNext = stepIdx < steps.length - 1;
  const detail = STEP_DETAIL_DATA[step.id];
  const totalRisks = detail?.risksIdentified?.length ?? 0;
  const triggeredAlerts = detail?.risksIdentified?.filter(r => r.alertTriggered).length ?? 0;
  const criticalFindings = detail?.detailedFindings?.flatMap(c => c.items).filter(i => i.severity === "critical").length ?? 0;
  const warningFindings = detail?.detailedFindings?.flatMap(c => c.items).filter(i => i.severity === "warning").length ?? 0;
  const totalSources = detail?.dataSourcesAnalyzed?.length ?? 0;
  const totalFiles = detail?.files?.length ?? 0;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && canPrev) onNavigate(stepIdx - 1);
      if (e.key === "ArrowRight" && canNext) onNavigate(stepIdx + 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [stepIdx, canPrev, canNext, onClose, onNavigate]);

  useEffect(() => { setActiveTab("overview"); setExpandedCategories(new Set()); }, [stepIdx]);

  const toggleCategory = (idx: number) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };

  /* ── Tab definitions ── */
  const TABS: { id: DialogTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "risks", label: "Risks & Actions", count: totalRisks },
    { id: "sources", label: "Sources & Files", count: totalSources + totalFiles },
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        key={step.id}
        initial={{ opacity: 0, scale: 0.98, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 4 }}
        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        style={{
          width: "min(680px, 94vw)", maxHeight: "88vh",
          background: "var(--card-bg)", border: "1px solid var(--border)",
          borderRadius: "12px", display: "flex", flexDirection: "column",
          boxShadow: "0 16px 64px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        {/* ── Top nav bar ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: "6px",
          padding: "10px 16px", borderBottom: "1px solid var(--divider-line)",
          flexShrink: 0,
        }}>
          <Tip label="Previous step" side="bottom">
          <button onClick={() => canPrev && onNavigate(stepIdx - 1)} style={{
            width: isTabletSD ? "40px" : "28px", height: isTabletSD ? "40px" : "28px", borderRadius: "6px", border: "none",
            background: canPrev ? "var(--accent)" : "transparent",
            cursor: canPrev ? "pointer" : "default",
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: canPrev ? 1 : 0.25, flexShrink: 0,
          }}>
            <ChevronLeftIcon style={{ fontSize: 16, color: "var(--foreground)" }} />
          </button>
          </Tip>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", minWidth: 0 }}>
            <div style={{
              width: "24px", height: "24px", borderRadius: "50%",
              background: "var(--card-bg-deep)", border: `1.5px solid ${ICON_BD}`,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <StepIcon style={{ fontSize: 12, color: ICON_CLR }} />
            </div>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {step.name}
            </span>
            <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>
              {step.id}/{steps.length}
            </span>
          </div>
          <Tip label="Next step" side="bottom">
          <button onClick={() => canNext && onNavigate(stepIdx + 1)} style={{
            width: isTabletSD ? "40px" : "28px", height: isTabletSD ? "40px" : "28px", borderRadius: "6px", border: "none",
            background: canNext ? "var(--accent)" : "transparent",
            cursor: canNext ? "pointer" : "default",
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: canNext ? 1 : 0.25, flexShrink: 0,
          }}>
            <ChevronRightIcon style={{ fontSize: 16, color: "var(--foreground)" }} />
          </button>
          </Tip>
          <div style={{ width: "1px", height: "16px", background: "var(--border)", flexShrink: 0 }} />
          <Tip label="Close" side="bottom">
          <button onClick={onClose} style={{
            width: isTabletSD ? "40px" : "28px", height: isTabletSD ? "40px" : "28px", borderRadius: "6px", border: "none",
            background: "var(--accent)", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <CloseIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
          </button>
          </Tip>
        </div>

        {/* ── Key stats strip ── */}
        <div style={{ padding: "14px 20px", display: "flex", gap: "24px", alignItems: "center", flexShrink: 0, borderBottom: "1px solid var(--divider-line)" }}>
          {[
            { label: "Confidence", value: `${step.confidence}%`, color: step.confidence >= 90 ? "#10B981" : step.confidence >= 85 ? "#F59E0B" : "#EF4444" },
            { label: "Agent Processing", value: step.time, color: "var(--foreground)" },
            { label: "Risks Found", value: String(totalRisks), color: totalRisks > 0 ? "#EF4444" : "var(--foreground)" },
            { label: "Alerts Sent", value: String(triggeredAlerts), color: triggeredAlerts > 0 ? "#F59E0B" : "var(--foreground)" },
            { label: "Sources", value: String(totalSources), color: "var(--foreground)" },
          ].map(stat => (
            <div key={stat.label}>
              <div style={{ fontSize: "10px", color: "var(--muted-foreground)", marginBottom: "3px" }}>{stat.label}</div>
              <div style={{ fontSize: "16px", fontWeight: 700, fontFamily: "var(--font-mono)", color: stat.color, lineHeight: 1.1 }}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* ── Tab switcher — flat underline style ── */}
        <div style={{
          display: "flex", gap: "0px",
          borderBottom: "1px solid var(--divider-line)", flexShrink: 0,
        }}>
          {TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1"
                style={{
                  position: "relative",
                  padding: "10px 14px", border: "none", cursor: "pointer",
                  background: "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  transition: "all 0.15s ease",
                  borderRight: idx < TABS.length - 1 ? "1px solid var(--divider-line)" : "none",
                  minHeight: isTabletSD ? "44px" : undefined,
                }}
              >
                {/* Adani gradient active indicator */}
                {isActive && (
                  <div style={{
                    position: "absolute", bottom: "-1px", left: 0, right: 0, height: "2px",
                    background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)",
                    borderRadius: "1px 1px 0 0",
                  }} />
                )}
                <span style={{
                  fontSize: "11px", fontWeight: isActive ? 600 : 500,
                  color: isActive ? "var(--foreground)" : "var(--el-text-secondary)",
                }}>{tab.label}</span>
                {tab.count != null && tab.count > 0 && (
                  <span style={{
                    fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600,
                    padding: "1px 6px", borderRadius: "9999px",
                    background: isActive ? "var(--foreground)15" : "var(--el-inner)",
                    color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                  }}>{tab.count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Scrollable tab content ── */}
        <div style={{ flex: 1, overflow: "auto", padding: "16px 20px" }} className="[&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded">

          {/* ━━ OVERVIEW TAB ━━ */}
          {activeTab === "overview" && (
            <>
              {/* Findings pie chart */}
              {detail?.detailedFindings && detail.detailedFindings.length > 0 && (
                <div style={{ marginBottom: "20px", padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--divider-line)" }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "12px" }}>
                    Findings by Category
                  </div>
                  <FindingsPieChart findings={detail.detailedFindings} />
                </div>
              )}

              {/* Critical + warning items */}
              {(criticalFindings > 0 || warningFindings > 0) && (
                <div style={{ marginBottom: "18px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "8px" }}>
                    Needs Attention
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    {detail?.detailedFindings?.flatMap(c => c.items).filter(i => i.severity === "critical" || i.severity === "warning").map((item, ii) => (
                      <div key={ii} style={{
                        display: "flex", alignItems: "flex-start", gap: "8px",
                        padding: "7px 10px", borderRadius: "6px",
                        background: "var(--el-inner)", border: "1px solid var(--divider-line)",
                      }}>
                        <span style={{
                          width: "4px", height: "4px", borderRadius: "50%", flexShrink: 0, marginTop: "6px",
                          background: "var(--el-text-tertiary)",
                        }} />
                        <span style={{ fontSize: "11px", lineHeight: 1.5, color: "var(--foreground)", flex: 1 }}>{item.text}</span>
                        <span style={{
                          fontSize: "9px", fontWeight: 600, letterSpacing: "0.03em",
                          padding: "2px 6px", borderRadius: "3px", lineHeight: 1.4, flexShrink: 0,
                          background: "var(--accent)",
                          color: item.severity === "critical" ? "#EF4444" : "#F59E0B",
                        }}>{item.severity === "critical" ? "CRIT" : "WARN"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Category accordion — progressive disclosure */}
              {detail?.detailedFindings && (
                <div style={{ marginBottom: "18px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "8px" }}>
                    All Findings
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    {detail.detailedFindings.map((cat, ci) => {
                      const isOpen = expandedCategories.has(ci);
                      const catCrit = cat.items.filter(i => i.severity === "critical").length;
                      const catWarn = cat.items.filter(i => i.severity === "warning").length;
                      return (
                        <div key={ci}>
                          <button
                            onClick={() => toggleCategory(ci)}
                            style={{
                              width: "100%", display: "flex", alignItems: "center", gap: "8px",
                              padding: "7px 8px", borderRadius: "5px", border: "none",
                              background: isOpen ? "var(--el-inner)" : "transparent",
                              cursor: "pointer", textAlign: "left",
                            }}
                          >
                            <ExpandMoreIcon style={{
                              fontSize: 16, color: "var(--el-text-tertiary)",
                              transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
                              transition: "transform 0.15s ease",
                            }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1 }}>{cat.category}</span>
                            
                            {catCrit > 0 && <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em", padding: "2px 6px", borderRadius: "3px", background: "var(--accent)", color: "#EF4444" }}>{catCrit} CRIT</span>}
                            {catWarn > 0 && <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em", padding: "2px 6px", borderRadius: "3px", background: "var(--accent)", color: "#F59E0B" }}>{catWarn} WARN</span>}
                          </button>
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                style={{ overflow: "hidden" }}
                              >
                                <div style={{ padding: "4px 0 8px 32px", display: "flex", flexDirection: "column", gap: "4px" }}>
                                  {cat.items.map((item, ii) => (
                                    <div key={ii} style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                                      <span style={{
                                        width: "4px", height: "4px", borderRadius: "50%", flexShrink: 0, marginTop: "7px",
                                        background: "var(--el-text-tertiary)",
                                      }} />
                                      <span style={{ fontSize: "11px", lineHeight: 1.6, color: "var(--el-text-secondary)", flex: 1 }}>{item.text}</span>
                                      {item.severity && item.severity !== "info" && (
                                        <span style={{
                                          fontSize: "9px", fontWeight: 600, padding: "1px 5px", borderRadius: "3px", lineHeight: 1.4, flexShrink: 0,
                                          background: "var(--accent)",
                                          color: item.severity === "critical" ? "#EF4444" : "#F59E0B",
                                        }}>{item.severity === "critical" ? "CRIT" : "WARN"}</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Connected Systems */}
              <div>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--el-text-secondary)", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: "6px" }}>Connected Systems</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                  {step.integrations.map(name => (
                    <span key={name} style={{
                      fontSize: "10px", padding: "4px 10px", borderRadius: "5px",
                      background: "var(--el-inner)", border: "1px solid var(--border)",
                      color: "var(--el-text-secondary)",
                    }}>{name}</span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ━━ RISKS & ACTIONS TAB ━━ */}
          {activeTab === "risks" && (
            <>
              {detail?.risksIdentified && detail.risksIdentified.length > 0 ? (
                <>
                  {/* Severity pie chart */}
                  <div style={{ marginBottom: "16px", padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--divider-line)" }}>
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "12px" }}>Severity Distribution</div>
                    <SeverityPieChart risks={detail.risksIdentified} />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {[...detail.risksIdentified]
                      .sort((a, b) => {
                        const ord: Record<string, number> = { critical: 0, high: 1, medium: 2 };
                        return (ord[a.severity] ?? 3) - (ord[b.severity] ?? 3);
                      })
                      .map((risk, ri) => (
                      <div key={ri} style={{
                        padding: "10px 12px", borderRadius: "6px",
                        background: "var(--el-inner)",
                        border: "1px solid var(--divider-line)",
                      }}>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "6px" }}>
                          <span style={{
                            fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em",
                            background: "var(--accent)",
                            color: risk.severity === "critical" ? "#EF4444" : risk.severity === "high" ? "#F59E0B" : "#10B981",
                            padding: "2px 7px", borderRadius: "3px", lineHeight: 1.4, flexShrink: 0,
                            textTransform: "uppercase",
                          }}>{risk.severity.toUpperCase()}</span>
                          <span style={{ fontSize: "11px", lineHeight: 1.5, color: "var(--foreground)", flex: 1 }}>{risk.risk}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                          {risk.alertTriggered ? (
                            <>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "10px", fontWeight: 500, color: "var(--el-text-secondary)" }}>
                                <NotificationsActiveIcon style={{ fontSize: 11, color: "#F59E0B" }} />
                                Alert Sent
                              </span>
                              {risk.alertSentTo && (
                                <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>→ {risk.alertSentTo}</span>
                              )}
                            </>
                          ) : (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "10px", color: "var(--muted-foreground)" }}>
                              <InfoOutlinedIcon style={{ fontSize: 11, color: "var(--el-text-tertiary)" }} />
                              Monitoring
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "40px 20px" }}>
                  <CheckCircleIcon style={{ fontSize: 32, color: "#10B981", opacity: 0.6, marginBottom: "10px" }} />
                  <div style={{ fontSize: "12px", color: "var(--el-text-secondary)", fontWeight: 500 }}>No risks identified</div>
                  <div style={{ fontSize: "10px", color: "var(--muted-foreground)", marginTop: "4px" }}>This step completed within expected parameters</div>
                </div>
              )}
            </>
          )}

          {/* ━━ SOURCES & FILES TAB ━━ */}
          {activeTab === "sources" && (
            <>
              {detail?.dataSourcesAnalyzed && detail.dataSourcesAnalyzed.length > 0 && (
                <div style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Data Sources</span>
                    <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                      {detail.dataSourcesAnalyzed.reduce((s, d) => s + d.records, 0).toLocaleString()} records
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    {detail.dataSourcesAnalyzed.map((ds, di) => {
                      const ext = ds.name.split(".").pop()?.toLowerCase() || "";
                      const DSIcon = FILE_ICONS[ext] || InsertDriveFileIcon;
                      return (
                        <div key={`ds-${di}`} style={{
                          display: "flex", alignItems: "center", gap: "8px",
                          padding: "8px 10px", borderRadius: "6px",
                          background: "var(--el-inner)", border: "1px solid var(--divider-line)",
                          cursor: "pointer",
                        }}>
                          <DSIcon style={{ fontSize: 15, color: "var(--muted-foreground)", flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: "11px", color: "var(--foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ds.name}</div>
                            <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{ds.records.toLocaleString()} {ds.type.toLowerCase()}</div>
                          </div>
                          <span style={{
                            fontSize: "9px", fontWeight: 500, padding: "2px 6px", borderRadius: "3px",
                            background: "var(--accent)", color: "var(--muted-foreground)",
                            textTransform: "uppercase", flexShrink: 0,
                          }}>{ext}</span>
                          <Tip label="Download" side="top">
                          <button style={{ width: "24px", height: "24px", borderRadius: "5px", border: "none", background: "var(--accent)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <FileDownloadIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                          </button>
                          </Tip>
                          <Tip label="Open" side="top">
                          <button style={{ width: "24px", height: "24px", borderRadius: "5px", border: "none", background: "var(--accent)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <OpenInNewIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                          </button>
                          </Tip>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {detail?.files && detail.files.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Generated Reports</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    {detail.files.map((file, fi) => {
                      const FIcon = FILE_ICONS[file.type] || InsertDriveFileIcon;
                      return (
                        <div key={`file-${fi}`} style={{
                          display: "flex", alignItems: "center", gap: "8px",
                          padding: "8px 10px", borderRadius: "6px",
                          background: "var(--el-inner)", border: "1px solid var(--divider-line)",
                          cursor: "pointer",
                        }}>
                          <FIcon style={{ fontSize: 15, color: "var(--muted-foreground)", flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: "11px", color: "var(--foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.name}</div>
                          </div>
                          <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>{file.size}</span>
                          <span style={{
                            fontSize: "9px", fontWeight: 600, padding: "2px 6px", borderRadius: "3px",
                            background: "var(--accent)", color: "var(--muted-foreground)",
                            textTransform: "uppercase", letterSpacing: "0.03em", flexShrink: 0,
                          }}>{file.type}</span>
                          <Tip label="Download" side="top">
                          <button style={{ width: "24px", height: "24px", borderRadius: "5px", border: "none", background: "var(--accent)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <FileDownloadIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                          </button>
                          </Tip>
                          <Tip label="Open" side="top">
                          <button style={{ width: "24px", height: "24px", borderRadius: "5px", border: "none", background: "var(--accent)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <OpenInNewIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                          </button>
                          </Tip>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Footer — action buttons ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: "6px",
          padding: "10px 20px", borderTop: "1px solid var(--divider-line)",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", gap: "4px", flex: 1 }}>
            {STEP_ACTIONS.map(a => {
              const AIcon = a.icon;
              return (
                <Tip label={a.label} side="top" key={a.label}>
                <button style={{
                  display: "flex", alignItems: "center", gap: "4px",
                  padding: isTabletSD ? "8px 12px" : "5px 8px", borderRadius: "4px",
                  border: "1px solid var(--border)",
                  background: "var(--el-inner)", cursor: "pointer",
                  transition: "all 0.1s ease",
                  minHeight: isTabletSD ? "40px" : undefined,
                }}>
                  <AIcon style={{ fontSize: 13, color: "var(--el-text-secondary)" }} />
                  <span style={{ fontSize: "10px", color: "var(--el-text-secondary)" }}>{a.label}</span>
                </button>
                </Tip>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}