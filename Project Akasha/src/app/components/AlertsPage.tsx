import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import CheckIcon from "@mui/icons-material/Check";
import BlockIcon from "@mui/icons-material/Block";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import ShieldIcon from "@mui/icons-material/Shield";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import FolderIcon from "@mui/icons-material/Folder";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import DescriptionIcon from "@mui/icons-material/Description";
import SensorsIcon from "@mui/icons-material/Sensors";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import GavelIcon from "@mui/icons-material/Gavel";
import BuildIcon from "@mui/icons-material/Build";
import PersonIcon from "@mui/icons-material/Person";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  PROJECTS,
  type Persona, type Alert, type AlertStatus,
  getPersonaAlerts,
  getRiskColor,
} from "./data";
import {
  type ReviewItem,
  generateReviewItems,
  generateCXOReviewItems,
  ACTION_DESCRIPTIONS,
  ACTION_ICON_MAP,
  REVIEW_GROUP_ORDER,
  formatRelativeTime,
} from "./RightPanel";
import { useIsMobile, useIsTablet } from "./useMediaQuery";

/* ── Project lookup ── */
const PROJECT_MAP: Record<string, typeof PROJECTS[number]> = {};
PROJECTS.forEach(p => { PROJECT_MAP[p.id] = p; });
function getProjectName(id: string): string {
  return PROJECT_MAP[id]?.name || id;
}

/* ── Filter types ── */
type AlertFilter = "all" | "active" | "resolved";

/* ── Stagger animation ── */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.02, delayChildren: 0.02 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 2 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] } },
};

/* ── Severity icon helper ── */
function getSeverityIcon(severity: string, riskScore: number) {
  if (severity === "critical" || riskScore >= 80) return ErrorOutlineIcon;
  if (severity === "high" || riskScore >= 60) return WarningAmberIcon;
  return InfoOutlinedIcon;
}

/* ── Severity color helper ── */
function getSeverityColor(severity: string, riskScore?: number): string {
  if (severity === "critical" || (riskScore !== undefined && riskScore >= 70)) return "#EF4444";
  if (severity === "high" || (riskScore !== undefined && riskScore >= 40)) return "#F59E0B";
  return "#10B981";
}

function getSeverityBg(severity: string, riskScore?: number): string {
  if (severity === "critical" || (riskScore !== undefined && riskScore >= 70)) return "rgba(239,68,68,0.12)";
  if (severity === "high" || (riskScore !== undefined && riskScore >= 40)) return "rgba(245,158,11,0.12)";
  return "rgba(16,185,129,0.12)";
}

function getSeverityBorder(severity: string, riskScore?: number): string {
  if (severity === "critical" || (riskScore !== undefined && riskScore >= 70)) return "rgba(239,68,68,0.25)";
  if (severity === "high" || (riskScore !== undefined && riskScore >= 40)) return "rgba(245,158,11,0.25)";
  return "rgba(16,185,129,0.25)";
}

/* ── Action button configurations with proper colors and icons ── */
interface ActionConfig {
  label: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
}

const ACTION_CONFIGS: Record<string, ActionConfig> = {
  Escalate: {
    label: "Escalate",
    icon: TrendingUpIcon,
    color: "#fff",
    bgColor: "#EF4444",
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  Review: {
    label: "Review",
    icon: RateReviewOutlinedIcon,
    color: "#fff",
    bgColor: "#3B82F6",
    borderColor: "rgba(59, 130, 246, 0.3)",
  },
  "Follow Up": {
    label: "Follow Up",
    icon: PlayArrowIcon,
    color: "#fff",
    bgColor: "#F59E0B",
    borderColor: "rgba(245, 158, 11, 0.3)",
  },
  Investigate: {
    label: "Investigate",
    icon: SearchIcon,
    color: "#fff",
    bgColor: "#8B5CF6",
    borderColor: "rgba(139, 92, 246, 0.3)",
  },
  Acknowledge: {
    label: "Acknowledge",
    icon: CheckCircleOutlineIcon,
    color: "var(--foreground)",
    bgColor: "var(--accent)",
    borderColor: "var(--border)",
  },
};

/* ── Get contextual action labels based on alert category ── */
function getAlertActions(category: string): { primary: string; secondary: string } {
  const categoryActions: Record<string, { primary: string; secondary: string }> = {
    Procurement: { primary: "Escalate", secondary: "Acknowledge" },
    Schedule: { primary: "Review", secondary: "Acknowledge" },
    Logistics: { primary: "Follow Up", secondary: "Acknowledge" },
    Cost: { primary: "Review", secondary: "Acknowledge" },
    Budget: { primary: "Review", secondary: "Acknowledge" },
    Transmission: { primary: "Escalate", secondary: "Acknowledge" },
    "Data Quality": { primary: "Investigate", secondary: "Acknowledge" },
    Quality: { primary: "Investigate", secondary: "Acknowledge" },
    Contract: { primary: "Review", secondary: "Acknowledge" },
  };
  return categoryActions[category] || { primary: "Review", secondary: "Acknowledge" };
}

/* ── Alert source mapping (matches homepage RightPanel) ── */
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

/* ── Tab icon color config ── */
const TAB_ICON_COLORS: Record<string, { color: string; bg: string; border: string }> = {
  alerts: { color: "#F59E0B", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
  review: { color: "#3B82F6", bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.25)" },
};

/* ── Status badge config ── */
const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  new: { label: "NEW", color: "var(--foreground)", bg: "var(--accent)" },
  analyzing: { label: "ANALYZING", color: "var(--muted-foreground)", bg: "var(--accent)" },
  review_required: { label: "REVIEW REQUIRED", color: "var(--foreground)", bg: "var(--accent)" },
  resolved: { label: "RESOLVED", color: "var(--muted-foreground)", bg: "var(--accent)" },
  dismissed: { label: "DISMISSED", color: "var(--muted-foreground)", bg: "var(--accent)" },
};

/* ── Parse timestamp to minutes ago ── */
function parseTimestampToMinutes(ts: string): number {
  const match = ts.match(/(\d+)\s*(m|h|d)/);
  if (!match) return 0;
  const val = parseInt(match[1]);
  if (match[2] === "m") return val;
  if (match[2] === "h") return val * 60;
  if (match[2] === "d") return val * 1440;
  return 0;
}

/* ── Get date label from minutes ago ── */
function getDateGroup(ts: string): string {
  const mins = parseTimestampToMinutes(ts);
  if (mins < 60) return "Last Hour";
  if (mins < 360) return "Today";
  if (mins < 1440) return "Earlier Today";
  return "Yesterday";
}

/* ── AI-generated recommendations per category ── */
const AI_RECOMMENDATIONS: Record<string, { summary: string; actions: string[]; impact: string }> = {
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
    impact: "Current trajectory projects ₹28 Cr additional cost by completion. Early intervention can reduce impact to ₹12-15 Cr through alternate sourcing strategies.",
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
    summary: "Quality compliance agent flagged deviation in module alignment exceeding ±2° tolerance. Automated inspection data cross-referenced with OEM specifications.",
    actions: [
      "Halt installation in affected zone pending corrective realignment",
      "Deploy laser alignment equipment for precision re-mounting",
      "Conduct root cause analysis — check mounting structure levelness",
      "Schedule re-inspection with QC team within 24 hours post-correction",
    ],
    impact: "48 modules requiring realignment. If addressed within 48h, no impact on overall timeline. Delayed correction risks cascade to string testing schedule.",
  },
};

function getRecommendation(category: string) {
  return AI_RECOMMENDATIONS[category] || AI_RECOMMENDATIONS["Schedule"];
}

/* ── Mock agent activity timeline per alert ── */
function getAgentTimeline(alert: Alert): { time: string; agent: string; action: string; icon: React.ElementType; color: string }[] {
  const mins = parseTimestampToMinutes(alert.timestamp);
  return [
    { time: `${mins + 5}m ago`, agent: "Sentinel Agent", action: `Detected anomaly: ${alert.title.split(" — ")[0]}`, icon: SensorsIcon, color: "#F59E0B" },
    { time: `${mins + 3}m ago`, agent: "Analysis Agent", action: `Risk score computed: ${alert.riskScore}/100 (confidence ${alert.confidence}%)`, icon: ShieldIcon, color: "#EF4444" },
    { time: `${mins + 2}m ago`, agent: "Strategy Agent", action: `Generated ${alert.category === "Schedule" ? "4" : "3"} remediation options`, icon: AutoFixHighIcon, color: "#8B5CF6" },
    { time: `${mins + 1}m ago`, agent: "Report Agent", action: "Alert card published to dashboard and stakeholders", icon: DescriptionIcon, color: "#3B82F6" },
    { time: alert.timestamp, agent: "Gateway", action: `Routed to ${alert.severity === "critical" ? "CXO + PM" : "Project Manager"} for review`, icon: SmartToyIcon, color: "#10B981" },
  ];
}

/* ════════════════════════════════════════════════════════════ */
/* Accordion Section — collapsible detail section              */
/* ════════════════════════════════════════════════════════════ */
function AccordionSection({
  title,
  icon,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (contentRef.current) {
      setMeasuredHeight(contentRef.current.scrollHeight);
    }
  }, [children]);

  return (
    <div style={{ marginBottom: "12px" }}>
      <button
        className="flex items-center w-full transition-colors"
        style={{
          gap: "6px",
          padding: "8px 10px",
          borderRadius: "8px",
          background: "var(--el-inner)",
          border: "1px solid var(--card-border)",
          cursor: "pointer",
          color: "var(--muted-foreground)",
        }}
        onClick={() => setIsOpen((v) => !v)}
      >
        {icon}
        <span style={{
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "var(--muted-foreground)",
          flex: 1,
          textAlign: "left",
        }}>
          {title}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <ExpandMoreIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? (measuredHeight ?? "auto") : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        style={{ overflow: "hidden" }}
      >
        <div ref={contentRef} style={{ paddingTop: "10px" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════ */
/* Alert Timeline Item (compact for list)                      */
/* ════════════════════════════════════════════════════════════ */
function AlertTimelineItem({
  alert,
  isLast,
  alertStatus,
  onAction,
  onSelect,
  isSelected,
}: {
  alert: Alert;
  isLast: boolean;
  alertStatus: AlertStatus;
  onAction: (id: string, action: "review" | "approve" | "deny") => void;
  onSelect: (id: string) => void;
  isSelected: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const isResolved = alertStatus === "resolved" || alertStatus === "dismissed";
  const color = getRiskColor(alert.riskScore);
  const SevIcon = alert.riskScore >= 80 ? ErrorOutlineIcon : alert.riskScore >= 60 ? WarningAmberIcon : InfoOutlinedIcon;
  const sevLabel = alert.riskScore >= 80 ? "CRITICAL" : alert.riskScore >= 60 ? "WARNING" : "INFO";
  const sevBg = getSeverityBg(alert.severity, alert.riskScore);
  const sevBorder = getSeverityBorder(alert.severity, alert.riskScore);
  // Use alert.source directly; fallback to category mapping if not present
  const sourceKey = alert.source || ALERT_SOURCE_MAP[alert.category] || "risk";
  const allSources = alert.sources || [sourceKey];
  const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
  const sourceName = allSources.length === 1
    ? primarySourceLabel
    : `${primarySourceLabel} + ${allSources.length - 1} more`;
  const cardBg = isSelected ? "var(--accent)" : "var(--card)";
  const showActions = !isResolved; // Always show actions for non-resolved alerts
  const actions = getAlertActions(alert.category);

  return (
    <motion.div variants={staggerItem} className="flex" style={{ gap: "0px", minHeight: "0" }}>
      {/* Timeline spine */}
      <div className="flex flex-col items-center shrink-0" style={{ width: "32px", paddingTop: "2px" }}>
        <div
          className="flex items-center justify-center rounded-full shrink-0"
          style={{
            width: "24px",
            height: "24px",
            background: isResolved ? "var(--accent)" : sevBg,
            border: `2px solid ${isResolved ? "var(--border)" : sevBorder}`,
          }}
        >
          {isResolved ? (
            alertStatus === "resolved" ? (
              <CheckIcon style={{ fontSize: 12, color: "#10B981" }} />
            ) : (
              <BlockIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
            )
          ) : (
            <SevIcon style={{ fontSize: 12, color }} />
          )}
        </div>
        {!isLast && (
          <div
            style={{
              width: "2px",
              flex: 1,
              minHeight: "10px",
              background: "var(--border)",
            }}
          />
        )}
      </div>

      {/* Content card — relative container, actions overlay on right */}
      <div
        className={`flex-1 rounded-lg border transition-all cursor-pointer`}
        style={{
          position: "relative",
          marginBottom: isLast ? "0" : "6px",
          marginLeft: "8px",
          background: cardBg,
          borderColor: isSelected ? "var(--foreground)" : isHovered ? "rgba(255,255,255,0.2)" : "var(--border)",
          opacity: isResolved ? 0.6 : 1,
          overflow: "hidden",
        }}
        onClick={() => onSelect(alert.id)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Alert content — matches homepage RightPanel presentation */}
        <div style={{ padding: "8px 12px" }}>
          {/* Row 1: Severity icon + label */}
          <div className="flex items-center" style={{ gap: "4px", marginBottom: "3px" }}>
            <SevIcon style={{ fontSize: 10, color }} />
            <span style={{ fontSize: "9px", fontWeight: 600, color, letterSpacing: "0.02em" }}>
              {sevLabel}
            </span>
            {/* Resolved/dismissed indicator */}
            {isResolved && (
              <>
                <span style={{ fontSize: "9px", color: "var(--el-text-quaternary)", marginLeft: "2px" }}>&middot;</span>
                <span style={{ fontSize: "9px", fontStyle: "italic", color: "var(--muted-foreground)" }}>
                  {alertStatus === "resolved" ? actions.primary : actions.secondary}d
                </span>
              </>
            )}
          </div>

          {/* Row 2: Title — truncated to single line */}
          <div className="truncate" style={{
            fontSize: "11px", fontWeight: 500, color: "var(--foreground)", lineHeight: 1.4, marginBottom: "3px",
          }}>
            {alert.title}
          </div>

          {/* Row 3: Description — expanded detail (additional vs homepage) */}
          <div style={{
            fontSize: "11px", fontWeight: 400, color: "var(--muted-foreground)", lineHeight: 1.4, marginBottom: "4px",
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const, overflow: "hidden",
            wordBreak: "break-word",
          }}>
            {alert.description}
          </div>

          {/* Row 4: Source + timestamp (matches homepage) */}
          <div className="flex items-center" style={{ gap: "6px", marginBottom: showActions ? "8px" : "0" }}>
            <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>via {sourceName}</span>
            <span style={{ fontSize: "9px", color: "var(--el-text-quaternary)" }}>&middot;</span>
            <span style={{ fontSize: "9px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{alert.timestamp}</span>
          </div>

          {/* Action buttons — always visible for non-resolved alerts */}
          {showActions && (() => {
            const primaryConfig = ACTION_CONFIGS[actions.primary];
            const secondaryConfig = ACTION_CONFIGS[actions.secondary];
            const PrimaryIcon = primaryConfig.icon;
            const SecondaryIcon = secondaryConfig.icon;

            return (
              <div className="flex items-center" style={{ gap: "6px" }}>
                <button
                  className="flex items-center rounded-md transition-all hover:opacity-90"
                  style={{
                    gap: "4px", padding: "5px 12px", fontSize: "11px", fontWeight: 600,
                    color: primaryConfig.color,
                    background: primaryConfig.bgColor,
                    border: `1px solid ${primaryConfig.borderColor}`,
                    borderRadius: "6px", cursor: "pointer",
                  }}
                  onClick={(e) => { e.stopPropagation(); onAction(alert.id, "review"); }}
                >
                  <PrimaryIcon style={{ fontSize: 12 }} />
                  <span>{primaryConfig.label}</span>
                </button>
                <button
                  className="flex items-center rounded-md transition-all hover:opacity-90"
                  style={{
                    gap: "4px", padding: "5px 12px", fontSize: "11px", fontWeight: 600,
                    color: secondaryConfig.color,
                    background: secondaryConfig.bgColor,
                    border: `1px solid ${secondaryConfig.borderColor}`,
                    borderRadius: "6px", cursor: "pointer",
                  }}
                  onClick={(e) => { e.stopPropagation(); onAction(alert.id, "deny"); }}
                >
                  <SecondaryIcon style={{ fontSize: 12 }} />
                  <span>{secondaryConfig.label}</span>
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════ */
/* Risk Gauge — compact visual risk indicator                  */
/* ════════════════════════════════════════════════════════════ */
function RiskGauge({ score }: { score: number }) {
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
      <span style={{ fontSize: "14px", fontWeight: 700, fontFamily: "var(--font-mono)", color: gaugeColor, minWidth: "36px", textAlign: "right" }}>
        {score}
      </span>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════ */
/* Alert Detail Panel — right-side review panel                */
/* ════════════════════���═══════════════════════════════════════ */
function AlertDetailPanel({
  alert,
  alertStatus,
  onAction,
  onClose,
}: {
  alert: Alert;
  alertStatus: AlertStatus;
  onAction: (id: string, action: "review" | "approve" | "deny") => void;
  onClose: () => void;
}) {
  const isMobile = useIsMobile();
  const statusConf = STATUS_CONFIG[alertStatus] || STATUS_CONFIG.new;
  const isResolved = alertStatus === "resolved" || alertStatus === "dismissed";
  const detailSevColor = getSeverityColor(alert.severity, alert.riskScore);
  const project = PROJECT_MAP[alert.project];
  const actions = getAlertActions(alert.category);
  const rec = getRecommendation(alert.category);
  const timeline = getAgentTimeline(alert);

  return (
    <motion.div
      initial={{ x: 30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 30, opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
      className="h-full flex flex-col"
      style={{
        width: isMobile ? "100%" : "380px", minWidth: isMobile ? "0" : "320px", flexShrink: 0,
        background: "var(--card)", borderLeft: isMobile ? "none" : "1px solid var(--el-border)",
        borderRadius: isMobile ? "0" : "12px 0 0 12px", overflow: "hidden",
        ...(isMobile ? { position: "absolute", inset: 0, zIndex: 10 } : {}),
      }}
    >
      {/* ── Header ── */}
      <div className="shrink-0" style={{ padding: isMobile ? "12px 14px 10px" : "12px 16px 10px", borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-start justify-between" style={{ marginBottom: "8px" }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="flex items-center flex-wrap" style={{ gap: "6px", marginBottom: "6px" }}>
              <span style={{
                fontSize: isMobile ? "11px" : "9px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
                color: detailSevColor,
              }}>
                {alert.severity.toUpperCase()}
              </span>
              <span style={{
                fontSize: isMobile ? "11px" : "9px", fontWeight: 600, color: statusConf.color,
                background: statusConf.bg, borderRadius: "9999px", padding: isMobile ? "3px 10px" : "2px 8px",
              }}>
                {statusConf.label}
              </span>
              <span style={{ fontSize: isMobile ? "11px" : "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                {alert.timestamp}
              </span>
            </div>
            <h3 style={{ fontSize: isMobile ? "16px" : "14px", fontWeight: 700, color: "var(--foreground)", margin: 0, lineHeight: 1.4 }}>
              {alert.title}
            </h3>
          </div>
          <button
            className="shrink-0 flex items-center justify-center transition-colors hover:bg-white/10 rounded"
            style={{ width: isMobile ? "40px" : "28px", height: isMobile ? "40px" : "28px", borderRadius: isMobile ? "10px" : "6px", border: "1px solid var(--card-border)", background: "var(--el-inner)", cursor: "pointer", color: "var(--muted-foreground)" }}
            onClick={onClose}
          >
            <CloseIcon style={{ fontSize: isMobile ? 18 : 14 }} />
          </button>
        </div>

        {/* Project context */}
        {project && (
          <div className="flex items-center" style={{ gap: "6px", marginBottom: "8px" }}>
            <FolderIcon style={{ fontSize: 12, color: "#F59E0B" }} />
            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>{project.name}</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.cluster}</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>&middot;</span>
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{project.capacity}</span>
          </div>
        )}

        {/* Action buttons */}
        {!isResolved ? (() => {
          const primaryConfig = ACTION_CONFIGS[actions.primary];
          const secondaryConfig = ACTION_CONFIGS[actions.secondary];
          const PrimaryIcon = primaryConfig.icon;
          const SecondaryIcon = secondaryConfig.icon;

          return (
            <div className="flex items-center" style={{ gap: "6px", flexWrap: isMobile ? "wrap" : "nowrap" }}>
              <button
                className="flex items-center rounded-lg transition-all hover:opacity-90"
                style={{
                  gap: "5px", padding: isMobile ? "10px 16px" : "7px 14px", fontSize: isMobile ? "12px" : "11px", fontWeight: 600,
                  color: "#fff", background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)",
                  border: "none", cursor: "pointer",
                  borderRadius: isMobile ? "10px" : "8px",
                  minHeight: isMobile ? "44px" : undefined,
                  flex: isMobile ? "1 1 100%" : undefined,
                  justifyContent: isMobile ? "center" : undefined,
                }}
                onClick={() => onAction(alert.id, "review")}
              >
                <PlayArrowIcon style={{ fontSize: isMobile ? 16 : 14 }} />
                REVIEW IN SIM LAB
              </button>
              <button
                className="flex items-center rounded-lg transition-all hover:opacity-90"
                style={{
                  gap: "4px", padding: isMobile ? "10px 14px" : "7px 12px", fontSize: isMobile ? "12px" : "11px", fontWeight: 600,
                  color: primaryConfig.color,
                  background: primaryConfig.bgColor,
                  border: `1px solid ${primaryConfig.borderColor}`,
                  borderRadius: isMobile ? "10px" : "8px",
                  minHeight: isMobile ? "44px" : undefined,
                  flex: isMobile ? "1 1 auto" : undefined,
                  justifyContent: isMobile ? "center" : undefined,
                  cursor: "pointer",
                }}
                onClick={() => onAction(alert.id, "approve")}
              >
                <PrimaryIcon style={{ fontSize: isMobile ? 15 : 13 }} />
                {primaryConfig.label.toUpperCase()}
              </button>
              <button
                className="flex items-center rounded-lg transition-all hover:opacity-90"
                style={{
                  gap: "4px", padding: isMobile ? "10px 14px" : "7px 12px", fontSize: isMobile ? "12px" : "11px", fontWeight: 600,
                  color: secondaryConfig.color,
                  background: secondaryConfig.bgColor,
                  border: `1px solid ${secondaryConfig.borderColor}`,
                  borderRadius: isMobile ? "10px" : "8px",
                  minHeight: isMobile ? "44px" : undefined,
                  flex: isMobile ? "1 1 auto" : undefined,
                  justifyContent: isMobile ? "center" : undefined,
                  cursor: "pointer",
                }}
                onClick={() => onAction(alert.id, "deny")}
              >
                <SecondaryIcon style={{ fontSize: isMobile ? 15 : 13 }} />
                {secondaryConfig.label.toUpperCase()}
              </button>
            </div>
          );
        })() : (
          <div className="flex items-center" style={{ gap: "6px", padding: "6px 12px", background: "var(--accent)", borderRadius: "8px", border: "1px solid var(--border)" }}>
            {alertStatus === "resolved"
              ? <CheckCircleOutlineIcon style={{ fontSize: 14, color: "#10B981" }} />
              : <BlockIcon style={{ fontSize: 14, color: "#6B7280" }} />
            }
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>
              {alertStatus === "resolved" ? `${actions.primary}d` : `${actions.secondary}d`}
            </span>
          </div>
        )}
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto" style={{ padding: isMobile ? "14px 16px" : "16px 18px" }}>
        {/* Description */}
        <AccordionSection
          title="Description"
          icon={<DescriptionIcon style={{ fontSize: 13, color: "#3B82F6" }} />}
          defaultOpen={false}
        >
          <p style={{ fontSize: isMobile ? "13px" : "11px", color: "var(--foreground)", lineHeight: 1.6, margin: 0 }}>
            {alert.description}
          </p>
        </AccordionSection>

        {/* Risk Assessment */}
        <AccordionSection
          title="Risk Assessment"
          icon={<ShieldIcon style={{ fontSize: 13, color: detailSevColor }} />}
          defaultOpen={false}
        >
          <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
            <div className="flex items-center justify-between" style={{ padding: "10px 14px", background: "var(--el-inner)" }}>
              <div className="flex items-center" style={{ gap: "6px" }}>
                <ShieldIcon style={{ fontSize: 13, color: detailSevColor }} />
                <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--muted-foreground)" }}>Risk Score</span>
              </div>
              <div style={{ width: "140px" }}>
                <RiskGauge score={alert.riskScore} />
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
        </AccordionSection>

        {/* AI Analysis & Recommendations */}
        <AccordionSection
          title="AI Analysis & Recommendations"
          icon={<AutoFixHighIcon style={{ fontSize: 13, color: "#8B5CF6" }} />}
          defaultOpen={false}
        >
          <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--card-border)", marginBottom: "10px" }}>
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
          <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--card-border)" }}>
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
        </AccordionSection>

        {/* Agent Activity Timeline */}
        <AccordionSection
          title="Agent Processing Timeline"
          icon={<SmartToyIcon style={{ fontSize: 13, color: "#8B5CF6" }} />}
          defaultOpen={false}
        >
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
        </AccordionSection>
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════ */
/* Review Tab Content                                          */
/* ════════════════════════════════════════════════════════════ */
type ReviewActionState = Record<string, "completed" | "dismissed">;

function ReviewTabContent({ persona }: { persona: Persona }) {
  const isCXO = persona === "cxo";
  const reviewItems = useMemo(
    () => (isCXO ? generateCXOReviewItems() : generateReviewItems(persona)),
    [persona, isCXO]
  );
  const [actionStates, setActionStates] = useState<ReviewActionState>({});

  const handleReviewAction = useCallback((id: string, action: "complete" | "dismiss") => {
    setActionStates(prev => ({ ...prev, [id]: action === "complete" ? "completed" : "dismissed" }));
  }, []);

  return (
    <div className="h-full flex flex-col" style={{ overflow: "hidden" }}>
      {/* Review content */}
      <div className="flex-1 min-h-0" style={{ overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ padding: "8px 14px 16px" }}>
          {REVIEW_GROUP_ORDER.map(group => {
            const groupItems = reviewItems.filter(item => item.action.toUpperCase() === group.key);
            if (groupItems.length === 0) return null;
            const GroupIcon = ACTION_ICON_MAP[group.key] || InfoOutlinedIcon;
            const actionDesc = ACTION_DESCRIPTIONS[group.key] || group.key;

            return (
              <div key={group.key} style={{ marginBottom: "12px" }}>
                {/* Category section header */}
                <div className="flex items-center" style={{ padding: "10px 0 8px", gap: "8px" }}>
                  <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                  <div className="flex items-center shrink-0" style={{ gap: "6px" }}>
                    <GroupIcon style={{ fontSize: 13, color: "#3B82F6" }} />
                    <span style={{
                      fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em",
                      textTransform: "uppercase", color: "var(--muted-foreground)", whiteSpace: "nowrap",
                    }}>
                      {group.label}
                    </span>
                    <span style={{
                      fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)",
                      background: "var(--accent)", borderRadius: "9999px", padding: "2px 7px",
                    }}>
                      {groupItems.length}
                    </span>
                  </div>
                  <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                </div>

                {/* Items */}
                <div style={{
                  borderRadius: "10px",
                  border: "1px solid var(--border)",
                  borderLeft: "3px solid var(--border)",
                  background: "var(--card)",
                  overflow: "hidden",
                }}>
                  {groupItems.map((item, i) => {
                    const state = actionStates[item.id];
                    const isHandled = !!state;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 2 }}
                        animate={{ opacity: isHandled ? 0.5 : 1, y: 0 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1], delay: 0.02 * i }}
                        style={{
                          padding: "10px 14px",
                          borderBottom: i < groupItems.length - 1 ? "1px solid var(--divider-line)" : "none",
                        }}
                      >
                        {/* Severity + Action label */}
                        <div className="flex items-center" style={{ gap: "6px", marginBottom: "4px" }}>
                          <span style={{
                            fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em",
                            textTransform: "uppercase", color: "var(--muted-foreground)",
                          }}>
                            {actionDesc}
                          </span>
                          <span style={{
                            fontSize: "10px", color: "var(--muted-foreground)",
                            fontFamily: "var(--font-mono)", marginLeft: "auto",
                          }}>
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>

                        {/* Text */}
                        <div style={{
                          fontSize: "11px", fontWeight: 500, color: "var(--foreground)",
                          lineHeight: 1.5, marginBottom: "6px",
                        }}>
                          {item.text}
                        </div>

                        {/* Requested by */}
                        {item.requestedBy && (
                          <div className="flex items-center" style={{ gap: "5px", marginBottom: "8px" }}>
                            <PersonIcon style={{ fontSize: 11, color: "#6B7280" }} />
                            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                              {item.requestedBy}
                            </span>
                          </div>
                        )}

                        {/* Action buttons */}
                        {!isHandled ? (
                          <div className="flex items-center" style={{ gap: "6px" }}>
                            <button
                              className="flex items-center rounded-md transition-all hover:opacity-90"
                              style={{
                                gap: "4px", padding: "5px 12px", fontSize: "11px", fontWeight: 600,
                                color: "#fff", background: "#10B981", border: "1px solid rgba(16, 185, 129, 0.3)",
                                borderRadius: "6px", cursor: "pointer",
                              }}
                              onClick={() => handleReviewAction(item.id, "complete")}
                            >
                              <CheckIcon style={{ fontSize: 12 }} />
                              {item.action}
                            </button>
                            <button
                              className="flex items-center rounded-md border transition-all hover:opacity-90"
                              style={{
                                gap: "4px", padding: "5px 12px", fontSize: "11px", fontWeight: 600,
                                color: "#fff", background: "#EF4444", borderColor: "rgba(239, 68, 68, 0.3)",
                                borderRadius: "6px", cursor: "pointer",
                              }}
                              onClick={() => handleReviewAction(item.id, "dismiss")}
                            >
                              <CloseIcon style={{ fontSize: 12 }} />
                              Dismiss
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center" style={{ gap: "5px" }}>
                            {state === "completed" ? (
                              <CheckCircleOutlineIcon style={{ fontSize: 13, color: "#10B981" }} />
                            ) : (
                              <BlockIcon style={{ fontSize: 13, color: "#EF4444" }} />
                            )}
                            <span style={{
                              fontSize: "10px", fontStyle: "italic",
                              color: "var(--muted-foreground)",
                            }}>
                              {state === "completed" ? "Completed" : "Dismissed"}
                            </span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════ */
/* AlertsPage — Tabbed page with Alerts + Review               */
/* ═══════════════════════════════��════════════════════════════ */
type PageTab = "alerts" | "review";

export function AlertsPage({
  persona,
  onSelectAlert,
  selectedAlertId,
  onReviewAlert,
}: {
  persona: Persona;
  onSelectAlert: (id: string) => void;
  selectedAlertId: string | null;
  onReviewAlert?: (alert: Alert) => void;
}) {
  const [activeTab, setActiveTab] = useState<PageTab>("alerts");
  const [showWip, setShowWip] = useState(false); // Alerts page is now fully functional
  const baseAlerts = useMemo(() => getPersonaAlerts(persona), [persona]);
  const isCXO = persona === "cxo";
  const isMobileAlerts = useIsMobile();
  const isTabletAlerts = useIsTablet();
  const reviewItems = useMemo(
    () => (isCXO ? generateCXOReviewItems() : generateReviewItems(persona)),
    [persona, isCXO]
  );

  /* Local status overrides — tracks user actions */
  const [statusOverrides, setStatusOverrides] = useState<Record<string, AlertStatus>>({});

  /* Active filter */
  const [activeFilter, setActiveFilter] = useState<AlertFilter>("all");

  /* Selected alert for detail panel (internal to page) */
  const [detailAlertId, setDetailAlertId] = useState<string | null>(selectedAlertId);

  /* Get effective status for an alert */
  const getStatus = useCallback((alert: Alert): AlertStatus => {
    return statusOverrides[alert.id] || alert.status;
  }, [statusOverrides]);

  /* Handle action */
  const handleAction = useCallback((id: string, action: "review" | "approve" | "deny") => {
    if (action === "approve") {
      setStatusOverrides(prev => ({ ...prev, [id]: "resolved" }));
    } else if (action === "deny") {
      setStatusOverrides(prev => ({ ...prev, [id]: "dismissed" }));
    } else {
      // "review" — navigate to Simulation Lab with alert context
      const alert = baseAlerts.find(a => a.id === id);
      if (alert && onReviewAlert) {
        onReviewAlert(alert);
      } else {
        onSelectAlert(id);
      }
    }
  }, [onSelectAlert, onReviewAlert, baseAlerts]);

  /* Select alert — both internal detail panel and external */
  const handleSelectAlert = useCallback((id: string) => {
    setDetailAlertId(prev => prev === id ? null : id);
    onSelectAlert(id);
  }, [onSelectAlert]);

  /* Filter alerts */
  const filteredAlerts = useMemo(() => {
    const sorted = [...baseAlerts].sort((a, b) => {
      const aMin = parseTimestampToMinutes(a.timestamp);
      const bMin = parseTimestampToMinutes(b.timestamp);
      if (aMin !== bMin) return aMin - bMin;
      return b.riskScore - a.riskScore;
    });

    if (activeFilter === "all") return sorted;
    if (activeFilter === "active") {
      return sorted.filter(a => {
        const s = getStatus(a);
        return s !== "resolved" && s !== "dismissed";
      });
    }
    return sorted.filter(a => {
      const s = getStatus(a);
      return s === "resolved" || s === "dismissed";
    });
  }, [baseAlerts, activeFilter, getStatus]);

  /* Group by date for timeline separators */
  const groupedAlerts = useMemo(() => {
    const groups: { label: string; alerts: Alert[] }[] = [];
    let lastGroup = "";
    for (const alert of filteredAlerts) {
      const group = getDateGroup(alert.timestamp);
      if (group !== lastGroup) {
        groups.push({ label: group, alerts: [alert] });
        lastGroup = group;
      } else {
        groups[groups.length - 1].alerts.push(alert);
      }
    }
    return groups;
  }, [filteredAlerts]);

  /* Counts */
  const activeCount = baseAlerts.filter(a => {
    const s = getStatus(a);
    return s !== "resolved" && s !== "dismissed";
  }).length;
  const resolvedCount = baseAlerts.length - activeCount;


  const FILTERS: { key: AlertFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: baseAlerts.length },
    { key: "active", label: "Active / Open", count: activeCount },
    { key: "resolved", label: "Resolved / Dismissed", count: resolvedCount },
  ];

  /* Detail alert object */
  const detailAlert = detailAlertId ? baseAlerts.find(a => a.id === detailAlertId) || null : null;

  /* Tab definitions */
  const TABS: { key: PageTab; label: string; icon: React.ElementType; count: number; subtitle: string }[] = [
    { key: "alerts", label: "Alerts", icon: WarningAmberIcon, count: baseAlerts.length, subtitle: "AI-detected issues across projects" },
    { key: "review", label: "Review", icon: RateReviewOutlinedIcon, count: reviewItems.length, subtitle: "Agent actions awaiting approval" },
  ];

  return (
    <div className="h-full flex flex-col relative rounded-xl" style={{ background: "var(--el-chrome)", overflow: "hidden", border: "1px solid var(--el-border)" }}>
      {/* WIP Overlay */}
      {showWip && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            zIndex: 50,
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            background: "var(--surface-overlay)",
          }}
        >
          <div className="flex flex-col items-center" style={{ gap: "16px", maxWidth: "380px", textAlign: "center" }}>
            <div style={{ fontSize: "36px", lineHeight: 1 }}>🚧</div>
            <span style={{ fontSize: "18px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>
              Work in Progress
            </span>
            <span style={{ fontSize: "12px", fontWeight: 400, color: "var(--muted-foreground)", lineHeight: 1.6 }}>
              The Alerts &amp; Review view is currently under active development. Some features may be incomplete or behave unexpectedly.
            </span>
            <button
              onClick={() => { setShowWip(false); try { sessionStorage.setItem("alertsWipDismissed", "1"); } catch {} }}
              style={{
                marginTop: "8px",
                padding: "8px 20px",
                fontSize: "12px",
                fontWeight: 600,
                color: "var(--foreground)",
                background: "var(--accent)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                cursor: "pointer",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--el-inner)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--accent)"; }}
            >
              Show Anyway
            </button>
          </div>
        </div>
      )}
      {/* ── Page-level tab bar ── */}
      <div className="shrink-0" style={{
        background: "var(--card)",
        borderBottom: "1px solid var(--border)",
      }}>
        <div className="flex items-center" style={{ gap: "0px" }}>
          {TABS.map((tab, idx) => {
            const isActive = activeTab === tab.key;
            const TabIcon = tab.icon;
            return (
              <div
                key={tab.key}
                className="flex-1 relative"
                style={{
                  borderRight: idx < TABS.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <button
                  className="w-full flex items-center justify-center transition-all"
                  style={{
                    position: "relative",
                    gap: isMobileAlerts ? "6px" : "5px",
                    padding: isMobileAlerts ? "12px 8px" : isTabletAlerts ? "12px 12px" : "10px 6px",
                    fontSize: isMobileAlerts ? "11px" : "10px",
                    fontWeight: isActive ? 600 : 500,
                    background: isActive ? "var(--accent)" : "transparent",
                    color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                    border: "none",
                    cursor: "pointer",
                    minHeight: isMobileAlerts || isTabletAlerts ? "48px" : undefined,
                  }}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {/* Neutral active indicator */}
                  {isActive && (
                    <div style={{
                      position: "absolute", bottom: "-1px", left: 0, right: 0, height: "2px",
                      background: "var(--foreground)",
                      borderRadius: "1px 1px 0 0",
                    }} />
                  )}
                  <TabIcon style={{ fontSize: 13, color: isActive ? (TAB_ICON_COLORS[tab.key]?.color || "var(--foreground)") : "var(--muted-foreground)" }} />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      color: isActive ? (TAB_ICON_COLORS[tab.key]?.color || "var(--foreground)") : "var(--muted-foreground)",
                      background: isActive ? `${TAB_ICON_COLORS[tab.key]?.color || "var(--foreground)"}20` : "var(--accent)",
                      borderRadius: "9999px",
                      padding: "1px 6px",
                      minWidth: "18px",
                      textAlign: "center",
                      lineHeight: "14px",
                    }}>
                      {tab.count}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Sub-bar: filter controls for alerts tab ── */}
      {activeTab === "alerts" && (
        <div className="shrink-0 flex items-center" style={{
          padding: isMobileAlerts ? "8px 14px" : isTabletAlerts ? "8px 16px" : "8px 20px",
          background: "var(--el-chrome)",
          borderBottom: "1px solid var(--border)",
          gap: "4px",
        }}>
          
          {FILTERS.map(f => {
            const isFilterActive = activeFilter === f.key;
            return (
              <button
                key={f.key}
                className="flex items-center rounded-md transition-all"
                style={{
                  gap: "5px", padding: isMobileAlerts ? "8px 14px" : isTabletAlerts ? "7px 14px" : "5px 12px", fontSize: isMobileAlerts ? "12px" : "10px",
                  fontWeight: isFilterActive ? 600 : 500,
                  color: isFilterActive ? "var(--foreground)" : "var(--muted-foreground)",
                  background: isFilterActive ? "var(--accent)" : "transparent",
                  border: `1px solid ${isFilterActive ? "var(--border)" : "transparent"}`,
                  borderRadius: isMobileAlerts || isTabletAlerts ? "8px" : "6px", cursor: "pointer",
                  minHeight: isMobileAlerts ? "36px" : isTabletAlerts ? "36px" : undefined,
                }}
                onClick={() => setActiveFilter(f.key)}
              >
                {f.label}
                <span style={{
                  fontSize: "9px", fontWeight: 700, fontFamily: "var(--font-mono)",
                  color: isFilterActive ? "var(--foreground)" : "var(--muted-foreground)",
                  opacity: isFilterActive ? 1 : 0.6,
                }}>
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Tab content ── */}
      <div className="flex-1 min-h-0" style={{ overflow: "hidden" }}>
        <AnimatePresence mode="wait">
          {activeTab === "alerts" ? (
            <motion.div
              key="alerts-tab"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="h-full flex"
              style={{ overflow: "hidden", position: "relative" }}
            >
              {/* ── Left: Timeline panel ── */}
              <div className="flex-1 min-w-0 h-full flex flex-col" style={{ overflow: "hidden" }}>
                {/* Timeline content */}
                <div className="flex-1 min-h-0" style={{ overflowY: "auto", overflowX: "hidden" }}>
                  <div style={{ padding: isMobileAlerts ? "10px 12px" : isTabletAlerts ? "12px 14px" : "12px 16px" }}>
                    {filteredAlerts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center" style={{ padding: "48px 0", gap: "8px" }}>
                        <CheckCircleOutlineIcon style={{ fontSize: 28, color: "var(--muted-foreground)", opacity: 0.4 }} />
                        <span style={{ fontSize: "12px", color: "var(--muted-foreground)" }}>
                          {activeFilter === "resolved" ? "No resolved or dismissed alerts" : "No active alerts"}
                        </span>
                      </div>
                    ) : (
                      groupedAlerts.map((group, gi) => (
                        <div key={group.label}>
                          {/* Date separator */}
                          <div className="flex items-center" style={{ padding: "4px 0 8px", gap: "10px" }}>
                            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                            <span style={{
                              fontSize: "10px", fontWeight: 600,
                              letterSpacing: "0.06em", textTransform: "uppercase",
                              color: "var(--muted-foreground)", whiteSpace: "nowrap",
                            }}>
                              {group.label}
                            </span>
                            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                          </div>

                          <motion.div
                            variants={staggerContainer}
                            initial="hidden"
                            animate="show"
                            className="flex flex-col"
                            style={{ paddingLeft: "4px" }}
                          >
                            {group.alerts.map((alert, ai) => {
                              const isLastInGroup = ai === group.alerts.length - 1;
                              const isLastOverall = gi === groupedAlerts.length - 1 && isLastInGroup;
                              return (
                                <AlertTimelineItem
                                  key={alert.id}
                                  alert={alert}
                                  isLast={isLastOverall}
                                  alertStatus={getStatus(alert)}
                                  onAction={handleAction}
                                  onSelect={handleSelectAlert}
                                  isSelected={detailAlertId === alert.id}
                                />
                              );
                            })}
                          </motion.div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* ── Right: Detail/Review Panel ── */}
              <AnimatePresence>
                {detailAlert && (
                  <AlertDetailPanel
                    key={detailAlert.id}
                    alert={detailAlert}
                    alertStatus={getStatus(detailAlert)}
                    onAction={handleAction}
                    onClose={() => setDetailAlertId(null)}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="review-tab"
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="h-full"
              style={{ overflow: "hidden" }}
            >
              <ReviewTabContent persona={persona} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}