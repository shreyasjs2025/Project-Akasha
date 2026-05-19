import LastPageIcon from "@mui/icons-material/LastPage";
import { Tip } from "./ui/tip";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";

import { useState, useEffect, useRef, useMemo, useCallback, Fragment } from "react";
import { motion, AnimatePresence } from "motion/react";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import BoltIcon from "@mui/icons-material/Bolt";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import NearMeIcon from "@mui/icons-material/NearMe";
import HistoryIcon from "@mui/icons-material/History";
import AddIcon from "@mui/icons-material/Add";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import LinkIcon from "@mui/icons-material/Link";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import FolderIcon from "@mui/icons-material/Folder";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CodeIcon from "@mui/icons-material/Code";
import DescriptionIcon from "@mui/icons-material/Description";
import MapIcon from "@mui/icons-material/Map";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import { Brain } from "lucide-react";
import SpeedIcon from "@mui/icons-material/Speed";
import HubIcon from "@mui/icons-material/Hub";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import ApprovalIcon from "@mui/icons-material/Approval";
import {
  PROJECTS, ALERTS,
  type ModuleId,
  type Persona,
  getPersonaAlerts,
} from "./data";

/* ── Markdown formatter component ── */
function FormattedMessage({ content }: { content: string }) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const boldRegex = /\*\*(.+?)\*\*/g;
  let match;
  let key = 0;

  while ((match = boldRegex.exec(content)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push(<Fragment key={`text-${key++}`}>{content.substring(lastIndex, match.index)}</Fragment>);
    }
    // Add bold text
    parts.push(<strong key={`bold-${key++}`} style={{ fontWeight: 700 }}>{match[1]}</strong>);
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(<Fragment key={`text-${key++}`}>{content.substring(lastIndex)}</Fragment>);
  }

  return <>{parts}</>;
}

/* ── Context-aware scenario templates ── */
interface QuickAction {
  id: string;
  label: string;
  subtitle: string;
  color: string;
  icon: React.ElementType;
  prompt: string;
  category: string; // Category label for grouping
  example?: string; // Full example output
}


const DASHBOARD_ACTIONS: QuickAction[] = [
  {
    id: "karnataka-delay",
    label: "Karnataka Delay",
    subtitle: "Schedule",
    color: "#F59E0B",
    icon: WarningAmberIcon,
    prompt: "Why is Karnataka Solar delayed?",
    category: "Schedule",
    example: "**Analysis of Karnataka Solar 600MW delay factors:**\n\n**Insight: Schedule Impact**\n• Value: 15% behind baseline\n• Source: Primavera P6\n• Details: Foundation phase showing 12% slippage, contributing to overall delay\n\n**Insight: Logistics Bottleneck**\n• Value: Module Batch-9 delayed 15 days\n• Source: Logistics Tracker\n• Details: Vendor SolarTech Industries non-responsive on dispatch timeline\n\n**Insight: Transmission Dependency**\n• Value: Bay-B equipment postponed to May 15\n• Source: Transmission Connectivity\n• Details: Equipment delivery delay impacts grid connection readiness\n\n**Recommendation:** Immediate actions: (1) Escalate vendor issue to procurement head, (2) Parallel track Bay-A commissioning, (3) Expedite remaining foundation work with additional resources."
  },
  {
    id: "budget-risk",
    label: "Budget Risk",
    subtitle: "Finance",
    color: "#EF4444",
    icon: AccountBalanceWalletIcon,
    prompt: "Show budget risk projects",
    category: "Finance",
    example: "**Budget risk analysis across portfolio:**\n\n**Insight: High Risk Projects**\n• Value: 1 project identified\n• Source: SAP Finance\n• Details: Karnataka Solar 600MW showing +8.2% budget variance\n\n**Insight: Portfolio Budget Health**\n• Value: 68% CAPEX utilized\n• Source: SAP Finance\n• Details: INR 12,450 Cr utilized of INR 18,300 Cr total allocation\n\n**Insight: Pending Approvals**\n• Value: 3 critical POs\n• Source: SAP Ariba\n• Details: Total value INR 472 Cr awaiting approval, causing procurement delays\n\n**Recommendation:** Priority action: Expedite CFO approval for PO-2024-4567 (INR 145 Cr inverter upgrade) to prevent Karnataka project schedule impact."
  },
  {
    id: "approvals-blocking",
    label: "Approvals",
    subtitle: "Risk",
    color: "#EF4444",
    icon: ApprovalIcon,
    prompt: "What approvals are blocking progress?",
    category: "Risk",
    example: "**Current approval bottlenecks identified:**\n\n**Insight: Finance Approvals**\n• Value: 2 PO amendments pending\n• Source: SAP Ariba\n• Details: PO-2024-4567 (72 hrs) and Budget reallocation (48 hrs)\n\n**Insight: Contract Reviews**\n• Value: 1 O&M agreement\n• Source: Legal & Commercial\n• Details: 96 hours pending, INR 32 Cr contract extension\n\n**Insight: Vendor Changes**\n• Value: 1 supplier switch\n• Source: Procurement\n• Details: Gujarat project module supplier, 24 hrs pending\n\n**Recommendation:** Escalate to CFO desk for immediate review of high-value PO amendments blocking critical path activities."
  },
  {
    id: "progress-compare",
    label: "Progress Compare",
    subtitle: "Analytics",
    color: "#10B981",
    icon: TrendingUpIcon,
    prompt: "Compare actual vs planned progress",
    category: "Analytics",
    example: "**Portfolio progress analysis:**\n\n**Insight: Overall Progress**\n• Value: 87% actual vs 92% planned\n• Source: Primavera P6\n• Details: Portfolio running 5% behind baseline across all projects\n\n**Insight: Top Performer**\n• Value: Rajasthan Solar 500MW\n• Source: Digital DPR\n• Details: 92% complete, only 3% variance from planned schedule\n\n**Insight: Attention Required**\n• Value: Karnataka Solar 600MW\n• Source: Multiple Systems\n• Details: 65% complete vs 80% planned - highest variance in portfolio\n\n**Recommendation:** Focus resources on Karnataka project to recover schedule. Consider reallocating teams from Rajasthan project which is ahead of schedule."
  },
];

// Projects and AI Lab use same actions as Dashboard
const PROJECTS_ACTIONS: QuickAction[] = DASHBOARD_ACTIONS;
const AILAB_ACTIONS: QuickAction[] = DASHBOARD_ACTIONS;

// CXO gets same actions (can be customized later if needed)
const CXO_DASHBOARD_ACTIONS: QuickAction[] = DASHBOARD_ACTIONS;

/* ── Map state-specific suggestions ── */
const MAP_STATE_SUGGESTIONS: Record<string, QuickAction[]> = {
  karnataka: [
    { id: "ka-solar", label: "Solar Potential", subtitle: "Irradiance & panel placement", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Analyze solar irradiance patterns and optimal panel placement for Karnataka solar corridor projects." },
    { id: "ka-wind", label: "Wind-Solar Hybrid", subtitle: "Seasonal generation efficiency", color: "#3B82F6", icon: TrendingUpIcon, prompt: "Model wind-solar hybrid generation efficiency for Pavagada Solar Park considering seasonal variations." },
    { id: "ka-grid", label: "Grid Integration", subtitle: "DISCOM coordination plan", color: "#10B981", icon: GroupsIcon, prompt: "Simulate grid integration challenges and DISCOM coordination for Karnataka renewable capacity addition." },
    { id: "ka-land", label: "Land Acquisition", subtitle: "Regulatory clearance status", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Analyze land acquisition status and regulatory clearance timeline for Karnataka project sites." },
  ],
  gujarat: [
    { id: "gj-wind", label: "Wind Efficiency", subtitle: "Seasonal wind optimization", color: "#06B6D4", icon: TrendingUpIcon, prompt: "Simulate wind farm efficiency optimization for Kutch Solar Park considering seasonal wind patterns." },
    { id: "gj-monsoon", label: "Monsoon Impact", subtitle: "5-day stoppage scenario", color: "#F59E0B", icon: ThunderstormIcon, prompt: "IMD heavy rainfall alert for Kutch corridor. Model 5-day work stoppage impact on GJ-01 schedule." },
    { id: "gj-budget", label: "Budget Analysis", subtitle: "Kutch utilization forecast", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Analyze GJ-01 Kutch budget utilization and forecast remaining expenditure." },
    { id: "gj-resource", label: "Resource Plan", subtitle: "Labor & equipment allocation", color: "#10B981", icon: GroupsIcon, prompt: "Optimize labor and equipment allocation for Gujarat project sites." },
  ],
  rajasthan: [
    { id: "rj-solar", label: "Solar Irradiance", subtitle: "Optimal tilt angle analysis", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Optimize solar panel tilt angles for Bhadla Phase IV based on seasonal irradiance data." },
    { id: "rj-accel", label: "Accelerate RJ-02", subtitle: "Ahead of schedule — push further", color: "#10B981", icon: TrendingUpIcon, prompt: "RJ-02 ahead of schedule (SPI 1.02). Simulate accelerating commissioning by 3 weeks." },
    { id: "rj-risk", label: "Risk Analysis", subtitle: "Comprehensive portfolio risk", color: "#EF4444", icon: WarningAmberIcon, prompt: "Run comprehensive risk assessment for Rajasthan project portfolio." },
    { id: "rj-cost", label: "Cost Forecast", subtitle: "Bhadla remaining spend", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Forecast remaining costs for Bhadla Solar Park with current trends." },
  ],
  "tamil nadu": [
    { id: "tn-hybrid", label: "Hybrid Optim", subtitle: "Wind-solar generation mix", color: "#3B82F6", icon: SolarPowerIcon, prompt: "Optimize wind-solar hybrid generation mix for Tirunelveli considering grid demand patterns." },
    { id: "tn-recovery", label: "SPI Recovery", subtitle: "Fast-track civil + 2nd shift", color: "#EF4444", icon: WarningAmberIcon, prompt: "Simulate SPI recovery plan for TN-01 Tirunelveli: fast-track civil work, add 2nd shift for electrical." },
    { id: "tn-budget", label: "Overrun Fix", subtitle: "18% cost recovery strategy", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Model cost recovery strategies for TN-01's 18% budget overrun." },
    { id: "tn-schedule", label: "Fast Track", subtitle: "Critical path acceleration", color: "#10B981", icon: TrendingUpIcon, prompt: "Simulate fast-track schedule for TN-01 critical path activities." },
  ],
};

/* ── Chat message type ── */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  context?: string;
}

/* ── Chat history threads ── */
interface HistoryThread {
  id: string;
  title: string;
  preview: string;
  timestamp: string;
  messageCount: number;
}

const MOCK_HISTORY: HistoryThread[] = [
  { id: "h1", title: "Karnataka Solar Delay Analysis", preview: "Analyzed delay factors for Karnataka Solar 600MW...", timestamp: "Today, 10:42 AM", messageCount: 3 },
  { id: "h2", title: "Budget Risk Assessment", preview: "Reviewed budget risk across portfolio...", timestamp: "Today, 09:15 AM", messageCount: 4 },
  { id: "h3", title: "Approval Bottlenecks", preview: "Identified approval bottlenecks blocking progress...", timestamp: "Yesterday", messageCount: 5 },
  { id: "h4", title: "Progress Comparison", preview: "Compared actual vs planned progress across projects...", timestamp: "Apr 26, 2026", messageCount: 4 },
];

/* ── AI response simulation ── */
const SIMULATED_RESPONSES: Record<string, string> = {
  "delay": "**Analysis of Karnataka Solar 600MW delay factors:**\n\n**Insight: Schedule Impact**\n• Value: 15% behind baseline\n• Source: Primavera P6\n• Details: Foundation phase showing 12% slippage, contributing to overall delay\n\n**Insight: Logistics Bottleneck**\n• Value: Module Batch-9 delayed 15 days\n• Source: Logistics Tracker\n• Details: Vendor SolarTech Industries non-responsive on dispatch timeline\n\n**Insight: Transmission Dependency**\n• Value: Bay-B equipment postponed to May 15\n• Source: Transmission Connectivity\n• Details: Equipment delivery delay impacts grid connection readiness\n\n**Recommendation:** Immediate actions: (1) Escalate vendor issue to procurement head, (2) Parallel track Bay-A commissioning, (3) Expedite remaining foundation work with additional resources.",
  "budget": "**Budget risk analysis across portfolio:**\n\n**Insight: High Risk Projects**\n• Value: 1 project identified\n• Source: SAP Finance\n• Details: Karnataka Solar 600MW showing +8.2% budget variance\n\n**Insight: Portfolio Budget Health**\n• Value: 68% CAPEX utilized\n• Source: SAP Finance\n• Details: INR 12,450 Cr utilized of INR 18,300 Cr total allocation\n\n**Insight: Pending Approvals**\n• Value: 3 critical POs\n• Source: SAP Ariba\n• Details: Total value INR 472 Cr awaiting approval, causing procurement delays\n\n**Recommendation:** Priority action: Expedite CFO approval for PO-2024-4567 (INR 145 Cr inverter upgrade) to prevent Karnataka project schedule impact.",
  "approval": "**Current approval bottlenecks identified:**\n\n**Insight: Finance Approvals**\n• Value: 2 PO amendments pending\n• Source: SAP Ariba\n• Details: PO-2024-4567 (72 hrs) and Budget reallocation (48 hrs)\n\n**Insight: Contract Reviews**\n• Value: 1 O&M agreement\n• Source: Legal & Commercial\n• Details: 96 hours pending, INR 32 Cr contract extension\n\n**Insight: Vendor Changes**\n• Value: 1 supplier switch\n• Source: Procurement\n• Details: Gujarat project module supplier, 24 hrs pending\n\n**Recommendation:** Escalate to CFO desk for immediate review of high-value PO amendments blocking critical path activities.",
  "progress": "**Portfolio progress analysis:**\n\n**Insight: Overall Progress**\n• Value: 87% actual vs 92% planned\n• Source: Primavera P6\n• Details: Portfolio running 5% behind baseline across all projects\n\n**Insight: Top Performer**\n• Value: Rajasthan Solar 500MW\n• Source: Digital DPR\n• Details: 92% complete, only 3% variance from planned schedule\n\n**Insight: Attention Required**\n• Value: Karnataka Solar 600MW\n• Source: Multiple Systems\n• Details: 65% complete vs 80% planned - highest variance in portfolio\n\n**Recommendation:** Focus resources on Karnataka project to recover schedule. Consider reallocating teams from Rajasthan project which is ahead of schedule.",
  "default": "AI Insight Assistant ready. Ask questions about projects, risks, budgets, or schedules.",
};

function getSimulatedResponse(query: string): string {
  const lower = query.toLowerCase();
  if (lower.includes("delay") || lower.includes("karnataka") || lower.includes("why") || lower.includes("late")) return SIMULATED_RESPONSES.delay;
  if (lower.includes("budget") || lower.includes("cost") || lower.includes("capex") || lower.includes("risk")) return SIMULATED_RESPONSES.budget;
  if (lower.includes("approval") || lower.includes("blocking") || lower.includes("bottleneck") || lower.includes("pending")) return SIMULATED_RESPONSES.approval;
  if (lower.includes("progress") || lower.includes("compare") || lower.includes("actual") || lower.includes("planned")) return SIMULATED_RESPONSES.progress;
  return SIMULATED_RESPONSES.default;
}

/* ── Context-aware follow-up suggestions ── */
interface FollowUpSuggestion { label: string; prompt: string; }

function getFollowUpSuggestions(lastAssistantContent: string): FollowUpSuggestion[] {
  const c = lastAssistantContent.toLowerCase();
  if (c.includes("delay") || c.includes("karnataka")) {
    return [
      { label: "Show budget risk projects", prompt: "Show budget risk projects" },
      { label: "What approvals blocking?", prompt: "What approvals are blocking progress?" },
      { label: "Progress comparison", prompt: "Compare actual vs planned progress" },
    ];
  }
  if (c.includes("budget") || c.includes("risk")) {
    return [
      { label: "Karnataka delay analysis", prompt: "Why is Karnataka Solar delayed?" },
      { label: "Approval bottlenecks", prompt: "What approvals are blocking progress?" },
      { label: "Progress comparison", prompt: "Compare actual vs planned progress" },
    ];
  }
  if (c.includes("approval") || c.includes("blocking")) {
    return [
      { label: "Budget risk projects", prompt: "Show budget risk projects" },
      { label: "Karnataka delay factors", prompt: "Why is Karnataka Solar delayed?" },
      { label: "Progress vs plan", prompt: "Compare actual vs planned progress" },
    ];
  }
  if (c.includes("progress") || c.includes("compare")) {
    return [
      { label: "Karnataka delay", prompt: "Why is Karnataka Solar delayed?" },
      { label: "Budget risks", prompt: "Show budget risk projects" },
      { label: "Blocking approvals", prompt: "What approvals are blocking progress?" },
    ];
  }
  return [
    { label: "Karnataka delay", prompt: "Why is Karnataka Solar delayed?" },
    { label: "Budget risk", prompt: "Show budget risk projects" },
    { label: "Approvals", prompt: "What approvals are blocking progress?" },
    { label: "Progress", prompt: "Compare actual vs planned progress" },
  ];
}

/* ── Rotating placeholders ── */
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const PLACEHOLDERS_RAW = [
  'Ask about projects, risks, budgets...',
  'Why is Karnataka Solar delayed?',
  'Show budget risk projects',
  'What approvals are blocking progress?',
  'Compare actual vs planned progress',
];

const CXO_PLACEHOLDERS_RAW = [
  'Ask about projects, risks, budgets...',
  'Why is Karnataka Solar delayed?',
  'Show budget risk projects',
  'What approvals are blocking progress?',
  'Compare actual vs planned progress',
];

const PLACEHOLDERS = shuffleArray(PLACEHOLDERS_RAW);
const CXO_PLACEHOLDERS = shuffleArray(CXO_PLACEHOLDERS_RAW);

/* ── State-specific placeholder suggestions ── */
const STATE_PLACEHOLDERS: Record<string, string[]> = {
  karnataka: [
    'Why is Karnataka Solar delayed?',
    'Show budget risk projects',
    'What approvals are blocking progress?',
    'Compare actual vs planned progress',
  ],
  gujarat: [
    'Show budget risk projects',
    'What approvals are blocking progress?',
    'Compare actual vs planned progress',
    'Why is Karnataka Solar delayed?',
  ],
  rajasthan: [
    'Compare actual vs planned progress',
    'Show budget risk projects',
    'What approvals are blocking progress?',
    'Why is Karnataka Solar delayed?',
  ],
  "tamil nadu": [
    'Show budget risk projects',
    'What approvals are blocking progress?',
    'Compare actual vs planned progress',
    'Why is Karnataka Solar delayed?',
  ],
};

/* ── Reasoning effort options ── */
const REASONING_LEVELS = [
  { id: "high", label: "High", desc: "Deep analysis, slower", color: "#A78BFA" },
  { id: "default", label: "Default", desc: "Balanced speed & depth", color: "#3B82F6" },
  { id: "low", label: "Low", desc: "Fast, concise answers", color: "#10B981" },
];

/* ── Context page labels ── */
const MODULE_CONTEXT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  "ai-lab": "AI Lab",
  alerts: "Alerts",
  copilot: "Adani Intelligence",
};

/* ═══════════════════════════════════════════════════ */

interface CopilotPanelProps {
  collapsed: boolean;
  onCollapsedChange: (c: boolean) => void;
  activeModule: ModuleId;
  persona: Persona;
  selectedProjectId: string | null;
  selectedAlertId: string | null;
  selectedMapState?: string | null;
  selectedKpiLabel?: string | null;
  onNavigateToThreads?: () => void;
  noBorderRadius?: boolean;
}

export function CopilotPanel({
  collapsed, onCollapsedChange,
  activeModule, persona,
  selectedProjectId, selectedAlertId,
  selectedMapState,
  selectedKpiLabel,
  onNavigateToThreads,
  noBorderRadius,
}: CopilotPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [reasoningLevel, setReasoningLevel] = useState("default");
  const [showReasoningDropdown, setShowReasoningDropdown] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [contextAware, setContextAware] = useState(true);
  const [textFocused, setTextFocused] = useState(false);
  const [textHovered, setTextHovered] = useState(false);
  const [showAtMention, setShowAtMention] = useState(false);
  const [atMentionFilter, setAtMentionFilter] = useState("");
  const [typingText, setTypingText] = useState("");
  const [isTypewriterActive, setIsTypewriterActive] = useState(false);
  const atMentionRef = useRef<HTMLDivElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const reasoningDropdownRef = useRef<HTMLDivElement>(null);
  const typewriterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isCXO = persona === "cxo";
  const activePlaceholders = useMemo(() => {
    // If a KPI is selected, show KPI-specific placeholders
    if (selectedKpiLabel) {
      return [
        `What's driving the ${selectedKpiLabel} trend?`,
        `Compare ${selectedKpiLabel} across all projects...`,
        `Simulate improvement for ${selectedKpiLabel}...`,
        `What actions can improve ${selectedKpiLabel}?`,
      ];
    }
    // If a map state is selected, mix in state-specific placeholders
    if (selectedMapState) {
      const stateKey = selectedMapState.toLowerCase();
      const statePhs = STATE_PLACEHOLDERS[stateKey];
      if (statePhs && statePhs.length > 0) {
        const base = isCXO ? CXO_PLACEHOLDERS : PLACEHOLDERS;
        // Interleave: state-specific first, then base
        return shuffleArray([...statePhs, ...base.slice(0, 2)]);
      }
    }
    return isCXO ? CXO_PLACEHOLDERS : PLACEHOLDERS;
  }, [selectedMapState, selectedKpiLabel, isCXO]);

  // Context detection
  const project = selectedProjectId ? PROJECTS.find(p => p.id === selectedProjectId) : null;
  const alert = selectedAlertId ? (getPersonaAlerts(persona).find(a => a.id === selectedAlertId) || ALERTS.find(a => a.id === selectedAlertId)) : null;
  const contextLabel = project
    ? `${project.name}`
    : alert
      ? `${alert.title}`
      : selectedKpiLabel
        ? `${selectedKpiLabel}`
        : selectedMapState
          ? `${selectedMapState}`
          : MODULE_CONTEXT_LABELS[activeModule] || "Dashboard";

  // Context-aware quick actions
  const quickActions = useMemo<QuickAction[]>(() => {
    if (selectedKpiLabel) {
      return [
        { id: "kpi-explain", icon: TrendingUpIcon, label: `Explain ${selectedKpiLabel} trend`, subtitle: "AI trend analysis", color: "#3B82F6", prompt: `Explain the current trend for ${selectedKpiLabel} and what factors are driving it.` },
        { id: "kpi-drivers", icon: SpeedIcon, label: `What's driving ${selectedKpiLabel}?`, subtitle: "Root cause analysis", color: "#F59E0B", prompt: `What are the key drivers behind the current ${selectedKpiLabel} metric? Provide root cause analysis.` },
        { id: "kpi-simulate", icon: BoltIcon, label: `Simulate improvement scenarios`, subtitle: "What-if modeling", color: "#A78BFA", prompt: `Simulate improvement scenarios for ${selectedKpiLabel} across the portfolio.` },
        { id: "kpi-compare", icon: HubIcon, label: `Compare across projects`, subtitle: "Cross-project breakdown", color: "#10B981", prompt: `Compare ${selectedKpiLabel} across all active projects and identify outliers.` },
      ];
    }
    if (selectedMapState) {
      const stateActions = MAP_STATE_SUGGESTIONS[selectedMapState.toLowerCase()] || [];
      if (stateActions.length > 0) return stateActions;
    }
    if (activeModule === "projects") return PROJECTS_ACTIONS;
    if (activeModule === "ai-lab") return AILAB_ACTIONS;
    return isCXO ? CXO_DASHBOARD_ACTIONS : DASHBOARD_ACTIONS;
  }, [activeModule, selectedMapState, selectedKpiLabel, isCXO]);

  // Rotate placeholders
  useEffect(() => {
    const i = setInterval(() => {
      setPlaceholderIdx(prev => (prev + 1) % activePlaceholders.length);
    }, 10000);
    return () => clearInterval(i);
  }, [activePlaceholders.length]);

  // Close plus menu on outside click
  useEffect(() => {
    if (!showPlusMenu) return;
    const close = (e: MouseEvent) => { if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) setShowPlusMenu(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showPlusMenu]);

  // Close reasoning dropdown on outside click
  useEffect(() => {
    if (!showReasoningDropdown) return;
    const close = (e: MouseEvent) => { if (reasoningDropdownRef.current && !reasoningDropdownRef.current.contains(e.target as Node)) setShowReasoningDropdown(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showReasoningDropdown]);

  // Close @ mention popover on outside click
  useEffect(() => {
    if (!showAtMention) return;
    const close = (e: MouseEvent) => { if (atMentionRef.current && !atMentionRef.current.contains(e.target as Node)) setShowAtMention(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showAtMention]);

  // @ mention context items
  const atMentionItems = useMemo(() => {
    const items = [
      { id: "dashboard", label: "Dashboard", icon: DashboardIcon, type: "page" },
      { id: "projects", label: "Projects", icon: FolderIcon, type: "page" },
      { id: "ai-lab", label: "AI Lab", icon: CodeIcon, type: "page" },
      { id: "alerts", label: "Alerts", icon: DescriptionIcon, type: "page" },
      { id: "map", label: "Map View", icon: MapIcon, type: "page" },
      ...PROJECTS.map(p => ({ id: p.id, label: p.name, icon: FolderIcon, type: "project" as const })),
      { id: "sim-lab", label: "Simulation Lab", icon: CodeIcon, type: "context" },
    ];
    if (!atMentionFilter) return items;
    const f = atMentionFilter.toLowerCase();
    return items.filter(i => i.label.toLowerCase().includes(f));
  }, [atMentionFilter]);

  const handleAtMentionSelect = useCallback((item: { id: string; label: string }) => {
    // Remove the @ and any filter text, insert the mention
    const atIdx = inputValue.lastIndexOf("@");
    const before = atIdx >= 0 ? inputValue.substring(0, atIdx) : inputValue;
    setInputValue(`${before}@${item.label} `);
    setShowAtMention(false);
    setAtMentionFilter("");
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, [inputValue]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, typingText]);

  // Cleanup typewriter timeout on unmount
  useEffect(() => {
    return () => {
      if (typewriterTimeoutRef.current) {
        clearTimeout(typewriterTimeoutRef.current);
      }
    };
  }, []);

  const handleSend = useCallback(() => {
    const query = inputValue.trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date(),
      context: contextAware ? (contextLabel || undefined) : undefined,
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);
    setIsTypewriterActive(false);
    setTypingText("");

    // Find matching action to get example response
    const allActions = [...DASHBOARD_ACTIONS];
    const matchingAction = allActions.find(action =>
      action.prompt.toLowerCase() === query.toLowerCase()
    );
    const fullResponse = matchingAction?.example || getSimulatedResponse(query);

    // Thinking delay
    setTimeout(() => {
      setIsTyping(false);

      // Create message placeholder
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-resp`,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTypewriterActive(true);

      // Typewriter effect - type out response word by word
      const words = fullResponse.split(' ');
      let currentIndex = 0;

      const typeNextWord = () => {
        if (currentIndex < words.length) {
          const newText = words.slice(0, currentIndex + 1).join(' ');
          setTypingText(newText);
          setMessages(prev => {
            const updated = [...prev];
            const lastMsg = updated[updated.length - 1];
            if (lastMsg && lastMsg.role === "assistant") {
              lastMsg.content = newText;
            }
            return updated;
          });
          currentIndex++;
          typewriterTimeoutRef.current = setTimeout(typeNextWord, 15); // Fast typing speed
        } else {
          setIsTypewriterActive(false);
          setTypingText("");
        }
      };

      typeNextWord();
    }, 1200); // Thinking delay
  }, [inputValue, contextLabel, contextAware]);

  const handleQuickAction = useCallback((action: QuickAction) => {
    // Just populate the input field with the prompt
    setInputValue(action.prompt);
    // Focus the textarea
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, []);

  const currentPlaceholder = activePlaceholders[placeholderIdx % activePlaceholders.length];
  const currentReasoning = REASONING_LEVELS.find(r => r.id === reasoningLevel) || REASONING_LEVELS[1];

  if (collapsed) {
    return null;
  }

  return (
    <div
      className={`h-full flex flex-col ${noBorderRadius ? '' : 'rounded-xl'} border overflow-hidden`}
      style={{
        background: "var(--surface-panel)",
        borderColor: noBorderRadius ? "transparent" : "var(--el-border)",
        minWidth: "200px",
      }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center shrink-0"
        style={{ height: noBorderRadius ? "52px" : "36px", padding: noBorderRadius ? "0 16px" : "8px 16px", borderBottom: "1px solid var(--el-border)", gap: noBorderRadius ? "10px" : "5px" }}
      >
        <SmartToyIcon style={{ fontSize: 16, color: "#A78BFA" }} />
        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Adani Intelligence</span>
        
        <div className="flex-1" />

        <Tip label="Chat History" side="bottom">
        <button
          className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
          style={{ width: "24px", height: "24px" }}
          onClick={() => setShowHistory(!showHistory)}
        >
          <HistoryIcon style={{ fontSize: 16, color: showHistory ? "var(--foreground)" : "var(--muted-foreground)" }} />
        </button>
        </Tip>

        <Tip label="Open Threads Page" side="bottom">
        <button
          className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
          style={{ width: "24px", height: "24px" }}
          onClick={() => onNavigateToThreads?.()}
        >
          <OpenInFullIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
        </button>
        </Tip>

        <Tip label="Collapse panel" side="bottom">
        <button
          className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
          style={{ width: "24px", height: "24px" }}
          onClick={() => onCollapsedChange(true)}
        >
          <LastPageIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
        </button>
        </Tip>
      </div>

      {/* ── History drawer ── */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="shrink-0 overflow-hidden"
            style={{ borderBottom: "1px solid var(--el-border)" }}
          >
            <div style={{ padding: "6px", maxHeight: "180px", overflowY: "auto", background: "var(--el-inner)" }}>
              <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--el-text-tertiary)", padding: "2px 4px 4px" }}>
                Recent Threads
              </div>
              {MOCK_HISTORY.map(thread => (
                <button
                  key={thread.id}
                  className="w-full text-left rounded-md transition-colors hover:bg-accent"
                  style={{ padding: "4px 6px", marginBottom: "1px" }}
                  onClick={() => setShowHistory(false)}
                >
                  <div className="flex items-center" style={{ gap: "4px" }}>
                    <span className="truncate" style={{ fontSize: "9px", fontWeight: 500, color: "var(--foreground)", flex: 1 }}>
                      {thread.title}
                    </span>
                    <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)", flexShrink: 0 }}>
                      {thread.timestamp}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {/* View All Threads — always visible outside scroll */}
            <div style={{ padding: "0 6px 6px", background: "var(--el-inner)" }}>
              <button
                className="w-full flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                style={{ padding: "5px 6px", gap: "4px"}}
                onClick={() => { setShowHistory(false); onNavigateToThreads?.(); }}
              >
                <OpenInFullIcon style={{ fontSize: 9, color: "#A78BFA" }} />
                <span style={{ fontSize: "9px", fontWeight: 600, color: "#A78BFA" }}>View All Threads</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Messages area ── */}
      <div className="flex-1 min-h-0 overflow-y-auto" style={{ padding: "12px" }}>
        {messages.length === 0 ? (
          /* ── Empty state with quick actions ── */
          <div className="flex flex-col h-full">

            {/* Quick Start divider */}
            <div className="flex items-center justify-center" style={{ padding: "2px 2px 12px", gap: "5px" }}>

              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--el-text-tertiary)" }}>
                Quick Start Templates
              </span>

            </div>

            {/* 2-column grid of compact quick actions */}
            <div
              className="grid"
              style={{ gridTemplateColumns: "1fr 1fr", gap: "8px" }}
            >
              {quickActions.map(action => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    className="text-left rounded-md border transition-all hover:brightness-110 flex items-start"
                    style={{
                      padding: "8px 8px",
                      gap: "6px",
                      background: "var(--el-inner)",
                      borderColor: "var(--border)",
                      cursor: "pointer",
                      minWidth: 0,
                    }}
                    onClick={() => handleQuickAction(action)}
                  >
                    <Icon style={{ fontSize: 12, color: action.color, flexShrink: 0, marginTop: "1px" }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.2, marginBottom: "3px" }}>
                        {action.category}
                      </div>
                      <div style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.3 }}>
                        {action.prompt}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* ── Chat messages ── */
          <div className="flex flex-col" style={{ gap: "6px" }}>
            {messages.map((msg, msgIdx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 2, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {msg.context && msg.role === "user" && (
                  <div className="flex items-center" style={{ gap: "3px", marginBottom: "2px" }}>
                    <LinkIcon style={{ fontSize: 7, color: "#0B74B0" }} />
                    <span style={{ fontSize: "9px", color: "#0B74B0" }}>{msg.context}</span>
                  </div>
                )}
                <div
                  className="rounded-lg"
                  style={{
                    padding: "6px 8px",
                    maxWidth: "92%",
                    background: msg.role === "assistant" ? "linear-gradient(135deg, #0B74B008, #75479C08, #BD386108)" : "var(--el-inner)",
                    border: `1px solid ${msg.role === "assistant" ? "#75479C20" : "var(--border)"}`,
                  }}
                >
                  <div style={{ fontSize: "10px", color: "var(--foreground)", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                    {msg.role === "assistant" ? <FormattedMessage content={msg.content} /> : msg.content}
                  </div>
                </div>
                <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)", marginTop: "1px", padding: "0 3px" }}>
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </motion.div>
            ))}

            {/* Context-aware follow-up suggestions */}
            {!isTyping && !isTypewriterActive && messages.length > 0 && messages[messages.length - 1].role === "assistant" && (() => {
              const suggestions = getFollowUpSuggestions(messages[messages.length - 1].content);
              return (
                <div className="flex flex-col items-start" style={{ gap: "3px", marginTop: "2px", marginBottom: "2px" }}>
                  {suggestions.map((s, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1], delay: 0.06 * i }}
                      className="inline-flex items-center rounded-full transition-all hover:brightness-125"
                      style={{
                        gap: "4px", padding: "3px 8px", fontSize: "9px", fontWeight: 500,
                        color: "var(--foreground)", background: "rgba(167,139,250,0.10)",
                        border: "1px solid rgba(167,139,250,0.25)", cursor: "pointer",
                        maxWidth: "92%", textAlign: "left",
                      }}
                      onClick={() => {
                        setInputValue(s.prompt);
                        setTimeout(() => textareaRef.current?.focus(), 50);
                      }}
                    >
                      <AutoAwesomeIcon style={{ fontSize: 8, color: "#A78BFA", flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}</span>
                    </motion.button>
                  ))}
                </div>
              );
            })()}

            {/* Typing indicator */}
            {(isTyping || isTypewriterActive) && (
              <div className="flex items-start">
                <div
                  className="rounded-lg flex items-center"
                  style={{ padding: "8px 12px", background: "var(--el-inner)", border: "1px solid var(--border)", gap: "4px" }}
                >
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }} style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#A78BFA" }} />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut", delay: 0.2 }} style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#A78BFA" }} />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut", delay: 0.4 }} style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#A78BFA" }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ── Input area ── */}
      <div className="shrink-0" style={{ borderTop: "1px solid var(--el-border)", padding: "6px" }}>
        {/* Textarea with animated border */}
        <div
          className="relative"
          style={{ borderRadius: "8px", padding: "1px" }}
          onMouseEnter={() => setTextHovered(true)}
          onMouseLeave={() => setTextHovered(false)}
        >
          {/* Animated conic gradient border */}
          <div
            className="absolute inset-0 rounded-[8px] transition-opacity duration-300"
            style={{
              opacity: textHovered || textFocused ? 1 : 0,
              background: textFocused
                ? "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 33%, #BD3861 66%, #0B74B0 100%)"
                : "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)",
              animation: textHovered || textFocused ? "simBorderSpin 3.5s linear infinite" : "none",
              filter: "blur(0.5px)",
            }}
          />
          {/* Glow */}
          <div
            className="absolute inset-[-2px] rounded-[10px] transition-opacity duration-300"
            style={{
              opacity: textHovered && !textFocused ? 0.4 : 0,
              background: "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)",
              animation: textHovered && !textFocused ? "simBorderSpin 3.5s linear infinite" : "none",
              filter: "blur(6px)",
            }}
          />

          {/* @ Mention Popover — rendered outside overflow:hidden container */}
          <AnimatePresence>
            {showAtMention && atMentionItems.length > 0 && (
              <motion.div
                ref={atMentionRef}
                initial={{ opacity: 0, y: 3, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 3, scale: 0.97 }}
                transition={{ duration: 0.12 }}
                className="absolute left-2 right-2 rounded-lg"
                style={{ bottom: "100%", marginBottom: "4px", background: "var(--popover)", border: "1px solid var(--border)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", zIndex: 70, maxHeight: "220px", overflowY: "auto" }}
              >
                {["page", "project", "context"].map(type => {
                  const items = atMentionItems.filter(i => i.type === type);
                  if (items.length === 0) return null;
                  const typeLabels: Record<string, string> = { page: "Pages", project: "Projects", context: "Context Items" };
                  return (
                    <div key={type}>
                      <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--el-text-tertiary)", padding: "6px 10px 3px" }}>
                        {typeLabels[type] || type}
                      </div>
                      {items.map(item => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                            style={{ padding: "6px 10px", gap: "8px" }}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleAtMentionSelect(item);
                            }}
                          >
                            <Icon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className="relative rounded-[7px] overflow-hidden"
            style={{ background: "var(--surface-panel)", border: "1px solid var(--border)" }}
          >
            <div className="relative" style={{ minHeight: "88px", maxHeight: "140px" }}>
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  // Detect @ mentions
                  const lastAtIdx = val.lastIndexOf("@");
                  if (lastAtIdx >= 0) {
                    const afterAt = val.substring(lastAtIdx + 1);
                    // Only show if @ is at end or followed by filter text (no space yet)
                    if (!afterAt.includes(" ") && !afterAt.includes("\n")) {
                      setShowAtMention(true);
                      setAtMentionFilter(afterAt);
                    } else {
                      setShowAtMention(false);
                      setAtMentionFilter("");
                    }
                  } else {
                    setShowAtMention(false);
                    setAtMentionFilter("");
                  }
                }}
                onFocus={() => setTextFocused(true)}
                onBlur={() => setTimeout(() => { setTextFocused(false); }, 150)}
                className="w-full bg-transparent text-foreground outline-none resize-none"
                style={{ fontSize: "10px", lineHeight: "1.5", padding: "10px 10px", minHeight: "88px", maxHeight: "140px", overflowWrap: "break-word", wordBreak: "break-word" }}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && showAtMention) {
                    e.preventDefault();
                    setShowAtMention(false);
                    setAtMentionFilter("");
                    return;
                  }
                  if (e.key === "Enter" && !e.shiftKey && inputValue.trim()) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              {!inputValue && (
                <div className="absolute inset-0 flex items-start pointer-events-none" style={{ padding: "11px 10px", overflow: "hidden"}}>
                  <div className="flex items-start" style={{ gap: "4px", maxWidth: "100%", overflow: "hidden" }}>
                    <AutoAwesomeIcon style={{ fontSize: 9, color: "var(--muted-foreground)", flexShrink: 0, marginTop: "2px" }} />
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={`ph-${placeholderIdx}`}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        style={{
                          fontSize: "10px",
                          backgroundImage: "var(--sim-placeholder-gradient)",
                          backgroundSize: "300% 100%",
                          backgroundPosition: "100% 0",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                          animation: "simPlaceholderSweep 1.6s ease-out forwards",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          lineHeight: 1.4,
                          minWidth: 0,
                          wordBreak: "break-word",
                        }}
                      >
                        {currentPlaceholder}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Bottom toolbar bar (separate from textbox, matching Cursor/Copilot tray) ── */}
        <div
          className="flex items-center"
          style={{ padding: "5px 2px 0", gap: "12px" }}
        >
          {/* Left-aligned action buttons group */}
          <div className="flex items-center" style={{ gap: "12px", minWidth: 0 }}>
            {/* + button with flyout menu */}
            <div ref={plusMenuRef} className="relative shrink-0">
              <Tip label="Options" side="top">
              <button
                className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                style={{ width: "22px", height: "22px" }}
                onClick={() => setShowPlusMenu(!showPlusMenu)}
              >
                <AddIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
              </button>
              </Tip>

              <AnimatePresence>
                {showPlusMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 3, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 3, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full left-0 mb-2 rounded-lg overflow-hidden"
                    style={{ background: "var(--popover)", border: "1px solid var(--border)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", minWidth: "210px", zIndex: 50 }}
                  >
                    {/* Add photos & files */}
                    <div style={{ padding: "4px 4px", borderBottom: "1px solid var(--border)" }}>
                      <button
                        className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                        style={{ padding: "7px 10px", gap: "10px" }}
                        onClick={() => setShowPlusMenu(false)}
                      >
                        <AttachFileIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>Add photos & files</span>
                      </button>
                    </div>
                    {/* Toggles */}
                    <div style={{ padding: "4px 4px", borderBottom: "1px solid var(--border)" }}>
                      <button
                        className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                        style={{ padding: "7px 10px", gap: "10px" }}
                        onClick={() => { setContextAware(prev => !prev); setShowPlusMenu(false); }}
                      >
                        <AutoAwesomeIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Include project context</span>
                        {contextAware
                          ? <ToggleOnIcon style={{ fontSize: 22, color: "#A78BFA" }} />
                          : <ToggleOffIcon style={{ fontSize: 22, color: "var(--muted-foreground)" }} />
                        }
                      </button>
                      <button
                        className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                        style={{ padding: "7px 10px", gap: "10px" }}
                        onClick={() => setShowPlusMenu(false)}
                      >
                        <TuneIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Plan mode</span>
                        <ToggleOffIcon style={{ fontSize: 22, color: "var(--muted-foreground)" }} />
                      </button>
                    </div>
                    {/* Submenus */}
                    <div style={{ padding: "4px 4px" }}>
                      <button
                        className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                        style={{ padding: "7px 10px", gap: "10px" }}
                        onClick={() => setShowPlusMenu(false)}
                      >
                        <HubIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Data connectors</span>
                        <ChevronRightIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Reasoning effort dropdown chip */}
            <div ref={reasoningDropdownRef} className="relative shrink-0">
              <Tip label="Reasoning effort" side="top">
              <button
                className="flex items-center rounded transition-colors hover:bg-accent"
                style={{ padding: "2px 6px", gap: "3px", height: "22px", whiteSpace: "nowrap" }}
                onClick={() => setShowReasoningDropdown(!showReasoningDropdown)}
              >
                <Brain size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--muted-foreground)" }}>{currentReasoning.label}</span>
                <KeyboardArrowDownIcon style={{ fontSize: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
              </button>
              </Tip>
              <AnimatePresence>
                {showReasoningDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.12 }}
                    className="absolute bottom-full left-0 mb-1 rounded-lg overflow-hidden"
                    style={{ background: "var(--popover)", border: "1px solid var(--border)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", minWidth: "190px", zIndex: 60, padding: "4px" }}
                  >
                    <div style={{ padding: "0px 8px 4px", borderBottom: "1px solid var(--border)", marginBottom: "4px" }}>
                      <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)", letterSpacing: "0.03em" }}>Reasoning Effort</span>
                    </div>
                    {REASONING_LEVELS.map(level => (
                      <button
                        key={level.id}
                        className={`w-full flex items-center rounded-md transition-colors ${reasoningLevel === level.id ? "bg-accent" : "hover:bg-accent"}`}
                        style={{ padding: "6px 8px", gap: "8px" }}
                        onClick={() => { setReasoningLevel(level.id); setShowReasoningDropdown(false); }}
                      >
                        <div className="flex flex-col items-start" style={{ gap: "1px", flex: 1, minWidth: 0 }}>
                          <span style={{ fontSize: "10px", fontWeight: reasoningLevel === level.id ? 600 : 500, color: "var(--foreground)" }}>{level.label}</span>
                          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{level.desc}</span>
                        </div>
                        {reasoningLevel === level.id && (
                          <span style={{ fontSize: "11px", fontWeight: 600, color: level.color, marginLeft: "auto", flexShrink: 0 }}>✓</span>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Context-aware chip with × dismiss, or muted re-enable button */}
            {contextAware ? (
              <div
                className="flex items-center rounded-full shrink-0"
                style={{
                  padding: "2px 4px 2px 6px",
                  gap: "3px",
                  height: "22px",
                  background: "linear-gradient(135deg, rgba(11,116,176,0.12), rgba(117,71,156,0.10))",
                  border: "1px solid rgba(11,116,176,0.35)",
                  whiteSpace: "nowrap",
                }}
              >
                <NearMeIcon style={{ fontSize: 10, color: "#0B74B0", flexShrink: 0, transform: "scaleX(-1)" }} />
                <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)" }}>
                  {contextLabel}
                </span>
                <Tip label="Remove context" side="top">
                <button
                  className="flex items-center justify-center rounded-full transition-colors"
                  style={{ width: "14px", height: "14px", cursor: "pointer", flexShrink: 0, background: "rgba(11,116,176,0.15)" }}
                  onClick={() => setContextAware(false)}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(11,116,176,0.30)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(11,116,176,0.15)"; }}
                >
                  <CloseIcon style={{ fontSize: 9, color: "#0B74B0" }} />
                </button>
                </Tip>
              </div>
            ) : (
              <Tip label="Enable context awareness" side="top">
              <button
                className="flex items-center rounded-full transition-colors hover:bg-accent shrink-0"
                style={{
                  padding: "2px 8px 2px 6px",
                  gap: "4px",
                  height: "22px",
                  border: "1px solid var(--border)",
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
                onClick={() => setContextAware(true)}
              >
                <NearMeIcon style={{ fontSize: 10, color: "var(--muted-foreground)", flexShrink: 0, transform: "scaleX(-1)" }} />
                <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--muted-foreground)" }}>
                  Context off
                </span>
              </button>
              </Tip>
            )}
          </div>

          {/* Spacer pushes send button to the right */}
          <div className="flex-1" />

          {/* Send button — circular */}
          <Tip label="Send message" side="top">
          <button
            className="flex items-center justify-center shrink-0 rounded-full transition-all"
            style={{
              width: "26px",
              height: "26px",
              background: inputValue.trim() ? "var(--foreground)" : "var(--el-text-tertiary)",
              opacity: inputValue.trim() ? 1 : 0.3,
              color: "var(--background)",
            }}
            disabled={!inputValue.trim() || isTyping}
            onClick={handleSend}
          >
            <ArrowUpwardIcon style={{ fontSize: 14 }} />
          </button>
          </Tip>
        </div>
      </div>

      {/* CSS keyframes */}
      <style>{`
        @property --sim-border-angle {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }
        @keyframes simBorderSpin {
          to { --sim-border-angle: 360deg; }
        }
        @keyframes simPlaceholderSweep {
          0%   { background-position: 100% 0; }
          100% { background-position: 0% 0; }
        }
      `}</style>
    </div>
  );
}