import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useIsTablet } from "../useMediaQuery";
import ScienceIcon from "@mui/icons-material/Science";
import ChatIcon from "@mui/icons-material/Chat";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SpeedIcon from "@mui/icons-material/Speed";
import HubIcon from "@mui/icons-material/Hub";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import type { Persona } from "../data";

/* ═══════════════════════════════════════════════════════════════ */
/* Mock Data                                                       */
/* ═══════════════════════════════════════════════════════════════ */

interface SimHistoryEntry {
  id: string;
  scenario: string;
  scenarioType: string;
  icon: React.ElementType;
  color: string;
  project: string;
  timestamp: string;
  date: string;
  duration: string;
  status: "completed" | "failed" | "partial";
  confidence: number;
  keyResult: string;
  parameters: string;
  iterations: number;
}

const SIM_HISTORY: SimHistoryEntry[] = [
  {
    id: "sim-001", scenario: "Schedule Recovery", scenarioType: "SCHEDULE", icon: TrendingUpIcon, color: "#3B82F6",
    project: "TN-01 Tirunelveli", timestamp: "Today, 10:42 AM", date: "Mar 10, 2026",
    duration: "4m 23s", status: "completed", confidence: 87,
    keyResult: "18-day recovery achievable via crew augmentation (₹6.8 Cr)",
    parameters: "Fast-track + 2nd shift · 10,000 Monte Carlo iterations",
    iterations: 10000,
  },
  {
    id: "sim-002", scenario: "Budget Reallocation", scenarioType: "BUDGET", icon: AccountBalanceWalletIcon, color: "#A78BFA",
    project: "Portfolio-Wide", timestamp: "Today, 09:15 AM", date: "Mar 10, 2026",
    duration: "2m 48s", status: "completed", confidence: 92,
    keyResult: "₹310 Cr surplus from RJ-02 reallocated to TN-01 recovery",
    parameters: "Cross-project cost shift · 3 scenarios evaluated",
    iterations: 5000,
  },
  {
    id: "sim-003", scenario: "Weather Disruption", scenarioType: "WEATHER", icon: ThunderstormIcon, color: "#F59E0B",
    project: "GJ-01 Kutch", timestamp: "Yesterday, 03:22 PM", date: "Mar 9, 2026",
    duration: "3m 12s", status: "completed", confidence: 78,
    keyResult: "5-day work stoppage impact: ₹12 Cr additional cost, 8-day delay",
    parameters: "IMD heavy rainfall alert · Monsoon pattern model",
    iterations: 8000,
  },
  {
    id: "sim-004", scenario: "Risk Cascade", scenarioType: "RISK", icon: WarningAmberIcon, color: "#EF4444",
    project: "Portfolio-Wide", timestamp: "Mar 8, 2026, 11:05 AM", date: "Mar 8, 2026",
    duration: "6m 41s", status: "completed", confidence: 84,
    keyResult: "67% probability of TN-01 delay cascading to GJ-01 commissioning",
    parameters: "Multi-project impact model · Delay pattern matching",
    iterations: 15000,
  },
  {
    id: "sim-005", scenario: "Resource Balancing", scenarioType: "RESOURCE", icon: GroupsIcon, color: "#10B981",
    project: "Portfolio-Wide", timestamp: "Mar 7, 2026, 04:30 PM", date: "Mar 7, 2026",
    duration: "3m 55s", status: "completed", confidence: 91,
    keyResult: "Redeploying 40% RJ-02 idle crews to TN-01 saves 12 days",
    parameters: "Cross-site labor optimization · Equipment sharing protocol",
    iterations: 7500,
  },
  {
    id: "sim-006", scenario: "Schedule Recovery", scenarioType: "SCHEDULE", icon: TrendingUpIcon, color: "#3B82F6",
    project: "GJ-01 Kutch", timestamp: "Mar 6, 2026, 02:15 PM", date: "Mar 6, 2026",
    duration: "2m 18s", status: "partial", confidence: 64,
    keyResult: "Weekend work can recover 5 days at ₹4.2 Cr additional cost",
    parameters: "Minor schedule compression · Overtime model",
    iterations: 5000,
  },
  {
    id: "sim-007", scenario: "MW Commissioning", scenarioType: "CAPACITY", icon: SpeedIcon, color: "#06B6D4",
    project: "Portfolio-Wide", timestamp: "Mar 5, 2026, 10:00 AM", date: "Mar 5, 2026",
    duration: "5m 02s", status: "completed", confidence: 89,
    keyResult: "On track for 2,150 MW by Q4 FY26 with 92% confidence",
    parameters: "Capacity addition timeline · Commissioning sequence",
    iterations: 12000,
  },
  {
    id: "sim-008", scenario: "Budget Reallocation", scenarioType: "BUDGET", icon: AccountBalanceWalletIcon, color: "#A78BFA",
    project: "TN-01 Tirunelveli", timestamp: "Mar 4, 2026, 09:40 AM", date: "Mar 4, 2026",
    duration: "1m 52s", status: "failed", confidence: 0,
    keyResult: "Simulation terminated — insufficient budget data for Q4 projection",
    parameters: "Quarterly CapEx reforecast · Missing vendor invoices",
    iterations: 2000,
  },
  {
    id: "sim-009", scenario: "New Project Plan", scenarioType: "PROACTIVE", icon: SolarPowerIcon, color: "#A78BFA",
    project: "New — Rajasthan 500MW", timestamp: "Mar 3, 2026, 11:30 AM", date: "Mar 3, 2026",
    duration: "7m 15s", status: "completed", confidence: 82,
    keyResult: "Estimated ₹2,400 Cr investment, 28-month build cycle, 14% IRR",
    parameters: "Historical cost data · Land acquisition model · Grid connectivity",
    iterations: 20000,
  },
];

interface ChatHistoryEntry {
  id: string;
  title: string;
  preview: string;
  timestamp: string;
  date: string;
  messages: number;
  model: string;
  topics: string[];
  tokensUsed: number;
}

const CHAT_HISTORY: ChatHistoryEntry[] = [
  {
    id: "ch-001", title: "TN-01 Recovery Simulation", preview: "Analyzed fast-track options for civil work acceleration, adding 2nd shift and crew augmentation.",
    timestamp: "Today, 10:42 AM", date: "Mar 10, 2026", messages: 6, model: "GPT-4 Turbo",
    topics: ["SCHEDULE", "RESOURCE"], tokensUsed: 4280,
  },
  {
    id: "ch-002", title: "Budget Reallocation Model", preview: "Reallocated ₹310 Cr surplus from RJ-02 to TN-01 for schedule recovery.",
    timestamp: "Today, 09:15 AM", date: "Mar 10, 2026", messages: 4, model: "PMAG-v2",
    topics: ["BUDGET", "COST"], tokensUsed: 3150,
  },
  {
    id: "ch-003", title: "Monsoon Impact Analysis", preview: "Modeled 5-day work stoppage for Kutch corridor based on IMD heavy rainfall alert.",
    timestamp: "Yesterday", date: "Mar 9, 2026", messages: 8, model: "GPT-4 Turbo",
    topics: ["WEATHER", "RISK"], tokensUsed: 6420,
  },
  {
    id: "ch-004", title: "Q4 Revenue Forecast", preview: "Portfolio revenue projection considering current project delays and mitigation scenarios.",
    timestamp: "Mar 8, 2026", date: "Mar 8, 2026", messages: 5, model: "Codex Analysis",
    topics: ["BUDGET", "FORECAST"], tokensUsed: 5100,
  },
  {
    id: "ch-005", title: "Resource Optimization", preview: "Cross-site labor rebalancing analysis for optimal crew allocation across all 3 projects.",
    timestamp: "Mar 7, 2026", date: "Mar 7, 2026", messages: 3, model: "PMAG-v2",
    topics: ["RESOURCE"], tokensUsed: 2340,
  },
  {
    id: "ch-006", title: "RJ-02 Acceleration Plan", preview: "Evaluated 3-week schedule compression for Bhadla Phase IV commissioning.",
    timestamp: "Mar 6, 2026", date: "Mar 6, 2026", messages: 7, model: "GPT-4 Turbo",
    topics: ["SCHEDULE", "MILESTONE"], tokensUsed: 5870,
  },
  {
    id: "ch-007", title: "Equipment Utilization Review", preview: "Crane and cable-laying machine sharing protocol across sites.",
    timestamp: "Mar 5, 2026", date: "Mar 5, 2026", messages: 4, model: "PMAG-v2",
    topics: ["RESOURCE", "EQUIPMENT"], tokensUsed: 3420,
  },
  {
    id: "ch-008", title: "CXO Board Presentation Prep", preview: "Generated portfolio risk summary and financial outlook for quarterly board review.",
    timestamp: "Mar 4, 2026", date: "Mar 4, 2026", messages: 9, model: "GPT-4 Turbo",
    topics: ["RISK", "BUDGET", "EXECUTIVE"], tokensUsed: 8200,
  },
  {
    id: "ch-009", title: "Safety Compliance Audit", preview: "Reviewed safety metrics, near-miss incidents, and compliance status across all sites.",
    timestamp: "Mar 3, 2026", date: "Mar 3, 2026", messages: 5, model: "Codex Analysis",
    topics: ["SAFETY", "COMPLIANCE"], tokensUsed: 4100,
  },
];

/* ═══════════════════════════════════════════════════════════════ */
/* Topic/Chip color map                                            */
/* ═══════════════════════════════════════════════════════════════ */
const TOPIC_COLOR: Record<string, string> = {
  SCHEDULE: "#3B82F6",
  BUDGET: "#A78BFA",
  COST: "#A78BFA",
  RISK: "#EF4444",
  WEATHER: "#F59E0B",
  RESOURCE: "#10B981",
  EQUIPMENT: "#10B981",
  FORECAST: "#06B6D4",
  MILESTONE: "#3B82F6",
  EXECUTIVE: "#F59E0B",
  SAFETY: "#EF4444",
  COMPLIANCE: "#F59E0B",
  CAPACITY: "#06B6D4",
  PROACTIVE: "#A78BFA",
};

const STATUS_LABEL: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  completed: { label: "COMPLETED", color: "#10B981", icon: CheckCircleIcon },
  failed: { label: "FAILED", color: "#EF4444", icon: ErrorOutlineIcon },
  partial: { label: "PARTIAL", color: "#F59E0B", icon: WarningAmberIcon },
};

/* ═══════════════════════════════════════════════════════════════ */
/* Sub-tab type                                                    */
/* ═══════════════════════════════════════════════════════════════ */
type HistoryTab = "simulations" | "conversations";

/* ═══════════════════════════════════════════════════════════════ */
/* Stagger animation                                               */
/* ═══════════════════════════════════════════════════════════════ */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 2 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
};

/* ═══════════════════════════════════════════════════════════════ */
/* Simulation Card                                                  */
/* ═══════════════════════════════════════════════════════════════ */
function SimCard({ entry, expanded, onToggle }: { entry: SimHistoryEntry; expanded: boolean; onToggle: () => void }) {
  const statusInfo = STATUS_LABEL[entry.status];
  const StatusIcon = statusInfo.icon;
  const ScenarioIcon = entry.icon;

  return (
    <motion.div
      variants={staggerItem}
      layout
      className="rounded-lg border transition-colors"
      style={{
        background: "var(--card-bg)",
        borderColor: expanded ? "var(--border-medium)" : "var(--el-border)",
        overflow: "hidden",
      }}
    >
      {/* Header row */}
      <button
        className="w-full flex items-start text-left transition-colors hover:bg-white/[0.02]"
        style={{ padding: "12px 14px", gap: "10px" }}
        onClick={onToggle}
      >
        {/* Scenario icon */}
        <div
          style={{
            width: "32px", height: "32px", borderRadius: "6px", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: `${entry.color}15`, border: `1px solid ${entry.color}25`,
          }}
        >
          <ScenarioIcon style={{ fontSize: 15, color: entry.color }} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0" style={{ gap: "4px", display: "flex", flexDirection: "column" }}>
          <div className="flex items-center" style={{ gap: "6px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{entry.scenario}</span>
            <span style={{
              fontSize: "10px", fontWeight: 600, color: statusInfo.color,
              textTransform: "uppercase", letterSpacing: "0.05em",
              display: "flex", alignItems: "center", gap: "3px",
            }}>
              <StatusIcon style={{ fontSize: 11 }} />
              {statusInfo.label}
            </span>
          </div>
          <div style={{ fontSize: "10px", color: "#999999" }}>
            {entry.project} · {entry.timestamp}
          </div>
          <div className="truncate" style={{ fontSize: "11px", color: "var(--el-text-secondary)", marginTop: "2px" }}>
            {entry.keyResult}
          </div>
        </div>

        {/* Right: confidence + expand */}
        <div className="flex items-center shrink-0" style={{ gap: "8px" }}>
          {entry.status === "completed" && (
            <div className="flex flex-col items-end" style={{ gap: "2px" }}>
              <span style={{ fontSize: "10px", color: "#999999", letterSpacing: "0.03em" }}>CONFIDENCE</span>
              <span style={{ fontSize: "13px", fontWeight: 700, fontFamily: "var(--font-mono)", color: entry.confidence >= 85 ? "#10B981" : entry.confidence >= 70 ? "#F59E0B" : "#EF4444" }}>
                {entry.confidence}%
              </span>
            </div>
          )}
          <ExpandMoreIcon style={{
            fontSize: 16, color: "#999999",
            transition: "transform 0.2s ease",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
          }} />
        </div>
      </button>

      {/* Expanded detail */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 14px 14px", borderTop: "1px solid var(--el-border)" }}>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "12px", padding: "12px 0 10px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>DURATION</span>
                  <span style={{ fontSize: "12px", fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>{entry.duration}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>ITERATIONS</span>
                  <span style={{ fontSize: "12px", fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>{entry.iterations.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>TYPE</span>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: entry.color, textTransform: "uppercase", letterSpacing: "0.04em" }}>{entry.scenarioType}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>DATE</span>
                  <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--el-text-secondary)" }}>{entry.date}</span>
                </div>
              </div>
              <div style={{ fontSize: "10px", color: "#999999", marginBottom: "10px" }}>
                {entry.parameters}
              </div>
              {/* Action buttons */}
              <div className="flex items-center" style={{ gap: "6px" }}>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <OpenInNewIcon style={{ fontSize: 12 }} />
                  <span>VIEW DETAILS</span>
                </button>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <ContentCopyIcon style={{ fontSize: 12 }} />
                  <span>DUPLICATE</span>
                </button>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <FileDownloadIcon style={{ fontSize: 12 }} />
                  <span>EXPORT</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Chat History Card                                                */
/* ═══════════════════════════════════════════════════════════════ */
function ChatCard({ entry, expanded, onToggle }: { entry: ChatHistoryEntry; expanded: boolean; onToggle: () => void }) {
  return (
    <motion.div
      variants={staggerItem}
      layout
      className="rounded-lg border transition-colors"
      style={{
        background: "var(--card-bg)",
        borderColor: expanded ? "var(--border-medium)" : "var(--el-border)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <button
        className="w-full flex items-start text-left transition-colors hover:bg-white/[0.02]"
        style={{ padding: "12px 14px", gap: "10px" }}
        onClick={onToggle}
      >
        {/* Chat icon */}
        <div
          style={{
            width: "32px", height: "32px", borderRadius: "6px", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(167, 139, 250, 0.10)", border: "1px solid rgba(167, 139, 250, 0.20)",
          }}
        >
          <SmartToyIcon style={{ fontSize: 15, color: "#A78BFA" }} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0" style={{ gap: "4px", display: "flex", flexDirection: "column" }}>
          <div className="flex items-center flex-wrap" style={{ gap: "6px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{entry.title}</span>
            {entry.topics.map(t => (
              <span key={t} style={{
                fontSize: "10px", fontWeight: 600, color: TOPIC_COLOR[t] || "#999999",
                textTransform: "uppercase", letterSpacing: "0.05em",
              }}>
                {t}
              </span>
            ))}
          </div>
          <div style={{ fontSize: "10px", color: "#999999" }}>
            {entry.timestamp} · {entry.messages} messages · {entry.model}
          </div>
          <div className="truncate" style={{ fontSize: "11px", color: "var(--el-text-secondary)", marginTop: "2px" }}>
            {entry.preview}
          </div>
        </div>

        {/* Right: messages count + expand */}
        <div className="flex items-center shrink-0" style={{ gap: "8px" }}>
          <div className="flex flex-col items-end" style={{ gap: "2px" }}>
            <span style={{ fontSize: "10px", color: "#999999", letterSpacing: "0.03em" }}>MESSAGES</span>
            <span style={{ fontSize: "13px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>
              {entry.messages}
            </span>
          </div>
          <ExpandMoreIcon style={{
            fontSize: 16, color: "#999999",
            transition: "transform 0.2s ease",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
          }} />
        </div>
      </button>

      {/* Expanded */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 14px 14px", borderTop: "1px solid var(--el-border)" }}>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", padding: "12px 0 10px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>MODEL</span>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>{entry.model}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>TOKENS USED</span>
                  <span style={{ fontSize: "12px", fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--foreground)" }}>{entry.tokensUsed.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "10px", color: "#999999", textTransform: "uppercase", letterSpacing: "0.05em" }}>DATE</span>
                  <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--el-text-secondary)" }}>{entry.date}</span>
                </div>
              </div>
              {/* Topics */}
              <div className="flex items-center flex-wrap" style={{ gap: "4px", marginBottom: "10px" }}>
                {entry.topics.map(t => (
                  <span key={t} style={{
                    fontSize: "10px", fontWeight: 600, color: TOPIC_COLOR[t] || "#999999",
                    textTransform: "uppercase", letterSpacing: "0.05em",
                    padding: "2px 8px", borderRadius: "4px",
                    background: "transparent", border: `1px solid ${TOPIC_COLOR[t] || "#999999"}30`,
                  }}>
                    {t}
                  </span>
                ))}
              </div>
              {/* Actions */}
              <div className="flex items-center" style={{ gap: "6px" }}>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <OpenInNewIcon style={{ fontSize: 12 }} />
                  <span>OPEN THREAD</span>
                </button>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <ContentCopyIcon style={{ fontSize: 12 }} />
                  <span>DUPLICATE</span>
                </button>
                <button
                  className="flex items-center rounded-md transition-colors hover:bg-white/[0.06]"
                  style={{
                    gap: "4px", padding: "5px 10px", fontSize: "10px", fontWeight: 500,
                    color: "var(--el-text-secondary)", border: "1px solid var(--el-border)",
                    borderRadius: "6px", background: "transparent",
                  }}
                >
                  <FileDownloadIcon style={{ fontSize: 12 }} />
                  <span>EXPORT</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
/* Main RunHistory component                                       */
/* ═══════════════════════════════════════════════════════════════ */
export function RunHistory({ persona }: { persona: Persona }) {
  const isTabletRH = useIsTablet();
  const [activeTab, setActiveTab] = useState<HistoryTab>("simulations");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedSim, setExpandedSim] = useState<string | null>(null);
  const [expandedChat, setExpandedChat] = useState<string | null>(null);

  /* Filtered simulation history */
  const filteredSims = useMemo(() => {
    let results = SIM_HISTORY;
    if (searchQuery.length >= 2) {
      const q = searchQuery.toLowerCase();
      results = results.filter(s =>
        s.scenario.toLowerCase().includes(q) ||
        s.project.toLowerCase().includes(q) ||
        s.keyResult.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      results = results.filter(s => s.status === statusFilter);
    }
    return results;
  }, [searchQuery, statusFilter]);

  /* Filtered chat history */
  const filteredChats = useMemo(() => {
    if (searchQuery.length < 2) return CHAT_HISTORY;
    const q = searchQuery.toLowerCase();
    return CHAT_HISTORY.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.preview.toLowerCase().includes(q) ||
      c.topics.some(t => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  /* Summary stats */
  const totalSims = SIM_HISTORY.length;
  const completedSims = SIM_HISTORY.filter(s => s.status === "completed").length;
  const totalChats = CHAT_HISTORY.length;
  const totalMessages = CHAT_HISTORY.reduce((sum, c) => sum + c.messages, 0);
  const totalTokens = CHAT_HISTORY.reduce((sum, c) => sum + c.tokensUsed, 0);

  const tabs: { key: HistoryTab; label: string; icon: React.ElementType; count: number }[] = [
    { key: "simulations", label: "Simulation History", icon: ScienceIcon, count: totalSims },
    { key: "conversations", label: "Chat History", icon: ChatIcon, count: totalChats },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, background: "var(--el-chrome)" }}>

      {/* ─── Header ─── */}
      <div style={{ flexShrink: 0, padding: "16px 20px 0" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
          <div className="flex items-center" style={{ gap: "8px" }}>
            <AccessTimeIcon style={{ fontSize: 18, color: "#999999" }} />
            <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Run History</span>
          </div>
          {/* Summary stats */}
          <div className="flex items-center" style={{ gap: "16px" }}>
            <div className="flex items-center" style={{ gap: "4px" }}>
              <ScienceIcon style={{ fontSize: 13, color: "#999999" }} />
              <span style={{ fontSize: "11px", color: "#999999" }}>{completedSims}/{totalSims} simulations</span>
            </div>
            <div className="flex items-center" style={{ gap: "4px" }}>
              <ChatIcon style={{ fontSize: 13, color: "#999999" }} />
              <span style={{ fontSize: "11px", color: "#999999" }}>{totalChats} conversations · {totalMessages} messages</span>
            </div>
            <div className="flex items-center" style={{ gap: "4px" }}>
              <HubIcon style={{ fontSize: 13, color: "#999999" }} />
              <span style={{ fontSize: "11px", color: "#999999" }}>{(totalTokens / 1000).toFixed(1)}k tokens</span>
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center" style={{ gap: "0px", marginTop: "12px", borderBottom: "1px solid var(--el-border)" }}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.key;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.key}
                className="flex items-center transition-colors"
                style={{
                  position: "relative",
                  gap: "6px",
                  padding: isTabletRH ? "12px 18px" : "10px 16px",
                  fontSize: isTabletRH ? "12px" : "11px",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "var(--foreground)" : "#999999",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  minHeight: isTabletRH ? "48px" : undefined,
                }}
                onClick={() => { setActiveTab(tab.key); setSearchQuery(""); setStatusFilter("all"); }}
              >
                <TabIcon style={{ fontSize: 14 }} />
                <span>{tab.label}</span>
                <span style={{
                  fontSize: "10px", fontWeight: 600, fontFamily: "var(--font-mono)",
                  color: isActive ? "var(--foreground)" : "#999999",
                  background: isActive ? "var(--accent)" : "transparent",
                  padding: "1px 6px", borderRadius: "4px",
                }}>
                  {tab.count}
                </span>
                {isActive && (
                  <div style={{
                    position: "absolute", bottom: "-1px", left: 0, right: 0, height: "2px",
                    background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)",
                    borderRadius: "1px 1px 0 0",
                  }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Filters ─── */}
      <div className="flex items-center" style={{ padding: isTabletRH ? "12px 20px" : "10px 20px", gap: "8px", flexShrink: 0 }}>
        {/* Search */}
        <div className="flex items-center flex-1" style={{
          background: "var(--el-deep)", border: "1px solid var(--el-border)",
          borderRadius: "6px", padding: isTabletRH ? "10px 12px" : "6px 10px", gap: "6px", maxWidth: "320px",
          minHeight: isTabletRH ? "44px" : undefined,
        }}>
          <SearchIcon style={{ fontSize: 14, color: "#999999" }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === "simulations" ? "Search simulations..." : "Search conversations..."}
            className="flex-1 bg-transparent text-foreground outline-none"
            style={{ fontSize: isTabletRH ? "14px" : "11px", minWidth: 0 }}
          />
        </div>

        {/* Status filter (simulation tab only) */}
        {activeTab === "simulations" && (
          <div className="flex items-center" style={{ gap: "4px" }}>
            <FilterListIcon style={{ fontSize: 13, color: "#999999" }} />
            {["all", "completed", "partial", "failed"].map(f => (
              <button
                key={f}
                className="transition-colors"
                style={{
                  padding: isTabletRH ? "8px 12px" : "4px 10px", borderRadius: "4px", fontSize: isTabletRH ? "11px" : "10px", fontWeight: 600,
                  textTransform: "uppercase", letterSpacing: "0.04em",
                  minHeight: isTabletRH ? "40px" : undefined,
                  color: statusFilter === f
                    ? (f === "all" ? "var(--foreground)" : STATUS_LABEL[f]?.color || "var(--foreground)")
                    : "#999999",
                  background: statusFilter === f ? "var(--accent)" : "transparent",
                  border: statusFilter === f ? "1px solid var(--border-medium)" : "1px solid transparent",
                  cursor: "pointer",
                }}
                onClick={() => setStatusFilter(f)}
              >
                {f === "all" ? "ALL" : f.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─── Content ─── */}
      <div className="flex-1 min-h-0 overflow-y-auto" style={{ padding: "0 20px 20px" }}>
        <AnimatePresence mode="wait">
          {activeTab === "simulations" ? (
            <motion.div
              key="sims"
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="flex flex-col"
              style={{ gap: "6px" }}
            >
              {filteredSims.length === 0 ? (
                <div className="flex flex-col items-center justify-center" style={{ padding: "60px 20px", gap: "8px" }}>
                  <ScienceIcon style={{ fontSize: 28, color: "#999999", opacity: 0.4 }} />
                  <span style={{ fontSize: "12px", color: "#999999" }}>No simulations match your search</span>
                </div>
              ) : (
                filteredSims.map(entry => (
                  <SimCard
                    key={entry.id}
                    entry={entry}
                    expanded={expandedSim === entry.id}
                    onToggle={() => setExpandedSim(prev => prev === entry.id ? null : entry.id)}
                  />
                ))
              )}
            </motion.div>
          ) : (
            <motion.div
              key="chats"
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="flex flex-col"
              style={{ gap: "6px" }}
            >
              {filteredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center" style={{ padding: "60px 20px", gap: "8px" }}>
                  <ChatIcon style={{ fontSize: 28, color: "#999999", opacity: 0.4 }} />
                  <span style={{ fontSize: "12px", color: "#999999" }}>No conversations match your search</span>
                </div>
              ) : (
                filteredChats.map(entry => (
                  <ChatCard
                    key={entry.id}
                    entry={entry}
                    expanded={expandedChat === entry.id}
                    onToggle={() => setExpandedChat(prev => prev === entry.id ? null : entry.id)}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}