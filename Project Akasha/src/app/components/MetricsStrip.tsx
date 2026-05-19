import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import WarningIcon from "@mui/icons-material/Warning";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PieChartIcon from "@mui/icons-material/PieChart";
import DescriptionIcon from "@mui/icons-material/Description";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import VerifiedIcon from "@mui/icons-material/Verified";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial";
import GroupsIcon from "@mui/icons-material/Groups";
import StarIcon from "@mui/icons-material/Star";
import BoltIcon from "@mui/icons-material/Bolt";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SpeedIcon from "@mui/icons-material/Speed";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import RateReviewIcon from "@mui/icons-material/RateReview";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import TimerIcon from "@mui/icons-material/Timer";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import BugReportIcon from "@mui/icons-material/BugReport";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ApprovalIcon from "@mui/icons-material/Approval";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import ScienceIcon from "@mui/icons-material/Science";
import { Sparkline } from "./ui/sparkline";
import {
  DASHBOARD_DATA,
  type Persona, type KpiItem,
} from "./data";
import { KpiDetailDialog } from "./KpiDetailDialog";
import { Tip } from "./ui/tip";

/* ─── MUI Icon Map ─── */
const KPI_ICON_MAP: Record<string, React.ElementType> = {
  account_balance: AccountBalanceIcon,
  business_center: BusinessCenterIcon,
  check_circle: CheckCircleIcon,
  currency_rupee: CurrencyRupeeIcon,
  warning: WarningIcon,
  calendar_month: CalendarMonthIcon,
  schedule: ScheduleIcon,
  task_alt: TaskAltIcon,
  pie_chart: PieChartIcon,
  description: DescriptionIcon,
  smart_toy: SmartToyIcon,
  verified: VerifiedIcon,
  notification_important: NotificationImportantIcon,
  folder_special: FolderSpecialIcon,
  groups: GroupsIcon,
  star: StarIcon,
  bolt: BoltIcon,
  event_available: EventAvailableIcon,
  event_busy: EventBusyIcon,
  emoji_events: EmojiEventsIcon,
  speed: SpeedIcon,
  health_and_safety: HealthAndSafetyIcon,
  pending_actions: PendingActionsIcon,
  rate_review: RateReviewIcon,
  monitor_heart: MonitorHeartIcon,
  timer: TimerIcon,
  account_balance_wallet: AccountBalanceWalletIcon,
  bug_report: BugReportIcon,
  local_shipping: LocalShippingIcon,
  trending_up: TrendingUpIcon,
  approval: ApprovalIcon,
  chevron_left: ChevronLeftIcon,
  chevron_right: ChevronRightIcon,
  close: CloseIcon,
  science: ScienceIcon,
};

/* ─── Flatline metrics ─── */
const FLATLINE_METRICS: Record<string, string> = {
  // Empty - no flatline metrics in Akasha data
};

/* ─── Sparkline data generator ─── */
function useSparkData(seed: string, length = 7, trend: number | null = null): number[] {
  return useMemo(() => {
    if (seed in FLATLINE_METRICS) return Array(length).fill(0);
    let h = 0;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(31, h) + seed.charCodeAt(i) | 0; }
    const data: number[] = [];
    let val = 50 + (h % 40);
    const trendBias = trend !== null ? (trend > 0 ? 1.5 : trend < 0 ? -1.5 : 0) : 0;
    for (let i = 0; i < length; i++) {
      h = Math.imul(31, h) + i | 0;
      const noise = ((h % 15) - 7);
      val += noise + trendBias;
      val = Math.max(10, Math.min(100, val));
      data.push(val);
    }
    if (trend !== null && data.length >= 2) {
      const first = data[0];
      const last = data[data.length - 1];
      if (trend > 0 && last <= first) {
        const mid = Math.floor(data.length / 2);
        const boost = (first - last) + Math.abs(trend) * 0.5 + 5;
        for (let i = mid; i < data.length; i++) {
          const t = (i - mid) / (data.length - 1 - mid);
          data[i] = Math.min(100, data[i] + boost * t);
        }
      } else if (trend < 0 && last >= first) {
        const mid = Math.floor(data.length / 2);
        const drop = (last - first) + Math.abs(trend) * 0.5 + 5;
        for (let i = mid; i < data.length; i++) {
          const t = (i - mid) / (data.length - 1 - mid);
          data[i] = Math.max(10, data[i] - drop * t);
        }
      }
    }
    return data;
  }, [seed, length, trend]);
}

/* ─── Semantic sparkline color ─── */
function getSparklineSemanticColor(data: number[], trend: number | null, label?: string): string {
  if (label && label in FLATLINE_METRICS) return FLATLINE_METRICS[label];
  if (trend !== null) {
    if (trend > 2) return "#10B981";
    if (trend > 0) return "#F59E0B";
    if (trend > -2) return "#F59E0B";
    return "#EF4444";
  }
  if (data.length >= 2) {
    const first = data[0];
    const last = data[data.length - 1];
    if (first === 0 && last === 0) return "#10B981";
    const diff = first !== 0 ? ((last - first) / first) * 100 : 0;
    if (diff > 3) return "#10B981";
    if (diff < -3) return "#EF4444";
    return "#F59E0B";
  }
  return "#F59E0B";
}

/* ─── Timeframes ─── */
const SPARK_TIMEFRAME: Record<string, { label: string; points: number }> = {
  /* Akasha Portfolio KPIs */
  "Portfolio Status": { label: "1M", points: 4 },
  "Progress vs Plan": { label: "1M", points: 4 },
  "CAPEX Utilization": { label: "QTR", points: 4 },
  "Procurement": { label: "1M", points: 4 },
  "Transmission": { label: "1M", points: 4 },
  "Automation Events": { label: "24h", points: 6 },
  "System Health": { label: "7d", points: 7 },
  "Alerts Pending": { label: "7d", points: 7 },
  "High Impact Issues": { label: "2w", points: 5 },
  "Dependencies": { label: "1M", points: 4 },
  "At Risk Projects": { label: "1M", points: 4 },
  "Portfolio Budget": { label: "QTR", points: 4 },
  "Vendor Issues": { label: "2w", points: 5 },
  "Procurement Status": { label: "1M", points: 4 },
  /* Akasha Metrics */
  "Total MW Capacity": { label: "YTD", points: 4 },
  "Projects On Track": { label: "1M", points: 4 },
  "Average Progress": { label: "1M", points: 5 },
  "Budget Health": { label: "QTR", points: 4 },
  "Average Uptime": { label: "30d", points: 5 },
  "Avg Response Time": { label: "7d", points: 7 },
  "Records/Day": { label: "7d", points: 7 },
  "On Track": { label: "1M", points: 4 },
  "Critical Impacts": { label: "2w", points: 5 },
  "Transmission Ready": { label: "1M", points: 4 },
  "High-Risk Projects": { label: "1M", points: 4 },
  "PO Amendments": { label: "7d", points: 7 },
  "Budget Variance": { label: "1M", points: 4 },
  "Active Contracts": { label: "QTR", points: 4 },
  "Pending Approvals": { label: "7d", points: 7 },
  /* Project Page KPIs */
  "Active Projects": { label: "QTR", points: 4 },
  "At Risk / Critical": { label: "1M", points: 4 },
  "Portfolio Progress": { label: "1M", points: 5 },
  /* Project-specific KPIs (focused view) */
  "Completion": { label: "1M", points: 5 },
  "MW Installed": { label: "1M", points: 5 },
  "SPI": { label: "2w", points: 5 },
  "Risk Score": { label: "1M", points: 5 },
  "Budget Used": { label: "1M", points: 4 },
  "Schedule Var.": { label: "2w", points: 5 },
  "Active Alerts": { label: "7d", points: 7 },
};
const DEFAULT_TIMEFRAME = { label: "7d", points: 7 };

/* ─── Persona groups ─── */
const PERSONA_GROUPS: Record<string, { label: string; cards: string[] }[]> = {
  cxo: [
    { label: "Portfolio Status", cards: ["Portfolio Status", "Progress vs Plan", "CAPEX Utilization"] },
    { label: "Operations", cards: ["Procurement", "Transmission"] },
    { label: "Key Metrics", cards: ["Total MW Capacity", "Projects On Track", "Average Progress", "Budget Health"] },
  ],
  pmag: [
    { label: "Portfolio Status", cards: ["Portfolio Status", "Automation Events", "System Health", "Alerts Pending"] },
    { label: "Key Metrics", cards: ["Active Projects", "Average Uptime", "Avg Response Time", "Records/Day"] },
  ],
  manager: [
    { label: "Portfolio Status", cards: ["Portfolio Status", "High Impact Issues", "Dependencies", "At Risk Projects"] },
    { label: "Key Metrics", cards: ["Active Projects", "On Track", "Critical Impacts", "Transmission Ready"] },
  ],
  techcomm: [
    { label: "Budget & Procurement", cards: ["Portfolio Budget", "Pending Approvals", "Vendor Issues", "Procurement Status"] },
    { label: "Key Metrics", cards: ["High-Risk Projects", "PO Amendments", "Budget Variance", "Active Contracts"] },
  ],
};

/* ─── Trend period labels ─── */
const TREND_PERIOD: Record<string, string> = {
  /* Akasha Portfolio KPIs */
  "Portfolio Status": "MoM", "Progress vs Plan": "MoM", "CAPEX Utilization": "QoQ",
  "Procurement": "MoM", "Transmission": "MoM",
  "Automation Events": "DoD", "System Health": "WoW", "Alerts Pending": "WoW",
  "High Impact Issues": "WoW", "Dependencies": "MoM", "At Risk Projects": "MoM",
  "Portfolio Budget": "QoQ", "Vendor Issues": "WoW", "Procurement Status": "MoM",
  /* Akasha Metrics */
  "Total MW Capacity": "YTD", "Projects On Track": "MoM", "Average Progress": "MoM",
  "Budget Health": "QoQ", "Average Uptime": "MoM", "Avg Response Time": "WoW",
  "Records/Day": "WoW", "On Track": "MoM", "Critical Impacts": "WoW",
  "Transmission Ready": "MoM", "High-Risk Projects": "MoM", "PO Amendments": "WoW",
  "Budget Variance": "MoM", "Active Contracts": "QoQ", "Pending Approvals": "WoW",
  /* Project Page KPIs */
  "Active Projects": "QoQ", "At Risk / Critical": "MoM", "Portfolio Progress": "MoM",
  /* Project-specific KPIs (focused view) */
  "Completion": "WoW", "MW Installed": "WoW", "SPI": "WoW",
  "Risk Score": "MoM", "Budget Used": "MoM", "Schedule Var.": "WoW",
  "Active Alerts": "WoW",
};

const METRIC_SYNTHETIC_TREND: Record<string, number> = {
  "Total MW Capacity": 6.5,
};

/* ─── Format Cr values ─── */
function formatCrValue(value: string): string {
  const crMatch = value.match(/₹([\d,]+)\s*Cr/);
  if (!crMatch) return value;
  const num = parseFloat(crMatch[1].replace(/,/g, ""));
  if (num >= 1000) {
    const k = num / 1000;
    const formatted = k % 1 === 0 ? `${k}k` : `${k.toFixed(1)}k`;
    return value.replace(/₹[\d,]+\s*Cr/, `₹${formatted} Cr`);
  }
  return value;
}

/* ─── Get semantic color for KPI value ─── */
function getValueSemanticColor(label: string, value: string): string {
  // Extract numeric value
  const raw = value.replace(/[₹,%]/g, "").replace(/\s*(Cr|MW|min|hrs?|days?|m|s)\s*/gi, "").replace(/,/g, "").trim();
  const num = parseFloat(raw);
  if (isNaN(num)) return "var(--foreground)";

  // Risk and alert metrics — lower is better
  if (label.includes("Risk") || label.includes("Alert") || label.includes("Issue") || label.includes("Critical")) {
    if (num === 0) return "#10B981"; // green
    if (num <= 2) return "#F59E0B"; // amber
    return "#EF4444"; // red
  }

  // "At Risk" metrics — lower is better
  if (label.includes("At Risk")) {
    if (num === 0) return "#10B981";
    if (num <= 1) return "#F59E0B";
    return "#EF4444";
  }

  // Percentage-based metrics — higher is better
  if (value.includes("%")) {
    if (num >= 90) return "#10B981";
    if (num >= 70) return "#F59E0B";
    return "#EF4444";
  }

  // Completion and Progress — higher is better
  if (label.includes("Completion") || label.includes("Progress") || label.includes("On Track")) {
    if (num >= 85) return "#10B981";
    if (num >= 65) return "#F59E0B";
    return "#EF4444";
  }

  // Uptime — higher is better
  if (label.includes("Uptime")) {
    if (num >= 99) return "#10B981";
    if (num >= 95) return "#F59E0B";
    return "#EF4444";
  }

  // Response time — lower is better (assuming in ms or seconds)
  if (label.includes("Response Time")) {
    if (num <= 100) return "#10B981";
    if (num <= 300) return "#F59E0B";
    return "#EF4444";
  }

  // Budget health and utilization — 70-90% is optimal
  if (label.includes("Budget") || label.includes("Utilization")) {
    if (value.includes("%")) {
      if (num >= 70 && num <= 90) return "#10B981";
      if (num >= 50 && num < 100) return "#F59E0B";
      return "#EF4444";
    }
  }

  // Default: no semantic color
  return "var(--foreground)";
}

/* ─── Trend Chip ─── */
function TrendChip({ trend, label, value }: { trend: number; label?: string; value?: string }) {
  const isPositive = trend > 0;
  const isNeutral = trend === 0;
  const chipColor = isPositive ? "#10B981" : isNeutral ? "#F59E0B" : "#EF4444";
  const period = label ? (TREND_PERIOD[label] || "") : "";

  /* Cycle between percentage and absolute — staggered per label to avoid all cycling at once */
  const [showAbsolute, setShowAbsolute] = useState(false);
  const staggerDelay = useMemo(() => {
    let h = 0;
    const s = label || "";
    for (let i = 0; i < s.length; i++) h = Math.imul(31, h) + s.charCodeAt(i) | 0;
    return (Math.abs(h) % 8) * 2000; // 0–16s stagger
  }, [label]);
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;
    const timeout = setTimeout(() => {
      intervalId = setInterval(() => setShowAbsolute(prev => !prev), 18000);
    }, staggerDelay);
    return () => {
      clearTimeout(timeout);
      if (intervalId) clearInterval(intervalId);
    };
  }, [staggerDelay]);

  const absoluteChange = useMemo(() => {
    if (!value) return null;
    const raw = value.replace(/[₹,%]/g, "").replace(/\s*(Cr|MW|min|hrs?|days?|m|s)\s*/gi, "").replace(/,/g, "").trim();
    const n = parseFloat(raw);
    if (isNaN(n)) return null;
    const abs = Math.abs(n - n / (1 + trend / 100));
    if (value.includes("₹") && value.includes("Cr")) {
      return `₹${abs >= 100 ? Math.round(abs).toLocaleString("en-IN") : abs.toFixed(1)} Cr`;
    }
    if (value.includes("MW")) return `${Math.round(abs)} MW`;
    if (value.includes("%")) return `${abs.toFixed(1)}%`;
    if (Number.isInteger(abs) || abs >= 10) return String(Math.round(abs));
    return abs.toFixed(2);
  }, [value, trend]);

  const displayAbsolute = showAbsolute && absoluteChange;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        fontSize: "9px",
        fontFamily: "var(--font-mono)",
        fontWeight: 600,
        color: chipColor,
        background: "transparent",
        padding: "0",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: "9px" }}>{isPositive ? "↑" : isNeutral ? "→" : "↓"}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={displayAbsolute ? "abs" : "pct"}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {displayAbsolute ? (
            <>{absoluteChange}{period && <span style={{ opacity: 0.7 }}> {period}</span>}</>
          ) : (
            <>{Math.abs(trend as number)}%{period && <span style={{ opacity: 0.7 }}> {period}</span>}</>
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Horizontal KPI Card                                            */
/* ═══════════════════════════════════════════════════════════════ */
function HorizontalKpiCard({ kpi, compact, scrollable, onClick, isProjectsPage }: { kpi: KpiItem; compact?: boolean; scrollable?: boolean; onClick?: () => void; isProjectsPage?: boolean }) {
  const timeframe = SPARK_TIMEFRAME[kpi.label] || DEFAULT_TIMEFRAME;
  const sparkData = useSparkData(kpi.label, timeframe.points, kpi.trend);
  const Icon = KPI_ICON_MAP[kpi.icon];
  const semanticSparkColor = getSparklineSemanticColor(sparkData, kpi.trend, kpi.label);
  const [hovered, setHovered] = useState(false);

  /* Truncation-aware tooltip state */
  const labelRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const checkTruncation = useCallback(() => {
    const el = labelRef.current;
    if (el) setIsTruncated(el.scrollWidth > el.clientWidth);
  }, []);

  const sparkColor = semanticSparkColor;
  const displayValue = formatCrValue(kpi.value);
  const valueColor = getValueSemanticColor(kpi.label, kpi.value);
  const ease = "cubic-bezier(0.4,0,0.2,1)";

  return (
    <div
      className="relative rounded-lg border overflow-hidden shrink-0"
      style={{
        flex: isProjectsPage ? "1 1 0" : scrollable ? "0 0 auto" : "0 0 auto",
        minWidth: isProjectsPage ? "200px" : "160px",
        maxWidth: isProjectsPage ? "none" : scrollable ? "200px" : "210px",
        height: "100%",
        background: "var(--card)",
        borderColor: hovered ? "var(--border-medium)" : "var(--el-border)",
        transition: "border-color 0.2s ease",
        cursor: onClick ? "pointer" : "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); }}
      onClick={onClick}
    >
      {/* ── Layer 1: Default — slides up and fades on hover ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          padding: isProjectsPage ? "10px 14px" : "8px 10px",
          transform: hovered ? "translateY(-14px)" : "translateY(0)",
          opacity: hovered ? 0 : 1,
          pointerEvents: hovered ? "none" : "auto",
          transition: `transform 0.3s ${ease}, opacity 0.2s ${ease}`,
        }}
      >
        {/* Icon + Label — pinned to top */}
        <div className="flex items-center" style={{ gap: "5px" }}>
          {Icon && <Icon style={{ fontSize: compact ? 13 : isProjectsPage ? 16 : 15, color: "var(--el-text-secondary)" }} />}
          <Tip label={isTruncated ? kpi.label : ""} side="top" sideOffset={4}>
          <span ref={labelRef} className="truncate" style={{ fontSize: compact ? "10px" : isProjectsPage ? "12px" : "11px", fontWeight: 500, color: "var(--el-text-secondary)", lineHeight: 1.2 }} onMouseEnter={checkTruncation}>
            {kpi.label}
          </span>
          </Tip>
        </div>
        {/* Spacer pushes content to bottom */}
        <div style={{ flex: 1 }} />
        {/* Value */}
        <span style={{ fontSize: compact ? "14px" : isProjectsPage ? "18px" : "16px", fontWeight: 700, fontFamily: "var(--font-mono)", lineHeight: 1.1, color: valueColor, transition: "font-size 0.3s ease, color 0.3s ease", whiteSpace: "nowrap" }}>
          {displayValue}
        </span>
        {/* Sub text or Trend / context chip — at bottom */}
        <div style={{ marginTop: compact ? "0" : "4px", opacity: compact ? 0 : 1, transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)" }}>
          {kpi.sub ? (
            <span
              style={{
                fontSize: isProjectsPage ? "10px" : "9px",
                fontWeight: 500,
                color: "var(--el-text-tertiary)",
                lineHeight: 1.4,
                display: "block",
              }}
            >
              {kpi.sub}
            </span>
          ) : kpi.trend !== null ? (
            <TrendChip trend={kpi.trend} label={kpi.label} value={kpi.value} />
          ) : kpi.label === "Risk Exposure" ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                fontSize: "9px",
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                color: "#F59E0B",
                background: "transparent",
                padding: "0",
                lineHeight: 1.3,
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontSize: "9px" }}>⚠</span> 3 projects flagged
            </span>
          ) : null}
        </div>
      </div>

      {/* ── Layer 2: Hover — slides up from below ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          padding: isProjectsPage ? "10px 14px 0" : "8px 10px 0",
          transform: hovered ? "translateY(0)" : "translateY(14px)",
          opacity: hovered ? 1 : 0,
          pointerEvents: hovered ? "auto" : "none",
          transition: `transform 0.3s ${ease}, opacity 0.25s ${ease}`,
        }}
      >
        <div className="flex items-center justify-between" style={{ marginBottom: "3px" }}>
          <span style={{ fontSize: compact ? "16px" : isProjectsPage ? "20px" : "18px", fontWeight: 700, fontFamily: "var(--font-mono)", lineHeight: 1.1, color: valueColor }}>
            {displayValue}
          </span>
          {kpi.trend !== null && (
            <TrendChip trend={kpi.trend} label={kpi.label} value={kpi.value} />
          )}
        </div>
        {kpi.sub && (
          <div style={{ marginBottom: "4px" }}>
            <span style={{ fontSize: isProjectsPage ? "10px" : "9px", fontWeight: 500, color: "var(--el-text-tertiary)", lineHeight: 1.4, display: "block" }}>
              {kpi.sub}
            </span>
          </div>
        )}
        <div className="flex items-center justify-end" style={{ marginBottom: "2px" }}>
          <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--el-text-tertiary)", fontWeight: 500 }}>
            {timeframe.label}
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", margin: "0 -12px" }}>
          <div style={{ opacity: 0.7, lineHeight: 0 }}>
            <Sparkline data={sparkData} color={sparkColor} width="100%" height={24} animated={hovered} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* MetricsStrip — horizontal bar of KPI cards                     */
/* ═══════════════════════════════════════════════════════════════ */
interface MetricsStripProps {
  persona: Persona;
  compact?: boolean;
  scrollable?: boolean;
  onRunSimulation?: (kpiLabel: string, actionType: string) => void;
  onKpiSelect?: (kpi: KpiItem) => void;
  customKpis?: KpiItem[];
}

export function MetricsStrip({ persona, compact = false, scrollable = false, onRunSimulation, onKpiSelect, customKpis }: MetricsStripProps) {
  const dashData = DASHBOARD_DATA[persona];
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState<KpiItem | null>(null);

  /* ── Drag-to-scroll (horizontal) ── */
  const dragState = useRef({ active: false, startX: 0, scrollStart: 0 });
  const onDragMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = { active: true, startX: e.clientX, scrollStart: el.scrollLeft };
    el.style.cursor = "grabbing";
    el.style.userSelect = "none";
  }, []);
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragState.current.active) return;
      const el = scrollRef.current;
      if (!el) return;
      el.scrollLeft = dragState.current.scrollStart - (e.clientX - dragState.current.startX);
    };
    const onUp = () => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      const el = scrollRef.current;
      if (el) { el.style.cursor = ""; el.style.userSelect = ""; }
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
  }, []);

  // Check scroll state
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState);
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", updateScrollState); ro.disconnect(); };
  }, [updateScrollState]);

  const scrollBy = useCallback((dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  }, []);

  // Build lookup map
  const cardMap = useMemo(() => {
    const map: Record<string, KpiItem> = {};
    if (customKpis) {
      customKpis.forEach(kpi => { map[kpi.label] = kpi; });
    } else {
      dashData.kpis.forEach(kpi => { map[kpi.label] = kpi; });
      dashData.metrics.forEach(m => {
        map[m.label] = { label: m.label, value: m.value, sub: m.change, color: m.color, icon: m.icon, trend: METRIC_SYNTHETIC_TREND[m.label] ?? null };
      });
    }
    return map;
  }, [dashData, customKpis]);

  const groups = customKpis
    ? [{ label: "Projects", cards: customKpis.map(k => k.label) }]
    : (PERSONA_GROUPS[persona] || []);

  const isProjectsPage = customKpis && customKpis.length === 4;

  return (
    <div
      className="shrink-0 rounded-xl overflow-hidden relative"
      style={{
        background: "var(--surface-panel)",
        border: "1px solid var(--el-border)",
        padding: "6px 8px",
      }}
    >
      {/* Scrollbar styles */}
      <style>{`
        .metrics-scroll::-webkit-scrollbar { height: 3px; }
        .metrics-scroll::-webkit-scrollbar-track { background: transparent; }
        .metrics-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 4px; }
        .metrics-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.25); }
        html.light .metrics-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); }
        html.light .metrics-scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.22); }
      `}</style>

      {/* ── Floating scroll nav buttons ── */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute z-10 flex items-center justify-center rounded-lg border hover:scale-105 backdrop-blur-xl"
            style={{
              left: "4px",
              top: "calc(50% - 12px)",
              width: "24px",
              height: "24px",
              background: "var(--card)",
              borderColor: "var(--border)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
              cursor: "pointer",
            }}
            onClick={() => scrollBy(-1)}
          >
            <ChevronLeftIcon style={{ fontSize: 14, color: "var(--foreground)" }} />
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {canScrollRight && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute z-10 flex items-center justify-center rounded-lg border hover:scale-105 backdrop-blur-xl"
            style={{
              right: "4px",
              top: "calc(50% - 12px)",
              width: "24px",
              height: "24px",
              background: "var(--card)",
              borderColor: "var(--border)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
              cursor: "pointer",
            }}
            onClick={() => scrollBy(1)}
          >
            <ChevronRightIcon style={{ fontSize: 14, color: "var(--foreground)" }} />
          </motion.button>
        )}
      </AnimatePresence>

      <div
        ref={scrollRef}
        className={`flex metrics-scroll ${isProjectsPage ? '' : '[&::-webkit-scrollbar]:hidden'}`}
        style={{
          gap: "6px",
          height: compact ? "56px" : "90px",
          transition: "height 0.35s cubic-bezier(0.4,0,0.2,1)",
          overflowX: isProjectsPage ? "visible" : "auto",
          overflowY: "hidden",
          flexWrap: "nowrap",
          scrollbarWidth: "none",
          cursor: isProjectsPage ? "default" : "grab",
        }}
        onMouseDown={isProjectsPage ? undefined : onDragMouseDown}
      >
        {groups.map((group) => (
          group.cards.map((label, cardIdx) => {
            const kpi = cardMap[label];
            if (!kpi) return null;
            return (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 3, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1], delay: 0.02 * cardIdx }}
                style={{ flex: isProjectsPage ? "1 1 0" : "0 0 auto", height: "100%" }}
              >
                <HorizontalKpiCard kpi={kpi} compact={compact} scrollable={scrollable} onClick={() => { if (onKpiSelect) { onKpiSelect(kpi); } else { setSelectedKpi(kpi); } }} isProjectsPage={isProjectsPage} />
              </motion.div>
            );
          })
        ))}
      </div>

      {/* KPI Detail Dialog — only when context mode is not active */}
      {!onKpiSelect && <KpiDetailDialog kpi={selectedKpi} open={!!selectedKpi} onClose={() => setSelectedKpi(null)} onRunSimulation={onRunSimulation} />}
    </div>
  );
}