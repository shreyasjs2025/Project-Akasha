import { motion } from "motion/react";
import type React from "react";
import CloseIcon from "@mui/icons-material/Close";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ScienceIcon from "@mui/icons-material/Science";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SpeedIcon from "@mui/icons-material/Speed";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import EngineeringIcon from "@mui/icons-material/Engineering";
import FlagIcon from "@mui/icons-material/Flag";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MapIcon from "@mui/icons-material/Map";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import BoltIcon from "@mui/icons-material/Bolt";
import ShieldIcon from "@mui/icons-material/Shield";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import SensorsIcon from "@mui/icons-material/Sensors";
import DescriptionIcon from "@mui/icons-material/Description";
import FolderIcon from "@mui/icons-material/Folder";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import { PROJECTS, ALERTS, getPersonaAlerts, type KpiItem, type Alert, type Persona, type Project } from "./data";
import { useIsTablet } from "./useMediaQuery";

/* ═══════════════════════════════════════════════════════════════ */
/* Context Selection type                                         */
/* ═══════════════════════════════════════════════════════════════ */
export type ContextSelection =
  | { type: "map-state"; id: string }
  | { type: "kpi"; kpi: KpiItem }
  | { type: "alert"; id: string }
  | { type: "project"; id: string }
  | null;

/* ═══════════════════════════════════════════════════════════════ */
/* KPI Detail Data (shared with KpiDetailDialog)                  */
/* ═══════════════════════════════════════════════════════════════ */
interface KpiDetail {
  summary: string;
  drivers: { label: string; value: string; impact: "positive" | "negative" | "neutral" }[];
  actions: { label: string; type: "simulate" | "agent" | "alert"; desc: string }[];
  breakdown: { label: string; value: string; pct: number; color: string }[];
}

const KPI_DETAILS: Record<string, KpiDetail> = {
  "Cost Variance": {
    summary: "Portfolio-wide cost variance of \u20b9142 Cr is primarily driven by TN-01 Tirunelveli equipment procurement overrun and GJ-01 Kutch weather-related delays.",
    drivers: [
      { label: "TN-01 Equipment Procurement", value: "+\u20b989 Cr", impact: "negative" },
      { label: "GJ-01 Weather Delays", value: "+\u20b942 Cr", impact: "negative" },
      { label: "RJ-02 Under-spend (Savings)", value: "-\u20b931 Cr", impact: "positive" },
      { label: "Contingency Usage", value: "+\u20b918 Cr", impact: "negative" },
      { label: "Forex Fluctuation", value: "+\u20b924 Cr", impact: "negative" },
    ],
    actions: [
      { label: "Simulate Budget Reallocation", type: "simulate", desc: "Model cross-project budget transfer from RJ-02 surplus" },
      { label: "Add AI Agent to Monitor", type: "agent", desc: "Deploy cost-tracking agent for real-time variance alerts" },
      { label: "Trigger Procurement Review", type: "alert", desc: "Flag TN-01 procurement for vendor renegotiation" },
    ],
    breakdown: [
      { label: "TN-01 Tirunelveli", value: "\u20b989 Cr", pct: 63, color: "#EF4444" },
      { label: "GJ-01 Kutch", value: "\u20b942 Cr", pct: 30, color: "#F59E0B" },
      { label: "Other", value: "\u20b911 Cr", pct: 7, color: "#6B7280" },
    ],
  },
  "Active Portfolio Value": {
    summary: "Total active portfolio stands at \u20b912,450 Cr across 12 projects. Growth driven by new project additions in Q3 and revised estimates for ongoing projects.",
    drivers: [
      { label: "New Projects Q3", value: "+\u20b91,200 Cr", impact: "positive" },
      { label: "Revised Estimates", value: "+\u20b9320 Cr", impact: "neutral" },
      { label: "Completed Projects", value: "-\u20b9680 Cr", impact: "positive" },
      { label: "Scope Changes", value: "+\u20b9160 Cr", impact: "negative" },
    ],
    actions: [
      { label: "Portfolio Risk Simulation", type: "simulate", desc: "Model portfolio-level risk scenarios and budget projections" },
      { label: "Deploy Budget Agent", type: "agent", desc: "Continuous monitoring of portfolio spend vs. allocation" },
    ],
    breakdown: [
      { label: "Solar", value: "\u20b98,200 Cr", pct: 66, color: "#F59E0B" },
      { label: "Wind", value: "\u20b92,800 Cr", pct: 22, color: "#3B82F6" },
      { label: "Hybrid", value: "\u20b91,450 Cr", pct: 12, color: "#10B981" },
    ],
  },
  "Schedule Performance": {
    summary: "Weighted portfolio SPI of 0.91 indicates an aggregate 9% schedule slippage. TN-01 is the primary drag with SPI 0.78.",
    drivers: [
      { label: "TN-01 Land Acquisition Delays", value: "SPI 0.78", impact: "negative" },
      { label: "GJ-01 Customs Backlog", value: "SPI 0.89", impact: "negative" },
      { label: "RJ-02 Ahead of Schedule", value: "SPI 1.02", impact: "positive" },
    ],
    actions: [
      { label: "Simulate Fast-Track Options", type: "simulate", desc: "Model accelerated schedules for TN-01 critical path" },
      { label: "Deploy Schedule Agent", type: "agent", desc: "Real-time schedule monitoring with early-warning alerts" },
    ],
    breakdown: [
      { label: "On Track", value: "1 project", pct: 33, color: "#10B981" },
      { label: "At Risk", value: "1 project", pct: 33, color: "#F59E0B" },
      { label: "Critical", value: "1 project", pct: 34, color: "#EF4444" },
    ],
  },
};

const DEFAULT_KPI_DETAIL: KpiDetail = {
  summary: "Detailed analysis for this metric is currently being generated by the AI agent. Key insights will appear here once processing is complete.",
  drivers: [
    { label: "Primary Factor", value: "Analyzing...", impact: "neutral" },
    { label: "Secondary Factor", value: "Analyzing...", impact: "neutral" },
  ],
  actions: [
    { label: "Run Simulation", type: "simulate", desc: "Model scenarios for this metric" },
    { label: "Deploy Monitoring Agent", type: "agent", desc: "Set up continuous tracking" },
  ],
  breakdown: [],
};

const impactColor = (impact: string) =>
  impact === "positive" ? "#10B981" : impact === "negative" ? "#EF4444" : "#6B7280";

const sevColor = (sev: string) =>
  sev === "critical" ? "#EF4444" : sev === "high" ? "#F59E0B" : "#10B981";

/* ═══════════════════════════════════════════════════════════════ */
/* Map State Projects lookup                                      */
/* ═══════════════════════════════════════════════════════════════ */
/* Dynamically derive from PROJECTS data so every cluster is covered */
function getStateProjects(stateKey: string): Project[] {
  return PROJECTS.filter(p => p.cluster.toLowerCase() === stateKey);
}

function getStateDetails(stateKey: string): { capacity: string; investment: string; jobs: string; status: string } {
  const projects = getStateProjects(stateKey);
  if (projects.length === 0) return { capacity: "N/A", investment: "N/A", jobs: "N/A", status: "Unknown" };
  // Aggregate capacity
  let totalMW = 0;
  projects.forEach(p => {
    const match = p.capacity.match(/([\d,]+)/);
    if (match) totalMW += parseInt(match[1].replace(/,/g, ""), 10);
  });
  // Aggregate budget
  let totalBudget = 0;
  projects.forEach(p => {
    const match = p.budget.match(/([\d,]+)/);
    if (match) totalBudget += parseInt(match[1].replace(/,/g, ""), 10);
  });
  // Aggregate jobs estimate (rough: 4-5 per MW)
  const jobs = `${(totalMW * 4.5 / 100).toFixed(1)}k+`;
  // Overall status: worst status wins
  const hasCritical = projects.some(p => p.status === "critical");
  const hasRisk = projects.some(p => p.status === "risk");
  const status = hasCritical ? "Critical" : hasRisk ? "At Risk" : "On Track";
  return {
    capacity: `${totalMW.toLocaleString()} MW`,
    investment: `₹${totalBudget.toLocaleString()} Cr`,
    jobs,
    status,
  };
}

/* ═══════════════════════════════════════════════════════════════ */
/* Section Header                                                 */
/* ═══════════════════════════════════════════════════════════════ */
function SectionLabel({ label }: { label: string }) {
  return (
    <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "8px" }}>
      {label}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Project Mini Card (used in multiple detail views)              */
/* ═══════════════════════════════════════════════════════════════ */
function ProjectMiniCard({ project, onClick }: { project: Project; onClick?: () => void }) {
  const statusColor = project.status === "critical" ? "#EF4444" : project.status === "risk" ? "#F59E0B" : "#10B981";
  return (
    <button
      onClick={onClick}
      className="flex items-center text-left rounded-lg border transition-all hover:brightness-110"
      style={{ padding: "10px 12px", gap: "10px", background: "var(--el-inner)", borderColor: "var(--border)", cursor: "pointer", width: "100%" }}
    >
      <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: statusColor, flexShrink: 0, boxShadow: `0 0 6px ${statusColor}50` }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{project.name}</div>
        <div className="flex items-center" style={{ gap: "8px", marginTop: "2px" }}>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.capacity}</span>
          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: statusColor }}>SPI {project.spi.toFixed(2)}</span>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.completion}% complete</span>
        </div>
      </div>
      <ArrowForwardIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* KPI Detail View                                                */
/* ═══════════════════════════════════════════════════════════════ */
function KpiDetailView({ kpi, onRunSimulation }: { kpi: KpiItem; onRunSimulation?: () => void }) {
  const detail = KPI_DETAILS[kpi.label] || DEFAULT_KPI_DETAIL;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Hero */}
      <div className="flex items-center" style={{ gap: "12px" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "linear-gradient(135deg, #0B74B020, #75479C20, #BD386120)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <TrendingUpIcon style={{ fontSize: 20, color: "var(--foreground)" }} />
        </div>
        <div>
          <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{kpi.label}</div>
          <div className="flex items-center" style={{ gap: "8px" }}>
            <span style={{ fontSize: "24px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{kpi.value}</span>
            {kpi.trend !== null && (
              <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 600, color: kpi.trend > 0 ? "#10B981" : kpi.trend < 0 ? "#EF4444" : "#F59E0B" }}>
                {kpi.trend > 0 ? "\u2191" : kpi.trend < 0 ? "\u2193" : "\u2192"} {Math.abs(kpi.trend)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* AI Summary */}
      <div style={{ padding: "12px 14px", borderRadius: "10px", background: "var(--el-inner)", border: "1px solid var(--border)" }}>
        <div className="flex items-center" style={{ gap: "5px", marginBottom: "6px" }}>
          <SmartToyIcon style={{ fontSize: 12, color: "#A78BFA" }} />
          <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: "#A78BFA" }}>AI ANALYSIS</span>
        </div>
        <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>{detail.summary}</p>
      </div>

      {/* Contributing Factors */}
      <div>
        <SectionLabel label="Contributing Factors" />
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

      {/* Breakdown */}
      {detail.breakdown.length > 0 && (
        <div>
          <SectionLabel label="Breakdown" />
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
        <SectionLabel label="Actions" />
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {detail.actions.map((action, i) => {
            const ActionIcon = action.type === "simulate" ? ScienceIcon : action.type === "agent" ? SmartToyIcon : WarningAmberIcon;
            const actionColor = action.type === "simulate" ? "#A78BFA" : action.type === "agent" ? "#3B82F6" : "#F59E0B";
            return (
              <button
                key={i}
                className="flex items-center text-left rounded-lg border transition-all hover:brightness-110"
                style={{ padding: "10px 12px", gap: "10px", background: "var(--el-inner)", borderColor: "var(--border)", cursor: "pointer" }}
                onClick={() => {
                  if (action.type === "simulate" && onRunSimulation) onRunSimulation();
                }}
              >
                <div style={{ width: "28px", height: "28px", borderRadius: "6px", background: `${actionColor}15`, border: `1px solid ${actionColor}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <ActionIcon style={{ fontSize: 14, color: actionColor }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>{action.label}</div>
                  <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{action.desc}</div>
                </div>
                <ArrowForwardIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Map State Detail View                                          */
/* ═══════════════════════════════════════════════════════════════ */
function MapStateDetailView({ stateId, onSelectProject }: { stateId: string; onSelectProject?: (id: string) => void }) {
  const stateKey = stateId.toLowerCase();
  const projects = getStateProjects(stateKey);
  const stateInfo = getStateDetails(stateKey);
  const totalCapacity = stateInfo?.capacity || "N/A";
  const totalInvestment = stateInfo?.investment || "N/A";
  const statusLabel = stateInfo?.status || "Unknown";
  const statusColor = statusLabel === "Critical" ? "#EF4444" : statusLabel === "At Risk" ? "#F59E0B" : "#10B981";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Hero */}
      <div className="flex items-center" style={{ gap: "12px" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: `${statusColor}15`, border: `1px solid ${statusColor}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <MapIcon style={{ fontSize: 20, color: statusColor }} />
        </div>
        <div>
          <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{stateId} Cluster</div>
          <div className="flex items-center" style={{ gap: "8px" }}>
            <span style={{ fontSize: "10px", fontWeight: 600, padding: "2px 8px", borderRadius: "4px", background: `${statusColor}15`, color: statusColor, letterSpacing: "0.04em", textTransform: "uppercase" }}>{statusLabel}</span>
            <span style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>{projects.length} project{projects.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
      </div>

      {/* State Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
        {[
          { label: "Capacity", value: totalCapacity, icon: SpeedIcon, color: "#3B82F6" },
          { label: "Investment", value: totalInvestment, icon: AccountBalanceWalletIcon, color: "#10B981" },
          { label: "Jobs Created", value: stateInfo?.jobs || "N/A", icon: EngineeringIcon, color: "#F59E0B" },
        ].map((m, i) => (
          <div key={i} style={{ padding: "10px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--border)" }}>
            <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
              <m.icon style={{ fontSize: 11, color: m.color }} />
              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{m.label}</span>
            </div>
            <div style={{ fontSize: "14px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Projects */}
      <div>
        <SectionLabel label="Projects in this Cluster" />
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {projects.length > 0 ? projects.map(p => (
            <ProjectMiniCard key={p.id} project={p} onClick={() => onSelectProject?.(p.id)} />
          )) : (
            <div style={{ padding: "16px", textAlign: "center", fontSize: "11px", color: "var(--muted-foreground)" }}>No projects mapped to this cluster</div>
          )}
        </div>
      </div>

      {/* Alerts for this cluster */}
      {(() => {
        const clusterAlerts = ALERTS.filter(a => projects.some(p => p.id === a.project));
        if (clusterAlerts.length === 0) return null;
        return (
          <div>
            <SectionLabel label={`Active Alerts (${clusterAlerts.length})`} />
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {clusterAlerts.slice(0, 5).map(a => (
                <div key={a.id} className="flex items-center" style={{ padding: "8px 10px", borderRadius: "6px", background: "var(--el-inner)", border: "1px solid var(--border)", gap: "8px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sevColor(a.severity), flexShrink: 0 }} />
                  <span style={{ fontSize: "11px", color: "var(--foreground)", flex: 1 }}>{a.title}</span>
                  <span style={{ fontSize: "9px", fontWeight: 600, color: sevColor(a.severity), letterSpacing: "0.04em", textTransform: "uppercase" }}>{a.severity}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Alert Detail — helpers (matching AlertsPage)                   */
/* ═══════════════════════════════════════════════════════════════ */
function parseTimestampToMinutes(ts: string): number {
  const match = ts.match(/(\d+)\s*(m|h|d)/);
  if (!match) return 0;
  const val = parseInt(match[1]);
  if (match[2] === "m") return val;
  if (match[2] === "h") return val * 60;
  if (match[2] === "d") return val * 1440;
  return 0;
}

const ALERT_AI_RECOMMENDATIONS: Record<string, { summary: string; actions: string[]; impact: string }> = {
  Schedule: {
    summary: "Schedule deviation detected by Auto-PMAG agent pipeline. Historical pattern analysis shows similar deviations on 3 prior projects were resolved through resource reallocation within 5-7 days.",
    actions: [
      "Fast-track critical path activities by deploying additional crew from RJ-02 idle pool",
      "Request weekend overtime authorization for electrical installation team",
      "Engage backup subcontractor for parallel module mounting in Block C",
      "Implement 3-day look-ahead micro-scheduling with daily stand-ups",
    ],
    impact: "If corrective action is taken within 48 hours, projected schedule recovery is 12-15 days. Delay in response increases cost impact by approximately 2.3% per week.",
  },
  Cost: {
    summary: "Budget variance flagged by cost monitoring agent. Procurement costs trending 14-18% above baseline estimates for transformer and switchgear categories.",
    actions: [
      "Initiate vendor renegotiation for remaining switchgear procurement",
      "Evaluate alternate sourcing from pre-qualified vendor panel",
      "Apply value engineering on non-critical components to offset overrun",
      "Escalate to procurement head for bulk discount negotiation across projects",
    ],
    impact: "Current trajectory projects \u20b928 Cr additional cost by completion. Early intervention can reduce impact to \u20b912-15 Cr through alternate sourcing strategies.",
  },
  Weather: {
    summary: "Weather risk model predicts 78% probability of heavy rainfall in the project region over the next 5 days. Historical data shows average 3.2 day work stoppage for similar events.",
    actions: [
      "Accelerate all weather-sensitive foundation work to completion before forecast window",
      "Pre-position drainage and dewatering equipment at active zones",
      "Shift indoor electrical and commissioning activities forward in schedule",
      "Update contingency plan and notify all site supervisors",
    ],
    impact: "Proactive scheduling adjustments can reduce weather impact from 5 days to 1.5 days of effective delay. No action results in potential 8-day cascade delay on critical path.",
  },
  DPR: {
    summary: "Daily Progress Report submission gap detected. Auto-PMAG reconciliation agent unable to verify site progress without current DPR data.",
    actions: [
      "Trigger automated reminder to site engineer with escalation to PM",
      "Enable offline DPR capture via mobile app for field team",
      "Schedule catch-up data entry session with site coordinator",
      "Flag in weekly PMO review for process compliance tracking",
    ],
    impact: "Missing DPR data creates blind spots in schedule tracking. If unresolved for >24h, risk score recalculation will be based on stale data, reducing confidence from 95% to 72%.",
  },
  Resource: {
    summary: "Resource utilization anomaly detected. Labor attendance at 78% capacity indicates workforce management issue requiring immediate intervention.",
    actions: [
      "Deploy standby labor pool from adjacent blocks to cover shortage",
      "Contact labor contractor for emergency workforce mobilization",
      "Redistribute non-critical tasks to available multi-skilled workers",
      "Implement daily pre-shift headcount reporting protocol",
    ],
    impact: "Current shortage directly impacts foundation pour schedule. 1-day delay in resolution extends Block C completion by 2.5 days due to concrete curing dependencies.",
  },
  Quality: {
    summary: "Quality compliance agent flagged deviation in module alignment exceeding \u00b12\u00b0 tolerance. Automated inspection data cross-referenced with OEM specifications.",
    actions: [
      "Halt installation in affected zone pending corrective realignment",
      "Deploy laser alignment equipment for precision re-mounting",
      "Conduct root cause analysis \u2014 check mounting structure levelness",
      "Schedule re-inspection with QC team within 24 hours post-correction",
    ],
    impact: "48 modules requiring realignment. If addressed within 48h, no impact on overall timeline. Delayed correction risks cascade to string testing schedule.",
  },
};

function getAlertRecommendation(category: string) {
  return ALERT_AI_RECOMMENDATIONS[category] || ALERT_AI_RECOMMENDATIONS["Schedule"];
}

function getAlertAgentTimeline(alert: Alert): { time: string; agent: string; action: string; icon: React.ElementType; color: string }[] {
  const mins = parseTimestampToMinutes(alert.timestamp);
  return [
    { time: `${mins + 5}m ago`, agent: "Sentinel Agent", action: `Detected anomaly: ${alert.title.split(" \u2014 ")[0]}`, icon: SensorsIcon, color: "#F59E0B" },
    { time: `${mins + 3}m ago`, agent: "Analysis Agent", action: `Risk score computed: ${alert.riskScore}/100 (confidence ${alert.confidence}%)`, icon: ShieldIcon, color: "#EF4444" },
    { time: `${mins + 2}m ago`, agent: "Strategy Agent", action: `Generated ${alert.category === "Schedule" ? "4" : "3"} remediation options`, icon: AutoFixHighIcon, color: "#8B5CF6" },
    { time: `${mins + 1}m ago`, agent: "Report Agent", action: "Alert card published to dashboard and stakeholders", icon: DescriptionIcon, color: "#3B82F6" },
    { time: alert.timestamp, agent: "Gateway", action: `Routed to ${alert.severity === "critical" ? "CXO + PM" : "Project Manager"} for review`, icon: SmartToyIcon, color: "#10B981" },
  ];
}

/* \u2500\u2500 Compact Risk Gauge \u2500\u2500 */
function RiskGaugeSBS({ score }: { score: number }) {
  const pct = Math.min(score, 100);
  const gaugeColor = score >= 80 ? "#EF4444" : score >= 60 ? "#F59E0B" : score >= 40 ? "#3B82F6" : "#10B981";
  return (
    <div className="flex items-center" style={{ gap: "8px" }}>
      <div style={{ flex: 1, height: "6px", borderRadius: "3px", background: "var(--el-inner)", overflow: "hidden" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.15 }}
          style={{ height: "100%", borderRadius: "3px", background: gaugeColor }}
        />
      </div>
      <span style={{ fontSize: "13px", fontWeight: 700, fontFamily: "var(--font-mono)", color: gaugeColor, minWidth: "30px", textAlign: "right" }}>
        {score}
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Alert Detail View                                              */
/* ═══════════════════════════════════════════════════════════════ */
function AlertDetailView({ alert, onReviewAlert }: { alert: Alert; onReviewAlert?: (a: Alert) => void }) {
  const project = PROJECTS.find(p => p.id === alert.project);
  const sColor = sevColor(alert.severity);
  const rec = getAlertRecommendation(alert.category);
  const timeline = getAlertAgentTimeline(alert);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Hero */}
      <div className="flex items-start" style={{ gap: "12px" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: `${sColor}15`, border: `1px solid ${sColor}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <ErrorOutlineIcon style={{ fontSize: 20, color: sColor }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="flex items-center flex-wrap" style={{ gap: "6px", marginBottom: "4px" }}>
            <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: sColor }}>{alert.severity}</span>
            <span style={{ fontSize: "10px", fontWeight: 600, padding: "2px 8px", borderRadius: "4px", background: "var(--accent)", color: "var(--muted-foreground)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{alert.category}</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{alert.timestamp}</span>
          </div>
          <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--foreground)", lineHeight: 1.35 }}>{alert.title}</div>
        </div>
      </div>

      {/* Project context */}
      {project && (
        <div className="flex items-center" style={{ gap: "6px" }}>
          <FolderIcon style={{ fontSize: 12, color: "#F59E0B" }} />
          <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>{project.name}</span>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.cluster}</span>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>&middot;</span>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.capacity}</span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center" style={{ gap: "6px" }}>
        <button
          className="flex items-center rounded-lg transition-all hover:opacity-90"
          style={{
            gap: "5px", padding: "7px 14px", fontSize: "11px", fontWeight: 600,
            color: "var(--foreground)", background: "var(--accent)", border: "1px solid var(--border)", cursor: "pointer",
            borderRadius: "8px",
          }}
          onClick={() => onReviewAlert?.(alert)}
        >
          <PlayArrowIcon style={{ fontSize: 14 }} />
          REVIEW IN SIM LAB
        </button>
        <button
          className="flex items-center rounded-lg border transition-all hover:bg-accent/60"
          style={{
            gap: "4px", padding: "7px 12px", fontSize: "11px", fontWeight: 600,
            color: "var(--foreground)", borderColor: "var(--border)", background: "transparent", cursor: "pointer",
            borderRadius: "8px",
          }}
        >
          <ThumbUpAltOutlinedIcon style={{ fontSize: 13 }} />
          APPROVE
        </button>
        <button
          className="flex items-center rounded-lg border transition-all hover:bg-accent/60"
          style={{
            gap: "4px", padding: "7px 12px", fontSize: "11px", fontWeight: 600,
            color: "var(--foreground)", borderColor: "var(--border)", background: "transparent", cursor: "pointer",
            borderRadius: "8px",
          }}
        >
          <ThumbDownAltOutlinedIcon style={{ fontSize: 13 }} />
          DENY
        </button>
      </div>

      {/* Description */}
      <div>
        <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
          DESCRIPTION
        </span>
        <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>
          {alert.description}
        </p>
      </div>

      {/* Risk Assessment */}
      <div>
        <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
          RISK ASSESSMENT
        </span>
        <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <ShieldIcon style={{ fontSize: 13, color: sColor }} />
              <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>Risk Score</span>
            </div>
            <div style={{ width: "140px" }}>
              <RiskGaugeSBS score={alert.riskScore} />
            </div>
          </div>
          <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <SmartToyIcon style={{ fontSize: 13, color: "#8B5CF6" }} />
              <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>AI Confidence</span>
            </div>
            <span style={{ fontSize: "12px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>
              {alert.confidence}%
            </span>
          </div>
          <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <AccessTimeIcon style={{ fontSize: 13, color: "#06B6D4" }} />
              <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>Category</span>
            </div>
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>
              {alert.category}
            </span>
          </div>
          <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <SensorsIcon style={{ fontSize: 13, color: "#10B981" }} />
              <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>Data Source</span>
            </div>
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>
              {(() => {
                // Define DATA_SOURCES and ALERT_SOURCE_MAP locally for ContextDetailPanel
                const DATA_SOURCES: Record<string, { label: string; color: string }> = {
                  dpr: { label: "DPR Ingestion Agent", color: "#06B6D4" },
                  p6: { label: "Primavera P6 Sync", color: "#3B82F6" },
                  risk: { label: "ML Risk Engine", color: "#F59E0B" },
                  weather: { label: "IMD Weather API", color: "#A78BFA" },
                  quality: { label: "QA Inspection Agent", color: "#10B981" },
                  pipeline: { label: "Automation Pipeline", color: "#06B6D4" },
                  safety: { label: "HSE Safety Module", color: "#10B981" },
                  procurement: { label: "Supply Chain Tracker", color: "#F59E0B" },
                  executive: { label: "Executive Summary AI", color: "#A78BFA" },
                  budget: { label: "SAP Finance Module", color: "#F59E0B" },
                  milestone: { label: "Milestone Tracker", color: "#10B981" },
                  schedule: { label: "Primavera Schedule Engine", color: "#3B82F6" },
                };
                const ALERT_SOURCE_MAP: Record<string, string> = {
                  Schedule: "schedule",
                  Cost: "budget",
                  Weather: "weather",
                  Resource: "risk",
                  Quality: "quality",
                };
                const sourceKey = alert.source || ALERT_SOURCE_MAP[alert.category] || "risk";
                const allSources = alert.sources || [sourceKey];
                const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
                return allSources.length === 1
                  ? primarySourceLabel
                  : `${primarySourceLabel} + ${allSources.length - 1}`;
              })()}
            </span>
          </div>
          {project && (
            <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
              <div className="flex items-center" style={{ gap: "6px" }}>
                {project.spi >= 1 ? <TrendingUpIcon style={{ fontSize: 13, color: "#10B981" }} /> : <TrendingDownIcon style={{ fontSize: 13, color: "#EF4444" }} />}
                <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>Project SPI</span>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>
                {project.spi.toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* AI Analysis & Recommendations */}
      <div>
        <div className="flex items-center" style={{ gap: "6px", marginBottom: "8px" }}>
          <AutoFixHighIcon style={{ fontSize: 13, color: "#8B5CF6" }} />
          <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>
            AI ANALYSIS & RECOMMENDATIONS
          </span>
        </div>
        <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--border)", marginBottom: "10px" }}>
          <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>
            {rec.summary}
          </p>
        </div>

        {/* Recommended actions */}
        <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
          Recommended Actions
        </span>
        <div className="flex flex-col" style={{ gap: "4px", marginBottom: "10px" }}>
          {rec.actions.map((action, i) => (
            <div key={i} className="flex items-start" style={{ gap: "8px" }}>
              <span style={{
                fontSize: "9px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--foreground)",
                background: "var(--accent)", borderRadius: "4px", padding: "1px 5px",
                marginTop: "2px", flexShrink: 0,
              }}>
                {i + 1}
              </span>
              <span style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.5 }}>
                {action}
              </span>
            </div>
          ))}
        </div>

        {/* Impact assessment */}
        <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--border)" }}>
          <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
            <WarningAmberIcon style={{ fontSize: 11, color: "#F59E0B" }} />
            <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>
              IMPACT ASSESSMENT
            </span>
          </div>
          <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>
            {rec.impact}
          </p>
        </div>
      </div>

      {/* Agent Activity Timeline */}
      <div>
        <div className="flex items-center" style={{ gap: "6px", marginBottom: "10px" }}>
          <SmartToyIcon style={{ fontSize: 13, color: "#8B5CF6" }} />
          <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>
            AGENT PROCESSING TIMELINE
          </span>
        </div>
        <div className="flex flex-col" style={{ gap: "0px" }}>
          {timeline.map((step, i) => {
            const AgentIcon = step.icon;
            const isLastStep = i === timeline.length - 1;
            return (
              <div key={i} className="flex" style={{ gap: "0px" }}>
                <div className="flex flex-col items-center shrink-0" style={{ width: "24px" }}>
                  <div
                    className="flex items-center justify-center rounded-full"
                    style={{ width: "20px", height: "20px", background: `${step.color}14`, border: `1px solid ${step.color}40` }}
                  >
                    <AgentIcon style={{ fontSize: 10, color: step.color }} />
                  </div>
                  {!isLastStep && <div style={{ width: "1px", flex: 1, minHeight: "12px", background: "var(--border)" }} />}
                </div>
                <div style={{ marginLeft: "8px", paddingBottom: isLastStep ? "0" : "8px", minWidth: 0 }}>
                  <div className="flex items-center" style={{ gap: "6px" }}>
                    <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)" }}>{step.agent}</span>
                    <span style={{ fontSize: "9px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{step.time}</span>
                  </div>
                  <span style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.4 }}>{step.action}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Project Detail View                                            */
/* ═══════════════════════════════════════════════════════════════ */
function ProjectDetailView({ project, onRunSimulation }: { project: Project; onRunSimulation?: () => void }) {
  const statusColor = project.status === "critical" ? "#EF4444" : project.status === "risk" ? "#F59E0B" : "#10B981";
  const statusLabel = project.status === "critical" ? "Critical" : project.status === "risk" ? "At Risk" : "On Track";
  const projectAlerts = ALERTS.filter(a => a.project === project.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Hero */}
      <div className="flex items-center" style={{ gap: "12px" }}>
        <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: `${statusColor}15`, border: `1px solid ${statusColor}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <FlagIcon style={{ fontSize: 20, color: statusColor }} />
        </div>
        <div>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--foreground)", lineHeight: 1.3 }}>{project.name}</div>
          <div className="flex items-center" style={{ gap: "8px", marginTop: "2px" }}>
            <span style={{ fontSize: "10px", fontWeight: 600, padding: "2px 8px", borderRadius: "4px", background: `${statusColor}15`, color: statusColor, letterSpacing: "0.04em", textTransform: "uppercase" }}>{statusLabel}</span>
            <LocationOnIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.cluster}</span>
          </div>
        </div>
      </div>

      {/* Completion Bar */}
      <div>
        <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Completion</span>
          <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{project.completion}%</span>
        </div>
        <div style={{ height: "6px", borderRadius: "3px", background: "var(--accent)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${project.completion}%`, borderRadius: "3px", background: `linear-gradient(90deg, ${statusColor}, ${statusColor}CC)` }} />
        </div>
        {project.expectedCompletion !== project.completion && (
          <div style={{ fontSize: "10px", color: "var(--muted-foreground)", marginTop: "4px" }}>
            Expected: {project.expectedCompletion}% {project.expectedCompletion > project.completion && `(\u2193${project.expectedCompletion - project.completion}% behind)`}
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
        {[
          { label: "SPI", value: project.spi.toFixed(2), icon: SpeedIcon, color: project.spi >= 0.95 ? "#10B981" : project.spi >= 0.85 ? "#F59E0B" : "#EF4444" },
          { label: "Risk Score", value: `${project.riskScore}/100`, icon: WarningAmberIcon, color: project.riskScore >= 70 ? "#EF4444" : project.riskScore >= 40 ? "#F59E0B" : "#10B981" },
          { label: "Capacity", value: project.capacity, icon: BoltIcon, color: "#06B6D4" },
          { label: "Active Alerts", value: String(project.alerts), icon: ErrorOutlineIcon, color: project.alerts > 0 ? "#F59E0B" : "#10B981" },
        ].map((m, i) => (
          <div key={i} style={{ padding: "10px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--border)" }}>
            <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
              <m.icon style={{ fontSize: 11, color: m.color }} />
              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{m.label}</span>
            </div>
            <div style={{ fontSize: "14px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Budget Utilization */}
      {(() => {
        const spentNum = parseFloat(project.spent.replace(/[₹, Cr]/g, ""));
        const budgetNum = parseFloat(project.budget.replace(/[₹, Cr]/g, ""));
        const utilPct = budgetNum > 0 ? Math.round((spentNum / budgetNum) * 100) : 0;
        const barColor = utilPct > 90 ? "#EF4444" : utilPct > 75 ? "#F59E0B" : "#3B82F6";
        return (
          <div>
            <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
              <div className="flex items-center" style={{ gap: "4px" }}>
                <AccountBalanceWalletIcon style={{ fontSize: 11, color: barColor }} />
                <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Budget Utilization</span>
              </div>
              <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{utilPct}%</span>
            </div>
            <div style={{ height: "6px", borderRadius: "3px", background: "var(--accent)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${utilPct}%`, borderRadius: "3px", background: `linear-gradient(90deg, ${barColor}, ${barColor}CC)` }} />
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: "4px" }}>
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Spent: {project.spent}</span>
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Total: {project.budget}</span>
            </div>
          </div>
        );
      })()}

      {/* Delay Reason */}
      {project.delayReason && (
        <div style={{ padding: "12px 14px", borderRadius: "10px", background: `${statusColor}08`, border: `1px solid ${statusColor}20` }}>
          <div className="flex items-center" style={{ gap: "5px", marginBottom: "4px" }}>
            <WarningAmberIcon style={{ fontSize: 12, color: statusColor }} />
            <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: statusColor, textTransform: "uppercase" }}>Delay Reason</span>
          </div>
          <p style={{ fontSize: "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>{project.delayReason}</p>
        </div>
      )}

      {/* Alerts */}
      {projectAlerts.length > 0 && (
        <div>
          <SectionLabel label={`Active Alerts (${projectAlerts.length})`} />
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {projectAlerts.slice(0, 4).map(a => (
              <div key={a.id} className="flex items-center" style={{ padding: "8px 10px", borderRadius: "6px", background: "var(--el-inner)", border: "1px solid var(--border)", gap: "8px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: sevColor(a.severity), flexShrink: 0 }} />
                <span style={{ fontSize: "11px", color: "var(--foreground)", flex: 1 }}>{a.title}</span>
                <span style={{ fontSize: "9px", fontWeight: 600, color: sevColor(a.severity), letterSpacing: "0.04em", textTransform: "uppercase" }}>{a.severity}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <button
        className="flex items-center justify-center rounded-lg transition-all hover:brightness-110"
        style={{ padding: "10px", gap: "6px", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", border: "none", color: "#fff", cursor: "pointer", borderRadius: "8px" }}
        onClick={() => onRunSimulation?.()}
      >
        <ScienceIcon style={{ fontSize: 14 }} />
        <span style={{ fontSize: "11px", fontWeight: 600 }}>Run Risk Simulation</span>
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Main Context Detail Panel                                      */
/* ═══════════════════════════════════════════════════════════════ */
export function ContextDetailPanel({
  selection,
  onClose,
  persona,
  onSelectProject,
  onRunSimulation,
  onReviewAlert,
  fullScreen,
}: {
  selection: NonNullable<ContextSelection>;
  onClose: () => void;
  persona: Persona;
  onSelectProject?: (id: string) => void;
  onRunSimulation?: () => void;
  onReviewAlert?: (alert: Alert) => void;
  fullScreen?: boolean;
}) {
  const isTabletCtx = useIsTablet();
  /* Determine title + content */
  let title = "";
  let subtitle = "";
  let content: React.ReactNode = null;

  switch (selection.type) {
    case "kpi": {
      title = selection.kpi.label;
      subtitle = "Metric Deep Dive";
      content = <KpiDetailView kpi={selection.kpi} onRunSimulation={onRunSimulation} />;
      break;
    }
    case "map-state": {
      title = selection.id;
      subtitle = "Regional Cluster Overview";
      content = <MapStateDetailView stateId={selection.id} onSelectProject={onSelectProject} />;
      break;
    }
    case "alert": {
      const alert = getPersonaAlerts(persona).find(a => a.id === selection.id) || ALERTS.find(a => a.id === selection.id);
      if (alert) {
        title = alert.title;
        subtitle = `Alert \u00b7 ${alert.category}`;
        content = <AlertDetailView alert={alert} onReviewAlert={onReviewAlert} />;
      } else {
        title = "Alert Not Found";
        subtitle = "";
        content = <div style={{ padding: "20px", textAlign: "center", color: "var(--muted-foreground)", fontSize: "11px" }}>This alert could not be found.</div>;
      }
      break;
    }
    case "project": {
      const project = PROJECTS.find(p => p.id === selection.id);
      if (project) {
        title = project.name;
        subtitle = `Project \u00b7 ${project.cluster}`;
        content = <ProjectDetailView project={project} onRunSimulation={onRunSimulation} />;
      } else {
        title = "Project Not Found";
        subtitle = "";
        content = <div style={{ padding: "20px", textAlign: "center", color: "var(--muted-foreground)", fontSize: "11px" }}>This project could not be found.</div>;
      }
      break;
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className={`h-full ${fullScreen ? '' : 'rounded-xl'} border overflow-hidden flex flex-col`}
      style={{ background: "var(--surface-panel)", borderColor: fullScreen ? "transparent" : "var(--el-border)" }}
    >
      {/* Header */}
      <div className="flex items-center shrink-0" style={{ height: fullScreen ? "52px" : undefined, padding: fullScreen ? "0 16px" : isTabletCtx ? "14px 16px" : "12px 16px", borderBottom: "1px solid var(--el-border)", gap: "10px" }}>
        <button
          className="flex items-center justify-center rounded-md hover:bg-accent transition-colors"
          style={{ width: isTabletCtx ? "40px" : "28px", height: isTabletCtx ? "40px" : "28px", border: "none", background: "transparent", cursor: "pointer", flexShrink: 0 }}
          onClick={onClose}
        >
          <KeyboardArrowLeftIcon style={{ fontSize: isTabletCtx ? 22 : 18, color: "var(--muted-foreground)" }} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          {subtitle && <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "1px" }}>{subtitle}</div>}
          <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        </div>
        {/* AI Context Badge — hidden in SBS fullScreen mode */}
        {!fullScreen && (
          <div className="flex items-center" style={{ gap: "4px", padding: "3px 8px", borderRadius: "6px", background: "#A78BFA12", border: "1px solid #A78BFA25", flexShrink: 0 }}>
            <SmartToyIcon style={{ fontSize: 11, color: "#A78BFA" }} />
            <span style={{ fontSize: "9px", fontWeight: 600, color: "#A78BFA", letterSpacing: "0.04em", textTransform: "uppercase" }}>AI Context Active</span>
          </div>
        )}
        <button
          className="flex items-center justify-center rounded-md hover:bg-accent transition-colors"
          style={{ width: isTabletCtx ? "40px" : "28px", height: isTabletCtx ? "40px" : "28px", border: "none", background: "transparent", cursor: "pointer", flexShrink: 0 }}
          onClick={onClose}
        >
          <CloseIcon style={{ fontSize: isTabletCtx ? 18 : 15, color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ padding: "16px" }}>
        {content}
      </div>
    </motion.div>
  );
}