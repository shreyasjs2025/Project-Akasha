import { useState, useEffect, useRef, useCallback, useMemo, Fragment } from "react";
import { motion, AnimatePresence } from "motion/react";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { Brain } from "lucide-react";
import BoltIcon from "@mui/icons-material/Bolt";
import AddIcon from "@mui/icons-material/Add";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import NearMeIcon from "@mui/icons-material/NearMe";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import ShareIcon from "@mui/icons-material/Share";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import TuneIcon from "@mui/icons-material/Tune";
import SpeedIcon from "@mui/icons-material/Speed";
import HubIcon from "@mui/icons-material/Hub";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { type Persona } from "../data";
import { Tip } from "../ui/tip";
import { useIsMobile, useIsTablet } from "../useMediaQuery";
import MenuIcon from "@mui/icons-material/Menu";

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

/* ── Quick actions ── */
interface QuickAction { id: string; label: string; subtitle: string; color: string; icon: React.ElementType; prompt: string; category: string; example?: string; }


const ACTIONS: QuickAction[] = [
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
    icon: WarningAmberIcon,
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

const CXO_ACTIONS: QuickAction[] = ACTIONS;

/* ── History threads ── */
interface HistoryThread { id: string; title: string; preview: string; timestamp: string; dateGroup: string; messages: number; }
const MOCK_THREADS: HistoryThread[] = [
  { id: "h1", title: "Karnataka Solar Delay Analysis", preview: "Analyzed delay factors for Karnataka Solar 600MW including schedule impact, logistics bottleneck, and transmission dependency.", timestamp: "10:42 AM", dateGroup: "Today", messages: 3 },
  { id: "h2", title: "Budget Risk Assessment", preview: "Reviewed budget risk across portfolio: Karnataka showing +8.2% variance, 68% CAPEX utilized, 3 critical POs pending.", timestamp: "09:15 AM", dateGroup: "Today", messages: 4 },
  { id: "h3", title: "Approval Bottlenecks Review", preview: "Identified current approval bottlenecks: 2 PO amendments, 1 O&M agreement, 1 supplier switch pending.", timestamp: "4:30 PM", dateGroup: "Yesterday", messages: 5 },
  { id: "h4", title: "Progress Comparison Analysis", preview: "Compared actual vs planned progress: 87% actual vs 92% planned, Rajasthan top performer, Karnataka needs attention.", timestamp: "2:10 PM", dateGroup: "Yesterday", messages: 4 },
];

/* ── Simulated responses ── */
const SIMULATED_RESPONSES: Record<string, string> = {
  "delay": "**Analysis of Karnataka Solar 600MW delay factors:**\n\n**Insight: Schedule Impact**\n• Value: 15% behind baseline\n• Source: Primavera P6\n• Details: Foundation phase showing 12% slippage, contributing to overall delay\n\n**Insight: Logistics Bottleneck**\n• Value: Module Batch-9 delayed 15 days\n• Source: Logistics Tracker\n• Details: Vendor SolarTech Industries non-responsive on dispatch timeline\n\n**Insight: Transmission Dependency**\n• Value: Bay-B equipment postponed to May 15\n• Source: Transmission Connectivity\n• Details: Equipment delivery delay impacts grid connection readiness\n\n**Recommendation:** Immediate actions: (1) Escalate vendor issue to procurement head, (2) Parallel track Bay-A commissioning, (3) Expedite remaining foundation work with additional resources.",
  "budget": "**Budget risk analysis across portfolio:**\n\n**Insight: High Risk Projects**\n• Value: 1 project identified\n• Source: SAP Finance\n• Details: Karnataka Solar 600MW showing +8.2% budget variance\n\n**Insight: Portfolio Budget Health**\n• Value: 68% CAPEX utilized\n• Source: SAP Finance\n• Details: INR 12,450 Cr utilized of INR 18,300 Cr total allocation\n\n**Insight: Pending Approvals**\n• Value: 3 critical POs\n• Source: SAP Ariba\n• Details: Total value INR 472 Cr awaiting approval, causing procurement delays\n\n**Recommendation:** Priority action: Expedite CFO approval for PO-2024-4567 (INR 145 Cr inverter upgrade) to prevent Karnataka project schedule impact.",
  "approval": "**Current approval bottlenecks identified:**\n\n**Insight: Finance Approvals**\n• Value: 2 PO amendments pending\n• Source: SAP Ariba\n• Details: PO-2024-4567 (72 hrs) and Budget reallocation (48 hrs)\n\n**Insight: Contract Reviews**\n• Value: 1 O&M agreement\n• Source: Legal & Commercial\n• Details: 96 hours pending, INR 32 Cr contract extension\n\n**Insight: Vendor Changes**\n• Value: 1 supplier switch\n• Source: Procurement\n• Details: Gujarat project module supplier, 24 hrs pending\n\n**Recommendation:** Escalate to CFO desk for immediate review of high-value PO amendments blocking critical path activities.",
  "progress": "**Portfolio progress analysis:**\n\n**Insight: Overall Progress**\n• Value: 87% actual vs 92% planned\n• Source: Primavera P6\n• Details: Portfolio running 5% behind baseline across all projects\n\n**Insight: Top Performer**\n• Value: Rajasthan Solar 500MW\n• Source: Digital DPR\n• Details: 92% complete, only 3% variance from planned schedule\n\n**Insight: Attention Required**\n• Value: Karnataka Solar 600MW\n• Source: Multiple Systems\n• Details: 65% complete vs 80% planned - highest variance in portfolio\n\n**Recommendation:** Focus resources on Karnataka project to recover schedule. Consider reallocating teams from Rajasthan project which is ahead of schedule.",
  "default": "AI Insight Assistant ready. Ask questions about projects, risks, budgets, or schedules.",
};

function getResponse(query: string): string {
  const l = query.toLowerCase();
  if (l.includes("delay") || l.includes("karnataka") || l.includes("why") || l.includes("late")) return SIMULATED_RESPONSES.delay;
  if (l.includes("budget") || l.includes("cost") || l.includes("capex") || l.includes("risk")) return SIMULATED_RESPONSES.budget;
  if (l.includes("approval") || l.includes("blocking") || l.includes("bottleneck") || l.includes("pending")) return SIMULATED_RESPONSES.approval;
  if (l.includes("progress") || l.includes("compare") || l.includes("actual") || l.includes("planned")) return SIMULATED_RESPONSES.progress;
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

/* ── Models ── */
const MODELS = [
  { id: "gpt4", label: "GPT-4 Turbo", desc: "Best reasoning" },
  { id: "codex", label: "Codex Analysis", desc: "Code & data" },
  { id: "pmag-v2", label: "PMAG-v2", desc: "Domain-tuned" },
];

const REASONING_LEVELS = [
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
];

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

interface ChatMsg { id: string; role: "user" | "assistant"; content: string; ts: Date; }

/* ═══════════════════════════════════════════════════════════════ */
/* Full-screen Copilot Page                                        */
/* ═══════════════════════════════════════════════════════════════ */
export function CopilotFullPage({ persona }: { persona: Persona }) {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const [mobileThreadsOpen, setMobileThreadsOpen] = useState(false);
  const isCXO = persona === "cxo";
  const quickActions = isCXO ? CXO_ACTIONS : ACTIONS;
  const activePlaceholders = isCXO ? CXO_PLACEHOLDERS : PLACEHOLDERS;

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typingText, setTypingText] = useState("");
  const [isTypewriterActive, setIsTypewriterActive] = useState(false);
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState("gpt4");
  const [showModelDrop, setShowModelDrop] = useState(false);
  const [reasoningLevel, setReasoningLevel] = useState("high");
  const [showReasoningDrop, setShowReasoningDrop] = useState(false);
  const [textFocused, setTextFocused] = useState(false);
  const [textHovered, setTextHovered] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [contextAware, setContextAware] = useState(true);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [threads, setThreads] = useState<HistoryThread[]>(MOCK_THREADS);
  const [renamingThreadId, setRenamingThreadId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; threadId: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const reasoningRef = useRef<HTMLDivElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const typewriterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping, typingText]);

  // Cleanup typewriter timeout on unmount
  useEffect(() => {
    return () => {
      if (typewriterTimeoutRef.current) {
        clearTimeout(typewriterTimeoutRef.current);
      }
    };
  }, []);

  // Rotate placeholders
  useEffect(() => {
    const i = setInterval(() => {
      setPlaceholderIdx(prev => (prev + 1) % activePlaceholders.length);
    }, 10000);
    return () => clearInterval(i);
  }, [activePlaceholders.length]);

  // Close dropdowns on outside click
  useEffect(() => {
    if (!showModelDrop) return;
    const close = (e: MouseEvent) => { if (modelRef.current && !modelRef.current.contains(e.target as Node)) setShowModelDrop(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showModelDrop]);

  useEffect(() => {
    if (!showReasoningDrop) return;
    const close = (e: MouseEvent) => { if (reasoningRef.current && !reasoningRef.current.contains(e.target as Node)) setShowReasoningDrop(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showReasoningDrop]);

  useEffect(() => {
    if (!showPlusMenu) return;
    const close = (e: MouseEvent) => { if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) setShowPlusMenu(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [showPlusMenu]);

  // Close context menu on outside click or Escape
  useEffect(() => {
    if (!contextMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) setContextMenu(null);
    };
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") setContextMenu(null); };
    const handleScroll = () => setContextMenu(null);
    window.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [contextMenu]);

  // Focus rename input when renaming
  useEffect(() => {
    if (renamingThreadId) {
      setTimeout(() => renameInputRef.current?.focus(), 50);
    }
  }, [renamingThreadId]);

  const handleSend = useCallback(() => {
    const q = inputValue.trim();
    if (!q) return;
    const userMsg: ChatMsg = { id: `m-${Date.now()}`, role: "user", content: q, ts: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);
    setIsTypewriterActive(false);
    setTypingText("");

    // Find matching action to get example response
    const matchingAction = ACTIONS.find(action =>
      action.prompt.toLowerCase() === q.toLowerCase()
    );
    const fullResponse = matchingAction?.example || getResponse(q);

    // Thinking delay
    setTimeout(() => {
      setIsTyping(false);

      // Create message placeholder
      const resp: ChatMsg = { id: `m-${Date.now()}-r`, role: "assistant", content: "", ts: new Date() };
      setMessages(prev => [...prev, resp]);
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
          typewriterTimeoutRef.current = setTimeout(typeNextWord, 15);
        } else {
          setIsTypewriterActive(false);
          setTypingText("");
        }
      };

      typeNextWord();
    }, 1200);
  }, [inputValue]);

  const handleQuickAction = useCallback((action: QuickAction) => {
    // Just populate the input field with the prompt
    setInputValue(action.prompt);
    // Focus the textarea
    setTimeout(() => textareaRef.current?.focus(), 50);
  }, []);

  /* ── Thread actions ── */
  const handleRenameThread = useCallback((threadId: string) => {
    const thread = threads.find(t => t.id === threadId);
    if (!thread) return;
    setRenamingThreadId(threadId);
    setRenameValue(thread.title);
  }, [threads]);

  const commitRename = useCallback(() => {
    if (renamingThreadId && renameValue.trim()) {
      setThreads(prev => prev.map(t => t.id === renamingThreadId ? { ...t, title: renameValue.trim() } : t));
    }
    setRenamingThreadId(null);
    setRenameValue("");
  }, [renamingThreadId, renameValue]);

  const handleDeleteThread = useCallback((threadId: string) => {
    setThreads(prev => prev.filter(t => t.id !== threadId));
    if (selectedThread === threadId) {
      setSelectedThread(null);
      setMessages([]);
    }
  }, [selectedThread]);

  const handleShareThread = useCallback((_threadId: string) => {
    // Mock: copy link to clipboard
    navigator.clipboard?.writeText(`https://pmag.adani.com/threads/${_threadId}`);
  }, []);

  const handleExportThread = useCallback((threadId: string) => {
    const thread = threads.find(t => t.id === threadId);
    if (!thread) return;
    // Mock: download as text
    const blob = new Blob([`Thread: ${thread.title}\n\n${thread.preview}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${thread.title.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [threads]);

  const currentModel = MODELS.find(m => m.id === selectedModel) || MODELS[0];
  const currentPlaceholder = activePlaceholders[placeholderIdx % activePlaceholders.length];

  /* ── Group threads by date ── */
  const filteredThreads = useMemo(() => {
    if (!searchQuery.trim()) return threads;
    const q = searchQuery.toLowerCase();
    return threads.filter(t => t.title.toLowerCase().includes(q) || t.preview.toLowerCase().includes(q));
  }, [threads, searchQuery]);

  const groupedThreads = useMemo(() => {
    const groups: { label: string; threads: HistoryThread[] }[] = [];
    let currentGroup: string | null = null;
    for (const thread of filteredThreads) {
      if (thread.dateGroup !== currentGroup) {
        currentGroup = thread.dateGroup;
        groups.push({ label: thread.dateGroup, threads: [thread] });
      } else {
        groups[groups.length - 1].threads.push(thread);
      }
    }
    return groups;
  }, [filteredThreads]);

  return (
    <div style={{ display: "flex", height: "100%", minHeight: 0, background: "var(--el-chrome)", position: "relative" }}>
      {/* ── Mobile thread toggle button ── */}
      {isMobile && (
        <button
          onClick={() => setMobileThreadsOpen(!mobileThreadsOpen)}
          style={{
            position: "absolute", top: "10px", left: "10px", zIndex: 20,
            width: "36px", height: "36px", borderRadius: "8px",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          }}
        >
          <MenuIcon style={{ fontSize: 18, color: "var(--foreground)" }} />
        </button>
      )}

      {/* ── Left: Thread history sidebar (overlay on mobile) ── */}
      {(!isMobile || mobileThreadsOpen) && (
      <>
      {isMobile && mobileThreadsOpen && (
        <div
          onClick={() => setMobileThreadsOpen(false)}
          style={{ position: "absolute", inset: 0, zIndex: 14, background: "rgba(0,0,0,0.4)" }}
        />
      )}
      <div className="shrink-0 flex flex-col" style={{ width: isMobile ? "280px" : isTablet ? "220px" : "260px", borderRight: "1px solid var(--border)", background: "var(--surface-panel)", ...(isMobile ? { position: "absolute", left: 0, top: 0, bottom: 0, zIndex: 15, boxShadow: "4px 0 20px rgba(0,0,0,0.3)" } : {}) }}>
        {/* Header */}
        <div className="flex items-center shrink-0" style={{ padding: "12px 14px", gap: "8px", borderBottom: "1px solid var(--border)" }}>
          <SmartToyIcon style={{ fontSize: 16, color: "#A78BFA" }} />
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Adani Intelligence</span>
          <div style={{ flex: 1 }} />
          <Tip label="New Thread" side="bottom">
          <button
            className="flex items-center justify-center rounded-md hover:bg-accent transition-colors"
            style={{ width: "24px", height: "24px" }}
            onClick={() => { setMessages([]); setSelectedThread(null); }}
          >
            <AddIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
          </button>
          </Tip>
        </div>

        {/* Search */}
        <div style={{ padding: "8px 10px" }}>
          <div className="flex items-center rounded-md" style={{ background: "var(--el-inner)", border: "1px solid var(--border)", padding: "4px 8px", gap: "6px" }}>
            <SearchIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
            <input
              type="text"
              placeholder="Search threads..."
              className="bg-transparent outline-none text-foreground flex-1"
              style={{ fontSize: "10px", border: "none" }}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Thread list with date groups and dividers */}
        <div className="flex-1 min-h-0 overflow-y-auto" style={{ padding: "0 6px 6px" }}>
          {groupedThreads.map((group, gi) => (
            <div key={group.label}>
              {/* Date group header with divider */}
              <div className="flex items-center" style={{ padding: gi === 0 ? "4px 8px 6px" : "10px 8px 6px", gap: "8px" }}>
                <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--el-text-tertiary)", whiteSpace: "nowrap" }}>
                  {group.label}
                </span>
                <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
              </div>

              {/* Threads in this group */}
              {group.threads.map((thread, ti) => {
                const isActive = selectedThread === thread.id;
                const isRenaming = renamingThreadId === thread.id;

                return (
                  <div key={thread.id}>
                    {/* Divider between threads within same group */}
                    {ti > 0 && (
                      <div style={{ height: "1px", background: "var(--border)", margin: "1px 8px", opacity: 0.5 }} />
                    )}
                    <div
                      className="group w-full text-left rounded-md transition-colors hover:bg-accent"
                      style={{ padding: "8px 8px", background: isActive ? "var(--accent)" : "transparent", cursor: "pointer" }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setContextMenu({ x: e.clientX, y: e.clientY, threadId: thread.id });
                      }}
                      onClick={() => {
                        if (isRenaming) return;
                        setSelectedThread(thread.id);
                        setMessages([
                          { id: `${thread.id}-u`, role: "user", content: thread.title, ts: new Date() },
                          { id: `${thread.id}-a`, role: "assistant", content: thread.preview, ts: new Date() },
                        ]);
                        if (isMobile) setMobileThreadsOpen(false);
                      }}
                    >
                      {/* Thread title row */}
                      <div className="flex items-center" style={{ gap: "4px", marginBottom: "2px" }}>
                        {isRenaming ? (
                          <input
                            ref={renameInputRef}
                            value={renameValue}
                            onChange={e => setRenameValue(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={e => {
                              if (e.key === "Enter") commitRename();
                              if (e.key === "Escape") { setRenamingThreadId(null); setRenameValue(""); }
                            }}
                            className="w-full bg-transparent outline-none text-foreground rounded"
                            style={{
                              fontSize: "10px", fontWeight: 600, border: "1px solid #A78BFA60",
                              padding: "1px 4px", background: "var(--el-inner)", flex: 1,
                            }}
                            onClick={e => e.stopPropagation()}
                          />
                        ) : (
                          <span className="truncate" style={{ fontSize: "10px", fontWeight: isActive ? 600 : 500, color: isActive ? "var(--foreground)" : "var(--el-text-secondary)", flex: 1 }}>
                            {thread.title}
                          </span>
                        )}
                      </div>

                      <div className="truncate" style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.4 }}>
                        {thread.preview}
                      </div>

                      {/* Bottom row: metadata + inline hover actions */}
                      <div className="flex items-center" style={{ gap: "4px", marginTop: "3px" }}>
                        <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>{thread.timestamp}</span>
                        <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>{thread.messages} msgs</span>
                        <div style={{ flex: 1 }} />
                        {!isRenaming && (
                          <div
                            className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ gap: "2px" }}
                            onClick={e => e.stopPropagation()}
                          >
                            <Tip label="Rename" side="top">
                              <button
                                className="flex items-center justify-center rounded transition-colors hover:bg-white/10"
                                style={{ width: "20px", height: "20px" }}
                                onClick={() => handleRenameThread(thread.id)}
                              >
                                <EditIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                              </button>
                            </Tip>
                            <Tip label="Share" side="top">
                              <button
                                className="flex items-center justify-center rounded transition-colors hover:bg-white/10"
                                style={{ width: "20px", height: "20px" }}
                                onClick={() => handleShareThread(thread.id)}
                              >
                                <ShareIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                              </button>
                            </Tip>
                            <Tip label="Export" side="top">
                              <button
                                className="flex items-center justify-center rounded transition-colors hover:bg-white/10"
                                style={{ width: "20px", height: "20px" }}
                                onClick={() => handleExportThread(thread.id)}
                              >
                                <FileDownloadIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                              </button>
                            </Tip>
                            <Tip label="Delete" side="top">
                              <button
                                className="flex items-center justify-center rounded transition-colors hover:bg-white/10"
                                style={{ width: "20px", height: "20px" }}
                                onClick={() => handleDeleteThread(thread.id)}
                              >
                                <DeleteOutlineIcon style={{ fontSize: 11, color: "#EF4444" }} />
                              </button>
                            </Tip>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {filteredThreads.length === 0 && searchQuery.trim() && (
            <div className="flex flex-col items-center justify-center" style={{ padding: "24px 12px" }}>
              <SearchIcon style={{ fontSize: 20, color: "var(--el-text-tertiary)", marginBottom: "8px" }} />
              <span style={{ fontSize: "10px", color: "var(--el-text-tertiary)" }}>No threads found</span>
            </div>
          )}
        </div>
      </div>
      </>
      )}

      {/* ── Right-click context menu (portal-style fixed) ── */}
      <AnimatePresence>
        {contextMenu && (() => {
          const ctxActions: { icon: React.ElementType; label: string; color?: string; action: () => void }[] = [
            { icon: EditIcon, label: "Rename", action: () => { handleRenameThread(contextMenu.threadId); setContextMenu(null); } },
            { icon: ShareIcon, label: "Share", action: () => { handleShareThread(contextMenu.threadId); setContextMenu(null); } },
            { icon: FileDownloadIcon, label: "Export", action: () => { handleExportThread(contextMenu.threadId); setContextMenu(null); } },
            { icon: DeleteOutlineIcon, label: "Delete", color: "#EF4444", action: () => { handleDeleteThread(contextMenu.threadId); setContextMenu(null); } },
          ];
          return (
            <motion.div
              ref={contextMenuRef}
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.12, ease: [0.25, 0.1, 0.25, 1] }}
              className="rounded-lg overflow-hidden"
              style={{
                position: "fixed",
                top: contextMenu.y,
                left: contextMenu.x,
                zIndex: 9999,
                background: "var(--popover)",
                border: "1px solid var(--border)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25), 0 4px 12px rgba(0,0,0,0.15)",
                minWidth: "160px",
                padding: "4px",
              }}
            >
              {ctxActions.map((item, i) => {
                const Icon = item.icon;
                const isDanger = item.label === "Delete";
                return (
                  <div key={item.label} style={{ display: "contents" }}>
                    {isDanger && <div style={{ height: "1px", background: "var(--border)", margin: "3px 6px" }} />}
                    <button
                      className="w-full flex items-center rounded-md transition-colors hover:bg-accent"
                      style={{ padding: "7px 10px", gap: "10px", cursor: "pointer", border: "none", background: "transparent" }}
                      onClick={item.action}
                    >
                      <Icon style={{ fontSize: 14, color: item.color || "var(--muted-foreground)" }} />
                      <span style={{ fontSize: "11px", fontWeight: 500, color: item.color || "var(--foreground)" }}>{item.label}</span>
                    </button>
                  </div>
                );
              })}
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* ── Right: Main chat area ── */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Chat header */}
        <div className="shrink-0 flex items-center" style={{ padding: isMobile ? "10px 14px 10px 52px" : isTablet ? "10px 16px" : "10px 20px", borderBottom: "1px solid var(--border)", gap: "8px" }}>
          <div className="flex items-center justify-center rounded-full" style={{ width: "24px", height: "24px", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)" }}>
            <SmartToyIcon style={{ fontSize: 12, color: "#fff" }} />
          </div>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>
            {selectedThread ? threads.find(t => t.id === selectedThread)?.title || "Adani Intelligence" : "Adani Intelligence"}
          </span>
          <div style={{ flex: 1 }} />
          {/* Thread action buttons — visible when a thread is selected */}
          {selectedThread && (
            <div className="flex items-center" style={{ gap: "2px" }}>
              <Tip label="Rename thread" side="bottom">
                <button
                  className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                  style={{ width: "28px", height: "28px", cursor: "pointer", border: "none", background: "transparent" }}
                  onClick={() => handleRenameThread(selectedThread)}
                >
                  <EditIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                </button>
              </Tip>
              <Tip label="Share thread" side="bottom">
                <button
                  className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                  style={{ width: "28px", height: "28px", cursor: "pointer", border: "none", background: "transparent" }}
                  onClick={() => handleShareThread(selectedThread)}
                >
                  <ShareIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                </button>
              </Tip>
              <Tip label="Export thread" side="bottom">
                <button
                  className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                  style={{ width: "28px", height: "28px", cursor: "pointer", border: "none", background: "transparent" }}
                  onClick={() => handleExportThread(selectedThread)}
                >
                  <FileDownloadIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                </button>
              </Tip>
              <Tip label="Delete thread" side="bottom">
                <button
                  className="flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                  style={{ width: "28px", height: "28px", cursor: "pointer", border: "none", background: "transparent" }}
                  onClick={() => handleDeleteThread(selectedThread)}
                >
                  <DeleteOutlineIcon style={{ fontSize: 14, color: "#EF4444" }} />
                </button>
              </Tip>
            </div>
          )}
        </div>

        {/* Messages area */}
        <div className="flex-1 min-h-0 overflow-y-auto" style={{ padding: "20px" }}>
          {messages.length === 0 ? (
            /* ── Empty state ── */
            <div className="flex flex-col items-center justify-center h-full" style={{ maxWidth: "680px", margin: "0 auto" }}>
              <div className="flex items-center justify-center rounded-full" style={{ width: "48px", height: "48px", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", opacity: 0.9, marginBottom: "16px" }}>
                <SmartToyIcon style={{ fontSize: 22, color: "#fff" }} />
              </div>
              <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--foreground)", marginBottom: "4px" }}>
                Adani Intelligence
              </div>
              <div style={{ fontSize: "11px", color: "var(--muted-foreground)", marginBottom: "20px", textAlign: "center", lineHeight: 1.5 }}>
                AI-powered project intelligence. Ask questions, run analyses, or select a quick action below.
              </div>

              {/* Quick Start label */}
              <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--el-text-tertiary)", marginBottom: "12px" }}>
                Quick Start Templates
              </div>

              {/* Quick actions grid */}
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : isTablet ? "repeat(2, 1fr)" : "repeat(3, 1fr)", gap: isTablet ? "10px" : "8px", width: "100%", maxWidth: "540px" }}>
                {quickActions.map(action => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      className="text-left rounded-lg border transition-all hover:brightness-110"
                      style={{ padding: isMobile ? "14px 16px" : isTablet ? "14px 14px" : "12px 14px", gap: "8px", display: "flex", alignItems: "flex-start", background: "var(--el-inner)", borderColor: "var(--border)", cursor: "pointer", minHeight: isMobile || isTablet ? "48px" : undefined }}
                      onClick={() => handleQuickAction(action)}
                    >
                      <Icon style={{ fontSize: 14, color: action.color, flexShrink: 0, marginTop: "1px" }} />
                      <div>
                        <div style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)", marginBottom: "3px" }}>{action.category}</div>
                        <div style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.3 }}>{action.prompt}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ── Chat messages ── */
            <div className="flex flex-col" style={{ gap: "12px", maxWidth: "720px", margin: "0 auto" }}>
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div style={{ maxWidth: "85%" }}>
                    {msg.role === "assistant" && (
                      <div className="flex items-center" style={{ gap: "6px", marginBottom: "4px" }}>
                        <div className="flex items-center justify-center rounded-full" style={{ width: "18px", height: "18px", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)" }}>
                          <SmartToyIcon style={{ fontSize: 9, color: "#fff" }} />
                        </div>
                        <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)" }}>Adani Intelligence</span>
                      </div>
                    )}
                    <div className="rounded-lg" style={{
                      padding: "10px 14px",
                      background: msg.role === "assistant" ? "linear-gradient(135deg, #0B74B008, #75479C08, #BD386108)" : "var(--el-inner)",
                      border: `1px solid ${msg.role === "assistant" ? "#75479C20" : "var(--border)"}`,
                    }}>
                      <div style={{ fontSize: isMobile ? "13px" : "11px", color: "var(--foreground)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                        {msg.role === "assistant" ? <FormattedMessage content={msg.content} /> : msg.content}
                      </div>
                    </div>
                    <div className="flex items-center" style={{ gap: "8px", marginTop: "4px", padding: "0 4px" }}>
                      <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>{msg.ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      {msg.role === "assistant" && (
                        <button className="flex items-center hover:bg-accent rounded transition-colors" style={{ padding: "2px 4px", gap: "3px" }} onClick={() => navigator.clipboard?.writeText(msg.content)}>
                          <ContentCopyIcon style={{ fontSize: 9, color: "var(--muted-foreground)" }} />
                          <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Copy</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Context-aware follow-up suggestions */}
              {!isTyping && !isTypewriterActive && messages.length > 0 && messages[messages.length - 1].role === "assistant" && (() => {
                const suggestions = getFollowUpSuggestions(messages[messages.length - 1].content);
                return (
                  <div className="flex flex-wrap items-start" style={{ gap: "6px", marginTop: "4px", maxWidth: "85%", paddingLeft: "24px" }}>
                    {suggestions.map((s, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 2 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1], delay: 0.03 * i }}
                        className="inline-flex items-center rounded-full transition-all hover:brightness-125"
                        style={{
                          gap: "5px", padding: "5px 12px", fontSize: "10px", fontWeight: 500,
                          color: "var(--foreground)", background: "rgba(167,139,250,0.10)",
                          border: "1px solid rgba(167,139,250,0.25)", cursor: "pointer",
                          textAlign: "left",
                        }}
                        onClick={() => {
                          setInputValue(s.prompt);
                          setTimeout(() => textareaRef.current?.focus(), 50);
                        }}
                      >
                        <AutoAwesomeIcon style={{ fontSize: 9, color: "#A78BFA", flexShrink: 0 }} />
                        <span>{s.label}</span>
                      </motion.button>
                    ))}
                  </div>
                );
              })()}

              {(isTyping || isTypewriterActive) && (
                <div className="flex justify-start">
                  <div className="rounded-lg flex items-center" style={{ padding: "10px 16px", background: "var(--el-inner)", border: "1px solid var(--border)", gap: "5px" }}>
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }} style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#A78BFA" }} />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut", delay: 0.2 }} style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#A78BFA" }} />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut", delay: 0.4 }} style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#A78BFA" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ── Input area — matching sidebar textbox ── */}
        <div className="shrink-0" style={{ borderTop: "1px solid var(--border)", padding: isMobile ? "10px 14px 16px" : isTablet ? "10px 16px 14px" : "12px 20px 16px" }}>
          <div style={{ maxWidth: "720px", margin: "0 auto" }}>
            {/* Textarea with animated border — matching sidebar */}
            <div
              className="relative"
              style={{ borderRadius: "10px", padding: "1px" }}
              onMouseEnter={() => setTextHovered(true)}
              onMouseLeave={() => setTextHovered(false)}
            >
              {/* Animated conic gradient border */}
              <div className="absolute inset-0 rounded-[10px] transition-opacity duration-300" style={{
                opacity: textHovered || textFocused ? 1 : 0,
                background: textFocused
                  ? "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 33%, #BD3861 66%, #0B74B0 100%)"
                  : "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)",
                animation: textHovered || textFocused ? "simBorderSpin 3.5s linear infinite" : "none",
                filter: "blur(0.5px)",
              }} />
              {/* Glow */}
              <div className="absolute inset-[-2px] rounded-[12px] transition-opacity duration-300" style={{
                opacity: textHovered && !textFocused ? 0.3 : 0,
                background: "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)",
                animation: textHovered && !textFocused ? "simBorderSpin 3.5s linear infinite" : "none",
                filter: "blur(8px)",
              }} />

              <div className="relative rounded-[9px] overflow-hidden" style={{ background: "var(--surface-panel)", border: "1px solid var(--border)" }}>
                <div className="relative" style={{ minHeight: "88px", maxHeight: "160px" }}>
                  <textarea
                    ref={textareaRef}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onFocus={() => setTextFocused(true)}
                    onBlur={() => setTimeout(() => setTextFocused(false), 150)}
                    className="w-full bg-transparent text-foreground outline-none resize-none"
                    style={{ fontSize: isMobile ? "16px" : isTablet ? "14px" : "11px", lineHeight: "1.5", padding: isMobile ? "14px 14px" : "14px 14px", minHeight: isMobile ? "72px" : isTablet ? "80px" : "88px", maxHeight: "160px", overflowWrap: "break-word", wordBreak: "break-word" }}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey && inputValue.trim()) { e.preventDefault(); handleSend(); }
                    }}
                  />
                  {/* Animated rotating placeholder */}
                  {!inputValue && (
                    <div className="absolute inset-0 flex items-start pointer-events-none" style={{ padding: "15px 14px", overflow: "hidden" }}>
                      <div className="flex items-start" style={{ gap: "6px", maxWidth: "100%", overflow: "hidden" }}>
                        <AutoAwesomeIcon style={{ fontSize: 10, color: "var(--muted-foreground)", flexShrink: 0, marginTop: "2px" }} />
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={`ph-${placeholderIdx}`}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            style={{
                              fontSize: "11px",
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

            {/* ── Bottom toolbar (matching sidebar) ── */}
            <div className="flex items-center" style={{ padding: "6px 2px 0", gap: "12px" }}>
              {/* Left action buttons group */}
              <div className="flex items-center" style={{ gap: "12px", minWidth: 0 }}>
                {/* + button with flyout */}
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
                          <button className="w-full flex items-center rounded-md transition-colors hover:bg-accent" style={{ padding: "7px 10px", gap: "10px" }} onClick={() => setShowPlusMenu(false)}>
                            <AttachFileIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>Add photos & files</span>
                          </button>
                        </div>
                        {/* Toggles */}
                        <div style={{ padding: "4px 4px", borderBottom: "1px solid var(--border)" }}>
                          <button className="w-full flex items-center rounded-md transition-colors hover:bg-accent" style={{ padding: "7px 10px", gap: "10px" }} onClick={() => { setContextAware(prev => !prev); setShowPlusMenu(false); }}>
                            <AutoAwesomeIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Include project context</span>
                            {contextAware ? <ToggleOnIcon style={{ fontSize: 22, color: "#A78BFA" }} /> : <ToggleOffIcon style={{ fontSize: 22, color: "var(--muted-foreground)" }} />}
                          </button>
                          <button className="w-full flex items-center rounded-md transition-colors hover:bg-accent" style={{ padding: "7px 10px", gap: "10px" }} onClick={() => setShowPlusMenu(false)}>
                            <TuneIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Plan mode</span>
                            <ToggleOffIcon style={{ fontSize: 22, color: "var(--muted-foreground)" }} />
                          </button>
                        </div>
                        {/* Submenus */}
                        <div style={{ padding: "4px 4px" }}>
                          <button className="w-full flex items-center rounded-md transition-colors hover:bg-accent" style={{ padding: "7px 10px", gap: "10px" }} onClick={() => setShowPlusMenu(false)}>
                            <SpeedIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Speed</span>
                            <ChevronRightIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
                          </button>
                          <button className="w-full flex items-center rounded-md transition-colors hover:bg-accent" style={{ padding: "7px 10px", gap: "10px" }} onClick={() => setShowPlusMenu(false)}>
                            <HubIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
                            <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)", flex: 1, textAlign: "left" }}>Data connectors</span>
                            <ChevronRightIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Model dropdown chip */}
                <div ref={modelRef} className="relative shrink-0">
                  <button
                    className="flex items-center rounded transition-colors hover:bg-accent"
                    style={{ padding: "2px 4px", gap: "2px", height: "22px", whiteSpace: "nowrap" }}
                    onClick={() => { setShowModelDrop(!showModelDrop); setShowReasoningDrop(false); }}
                  >
                    <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--muted-foreground)" }}>{currentModel.label}</span>
                    <KeyboardArrowDownIcon style={{ fontSize: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
                  </button>
                  <AnimatePresence>
                    {showModelDrop && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.96 }}
                        transition={{ duration: 0.12 }}
                        className="absolute bottom-full left-0 mb-1 rounded-lg overflow-hidden"
                        style={{ background: "var(--popover)", border: "1px solid var(--border)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", minWidth: "140px", zIndex: 60 }}
                      >
                        {MODELS.map(model => (
                          <button
                            key={model.id}
                            className={`w-full flex items-center rounded-md transition-colors ${selectedModel === model.id ? "bg-accent" : "hover:bg-accent"}`}
                            style={{ padding: "5px 8px", gap: "6px" }}
                            onClick={() => { setSelectedModel(model.id); setShowModelDrop(false); }}
                          >
                            <div className="rounded-full" style={{ width: "5px", height: "5px", flexShrink: 0, background: selectedModel === model.id ? "#10B981" : "var(--el-text-tertiary)" }} />
                            <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--foreground)" }}>{model.label}</span>
                            {selectedModel === model.id && (
                              <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", marginLeft: "auto" }}>✓</span>
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Reasoning level chip */}
                <div ref={reasoningRef} className="relative shrink-0">
                  <button
                    className="flex items-center rounded transition-colors hover:bg-accent"
                    style={{ padding: "2px 4px", gap: "3px", height: "22px", whiteSpace: "nowrap" }}
                    onClick={() => { setShowReasoningDrop(!showReasoningDrop); setShowModelDrop(false); }}
                  >
                    <Brain size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                    <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--muted-foreground)" }}>Reasoning: {reasoningLevel}</span>
                    <KeyboardArrowDownIcon style={{ fontSize: 12, color: "var(--muted-foreground)", flexShrink: 0 }} />
                  </button>
                  <AnimatePresence>
                    {showReasoningDrop && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.96 }}
                        transition={{ duration: 0.12 }}
                        className="absolute bottom-full left-0 mb-1 rounded-lg overflow-hidden"
                        style={{ background: "var(--popover)", border: "1px solid var(--border)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)", minWidth: "130px", zIndex: 60, padding: "4px" }}
                      >
                        <div style={{ padding: "2px 4px 4px 4px", fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.03em", textTransform: "uppercase" as const }}>Reasoning Effort</div>
                        {REASONING_LEVELS.map(r => (
                          <button
                            key={r.id}
                            className={`w-full flex items-center rounded-md transition-colors ${reasoningLevel === r.id ? "bg-accent" : "hover:bg-accent"}`}
                            style={{ padding: "5px 8px", gap: "6px" }}
                            onClick={() => { setReasoningLevel(r.id); setShowReasoningDrop(false); }}
                          >
                            <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--foreground)" }}>{r.label}</span>
                            {reasoningLevel === r.id && (
                              <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", marginLeft: "auto" }}>✓</span>
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Context-aware chip */}
                {contextAware ? (
                  <div
                    className="flex items-center rounded-full shrink-0"
                    style={{ padding: "2px 4px 2px 6px", gap: "3px", height: "22px", background: "linear-gradient(135deg, rgba(11,116,176,0.12), rgba(117,71,156,0.10))", border: "1px solid rgba(11,116,176,0.35)", whiteSpace: "nowrap" }}
                  >
                    <NearMeIcon style={{ fontSize: 10, color: "#0B74B0", flexShrink: 0, transform: "scaleX(-1)" }} />
                    <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)" }}>Dashboard</span>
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
                  <button
                    className="flex items-center rounded-full transition-colors hover:bg-accent shrink-0"
                    style={{ padding: "2px 8px 2px 6px", gap: "4px", height: "22px", border: "1px solid var(--border)", whiteSpace: "nowrap", cursor: "pointer" }}
                    onClick={() => setContextAware(true)}
                  >
                    <NearMeIcon style={{ fontSize: 10, color: "var(--muted-foreground)", flexShrink: 0, transform: "scaleX(-1)" }} />
                    <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--muted-foreground)" }}>Context off</span>
                  </button>
                )}
              </div>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Send button */}
              <Tip label="Send message" side="top">
              <button
                className="flex items-center justify-center shrink-0 rounded-full transition-all"
                style={{
                  width: "30px", height: "30px",
                  background: inputValue.trim() ? "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)" : "var(--el-text-tertiary)",
                  opacity: inputValue.trim() ? 1 : 0.3,
                  color: "#FFF",
                }}
                disabled={!inputValue.trim() || isTyping}
                onClick={handleSend}
              >
                <ArrowUpwardIcon style={{ fontSize: 16 }} />
              </button>
              </Tip>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @property --sim-border-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
        @keyframes simBorderSpin { to { --sim-border-angle: 360deg; } }
        @keyframes simPlaceholderSweep { 0% { background-position: 100% 0; } 100% { background-position: 0% 0; } }
      `}</style>
    </div>
  );
}