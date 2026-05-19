import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import CloseIcon from "@mui/icons-material/Close";
import ScienceIcon from "@mui/icons-material/Science";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { KpiItem } from "./data";
import { Tip } from "./ui/tip";
import { useIsTablet } from "./useMediaQuery";

/* ─── KPI drill-down data per metric ─── */
interface KpiDetail {
  summary: string;
  drivers: { label: string; value: string; impact: "positive" | "negative" | "neutral" }[];
  actions: { label: string; type: "simulate" | "agent" | "alert"; desc: string }[];
  breakdown: { label: string; value: string; pct: number; color: string }[];
}

const KPI_DETAILS: Record<string, KpiDetail> = {
  "Cost Variance": {
    summary: "Portfolio-wide cost variance of ₹142 Cr is primarily driven by TN-01 Tirunelveli equipment procurement overrun and GJ-01 Kutch weather-related delays.",
    drivers: [
      { label: "TN-01 Equipment Procurement", value: "+₹89 Cr", impact: "negative" },
      { label: "GJ-01 Weather Delays", value: "+₹42 Cr", impact: "negative" },
      { label: "RJ-02 Under-spend (Savings)", value: "-₹31 Cr", impact: "positive" },
      { label: "Contingency Usage", value: "+₹18 Cr", impact: "negative" },
      { label: "Forex Fluctuation", value: "+₹24 Cr", impact: "negative" },
    ],
    actions: [
      { label: "Simulate Budget Reallocation", type: "simulate", desc: "Model cross-project budget transfer from RJ-02 surplus" },
      { label: "Add AI Agent to Monitor", type: "agent", desc: "Deploy cost-tracking agent for real-time variance alerts" },
      { label: "Trigger Procurement Review", type: "alert", desc: "Flag TN-01 procurement for vendor renegotiation" },
    ],
    breakdown: [
      { label: "TN-01 Tirunelveli", value: "₹89 Cr", pct: 63, color: "#EF4444" },
      { label: "GJ-01 Kutch", value: "₹42 Cr", pct: 30, color: "#F59E0B" },
      { label: "Other", value: "₹11 Cr", pct: 7, color: "#6B7280" },
    ],
  },
  "Active Portfolio Value": {
    summary: "Total active portfolio stands at ₹12,450 Cr across 12 projects. Growth driven by new project additions in Q3 and revised estimates for ongoing projects.",
    drivers: [
      { label: "New Projects Q3", value: "+₹1,200 Cr", impact: "positive" },
      { label: "Revised Estimates", value: "+₹320 Cr", impact: "neutral" },
      { label: "Completed Projects", value: "-₹680 Cr", impact: "positive" },
      { label: "Scope Changes", value: "+₹160 Cr", impact: "negative" },
    ],
    actions: [
      { label: "Simulate Portfolio Growth", type: "simulate", desc: "Model portfolio expansion scenarios for next fiscal" },
      { label: "Deploy Valuation Agent", type: "agent", desc: "Auto-track real-time portfolio valuation changes" },
      { label: "Generate Board Report", type: "alert", desc: "Create executive summary for upcoming board meeting" },
    ],
    breakdown: [
      { label: "Solar Projects", value: "₹8,200 Cr", pct: 66, color: "#F59E0B" },
      { label: "Wind Projects", value: "₹2,800 Cr", pct: 22, color: "#3B82F6" },
      { label: "Hybrid", value: "₹1,450 Cr", pct: 12, color: "#10B981" },
    ],
  },
  "On Schedule": {
    summary: "67% of projects (8 of 12) are on schedule. 2 projects critical, 2 at risk. TN-01 is the most delayed with SPI 0.78.",
    drivers: [
      { label: "TN-01 SPI Degradation", value: "SPI 0.78", impact: "negative" },
      { label: "GJ-01 Weather Impact", value: "SPI 0.89", impact: "negative" },
      { label: "RJ-02 Ahead of Plan", value: "SPI 1.02", impact: "positive" },
      { label: "Resource Bottlenecks", value: "3 sites", impact: "negative" },
    ],
    actions: [
      { label: "Simulate Schedule Recovery", type: "simulate", desc: "Model fast-track options for delayed projects" },
      { label: "Deploy Schedule Agent", type: "agent", desc: "AI monitoring for early schedule deviation detection" },
      { label: "Escalate Critical Delays", type: "alert", desc: "Send delay alerts to project directors" },
    ],
    breakdown: [
      { label: "On Track", value: "8 projects", pct: 67, color: "#10B981" },
      { label: "At Risk", value: "2 projects", pct: 17, color: "#F59E0B" },
      { label: "Critical", value: "2 projects", pct: 16, color: "#EF4444" },
    ],
  },
  "Average SPI": {
    summary: "Portfolio average SPI of 0.94 shows slight decline from 0.96 last month. TN-01 is the primary drag at 0.78, while RJ-02 continues strong at 1.02.",
    drivers: [
      { label: "TN-01 Civil Work Delays", value: "-0.04 SPI", impact: "negative" },
      { label: "GJ-01 Monsoon Impact", value: "-0.02 SPI", impact: "negative" },
      { label: "RJ-02 Fast-track Success", value: "+0.02 SPI", impact: "positive" },
      { label: "Resource Reallocation", value: "+0.01 SPI", impact: "positive" },
    ],
    actions: [
      { label: "Simulate SPI Recovery", type: "simulate", desc: "Model crew augmentation and schedule compression" },
      { label: "Deploy SPI Monitor Agent", type: "agent", desc: "Daily SPI tracking with predictive alerts" },
      { label: "Root Cause Analysis", type: "alert", desc: "Deep-dive into TN-01 performance factors" },
    ],
    breakdown: [
      { label: "TN-01", value: "SPI 0.78", pct: 78, color: "#EF4444" },
      { label: "GJ-01", value: "SPI 0.89", pct: 89, color: "#F59E0B" },
      { label: "RJ-02", value: "SPI 1.02", pct: 100, color: "#10B981" },
    ],
  },
  "Risk Exposure": {
    summary: "3 projects flagged with elevated risk. TN-01 critical risk (score 85), GJ-01 moderate (65), and one emerging risk in supply chain.",
    drivers: [
      { label: "TN-01 Schedule + Cost", value: "Risk 85", impact: "negative" },
      { label: "GJ-01 Weather Dependency", value: "Risk 65", impact: "negative" },
      { label: "Supply Chain Volatility", value: "Risk 52", impact: "negative" },
      { label: "RJ-02 Risk Mitigated", value: "Risk 32", impact: "positive" },
    ],
    actions: [
      { label: "Simulate Risk Cascade", type: "simulate", desc: "Model multi-project risk propagation scenarios" },
      { label: "Deploy Risk Agent", type: "agent", desc: "Continuous risk scoring with automated escalation" },
      { label: "Trigger Risk Review", type: "alert", desc: "Initiate cross-functional risk assessment meeting" },
    ],
    breakdown: [
      { label: "Critical", value: "1 project", pct: 33, color: "#EF4444" },
      { label: "At Risk", value: "1 project", pct: 33, color: "#F59E0B" },
      { label: "On Track", value: "1 project", pct: 34, color: "#10B981" },
    ],
  },
};

/* Default detail for any metric not explicitly mapped */
const DEFAULT_DETAIL: KpiDetail = {
  summary: "This metric is tracked across the portfolio. Click actions below to analyze deeper or set up automated monitoring.",
  drivers: [
    { label: "Primary Factor", value: "Under Analysis", impact: "neutral" },
    { label: "Secondary Factor", value: "Monitoring", impact: "neutral" },
  ],
  actions: [
    { label: "Run Simulation", type: "simulate", desc: "Model scenarios affecting this metric" },
    { label: "Add AI Agent", type: "agent", desc: "Set up automated monitoring and alerts" },
    { label: "Create Alert Rule", type: "alert", desc: "Configure threshold-based notifications" },
  ],
  breakdown: [],
};

interface KpiDetailDialogProps {
  kpi: KpiItem | null;
  open: boolean;
  onClose: () => void;
  onRunSimulation?: (kpiLabel: string, actionType: string) => void;
}

export function KpiDetailDialog({ kpi, open, onClose, onRunSimulation }: KpiDetailDialogProps) {
  const isTabletKpi = useIsTablet();
  if (!kpi) return null;
  const detail = KPI_DETAILS[kpi.label] || DEFAULT_DETAIL;
  const impactColor = (i: "positive" | "negative" | "neutral") =>
    i === "positive" ? "#10B981" : i === "negative" ? "#EF4444" : "#6B7280";

  return (
    <AnimatePresence>
      {open && (
        <div style={{ display: "contents" }}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(1px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={onClose}
          />
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 101,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: "min(580px, 90vw)",
                maxHeight: "80vh",
                overflowY: "auto",
                background: "var(--surface-panel)",
                border: "1px solid var(--el-border)",
                borderRadius: "16px",
                boxShadow: "0 25px 50px rgba(0,0,0,0.4)",
                pointerEvents: "auto",
              }}
            >
              {/* Header */}
              <div className="flex items-center" style={{ padding: "16px 20px", borderBottom: "1px solid var(--el-border)", gap: "10px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #0B74B020, #75479C20, #BD386120)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TrendingUpIcon style={{ fontSize: 16, color: "var(--foreground)" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--foreground)" }}>{kpi.label}</div>
                  <div className="flex items-center" style={{ gap: "8px", marginTop: "2px" }}>
                    <span style={{ fontSize: "20px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{kpi.value}</span>
                    {kpi.trend !== null && (
                      <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: kpi.trend > 0 ? "#10B981" : kpi.trend < 0 ? "#EF4444" : "#F59E0B" }}>
                        {kpi.trend > 0 ? "↑" : kpi.trend < 0 ? "↓" : "→"} {Math.abs(kpi.trend)}%
                      </span>
                    )}
                  </div>
                </div>
                <Tip label="Close" side="bottom">
                <button
                  className="flex items-center justify-center rounded-md hover:bg-accent transition-colors"
                  style={{ width: isTabletKpi ? "40px" : "28px", height: isTabletKpi ? "40px" : "28px" }}
                  onClick={onClose}
                >
                  <CloseIcon style={{ fontSize: isTabletKpi ? 18 : 16, color: "var(--muted-foreground)" }} />
                </button>
                </Tip>
              </div>

              <div style={{ padding: "16px 20px" }}>
                {/* AI Summary */}
                <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--border)", marginBottom: "16px" }}>
                  <div className="flex items-center" style={{ gap: "5px", marginBottom: "6px" }}>
                    <SmartToyIcon style={{ fontSize: 12, color: "#A78BFA" }} />
                    <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: "#A78BFA" }}>AI ANALYSIS</span>
                  </div>
                  <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>{detail.summary}</p>
                </div>

                {/* Contributing Factors */}
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "8px" }}>
                    Contributing Factors
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    {detail.drivers.map((d, i) => (
                      <div key={i} className="flex items-center" style={{ padding: "6px 10px", borderRadius: "6px", background: "var(--el-inner)", border: "1px solid var(--border)", gap: "8px" }}>
                        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: impactColor(d.impact), flexShrink: 0 }} />
                        <span style={{ fontSize: "11px", color: "var(--foreground)", flex: 1 }}>{d.label}</span>
                        <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: impactColor(d.impact) }}>{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Breakdown Bar */}
                {detail.breakdown.length > 0 && (
                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "8px" }}>
                      Breakdown
                    </div>
                    {/* Stacked bar */}
                    <div className="flex" style={{ height: "8px", borderRadius: "4px", overflow: "hidden", marginBottom: "8px" }}>
                      {detail.breakdown.map((b, i) => (
                        <div key={i} style={{ width: `${b.pct}%`, height: "100%", background: b.color }} />
                      ))}
                    </div>
                    <div className="flex flex-wrap" style={{ gap: "12px" }}>
                      {detail.breakdown.map((b, i) => (
                        <div key={i} className="flex items-center" style={{ gap: "5px" }}>
                          <div style={{ width: "6px", height: "6px", borderRadius: "2px", background: b.color }} />
                          <span style={{ fontSize: "10px", color: "var(--foreground)" }}>{b.label}</span>
                          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--muted-foreground)" }}>{b.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div>
                  <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "8px" }}>
                    Actions
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {detail.actions.map((action, i) => {
                      const ActionIcon = action.type === "simulate" ? ScienceIcon : action.type === "agent" ? SmartToyIcon : WarningAmberIcon;
                      const actionColor = action.type === "simulate" ? "#A78BFA" : action.type === "agent" ? "#3B82F6" : "#F59E0B";
                      return (
                        <button
                          key={i}
                          className="flex items-center text-left rounded-lg border transition-all hover:brightness-110"
                          style={{ padding: isTabletKpi ? "12px 14px" : "10px 12px", gap: "10px", background: "var(--el-inner)", borderColor: "var(--border)", cursor: "pointer", minHeight: isTabletKpi ? "48px" : undefined }}
                          onClick={() => {
                            if (action.type === "simulate" && onRunSimulation && kpi) {
                              onRunSimulation(kpi.label, action.label);
                              onClose();
                            }
                          }}
                        >
                          <div style={{ width: "28px", height: "28px", borderRadius: "6px", background: `${actionColor}15`, border: `1px solid ${actionColor}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <ActionIcon style={{ fontSize: 14, color: actionColor }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>{action.label}</div>
                            <div style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{action.desc}</div>
                          </div>
                          <ArrowForwardIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}