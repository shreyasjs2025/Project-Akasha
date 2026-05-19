import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FilterListIcon from "@mui/icons-material/FilterList";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MinimizeIcon from "@mui/icons-material/Minimize";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import KeyboardTabIcon from "@mui/icons-material/KeyboardTab";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import StorageIcon from "@mui/icons-material/Storage";
import PersonIcon from "@mui/icons-material/Person";
import DescriptionIcon from "@mui/icons-material/Description";
import SyncIcon from "@mui/icons-material/Sync";
import ShieldIcon from "@mui/icons-material/Shield";
import CloudIcon from "@mui/icons-material/Cloud";
import VerifiedIcon from "@mui/icons-material/Verified";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import FlagIcon from "@mui/icons-material/Flag";
import ScheduleIcon from "@mui/icons-material/Schedule";
import GavelIcon from "@mui/icons-material/Gavel";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import BuildIcon from "@mui/icons-material/Build";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import FolderIcon from "@mui/icons-material/Folder";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import SearchIcon from "@mui/icons-material/Search";
import BoltIcon from "@mui/icons-material/Bolt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { Tip } from "./ui/tip";
import { useIsTablet } from "./useMediaQuery";
import type { ProjectStatus } from "./data";

import {
  PROJECTS, ALERTS, DPR_DATA, RECENT_ACTIVITY, STATUS_MAP, RISK_SCORE_MATRIX,
  type ModuleId, type Persona, type Project, type Alert as AlertType, type DPRRecord,
  getConfidenceColor, getRiskColor, budgetPercent,
  getPersonaAlerts,
} from "./data";
import { ProjectFocusPanel } from "./ProjectFocusPanel";

/* ─── Stagger animation variants ─── */
const rpStaggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.06 } },
};
const rpStaggerItem = {
  hidden: { opacity: 0, y: 5 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } },
};
const rpFadeIn = {
  initial: { opacity: 0, x: 8 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, x: 8, transition: { duration: 0.15 } },
};

/* ─── Shared ─── */
function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ height: "4px", background: "var(--el-inner)", borderRadius: "2px", overflow: "hidden" }}>
      <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: color, borderRadius: "2px" }} />
    </div>
  );
}

function StatusBadge({ color, children }: { color: string; children: React.ReactNode }) {
  return <span style={{ background: `${color}1a`, color, border: `1px solid ${color}33`, borderRadius: 9999, padding: "2px 8px", fontSize: "9px", fontWeight: 600, whiteSpace: "nowrap" }}>{children}</span>;
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg border border-border" style={{ padding: "8px", textAlign: "center" }}>
      <div className="text-muted-foreground" style={{ fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "3px" }}>{label}</div>
      <div style={{ fontSize: "14px", fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

/* ─── Severity Colors ─── */
const SEVERITY_COLORS: Record<string, string> = {
  critical: "var(--foreground)",
  warning: "var(--muted-foreground)",
  info: "var(--muted-foreground)",
  success: "var(--muted-foreground)",
};
const SEVERITY_LABELS: Record<string, string> = {
  critical: "CRITICAL",
  warning: "WARNING",
  info: "UPDATE",
  success: "OK",
};

/* ─── Severity Icons (for filters and feed) ─── */
const SEVERITY_ICON_MAP: Record<string, React.ElementType> = {
  critical: ErrorOutlineIcon,
  warning: WarningAmberIcon,
  success: CheckCircleOutlineIcon,
  info: InfoOutlinedIcon,
};

/* ─── Data source mapping ─── */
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

/* ─── Source icon mapping — each source gets a unique icon ─── */
const DATA_SOURCE_ICONS: Record<string, React.ElementType> = {
  dpr: DescriptionIcon,
  p6: SyncIcon,
  risk: ShieldIcon,
  weather: CloudIcon,
  quality: VerifiedIcon,
  pipeline: SmartToyIcon,
  safety: HealthAndSafetyIcon,
  procurement: LocalShippingIcon,
  executive: AssessmentIcon,
  budget: AccountBalanceIcon,
  milestone: FlagIcon,
  schedule: ScheduleIcon,
};

/* ─── Timeline Event Type ─── */
interface TimelineEvent {
  id: string;
  text: string;
  type: "critical" | "warning" | "info" | "success";
  timestamp: Date;
  source: string; // key into DATA_SOURCES
  sources?: string[];  // multiple sources when applicable
}

/* ─── Automation Event Type ─── */
interface AutomationEvent {
  id: string;
  timestamp: Date;
  system: string;
  trigger: string;
  condition: string;
  action: string;
  severity: "high" | "medium" | "low" | "info";
  status: "completed" | "in-progress";
  mode: "auto" | "advisory";
}

/* ─── Review Item Type ── */
export interface ReviewItem {
  id: string;
  text: string;
  type: "critical" | "warning" | "info" | "success";
  timestamp: Date;
  source: string;
  sources?: string[];  // multiple sources when applicable
  requestedBy?: string;  // who sent the request
  action: string;
}

/* ─── Automation Events from .md file ─── */
function generateAutomationEvents(): AutomationEvent[] {
  return [
    {
      id: "1",
      timestamp: new Date("2026-04-27T09:15:32"),
      system: "SAP Ariba",
      trigger: "PO Amendment Delay",
      condition: "PO-2024-4567 pending approval >72hrs",
      action: "Escalation sent to CFO desk + SMS alert",
      severity: "high",
      status: "completed",
      mode: "auto",
    },
    {
      id: "2",
      timestamp: new Date("2026-04-27T08:42:18"),
      system: "Primavera P6",
      trigger: "Schedule Slippage Detected",
      condition: "Foundation phase 12% behind baseline",
      action: "Updated critical path + Notified Project Manager",
      severity: "medium",
      status: "completed",
      mode: "auto",
    },
    {
      id: "3",
      timestamp: new Date("2026-04-27T07:30:05"),
      system: "Logistics Tracker",
      trigger: "Module Dispatch Delay",
      condition: "Batch-9 dispatch missed by 48hrs",
      action: "Vendor escalation email + Auto-rescheduling",
      severity: "high",
      status: "in-progress",
      mode: "auto",
    },
    {
      id: "4",
      timestamp: new Date("2026-04-27T06:15:41"),
      system: "Digital DPR",
      trigger: "Progress Mismatch",
      condition: "DPR shows 5% variance from P6 baseline",
      action: "Advisory notification to PMO team",
      severity: "low",
      status: "completed",
      mode: "advisory",
    },
    {
      id: "5",
      timestamp: new Date("2026-04-26T22:18:29"),
      system: "Transmission Connectivity",
      trigger: "Equipment Readiness Alert",
      condition: "Bay-B equipment ETA changed to May 15",
      action: "Risk register updated + Schedule impact analysis triggered",
      severity: "medium",
      status: "completed",
      mode: "auto",
    },
    {
      id: "6",
      timestamp: new Date("2026-04-26T18:45:12"),
      system: "SAP Finance",
      trigger: "Budget Threshold Breach",
      condition: "Project CAPEX utilization crossed 70%",
      action: "Finance review meeting scheduled + Dashboard alert",
      severity: "medium",
      status: "completed",
      mode: "auto",
    },
    {
      id: "7",
      timestamp: new Date("2026-04-26T14:22:56"),
      system: "Logistics Tracker",
      trigger: "Delivery Confirmation",
      condition: "Module Batch-8 delivered and verified",
      action: "Inventory updated + Erection team notified",
      severity: "info",
      status: "completed",
      mode: "auto",
    },
    {
      id: "8",
      timestamp: new Date("2026-04-26T11:08:33"),
      system: "SAP Ariba",
      trigger: "Vendor Non-Response",
      condition: "PO-2024-3421 query unanswered >5 days",
      action: "Advisory to procurement team for manual follow-up",
      severity: "low",
      status: "completed",
      mode: "advisory",
    },
  ];
}

const ALL_AUTOMATION_EVENTS = generateAutomationEvents();

// CXO-only curated executive-level events
function generateCXOTimeline(): TimelineEvent[] {
  const now = new Date();
  const raw = [
    { text: "Portfolio SPI improved to 0.94 — on track for quarterly target", type: "success" as const, source: "schedule", sources: ["schedule", "executive"] },
    { text: "TN-01 Tirunelveli flagged critical: SPI 0.78, budget 18% over", type: "critical" as const, source: "risk", sources: ["risk", "budget", "schedule"] },
    { text: "GJ-01 Kutch Solar Park reached 91% completion milestone", type: "success" as const, source: "milestone" },
    { text: "Board report: Q4 capacity addition forecast revised to 2,450 MW", type: "info" as const, source: "executive" },
    { text: "Risk committee: 3 projects require executive attention", type: "warning" as const, source: "risk", sources: ["risk", "executive"] },
    { text: "Safety record: 325 days incident-free across all sites", type: "success" as const, source: "safety" },
  ];
  const offsets = [15, 120, 480, 1440, 2880, 4320];
  return raw.map((r, i) => ({
    id: `cxo-tl-${i}`,
    text: r.text,
    type: r.type,
    source: r.source,
    sources: r.sources,
    timestamp: new Date(now.getTime() - (offsets[i] || offsets[offsets.length - 1]) * 60000),
  }));
}

const CXO_TIMELINE = generateCXOTimeline();

// Review items — pending approvals / sign-offs
export function generateReviewItems(persona: Persona): ReviewItem[] {
  const now = new Date();
  // Akasha Pending Approvals data
  const akashaItems: Omit<ReviewItem, "id" | "timestamp">[] = [
    { text: "Inverter Upgrade - PO-2024-4567 (INR 145 Cr)", type: "critical", source: "procurement", requestedBy: "CFO Desk", action: "Approve" },
    { text: "Civil Works Extension - Karnataka (INR 85 Cr)", type: "warning", source: "budget", requestedBy: "Finance Committee", action: "Approve" },
    { text: "O&M Agreement Extension (INR 32 Cr)", type: "info", source: "budget", requestedBy: "Legal & Commercial", action: "Approve" },
    { text: "Module Supplier Switch - Gujarat (INR 210 Cr)", type: "critical", source: "procurement", requestedBy: "Procurement Head", action: "Approve" },
  ];
  const offsets = [72 * 60, 48 * 60, 96 * 60, 24 * 60]; // hours to minutes
  return akashaItems.map((r, i) => ({
    ...r,
    id: `rev-${i}`,
    timestamp: new Date(now.getTime() - (offsets[i] || offsets[offsets.length - 1]) * 60000),
  }));
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function formatRelativeTime(d: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

function getDateLabel(d: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.floor((today.getTime() - eventDay.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

/* ─── Action label color mapping — predictable scheme ─── */
/* Uses non-red/non-green colors to avoid confusion with severity icons */
export const ACTION_COLORS: Record<string, string> = {
  APPROVE: "var(--muted-foreground)",
  "SIGN OFF": "var(--muted-foreground)",
  REVIEW: "var(--muted-foreground)",
  RESOLVE: "var(--muted-foreground)",
};

/* ─── Human-readable action descriptions for review items ─── */
export const ACTION_DESCRIPTIONS: Record<string, string> = {
  APPROVE: "NEEDS APPROVAL",
  "SIGN OFF": "AWAITING SIGN-OFF",
  REVIEW: "NEEDS REVIEW",
  RESOLVE: "NEEDS RESOLUTION",
};

/* ─── Action icon mapping — mirrors severity icon pattern ─── */
export const ACTION_ICON_MAP: Record<string, React.ElementType> = {
  APPROVE: TaskAltIcon,
  "SIGN OFF": GavelIcon,
  REVIEW: RateReviewOutlinedIcon,
  RESOLVE: BuildIcon,
};

/* ─── Review section grouping order + labels ─── */
export const REVIEW_GROUP_ORDER: { key: string; label: string }[] = [
  { key: "APPROVE", label: "Pending Approvals" },
  { key: "REVIEW", label: "Pending Reviews" },
  { key: "SIGN OFF", label: "Awaiting Sign-off" },
  { key: "RESOLVE", label: "Needs Resolution" },
];

/* ─── Action button configurations with proper colors and icons ─── */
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
    icon: ChevronRightIcon,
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

/* ─── Source to category mapping for contextual actions ─── */
function getSourceCategory(source: string): string {
  const sourceToCategory: Record<string, string> = {
    budget: "Budget",
    procurement: "Procurement",
    schedule: "Schedule",
    risk: "Schedule",
    dpr: "Data Quality",
    quality: "Quality",
    p6: "Schedule",
    pipeline: "Schedule",
    weather: "Schedule",
    safety: "Quality",
    milestone: "Schedule",
    executive: "Schedule",
  };
  return sourceToCategory[source] || "Schedule";
}

/* ─── Get contextual action labels based on alert category or source ─── */
function getAlertActionsFromSource(source: string): { primary: string; secondary: string } {
  const category = getSourceCategory(source);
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

/* ─── Alert category → source key mapping ─── */
const ALERT_SOURCE_MAP: Record<string, string> = {
  Schedule: "schedule",
  Cost: "budget",
  Weather: "weather",
  Resource: "risk",
  Quality: "quality",
};

/* ─── CXO homepage alerts — executive-level, truly actionable alerts only ─── */
interface CXOAlert {
  id: string;
  risk: string;
  reason: string;
  project: string;
  riskScore: number;
  severity: "critical" | "high" | "medium";
  source?: string; // primary data source key
  sources?: string[]; // multiple sources when applicable
}

// Akasha Pending Alerts (transformed to CXO format)
const CXO_ALERTS: CXOAlert[] = [
  { id: "1", risk: "CAPEX utilization exceeded 70% threshold", reason: "Karnataka Solar project crossed budget alert level, needs review", project: "Solar 600MW - Karnataka", riskScore: 70, severity: "medium", source: "budget", sources: ["budget", "risk"] },
  { id: "2", risk: "Vendor unresponsive for 5+ days on critical PO", reason: "SolarTech Industries not responding to PO-2024-3421 query", project: "Wind 350MW - Gujarat", riskScore: 35, severity: "medium", source: "procurement" },
  { id: "3", risk: "Schedule variance detected in DPR data", reason: "Gujarat Wind showing 5% variance from P6 baseline", project: "Wind 350MW - Gujarat", riskScore: 42, severity: "medium", source: "schedule", sources: ["schedule", "p6", "dpr"] },
];

/* ─── CXO-specific review items — uses same Akasha Pending Approvals data ─── */
export function generateCXOReviewItems(): ReviewItem[] {
  // Same as generateReviewItems - uses Akasha Pending Approvals
  return generateReviewItems("cxo");
}

/* ─── Risk Gauge — speedometer style for CXO alert cards ─── */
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

/* ─── Person photo map — stock headshots keyed by name prefix ─── */
const PERSON_PHOTOS: Record<string, string> = {
  "Rajiv Mehta": "https://images.unsplash.com/photo-1671450960874-0903baf942c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Priya Sharma": "https://images.unsplash.com/photo-1770627000564-3feb36aecbcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Ankit Desai": "https://images.unsplash.com/photo-1681141190048-b3f4b9ab3b5a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Suresh Patel": "https://images.unsplash.com/photo-1701463387028-3947648f1337?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Dr. Kavita Nair": "https://images.unsplash.com/photo-1704927768421-bc9549b5097d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Kavita Nair": "https://images.unsplash.com/photo-1704927768421-bc9549b5097d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Arun Kumar": "https://images.unsplash.com/photo-1749711258555-b6d9adb5e3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Vikram Singh": "https://images.unsplash.com/photo-1766763845598-13da19913a6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Deepak Joshi": "https://images.unsplash.com/photo-1690825019235-bd416d7ce6c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Meera Rao": "https://images.unsplash.com/photo-1705164454513-d8274719fdf5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
  "Sunil Verma": "https://images.unsplash.com/photo-1716749653173-d2e4865ad6de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80&q=80",
};

/* ─── Get person photo URL from full "Name, Title" string ─── */
function getPersonPhoto(requestedBy: string): string | null {
  // Try full name first, then first two words
  for (const key of Object.keys(PERSON_PHOTOS)) {
    if (requestedBy.startsWith(key) || requestedBy.includes(key)) {
      return PERSON_PHOTOS[key];
    }
  }
  return null;
}

/* ─── Avatar initials helper ─── */
function getInitials(name: string): string {
  const parts = name.replace(/^Dr\.\s*/i, "").split(/[\s,]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0]?.[0]?.toUpperCase() || "?";
}

/* ─── Deterministic avatar color from name ─── */
const AVATAR_COLORS = ["#06B6D4", "#3B82F6", "#A78BFA", "#F59E0B", "#10B981", "#EC4899"];
function getAvatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = Math.imul(31, h) + name.charCodeAt(i) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

/* ─── Feed Entry Row — shared across all tabs ─── */
/* ─── Automation Event Entry Component ─── */
function AutomationEventEntry({
  event, isLast, showDateSep, dateLabel,
}: {
  event: AutomationEvent; isLast: boolean; showDateSep: boolean; dateLabel: string;
}) {
  const severityToType: Record<string, "critical" | "warning" | "info" | "success"> = {
    high: "critical",
    medium: "warning",
    low: "info",
    info: "info",
  };
  const type = severityToType[event.severity];
  const sevColor = SEVERITY_COLORS[type] || "var(--muted-foreground)";
  const SevIcon = SEVERITY_ICON_MAP[type] || InfoOutlinedIcon;

  // Capitalize properly
  const capitalizeFirst = (str: string) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

  // Get system icon
  const getSystemIcon = (system: string): React.ElementType => {
    if (system.includes("SAP") || system.includes("Ariba")) return AccountBalanceIcon;
    if (system.includes("Primavera") || system.includes("P6")) return ScheduleIcon;
    if (system.includes("Logistics")) return LocalShippingIcon;
    if (system.includes("DPR")) return DescriptionIcon;
    if (system.includes("Transmission")) return BoltIcon;
    if (system.includes("Finance")) return AccountBalanceIcon;
    return StorageIcon;
  };
  const SystemIcon = getSystemIcon(event.system);

  return (
    <div>
      {showDateSep && (
        <div className="flex items-center" style={{ padding: "12px 16px 10px", gap: "8px" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--divider-line)" }} />
          <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{dateLabel}</span>
          <div style={{ flex: 1, height: "1px", background: "var(--divider-line)" }} />
        </div>
      )}
      <div>
        <div style={{ padding: "10px 14px" }}>
          {/* Overline indicator — matches review items */}
          <div className="flex items-center" style={{ gap: "4px", marginBottom: "5px" }}>
            <SevIcon style={{ fontSize: 10, color: sevColor }} />
            <span style={{ fontSize: "9px", fontWeight: 600, color: sevColor, letterSpacing: "0.02em" }}>
              {type.toUpperCase()}
            </span>
          </div>

          {/* Main text: Trigger + Condition */}
          <p style={{ fontSize: "11px", lineHeight: 1.55, margin: 0, marginBottom: "6px", color: "var(--foreground)", wordBreak: "break-word", overflowWrap: "break-word" }}>
            {event.trigger} — {event.condition}
          </p>

          {/* Action taken - prominent display */}
          <div style={{ fontSize: "10px", color: "var(--foreground)", marginBottom: "6px", fontWeight: 600 }}>
            Action: {event.action}
          </div>

          {/* Metadata row: System (like requestedBy), Status, Mode, Time */}
          <div className="flex items-center flex-wrap" style={{ gap: "6px", fontSize: "9px" }}>
            {/* System source with icon (like requestedBy in review items) */}
            <div className="flex items-center" style={{ gap: "4px", minWidth: 0 }}>
              <div
                className="flex items-center justify-center rounded-full"
                style={{
                  width: "16px", height: "16px",
                  background: "var(--accent)",
                  border: "1px solid var(--border)",
                  flexShrink: 0,
                }}
              >
                <SystemIcon style={{ fontSize: 9, color: "var(--muted-foreground)" }} />
              </div>
              <span style={{ fontSize: "9px", color: "var(--foreground)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {event.system}
              </span>
            </div>
            <span style={{ fontSize: "9px", color: "var(--el-text-quaternary)" }}>&middot;</span>
            <span style={{ background: event.status === "completed" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", color: event.status === "completed" ? "#10B981" : "#F59E0B", border: `1px solid ${event.status === "completed" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}`, borderRadius: "9999px", padding: "2px 7px", fontWeight: 600, whiteSpace: "nowrap" }}>
              {capitalizeFirst(event.status)}
            </span>
            <span style={{ background: event.mode === "auto" ? "rgba(59,130,246,0.1)" : "rgba(107,114,128,0.1)", color: event.mode === "auto" ? "#3B82F6" : "#6B7280", border: `1px solid ${event.mode === "auto" ? "rgba(59,130,246,0.2)" : "rgba(107,114,128,0.2)"}`, borderRadius: "9999px", padding: "2px 7px", fontWeight: 600, whiteSpace: "nowrap" }}>
              {capitalizeFirst(event.mode)}
            </span>
            <span style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
              {formatTime(event.timestamp)}
            </span>
          </div>

          {/* Subtle bottom separator */}
          {!isLast && (
            <div style={{ height: "1px", background: "var(--divider-line)", marginTop: "10px" }} />
          )}
        </div>
      </div>
    </div>
  );
}

function FeedEntry({
  type, text, timestamp, source, sources, requestedBy, isLast, showDateSep, dateLabel, actionLabel, onAction, hideOverline, hideSources,
}: {
  type: string; text: string; timestamp: Date; source: string;
  sources?: string[]; requestedBy?: string;
  isLast: boolean; showDateSep: boolean; dateLabel: string;
  actionLabel?: string; onAction?: () => void; hideOverline?: boolean; hideSources?: boolean;
}) {
  const sevColor = SEVERITY_COLORS[type] || "var(--muted-foreground)";
  const SevIcon = SEVERITY_ICON_MAP[type] || InfoOutlinedIcon;
  const allSources = sources || [source];

  // Source display: if 1 source, show name directly (info scent). If multiple, show primary + count.
  const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
  const sourceText = allSources.length === 1
    ? `via ${primarySourceLabel}`
    : `via ${primarySourceLabel} + ${allSources.length - 1} more`;

  // Review items: human-readable action description instead of chip
  const actionDesc = actionLabel ? (ACTION_DESCRIPTIONS[actionLabel] || actionLabel) : null;
  const actionColor = actionLabel ? (ACTION_COLORS[actionLabel] || sevColor) : sevColor;
  const ActionIcon = actionLabel ? ACTION_ICON_MAP[actionLabel] : SevIcon;

  /* Review mode (hideOverline) gets more breathing space + larger type */
  const isReview = !!hideOverline;
  const textSize = isReview ? "12px" : "11px";
  const metaSize = isReview ? "10px" : "9px";
  const itemPadding = isReview ? "14px 16px" : "10px 14px";
  const metaGap = isReview ? "8px" : "6px";
  const metaMarginTop = isReview ? "10px" : "6px";
  const avatarSize = isReview ? "18px" : "16px";
  const avatarFontSize = isReview ? "9px" : "9px";

  return (
    <div>
      {showDateSep && (
        <div className="flex items-center" style={{ padding: "10px 14px 6px", gap: "8px" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
          <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted-foreground)", whiteSpace: "nowrap" }}>
            {dateLabel}
          </span>
          <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
        </div>
      )}
      <div
        className="group cursor-pointer hover:bg-accent/30 transition-colors"
        style={{ padding: itemPadding, overflow: "hidden" }}
        onClick={onAction}
      >
        {/* Row 1: Action description or severity label — clear intent */}
        {!hideOverline && (
          <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
            <ActionIcon style={{ fontSize: 10, color: actionDesc ? actionColor : sevColor }} />
            <span style={{ fontSize: "9px", fontWeight: 600, color: actionDesc ? actionColor : sevColor, letterSpacing: "0.02em" }}>
              {actionDesc || SEVERITY_LABELS[type] || "UPDATE"}
            </span>
          </div>
        )}

        {/* Row 2: Main text — primary content */}
        <p style={{ fontSize: textSize, lineHeight: 1.55, margin: 0, color: "var(--foreground)", wordBreak: "break-word", overflowWrap: "break-word" }}>
          {text}
        </p>

        {/* Row 3: Metadata — requestedBy OR source + time */}
        <div className="flex items-center flex-wrap" style={{ gap: metaGap, marginTop: metaMarginTop }}>
          {requestedBy && (() => {
            const photoUrl = getPersonPhoto(requestedBy);
            const initials = getInitials(requestedBy);
            const avatarBg = getAvatarColor(requestedBy);
            return (
              <>
                <div className="flex items-center" style={{ gap: "5px", minWidth: 0 }}>
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={initials}
                      style={{
                        width: avatarSize, height: avatarSize, borderRadius: "50%",
                        objectFit: "cover",
                        border: "1px solid var(--border)",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div style={{
                      width: avatarSize, height: avatarSize, borderRadius: "50%",
                      background: `${avatarBg}25`, border: `1px solid ${avatarBg}40`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <span style={{ fontSize: avatarFontSize, fontWeight: 700, color: avatarBg, lineHeight: 1 }}>{initials}</span>
                    </div>
                  )}
                  <span style={{ fontSize: metaSize, color: "var(--foreground)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{requestedBy}</span>
                </div>
                <span style={{ fontSize: metaSize, color: "var(--el-text-quaternary)" }}>&middot;</span>
              </>
            );
          })()}
          {!hideSources && (
            <>
              <span style={{ fontSize: metaSize, color: "var(--muted-foreground)" }}>{sourceText}</span>
              <span style={{ fontSize: metaSize, color: "var(--el-text-quaternary)" }}>&middot;</span>
            </>
          )}
          <span style={{ fontSize: metaSize, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{isReview ? formatRelativeTime(timestamp) : formatTime(timestamp)}</span>
        </div>

        {/* Subtle bottom separator */}
        {!isLast && !hideOverline && (
          <div style={{ height: "1px", background: "var(--divider-line)", marginTop: "10px" }} />
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Live Feed Panel — Timeline + Alerts + Review tabs               */
/* ════════════════════════════════════════════════════════════════ */
type FeedTab = "alerts" | "review" | "timeline";
type SeverityFilter = "critical" | "warning" | "info" | "success";

export function LiveFeedPanel({ onSelectAlert, persona, onCollapseRight }: { onSelectAlert?: (id: string) => void; persona?: Persona; onCollapseRight?: () => void }) {
  const isTabletRP = useIsTablet();
  const scrollRef = useRef<HTMLDivElement>(null);
  const alertsScrollRef = useRef<HTMLDivElement>(null);
  const reviewScrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<FeedTab>("alerts");
  const [activeFilters, setActiveFilters] = useState<Set<SeverityFilter>>(
    new Set(["critical", "warning", "info", "success"])
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Default to true for alerts/review — we know they have scrollable content
  const [canScrollDown, setCanScrollDown] = useState(true);
  const [canScrollUp, setCanScrollUp] = useState(false);

  const isCXO = persona === "cxo";
  const automationEvents = ALL_AUTOMATION_EVENTS;
  const reviewItems = useMemo(() => isCXO ? generateCXOReviewItems() : generateReviewItems(persona || "cxo"), [persona, isCXO]);

  // Overflow detection — poll rapidly at first, then use ResizeObserver for ongoing
  useEffect(() => {
    const getScrollEl = (): HTMLDivElement | null => {
      if (activeTab === "alerts") return alertsScrollRef.current;
      if (activeTab === "review") return reviewScrollRef.current;
      return scrollRef.current;
    };

    const checkOverflow = () => {
      const el = getScrollEl();
      if (el && el.clientHeight > 0) {
        const hasOverflow = el.scrollHeight > el.clientHeight + 20;
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 20;
        const atTop = el.scrollTop < 20;
        setCanScrollDown(hasOverflow && !atBottom);
        setCanScrollUp(hasOverflow && !atTop);
        return true; // element is ready
      }
      return false;
    };

    // Poll rapidly for the first 2s to catch layout settling
    let pollCount = 0;
    const pollInterval = setInterval(() => {
      pollCount++;
      const ready = checkOverflow();
      if (ready || pollCount > 20) clearInterval(pollInterval);
    }, 100);

    // ResizeObserver for ongoing detection
    let observer: ResizeObserver | null = null;
    const observerTimer = setTimeout(() => {
      const el = getScrollEl();
      if (el) {
        observer = new ResizeObserver(() => checkOverflow());
        observer.observe(el);
        if (el.firstElementChild) observer.observe(el.firstElementChild);
      }
    }, 300);

    return () => {
      clearInterval(pollInterval);
      clearTimeout(observerTimer);
      observer?.disconnect();
    };
  }, [activeTab, reviewItems]);

  // Close filters on outside click
  useEffect(() => {
    if (!filtersOpen) return;
    const close = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-filters-dropdown]")) setFiltersOpen(false);
    };
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [filtersOpen]);

  // Gentle auto-scroll
  useEffect(() => {
    if (activeTab !== "timeline") return;
    const el = scrollRef.current;
    if (!el) return;
    const interval = setInterval(() => {
      if (el.scrollTop < el.scrollHeight - el.clientHeight) {
        el.scrollTop += 0.3;
      } else {
        el.scrollTop = 0;
      }
    }, 80);
    return () => clearInterval(interval);
  }, [activeTab]);

  // Convert automation events to timeline format for filtering
  const filteredEvents = automationEvents.filter(e => {
    const severityToType: Record<string, "critical" | "warning" | "info" | "success"> = {
      high: "critical",
      medium: "warning",
      low: "info",
      info: "info",
    };
    return activeFilters.has(severityToType[e.severity]);
  });
  const personaAlerts = getPersonaAlerts(persona);
  const alertCount = isCXO ? CXO_ALERTS.length : personaAlerts.length;
  const totalBadgeCount = alertCount + reviewItems.length;

  const toggleFilter = (type: SeverityFilter) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(type)) {
        if (next.size > 1) next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  // Track date labels for separators
  let lastDateLabel = "";
  let reviewLastDateLabel = "";

  return (
    <div className="h-full flex flex-col" style={{ position: "relative" }}>
      {/* Tab switcher — full width, no padding, flush to edges */}
      <div className="shrink-0" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex" style={{ background: "var(--el-inner)" }}>
          {/* Collapse button — integrated into tab bar */}
          {onCollapseRight && (
            <button
              onClick={onCollapseRight}
              className="flex items-center justify-center shrink-0 hover:bg-accent/50 transition-colors"
              style={{
                width: "34px",
                borderRight: "1px solid var(--border)",
                color: "var(--muted-foreground)",
                cursor: "pointer",
              }}
            >
              <Tip label="Collapse panel" side="left"><span className="flex items-center justify-center" style={{ width: "100%", height: "100%" }}><CloseFullscreenIcon style={{ fontSize: 12, transform: "scaleX(-1)" }} /></span></Tip>
            </button>
          )}
          {([
            { key: "alerts" as FeedTab, label: "Alerts", count: alertCount, Icon: WarningAmberIcon, color: "#EF4444" },
            { key: "review" as FeedTab, label: "Review", count: reviewItems.length, Icon: RateReviewOutlinedIcon, color: "#A78BFA" },
            { key: "timeline" as FeedTab, label: "Timeline", count: null as number | null, Icon: AccessTimeIcon, color: "#06B6D4" },
          ]).map((tab, idx, tabArr) => {
            const isActive = activeTab === tab.key;
            const isTimeline = tab.key === "timeline";
            const isTimelineActive = isTimeline && isActive;
            return (
              <div
                key={tab.key}
                className="flex-1 relative"
                style={{
                  borderRight: idx < tabArr.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <button
                  className="w-full flex items-center justify-center transition-all"
                  style={{
                    position: "relative",
                    gap: isTabletRP ? "6px" : "5px",
                    padding: isTabletRP ? "12px 8px" : "10px 6px",
                    fontSize: isTabletRP ? "11px" : "10px",
                    fontWeight: isActive ? 600 : 500,
                    background: isActive ? "var(--accent)" : "transparent",
                    color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                    minHeight: isTabletRP ? "48px" : undefined,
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
                  <tab.Icon style={{ fontSize: 13, color: isActive ? tab.color : "var(--muted-foreground)" }} />
                  <span>{tab.label}</span>
                  {tab.count !== null && tab.count > 0 && (
                    <span style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      color: isActive ? tab.color : "var(--muted-foreground)",
                      background: isActive ? `${tab.color}20` : "var(--accent)",
                      borderRadius: "9999px",
                      padding: "1px 6px",
                      minWidth: "18px",
                      textAlign: "center",
                      lineHeight: "14px",
                    }}>
                      {tab.count}
                    </span>
                  )}
                  {/* Inline filter icon for Timeline tab when active */}
                  {isTimelineActive && (
                    <span
                      data-filters-dropdown
                      onClick={(e) => { e.stopPropagation(); setFiltersOpen(prev => !prev); }}
                      className="flex items-center justify-center rounded transition-colors hover:bg-white/10"
                      style={{ width: "18px", height: "18px", marginLeft: "2px", position: "relative", cursor: "pointer" }}
                    >
                      <FilterListIcon style={{ fontSize: 11, color: activeFilters.size < 4 ? "var(--foreground)" : "var(--muted-foreground)" }} />
                      {activeFilters.size < 4 && (
                        <span className="absolute rounded-full" style={{ top: "1px", right: "1px", width: "4px", height: "4px", background: "#A78BFA" }} />
                      )}
                    </span>
                  )}
                </button>
                {/* Filter dropdown — positioned from the Timeline tab cell */}
                <AnimatePresence>
                {isTimelineActive && filtersOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                    className="absolute z-50 rounded-lg border shadow-xl"
                    style={{ top: "100%", right: 0, marginTop: "2px", background: "var(--el-chrome)", borderColor: "var(--el-border)", padding: "6px", minWidth: "150px" }}
                  >
                    {(["critical", "warning", "success", "info"] as SeverityFilter[]).map(type => {
                      const active = activeFilters.has(type);
                      const color = SEVERITY_COLORS[type];
                      const SIcon = SEVERITY_ICON_MAP[type];
                      return (
                        <button
                          key={type}
                          className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                          style={{ gap: "6px", padding: "5px 8px", fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: active ? color : "var(--muted-foreground)", opacity: active ? 1 : 0.45 }}
                          onClick={() => toggleFilter(type)}
                        >
                          {active
                            ? <CheckBoxIcon style={{ fontSize: 13, color }} />
                            : <CheckBoxOutlineBlankIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                          }
                          <SIcon style={{ fontSize: 10, color: active ? color : "var(--muted-foreground)" }} />
                          {SEVERITY_LABELS[type]}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {activeTab === "alerts" ? (
        /* Alerts tab — clean scannable list: title + source + time */
        <div
          key="alerts-tab"
          ref={alertsScrollRef}
          className="flex-1 min-h-0"
          style={{ overflowY: "auto", overflowX: "hidden" }}
          onScroll={(e) => {
            const el = e.currentTarget;
            const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 20;
            if (atBottom && canScrollDown) setCanScrollDown(false);
            if (!atBottom && !canScrollDown) setCanScrollDown(true);
            const atTop = el.scrollTop < 20;
            if (atTop && canScrollUp) setCanScrollUp(false);
            if (!atTop && !canScrollUp) setCanScrollUp(true);
          }}
        >
          <div className="flex flex-col" style={{ padding: "4px 0", overflowX: "hidden" }}>
            {isCXO ? (
              /* ─── CXO: Executive alerts — Risk → Reason → Gauge + Plant ─── */
              CXO_ALERTS.map((ca, idx) => {
                const sevColor = ca.severity === "critical" ? "var(--foreground)" : "var(--muted-foreground)";
                const actions = getAlertActionsFromSource(ca.source || "risk");
                const sourceKey = ca.source || "risk";
                const allSources = ca.sources || [sourceKey];
                const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
                const sourceName = allSources.length === 1
                  ? primarySourceLabel
                  : `${primarySourceLabel} + ${allSources.length - 1} more`;
                return (
                  <motion.div
                    key={ca.id}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1], delay: 0.02 * idx }}
                    className="text-left transition-colors hover:bg-accent/30 group cursor-pointer"
                    style={{ padding: "14px 16px", overflow: "hidden" }}
                    onClick={() => onSelectAlert?.(ca.id)}
                  >
                    {/* Row 1: Risk — the consequence, primary emphasis */}
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.5, marginBottom: "4px", wordBreak: "break-word" }}>
                      {ca.risk}
                    </div>

                    {/* Row 2: Reason — the cause, secondary/smaller */}
                    <div style={{ fontSize: "11px", fontWeight: 400, color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "8px", wordBreak: "break-word" }}>
                      {ca.reason}
                    </div>

                    {/* Row 2.5: Source information */}
                    <div className="flex items-center" style={{ gap: "5px", marginBottom: "12px" }}>
                      <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>via {sourceName}</span>
                    </div>

                    {/* Row 3: Risk gauge + Project badge */}
                    <div className="flex items-center flex-wrap" style={{ gap: "10px", marginBottom: "0px" }}>
                      <RiskGauge score={ca.riskScore} size={40} />
                      <span style={{
                        fontSize: "10px", fontWeight: 500,
                        color: "var(--muted-foreground)",
                        background: "var(--accent)",
                        border: "1px solid var(--border)",
                        borderRadius: "9999px", padding: "3px 10px",
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        maxWidth: "100%",
                      }}>
                        {ca.project}
                      </span>
                    </div>

                    {/* Inline action buttons — appear on hover, always visible on tablet */}
                    {(() => {
                      const primaryConfig = ACTION_CONFIGS[actions.primary];
                      const secondaryConfig = ACTION_CONFIGS[actions.secondary];
                      const PrimaryIcon = primaryConfig.icon;
                      const SecondaryIcon = secondaryConfig.icon;

                      return (
                        <div
                          className={`flex items-center transition-all duration-200 ${isTabletRP ? "opacity-100 max-h-[40px] mt-[10px]" : "opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-[40px] group-hover:mt-[10px]"}`}
                          style={{ gap: "6px" }}
                        >
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "4px", padding: isTabletRP ? "7px 12px" : "4px 8px", fontSize: "10px", fontWeight: 600,
                              color: "var(--foreground)", background: "var(--accent)",
                              border: "1px solid var(--border)", cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); onSelectAlert?.(ca.id); }}
                          >
                            <RateReviewOutlinedIcon style={{ fontSize: isTabletRP ? 13 : 11 }} />
                            <span>Review</span>
                          </button>
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "4px", padding: isTabletRP ? "7px 12px" : "4px 8px", fontSize: "10px", fontWeight: 600,
                              color: primaryConfig.color,
                              background: primaryConfig.bgColor,
                              border: `1px solid ${primaryConfig.borderColor}`,
                              cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); }}
                          >
                            <PrimaryIcon style={{ fontSize: isTabletRP ? 13 : 11 }} />
                            <span>{primaryConfig.label}</span>
                          </button>
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "4px", padding: isTabletRP ? "7px 12px" : "4px 8px", fontSize: "10px", fontWeight: 600,
                              color: secondaryConfig.color,
                              background: secondaryConfig.bgColor,
                              border: `1px solid ${secondaryConfig.borderColor}`,
                              cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); }}
                          >
                            <SecondaryIcon style={{ fontSize: isTabletRP ? 13 : 11 }} />
                            <span>{secondaryConfig.label}</span>
                          </button>
                        </div>
                      );
                    })()}

                    {idx < CXO_ALERTS.length - 1 && (
                      <div style={{ height: "1px", background: "var(--divider-line)", marginTop: "14px" }} />
                    )}
                  </motion.div>
                );
              })
            ) : (
              /* ─── Default: Severity label + Title + Source + Time + Actions ─── */
              [...personaAlerts].sort((a, b) => b.riskScore - a.riskScore).map((alert, idx, arr) => {
                const color = getRiskColor(alert.riskScore);
                const SevIcon = alert.riskScore >= 80 ? ErrorOutlineIcon : alert.riskScore >= 60 ? WarningAmberIcon : InfoOutlinedIcon;
                // Use alert.source directly; fallback to category mapping if not present
                const sourceKey = alert.source || ALERT_SOURCE_MAP[alert.category] || "risk";
                const allSources = alert.sources || [sourceKey];
                const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
                const sourceName = allSources.length === 1
                  ? primarySourceLabel
                  : `${primarySourceLabel} + ${allSources.length - 1} more`;
                const actions = getAlertActionsFromSource(sourceKey);
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1], delay: 0.02 * idx }}
                    className="text-left transition-colors hover:bg-accent/30 group"
                    style={{ padding: "10px 14px", overflow: "hidden" }}
                  >
                    <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
                      <SevIcon style={{ fontSize: 10, color }} />
                      <span style={{ fontSize: "9px", fontWeight: 600, color, letterSpacing: "0.02em" }}>
                        {alert.riskScore >= 80 ? "CRITICAL" : alert.riskScore >= 60 ? "WARNING" : "INFO"}
                      </span>
                    </div>

                    <button
                      className="text-left w-full truncate"
                      style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", lineHeight: 1.5, marginBottom: "6px", display: "block" }}
                      onClick={() => onSelectAlert?.(alert.id)}
                    >
                      {alert.title}
                    </button>

                    <div className="flex items-center" style={{ gap: "6px" }}>
                      <div className="flex items-center" style={{ gap: "6px", minWidth: 0 }}>
                        <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>via {sourceName}</span>
                        <span style={{ fontSize: "9px", color: "var(--el-text-quaternary)" }}>&middot;</span>
                        <span style={{ fontSize: "9px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{alert.timestamp}</span>
                      </div>
                    </div>
                    {/* Inline action buttons — appear on hover, always visible on tablet */}
                    {(() => {
                      const primaryConfig = ACTION_CONFIGS[actions.primary];
                      const secondaryConfig = ACTION_CONFIGS[actions.secondary];
                      const PrimaryIcon = primaryConfig.icon;
                      const SecondaryIcon = secondaryConfig.icon;

                      return (
                        <div
                          className={`flex items-center transition-all duration-200 ${isTabletRP ? "opacity-100 max-h-[36px] mt-[8px]" : "opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-[36px] group-hover:mt-[8px]"}`}
                          style={{ gap: "5px" }}
                        >
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "3px", padding: isTabletRP ? "6px 10px" : "3px 7px", fontSize: "10px", fontWeight: 600,
                              color: "var(--foreground)", background: "var(--accent)",
                              border: "1px solid var(--border)", cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); onSelectAlert?.(alert.id); }}
                          >
                            <RateReviewOutlinedIcon style={{ fontSize: isTabletRP ? 12 : 10 }} />
                            <span>Review</span>
                          </button>
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "3px", padding: isTabletRP ? "6px 10px" : "3px 7px", fontSize: "10px", fontWeight: 600,
                              color: primaryConfig.color,
                              background: primaryConfig.bgColor,
                              border: `1px solid ${primaryConfig.borderColor}`,
                              cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); }}
                          >
                            <PrimaryIcon style={{ fontSize: isTabletRP ? 12 : 10 }} />
                            <span>{primaryConfig.label}</span>
                          </button>
                          <button
                            className="flex items-center rounded-md transition-all hover:opacity-90"
                            style={{
                              gap: "3px", padding: isTabletRP ? "6px 10px" : "3px 7px", fontSize: "10px", fontWeight: 600,
                              color: secondaryConfig.color,
                              background: secondaryConfig.bgColor,
                              border: `1px solid ${secondaryConfig.borderColor}`,
                              cursor: "pointer",
                              whiteSpace: "nowrap", lineHeight: 1,
                            }}
                            onClick={(e) => { e.stopPropagation(); }}
                          >
                            <SecondaryIcon style={{ fontSize: isTabletRP ? 12 : 10 }} />
                            <span>{secondaryConfig.label}</span>
                          </button>
                        </div>
                      );
                    })()}

                    {idx < arr.length - 1 && (
                      <div style={{ height: "1px", background: "var(--divider-line)", marginTop: "10px" }} />
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      ) : activeTab === "review" ? (
        <div
          key="review-tab"
          ref={reviewScrollRef}
          className="flex-1 min-h-0"
          style={{ overflowY: "auto", overflowX: "hidden" }}
          onScroll={(e) => {
            const el = e.currentTarget;
            const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 20;
            if (atBottom && canScrollDown) setCanScrollDown(false);
            if (!atBottom && !canScrollDown) setCanScrollDown(true);
            const atTop = el.scrollTop < 20;
            if (atTop && canScrollUp) setCanScrollUp(false);
            if (!atTop && !canScrollUp) setCanScrollUp(true);
          }}
        >
          <div style={{ padding: "6px 0" }}>
            {REVIEW_GROUP_ORDER.map(group => {
              const groupItems = reviewItems.filter(item => item.action.toUpperCase() === group.key);
              if (groupItems.length === 0) return null;
              const GroupIcon = ACTION_ICON_MAP[group.key] || InfoOutlinedIcon;
              const neutralColor = "var(--muted-foreground)";
              const dividerColor = "var(--border)";
              return (
                <div key={group.key} style={{ marginBottom: "4px" }}>
                  {/* Category section header — centered with dividers, neutral tone */}
                  <div className="flex items-center" style={{ padding: "16px 16px 8px", gap: "8px" }}>
                    <div style={{ flex: 1, height: "1px", background: dividerColor }} />
                    <div className="flex items-center shrink-0" style={{ gap: "5px" }}>
                      <GroupIcon style={{ fontSize: 12, color: neutralColor }} />
                      <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: neutralColor, whiteSpace: "nowrap" }}>
                        {group.label}
                      </span>
                      <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", background: "var(--accent)", borderRadius: "9999px", padding: "2px 7px" }}>
                        {groupItems.length}
                      </span>
                    </div>
                    <div style={{ flex: 1, height: "1px", background: dividerColor }} />
                  </div>
                  {/* Items in this group — contained in a subtle card with left accent */}
                  <div style={{
                    margin: "0 10px 8px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    borderLeft: "2px solid var(--border)",
                    background: "var(--el-inner)",
                    overflow: "hidden",
                  }}>
                    {groupItems.map((item, i) => (
                      <div key={item.id} style={{ borderBottom: i < groupItems.length - 1 ? "1px solid var(--divider-line)" : "none" }}>
                        <FeedEntry
                          key={item.id}
                          type={item.type}
                          text={item.text}
                          timestamp={item.timestamp}
                          source={item.source}
                          sources={item.sources}
                          requestedBy={item.requestedBy}
                          isLast={i === groupItems.length - 1}
                          showDateSep={false}
                          dateLabel=""
                          actionLabel={item.action.toUpperCase()}
                          hideOverline
                          hideSources={isCXO}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Timeline tab - Automation Events */
        <div
          key="timeline-tab"
          ref={scrollRef} className="flex-1 min-h-0" style={{ overflowY: "auto", overflowX: "hidden" }}>
          <div style={{ padding: "4px 0" }}>
            {filteredEvents.map((event, i) => {
              const dateLabel = getDateLabel(event.timestamp);
              const showDateSep = dateLabel !== lastDateLabel;
              lastDateLabel = dateLabel;
              return (
                <AutomationEventEntry
                  key={event.id}
                  event={event}
                  isLast={i === filteredEvents.length - 1}
                  showDateSep={showDateSep}
                  dateLabel={dateLabel}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Floating scroll-down hint — signals more content below */}
      <AnimatePresence>
      {canScrollDown && activeTab !== "timeline" && (
        <motion.div
          key="scroll-down-hint"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          style={{
            position: "absolute",
            bottom: "12px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
            pointerEvents: "auto",
          }}
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const el = activeTab === "alerts" ? alertsScrollRef.current : reviewScrollRef.current;
              if (el) el.scrollBy({ top: 150, behavior: "smooth" });
            }}
            style={{
              width: "28px",
              height: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "var(--card-bg-sunken)",
              border: "1px solid var(--border)",
              color: "var(--muted-foreground)",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              animation: "scrollHintBounce 2s ease-in-out infinite",
            }}
          >
            <Tip label="Scroll for more" side="left"><span className="flex items-center justify-center"><KeyboardArrowDownIcon style={{ fontSize: 16 }} /></span></Tip>
          </button>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Floating scroll-up hint — signals more content above */}
      <AnimatePresence>
      {canScrollUp && activeTab !== "timeline" && (
        <motion.div
          key="scroll-up-hint"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          style={{
            position: "absolute",
            top: "52px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 20,
            pointerEvents: "auto",
          }}
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const el = activeTab === "alerts" ? alertsScrollRef.current : reviewScrollRef.current;
              if (el) el.scrollTo({ top: 0, behavior: "smooth" });
            }}
            style={{
              width: "28px",
              height: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "50%",
              background: "var(--card-bg-sunken)",
              border: "1px solid var(--border)",
              color: "var(--muted-foreground)",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              animation: "scrollHintBounceUp 2s ease-in-out infinite",
            }}
          >
            <Tip label="Scroll to top" side="left"><span className="flex items-center justify-center"><KeyboardArrowUpIcon style={{ fontSize: 16 }} /></span></Tip>
          </button>
        </motion.div>
      )}
      </AnimatePresence>

      <style>{`
        @keyframes scrollHintBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(3px); }
        }
        @keyframes scrollHintBounceUp {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
      `}</style>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Project Detail                                                   */
/* ════════════════════════════════════════════════════════════════ */
function ProjectDetail({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <div className="flex flex-col" style={{ gap: "10px" }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center" style={{ gap: "6px" }}>
          <span style={{ fontSize: "14px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "#06B6D4" }}>{project.id}</span>
          <StatusBadge color={STATUS_MAP[project.status].color}>{STATUS_MAP[project.status].label}</StatusBadge>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><CloseIcon style={{ fontSize: 14 }} /></button>
      </div>
      <div className="text-foreground" style={{ fontSize: "14px", fontWeight: 700 }}>{project.name}</div>
      <div className="text-muted-foreground" style={{ fontSize: "10px" }}>{project.cluster} · {project.capacity}</div>

      <div className="grid grid-cols-2" style={{ gap: "6px" }}>
        <StatBox label="Progress" value={`${project.completion}%`} color="#06B6D4" />
        <StatBox label="SPI" value={project.spi.toFixed(2)} color={STATUS_MAP[project.status].color} />
        <StatBox label="Risk" value={String(project.riskScore)} color={getRiskColor(project.riskScore)} />
        <StatBox label="Capacity" value={project.capacity} color="#3B82F6" />
      </div>

      <div className="rounded-lg border border-border" style={{ padding: "10px" }}>
        <div className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, marginBottom: "8px" }}>Progress</div>
        <ProgressBar pct={project.completion} color="#06B6D4" />
        <div className="text-center" style={{ fontSize: "9px", color: "#06B6D4", fontWeight: 600, marginTop: "4px" }}>{project.completion}% complete</div>
      </div>

      <div className="rounded-lg border border-border" style={{ padding: "10px" }}>
        <div className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, marginBottom: "8px" }}>Budget</div>
        <div className="flex items-center justify-between text-muted-foreground" style={{ fontSize: "9px", marginBottom: "6px" }}>
          <span>Total: {project.budget}</span>
          <span>Spent: {project.spent}</span>
        </div>
        <ProgressBar pct={budgetPercent(project.spent, project.budget)} color="#F59E0B" />
        <div className="text-center" style={{ fontSize: "9px", color: "#F59E0B", fontWeight: 600, marginTop: "4px" }}>{budgetPercent(project.spent, project.budget)}% utilized</div>
      </div>

      <div className="rounded-lg border border-border" style={{ padding: "10px" }}>
        <div className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, marginBottom: "8px" }}>Details</div>
        {[
          { label: "Location", value: project.cluster },
          { label: "Active Alerts", value: `${project.alerts} alert(s)` },
        ].map((item, i) => (
          <div key={i} className="flex items-center justify-between" style={{ marginBottom: "6px" }}>
            <span className="text-muted-foreground" style={{ fontSize: "9px" }}>{item.label}</span>
            <span className="text-foreground" style={{ fontSize: "10px", fontWeight: 500 }}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Alert Detail                                                     */
/* ════════════════════════════════════════════════════════════════ */
function AlertDetail({ alert, onClose }: { alert: AlertType; onClose: () => void }) {
  return (
    <div className="flex flex-col" style={{ gap: "10px" }}>
      <div className="flex items-center justify-between">
        <StatusBadge color={getRiskColor(alert.riskScore)}>{alert.severity === "critical" ? "Critical" : "High"} Risk</StatusBadge>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><CloseIcon style={{ fontSize: 14 }} /></button>
      </div>
      <div className="text-foreground" style={{ fontSize: "14px", fontWeight: 700 }}>{alert.title}</div>
      <div className="text-muted-foreground" style={{ fontSize: "10px", lineHeight: 1.5 }}>{alert.description}</div>
      <div className="text-muted-foreground" style={{ fontSize: "9px", marginTop: "2px" }}>
        <span style={{ color: "#06B6D4" }}>{alert.project}</span> · {alert.category}
      </div>

      <div className="grid grid-cols-2" style={{ gap: "6px" }}>
        <StatBox label="AI Confidence" value={`${alert.confidence}%`} color="#06B6D4" />
        <StatBox label="Risk Score" value={String(alert.riskScore)} color={getRiskColor(alert.riskScore)} />
        <StatBox label="Severity" value={alert.severity.toUpperCase()} color={getRiskColor(alert.riskScore)} />
        <StatBox label="Category" value={alert.category} color="#3B82F6" />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* DPR Detail                                                       */
/* ════��═══════════════════════════════════════════════════════════ */
function DPRDetail({ dpr, onClose }: { dpr: DPRRecord; onClose: () => void }) {
  return (
    <div className="flex flex-col" style={{ gap: "10px" }}>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground" style={{ fontSize: "9px", fontFamily: "var(--font-mono)" }}>{dpr.id}</span>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><CloseIcon style={{ fontSize: 14 }} /></button>
      </div>
      <div className="text-foreground" style={{ fontSize: "14px", fontWeight: 700 }}>{dpr.project} — DPR</div>
      <div className="text-muted-foreground" style={{ fontSize: "9px" }}>{dpr.date} · {dpr.weather}</div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
        <StatBox label="Activities" value={String(dpr.activities)} color="#06B6D4" />
        <StatBox label="Labor" value={String(dpr.labor)} color="#3B82F6" />
        <StatBox label="Productivity" value={`${dpr.productivity}%`} color={dpr.productivity >= 90 ? "#10B981" : "#F59E0B"} />
      </div>

      <div className="rounded-lg border border-border" style={{ padding: "10px" }}>
        <div className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, marginBottom: "6px" }}>Equipment</div>
        <div className="text-muted-foreground" style={{ fontSize: "10px" }}>{dpr.equipment} units deployed</div>
      </div>

      {dpr.issues.length > 0 && (
        <div className="rounded-lg border-l-2" style={{ borderColor: "#F59E0B", background: "var(--el-inner)", padding: "10px" }}>
          <div className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, marginBottom: "6px" }}>Issues</div>
          {dpr.issues.map((issue, i) => (
            <div key={i} className="text-muted-foreground" style={{ fontSize: "9px", marginBottom: "4px", paddingLeft: "10px", position: "relative", lineHeight: 1.5 }}>
              <span style={{ position: "absolute", left: 0 }}>{"\u2022"}</span>{issue}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Project List Panel — used in right panel on Projects page       */
/* ════════════════════════════════════════════════════════════════ */

const STATUS_ICON_MAP: Record<ProjectStatus, React.ElementType> = {
  ok: CheckCircleIcon,
  risk: WarningAmberIcon,
  critical: ReportProblemIcon,
  completed: CheckCircleOutlineIcon,
};

type ProjectSortField = "status" | "name" | "completion" | "spi";
type ProjectSortDir = "asc" | "desc";
type ProjectStatusFilter = "all" | ProjectStatus;

function getProjectRiskMatrix(project: Project) {
  const key = project.cluster.toLowerCase();
  return RISK_SCORE_MATRIX.find(item =>
    item.project.toLowerCase().includes(key) ||
    project.name.toLowerCase().includes(item.project.toLowerCase().split(" ")[0])
  ) || RISK_SCORE_MATRIX.find(item => item.shortName === "KAR")!;
}

function getProjectCode(project: Project, fallback: string) {
  if (project.cluster === "Tamil Nadu") return "TN";
  return fallback || project.cluster.slice(0, 3).toUpperCase();
}

function ProjectRiskometer({ score, label, Icon, wide = false }: { score: number; label: string; Icon: React.ElementType; wide?: boolean }) {
  const normalized = Math.max(0, Math.min(10, score));
  const color = getRiskColor(normalized * 10);
  const size = 48;
  const cx = size / 2;
  const cy = size / 2 + 2;
  const r = size / 2 - 5;
  const strokeW = 4;

  const arcPath = (startDeg: number, endDeg: number) => {
    const start = Math.PI - (startDeg * Math.PI) / 180;
    const end = Math.PI - (endDeg * Math.PI) / 180;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy - r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy - r * Math.sin(end);
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const needleAngle = Math.PI - ((normalized / 10) * 180 * Math.PI) / 180;
  const needleLen = r - 3;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy - needleLen * Math.sin(needleAngle);

  return (
    <div className="rounded-lg border" style={{ gridColumn: wide ? "1 / -1" : undefined, minWidth: 0, padding: "8px", background: wide ? "color-mix(in oklab, var(--accent) 70%, transparent)" : "var(--el-inner)", borderColor: wide ? `${color}35` : "var(--border)" }}>
      <div className="flex items-center justify-between" style={{ marginBottom: "6px", gap: "6px" }}>
        <span className="flex items-center min-w-0" style={{ gap: "4px", fontSize: "9px", fontWeight: 700, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: 0 }}>
          <Icon style={{ fontSize: 11, color, flexShrink: 0 }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        </span>
        <span style={{ fontSize: "11px", fontWeight: 800, fontFamily: "var(--font-mono)", color }}>{normalized.toFixed(1)}</span>
      </div>
      <div className="flex items-center justify-center">
        <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`} aria-hidden="true">
          <path d={arcPath(0, 180)} fill="none" stroke="var(--border)" strokeWidth={strokeW} strokeLinecap="round" />
          <path d={arcPath(0, normalized / 10 * 180)} fill="none" stroke={color} strokeWidth={strokeW} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="2" fill={color} />
        </svg>
      </div>
    </div>
  );
}

function ProjectRiskAccordionContent({ project }: { project: Project }) {
  const risk = getProjectRiskMatrix(project);
  const code = getProjectCode(project, risk.shortName);
  const metrics = [
    { label: "Overall", score: risk.overall, Icon: ShieldIcon, wide: true },
    { label: "Budget", score: risk.budget, Icon: AccountBalanceIcon },
    { label: "Schedule", score: risk.schedule, Icon: ScheduleIcon },
    { label: "Logistics", score: risk.logistics, Icon: LocalShippingIcon },
    { label: "Technical", score: risk.technical, Icon: BoltIcon },
  ];

  return (
    <div style={{ padding: "0 12px 12px" }}>
      <div className="rounded-lg border" style={{ padding: "10px", background: "color-mix(in oklab, var(--card) 82%, transparent)", borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between" style={{ gap: "10px", marginBottom: "10px" }}>
          <div className="min-w-0">
            <div className="flex items-center" style={{ gap: "7px" }}>
              <span style={{ fontSize: "11px", fontWeight: 800, color: "var(--foreground)", fontFamily: "var(--font-mono)" }}>{code}</span>
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{risk.project}</span>
            </div>
            <div style={{ fontSize: "9px", color: "var(--muted-foreground)", marginTop: "3px" }}>Multi-dimensional risk profile</div>
          </div>
          <span style={{ fontSize: "9px", fontWeight: 700, color: getRiskColor(risk.overall * 10), background: `${getRiskColor(risk.overall * 10)}18`, border: `1px solid ${getRiskColor(risk.overall * 10)}30`, borderRadius: "999px", padding: "3px 7px", whiteSpace: "nowrap" }}>
            Risk {risk.overall.toFixed(1)}/10
          </span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "7px" }}>
          {metrics.map(metric => (
            <ProjectRiskometer key={metric.label} {...metric} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectListPanel({ onSelectProject, selectedProjectId, onCollapseRight }: {
  onSelectProject?: (id: string) => void;
  selectedProjectId?: string | null;
  onCollapseRight?: () => void;
}) {
  const isTabletRP = useIsTablet();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatusFilter>("all");
  const [sortField, setSortField] = useState<ProjectSortField>("status");
  const [sortDir, setSortDir] = useState<ProjectSortDir>("desc");
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close filter dropdown on outside click
  useEffect(() => {
    if (!filterOpen) return;
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [filterOpen]);

  const statusOrder: Record<ProjectStatus, number> = { critical: 0, risk: 1, ok: 2, completed: 3 };

  const filtered = useMemo(() => {
    let list = PROJECTS.filter(p => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.cluster.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      }
      return true;
    });
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "name": cmp = a.name.localeCompare(b.name); break;
        case "status": cmp = statusOrder[a.status] - statusOrder[b.status]; break;
        case "completion": cmp = a.completion - b.completion; break;
        case "spi": cmp = a.spi - b.spi; break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [search, statusFilter, sortField, sortDir]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PROJECTS.length };
    for (const p of PROJECTS) counts[p.status] = (counts[p.status] || 0) + 1;
    return counts;
  }, []);

  useEffect(() => {
    if (expandedProjectId && !filtered.some(project => project.id === expandedProjectId)) {
      setExpandedProjectId(null);
    }
  }, [expandedProjectId, filtered]);

  const statusTabs: { key: ProjectStatusFilter; label: string; Icon: React.ElementType; color: string }[] = [
    { key: "all", label: "All", Icon: FolderIcon, color: "var(--foreground)" },
    { key: "critical", label: "Critical", Icon: ReportProblemIcon, color: "#EF4444" },
    { key: "risk", label: "At Risk", Icon: WarningAmberIcon, color: "#F59E0B" },
    { key: "ok", label: "On Track", Icon: CheckCircleIcon, color: "#10B981" },
    { key: "completed", label: "Done", Icon: CheckCircleOutlineIcon, color: "#3B82F6" },
  ];

  return (
    <div className="h-full flex flex-col" style={{ position: "relative" }}>
      {/* Header bar — minimize + "Projects" title + count badge + filter */}
      <div className="shrink-0 flex items-center" style={{
        padding: isTabletRP ? "0 10px 0 0" : "0 8px 0 0",
        height: isTabletRP ? "48px" : "40px",
        borderBottom: "1px solid var(--border)",
        background: "var(--el-inner)",
        gap: "0px",
      }}>
        {/* Collapse button */}
        {onCollapseRight && (
          <button
            onClick={onCollapseRight}
            className="flex items-center justify-center shrink-0 hover:bg-accent/50 transition-colors"
            style={{
              width: "34px",
              height: "100%",
              borderRight: "1px solid var(--border)",
              color: "var(--muted-foreground)",
              cursor: "pointer",
            }}
          >
            <Tip label="Collapse panel" side="left">
              <span className="flex items-center justify-center" style={{ width: "100%", height: "100%" }}>
                <CloseFullscreenIcon style={{ fontSize: 12, transform: "scaleX(-1)" }} />
              </span>
            </Tip>
          </button>
        )}

        {/* Center: Title+badge OR inline search */}
        <div className="flex items-center flex-1 min-w-0" style={{ padding: "0 8px", gap: "6px", overflow: "hidden" }}>
          {searchMode ? (
            /* Inline search input */
            <div className="flex items-center flex-1 min-w-0" style={{
              background: "var(--card)", borderRadius: "6px",
              border: "1px solid var(--card-border)", padding: "0 8px",
              height: isTabletRP ? "32px" : "26px", gap: "5px",
            }}>
              <SearchIcon style={{ fontSize: 13, color: "var(--muted-foreground)", flexShrink: 0 }} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 text-foreground"
                style={{ background: "transparent", border: "none", outline: "none", fontSize: "11px", fontFamily: "var(--font-inter)", minWidth: 0 }}
                onKeyDown={e => { if (e.key === "Escape") { setSearch(""); setSearchMode(false); } }}
              />
              <button
                onClick={() => { setSearch(""); setSearchMode(false); }}
                style={{ cursor: "pointer", border: "none", background: "none", color: "var(--muted-foreground)", padding: 0, display: "flex", alignItems: "center", flexShrink: 0 }}
              >
                <CloseIcon style={{ fontSize: 11 }} />
              </button>
            </div>
          ) : (
            /* Title + count + active filter chip */
            <>
              <FolderIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
              <span style={{ fontSize: isTabletRP ? "12px" : "11px", fontWeight: 600, color: "var(--foreground)", whiteSpace: "nowrap" }}>
                Projects
              </span>
              <span style={{
                fontSize: "10px",
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                color: "var(--muted-foreground)",
                background: "var(--accent)",
                borderRadius: "9999px",
                padding: "1px 7px",
                minWidth: "20px",
                textAlign: "center",
                lineHeight: "16px",
                flexShrink: 0,
              }}>
                {PROJECTS.length}
              </span>
              {/* Active filter chip */}
              {statusFilter !== "all" && (() => {
                const activeTab = statusTabs.find(t => t.key === statusFilter);
                if (!activeTab) return null;
                return (
                  <span
                    className="flex items-center"
                    style={{
                      gap: "4px",
                      fontSize: "10px",
                      fontWeight: 600,
                      color: activeTab.color,
                      background: `${activeTab.color}15`,
                      border: `1px solid ${activeTab.color}30`,
                      borderRadius: "9999px",
                      padding: "2px 8px 2px 6px",
                      lineHeight: "14px",
                      flexShrink: 0,
                    }}
                  >
                    <activeTab.Icon style={{ fontSize: 10 }} />
                    {activeTab.label}
                    <button
                      onClick={(e) => { e.stopPropagation(); setStatusFilter("all"); }}
                      style={{ cursor: "pointer", border: "none", background: "none", color: activeTab.color, padding: 0, display: "flex", alignItems: "center", marginLeft: "2px" }}
                    >
                      <CloseIcon style={{ fontSize: 9 }} />
                    </button>
                  </span>
                );
              })()}
            </>
          )}
        </div>

        {/* Action buttons: Search + Filter */}
        <div className="flex items-center shrink-0" style={{ gap: "2px" }}>
          {/* Search toggle */}
          {!searchMode && (
            <Tip label="Search" side="bottom">
              <button
                className="flex items-center justify-center rounded-md hover:bg-accent/60 transition-colors"
                style={{
                  width: isTabletRP ? "32px" : "28px",
                  height: isTabletRP ? "32px" : "28px",
                  cursor: "pointer",
                  color: "var(--muted-foreground)",
                  background: "transparent",
                  border: "1px solid transparent",
                }}
                onClick={() => { setSearchMode(true); setTimeout(() => searchInputRef.current?.focus(), 50); }}
              >
                <SearchIcon style={{ fontSize: 15 }} />
              </button>
            </Tip>
          )}

          {/* Filter button */}
          <div ref={filterRef} style={{ position: "relative" }}>
            <Tip label="Filter by status" side="left">
              <button
                className="flex items-center justify-center rounded-md hover:bg-accent/60 transition-colors"
                style={{
                  width: isTabletRP ? "32px" : "28px",
                  height: isTabletRP ? "32px" : "28px",
                  cursor: "pointer",
                  color: statusFilter !== "all" ? statusTabs.find(t => t.key === statusFilter)?.color : "var(--muted-foreground)",
                  background: statusFilter !== "all" ? "var(--accent)" : "transparent",
                  border: statusFilter !== "all" ? "1px solid var(--border)" : "1px solid transparent",
                  position: "relative",
                }}
                onClick={() => setFilterOpen(prev => !prev)}
              >
                <FilterListIcon style={{ fontSize: 15 }} />
              </button>
            </Tip>

            {/* Filter dropdown */}
            {filterOpen && (
              <div
                className="rounded-lg border overflow-hidden"
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  right: 0,
                  zIndex: 50,
                  minWidth: "160px",
                  background: "var(--card)",
                  borderColor: "var(--border)",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.04) inset",
                }}
              >
                <div style={{ padding: "6px 10px 4px", fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Status
                </div>
                {statusTabs.map(tab => {
                  const isActive = statusFilter === tab.key;
                  const count = statusCounts[tab.key] || 0;
                  return (
                    <button
                      key={tab.key}
                      className="w-full flex items-center transition-colors hover:bg-accent/60"
                      style={{
                        padding: "7px 10px",
                        gap: "8px",
                        cursor: "pointer",
                        background: isActive ? "var(--accent)" : "transparent",
                        border: "none",
                      }}
                      onClick={() => { setStatusFilter(tab.key); setFilterOpen(false); }}
                    >
                      <tab.Icon style={{ fontSize: 13, color: isActive ? tab.color : "var(--muted-foreground)" }} />
                      <span style={{ flex: 1, textAlign: "left", fontSize: "11px", fontWeight: isActive ? 600 : 500, color: isActive ? "var(--foreground)" : "var(--muted-foreground)" }}>
                        {tab.label}
                      </span>
                      <span style={{
                        fontSize: "9px", fontWeight: 700, fontFamily: "var(--font-mono)",
                        color: isActive ? tab.color : "var(--muted-foreground)",
                        background: isActive ? `${tab.color}20` : "var(--accent)",
                        borderRadius: "9999px", padding: "1px 6px", minWidth: "18px", textAlign: "center", lineHeight: "14px",
                      }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center" style={{ padding: "40px 16px", gap: "8px" }}>
            <SearchIcon style={{ fontSize: 28, color: "var(--muted-foreground)", opacity: 0.3 }} />
            <span className="text-muted-foreground" style={{ fontSize: "11px" }}>No projects match</span>
            <button
              className="transition-colors hover:bg-white/10"
              style={{ fontSize: "11px", color: "var(--primary)", cursor: "pointer", border: "none", background: "none", fontWeight: 500 }}
              onClick={() => { setSearch(""); setStatusFilter("all"); }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <motion.div variants={rpStaggerContainer} initial="hidden" animate="show" key={`proj-list-${statusFilter}-${search}`}>
            {filtered.map((p, idx) => {
              const sm = STATUS_MAP[p.status];
              const Icon = STATUS_ICON_MAP[p.status];
              const isSelected = selectedProjectId === p.id;
              const isExpanded = expandedProjectId === p.id;
              return (
                <motion.div
                  key={p.id}
                  variants={rpStaggerItem}
                  className="group transition-colors"
                  style={{
                    borderBottom: idx < filtered.length - 1 ? "1px solid var(--border)" : "none",
                    background: isSelected || isExpanded ? "var(--accent)" : "transparent",
                  }}
                >
                  <div className="flex items-center" style={{ padding: "10px 10px 10px 12px", gap: "6px" }}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedProjectId(prev => prev === p.id ? null : p.id)}
                      className="flex items-center min-w-0 transition-colors"
                      style={{
                        flex: 1,
                        gap: "8px",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        padding: 0,
                        textAlign: "left",
                      }}
                    >
                      <Icon style={{ fontSize: 14, color: sm.color, flexShrink: 0 }} />
                      <span style={{
                        fontSize: "12px",
                        fontWeight: isSelected || isExpanded ? 650 : 500,
                        color: "var(--foreground)",
                        flex: 1,
                        minWidth: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}>
                        {p.name}
                      </span>
                      <span style={{
                        fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 650,
                        color: sm.color, flexShrink: 0,
                      }}>
                        {p.completion}%
                      </span>
                      {p.alerts > 0 && (
                        <span className="flex items-center shrink-0" style={{ gap: "2px" }}>
                          <NotificationsActiveIcon style={{ fontSize: 10, color: "#F59E0B" }} />
                          <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 650, color: "#F59E0B" }}>{p.alerts}</span>
                        </span>
                      )}
                      {isExpanded ? (
                        <KeyboardArrowUpIcon style={{ fontSize: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                      ) : (
                        <KeyboardArrowDownIcon style={{ fontSize: 16, color: "var(--muted-foreground)", flexShrink: 0 }} />
                      )}
                    </button>
                    {onSelectProject && (
                      <Tip label="Open project" side="left">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onSelectProject(p.id);
                          }}
                          className="flex items-center justify-center rounded-md transition-colors hover:bg-accent/60"
                          style={{
                            width: "26px",
                            height: "26px",
                            border: "1px solid var(--border)",
                            background: isSelected ? `${sm.color}14` : "var(--el-inner)",
                            color: isSelected ? sm.color : "var(--muted-foreground)",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        >
                          <KeyboardTabIcon style={{ fontSize: 13 }} />
                        </button>
                      </Tip>
                    )}
                  </div>
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key={`${p.id}-risk`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <ProjectRiskAccordionContent project={p} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Main RightPanel export                                           */
/* ════════════════════════════════════════════════════════════════ */
interface RightPanelProps {
  activeModule: ModuleId;
  selectedProjectId: string | null;
  selectedAlertId: string | null;
  selectedDPRId: string | null;
  onClose: () => void;
  onSelectAlert?: (id: string) => void;
  onSelectProject?: (id: string) => void;
  persona?: Persona;
  onCollapseRight?: () => void;
  isCollapsed?: boolean;
  onViewOrtho?: (surveyDate: string) => void;
}

export function RightPanel({ activeModule, selectedProjectId, selectedAlertId, selectedDPRId, onClose, onSelectAlert, onSelectProject, persona, onCollapseRight, isCollapsed, onViewOrtho }: RightPanelProps) {
  const project = selectedProjectId ? PROJECTS.find(p => p.id === selectedProjectId) : null;
  const alert = selectedAlertId ? (getPersonaAlerts(persona).find(a => a.id === selectedAlertId) || ALERTS.find(a => a.id === selectedAlertId)) : null;
  const dpr = selectedDPRId ? DPR_DATA.find(d => d.id === selectedDPRId) : null;

  const hasSelection = project || alert || dpr;

  const contentKey = project ? `proj-${project.id}` : alert ? `alert-${alert.id}` : dpr ? `dpr-${dpr.id}` : "feed";

  // Projects mode → show project focus panel if a project is selected, else show project list
  if (activeModule === "projects") {
    if (project) {
      return (
        <div className="h-full rounded-xl border overflow-hidden flex flex-col" style={{ background: "var(--surface-panel)", borderColor: "var(--el-border)" }}>
          <ProjectFocusPanel
            project={project}
            onBack={() => onClose?.()}
            onCollapseRight={!isCollapsed ? onCollapseRight : undefined}
            onViewOrtho={onViewOrtho}
          />
        </div>
      );
    }
    return (
      <div className="h-full rounded-xl border overflow-hidden flex flex-col" style={{ background: "var(--surface-panel)", borderColor: "var(--el-border)" }}>
        <ProjectListPanel onSelectProject={onSelectProject} selectedProjectId={selectedProjectId} onCollapseRight={!isCollapsed ? onCollapseRight : undefined} />
      </div>
    );
  }

  // Dashboard mode with no selection → show Live Feed with collapse button
  if (activeModule === "dashboard" && !hasSelection) {
    return (
      <div className="h-full rounded-xl border overflow-hidden flex flex-col" style={{ background: "var(--surface-panel)", borderColor: "var(--el-border)" }}>
        <LiveFeedPanel onSelectAlert={onSelectAlert} persona={persona} onCollapseRight={!isCollapsed ? onCollapseRight : undefined} />
      </div>
    );
  }

  // Has selection → show detail with animation
  if (hasSelection) {
    return (
      <div className="h-full rounded-xl border overflow-hidden flex flex-col" style={{ background: "var(--surface-panel)", borderColor: "var(--el-border)" }}>
        <div className="flex items-center justify-between shrink-0" style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)" }}>
          <span className="text-foreground" style={{ fontSize: "11px", fontWeight: 600 }}>
            {project ? "Project Detail" : alert ? "Alert Detail" : "DPR Detail"}
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={contentKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex-1 overflow-y-auto"
            style={{ padding: "10px" }}
          >
            {project && <ProjectDetail project={project} onClose={onClose} />}
            {alert && !project && <AlertDetail alert={alert} onClose={onClose} />}
            {dpr && !project && !alert && <DPRDetail dpr={dpr} onClose={onClose} />}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Non-dashboard with no selection → return null (handled by parent)
  return null;
}
