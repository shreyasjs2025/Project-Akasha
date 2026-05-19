import { useState, useRef, useEffect, useMemo } from "react";
import {
  NAV_ITEMS, PROJECTS, ALERTS, USER_PROFILES,
  type ModuleId, type Persona,
  getPersonaAlerts,
} from "./data";
import { motion, AnimatePresence } from "motion/react";
import { AnimatedThemeToggler } from "./ui/magicui-theme-toggler";
import { Tip } from "./ui/tip";
import HomeIcon from "@mui/icons-material/Home";
import FolderIcon from "@mui/icons-material/Folder";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SettingsIcon from "@mui/icons-material/Settings";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import TuneIcon from "@mui/icons-material/Tune";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import ChatIcon from "@mui/icons-material/Chat";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import { generateReviewItems, generateCXOReviewItems } from "./RightPanel";

const NAV_ICON_MAP: Record<string, React.ReactNode> = {
  home: <HomeIcon style={{ fontSize: 16 }} />,
  projects: <FolderIcon style={{ fontSize: 16 }} />,
  alerts: <NotificationsIcon style={{ fontSize: 16 }} />,
  "ai-lab": <SmartToyIcon style={{ fontSize: 16 }} />,
  copilot: <ChatIcon style={{ fontSize: 16 }} />,
};

/* ─── Expandable sub-items (only for navs with real links) ─── */
const STATUS_DOT_COLOR: Record<string, string> = { ok: "#10B981", risk: "#F59E0B", critical: "#EF4444", completed: "#3B82F6" };

interface NavSubItem { key: string; label: string; dot?: string; soon?: boolean; }

const getNavSubItems = (): Record<string, NavSubItem[]> => ({
  projects: PROJECTS.map(p => ({
    key: p.id,
    label: p.name,
    dot: STATUS_DOT_COLOR[p.status] || "#888",
  })),
  "ai-lab": [
    { key: "automation", label: "Automation & Alert Intelligence" },
    { key: "simulation", label: "Simulation Lab" },
    { key: "copilot", label: "Adani Intelligence" },
  ],
});

/* ─── Search suggestions ─── */
const CXO_ASK_PROMPTS = [
  "What are the critical risk areas?",
  "How many projects are behind?",
  "Show portfolio SPI trend",
  "Budget utilization summary",
];
const DEFAULT_ASK_PROMPTS = [
  "What are the critical alerts?",
  "Show delayed projects",
  "DPR submission status today",
  "Agent pipeline performance",
];
const SEARCH_SUGGESTIONS = ["Karnataka Solar", "Gujarat Wind", "budget threshold", "module delivery"];

const AI_ANSWERS: Record<string, string> = {
  "what are the critical risk areas?": "1 project has critical risk. Karnataka Solar (600MW) shows risk score 85 with SPI 0.81, module delivery delays, and budget overrun. Gujarat Wind has moderate risk (52) due to foundation delays.",
  "how many projects are behind?": "2 of 5 active projects have schedule concerns. Karnataka Solar has SPI 0.81 (critical - 15% behind baseline). Gujarat Wind has SPI 0.92 (at risk - foundation delays affecting M&E work). Other 3 projects on track.",
  "what are the critical alerts?": `There are ${ALERTS.filter(a => a.riskScore > 70).length} critical/high alerts. The most urgent: "${ALERTS[0].title}" with risk score ${ALERTS[0].riskScore}. Karnataka Solar has 4 active alerts requiring attention.`,
  "show delayed projects": "Karnataka Solar 600MW is 65% complete with SPI 0.81 — behind baseline by 15%. Multiple issues: module delivery delay, Bay-B equipment delay, budget overrun. Gujarat Wind 350MW at 78% with SPI 0.92 shows foundation delays.",
  "show portfolio spi trend": "Current portfolio average SPI is 0.93. Rajasthan Solar leads at 0.97, followed by Tamil Nadu Wind (0.98) and Maharashtra Hybrid (0.97). Karnataka Solar requires immediate attention at 0.81.",
  "budget utilization summary": "Total portfolio budget: ₹18,450 Cr. Utilized: ₹15,050 Cr (81.6%). Karnataka Solar shows CAPEX utilization above 70% threshold — triggered budget review. All other projects within normal tolerance.",
  "dpr submission status today": "4 of 5 DPRs submitted today. Rajasthan Solar, Maharashtra Hybrid, and Tamil Nadu Wind processed successfully. Gujarat Wind in processing. Karnataka Solar flagged for variance detection.",
  "agent pipeline performance": "All 8 agents online. 142 runs in last 24h with 99.3% success rate. Average processing time: 2.1 min per DPR. 6 automation events triggered. No pipeline failures.",
};

type SearchResult = { type: "project" | "alert"; id: string; label: string; sub: string };

interface SideNavProps {
  activeModule: ModuleId;
  onModuleChange: (id: ModuleId) => void;
  persona: Persona;
  onPersonaChange: (p: Persona) => void;
  onLogout: () => void;
  onOpenPreferences?: () => void;
  alertsBellMode?: boolean;
  onSelectAlert?: (id: string) => void;
  collapsed: boolean;
  onCollapsedChange: (c: boolean) => void;
  expandedWidth?: number;
  onAILabTabChange?: (tab: "automation" | "simulation") => void;
  onOpenCopilot?: () => void;
  favoriteProjectIds?: Set<string>;
  onSelectProject?: (id: string) => void;
}

export function SideNav({
  activeModule, onModuleChange, persona, onPersonaChange, onLogout,
  onOpenPreferences, alertsBellMode, onSelectAlert,
  collapsed, onCollapsedChange, expandedWidth, onAILabTabChange,
  onOpenCopilot, favoriteProjectIds, onSelectProject,
}: SideNavProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const [aiAnswer, setAiAnswer] = useState("");
  const [expandedNavs, setExpandedNavs] = useState<Record<string, boolean>>({});
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchOverlayRef = useRef<HTMLDivElement>(null);

  const userProfile = USER_PROFILES[persona];
  const askPrompts = persona === "cxo" ? CXO_ASK_PROMPTS : DEFAULT_ASK_PROMPTS;

  // Auto-expand AI Lab sub-items when copilot is active
  useEffect(() => {
    if (activeModule === "copilot" || activeModule === "ai-lab") {
      setExpandedNavs(prev => ({ ...prev, "ai-lab": true }));
    }
  }, [activeModule]);

  // Close profile on outside click
  useEffect(() => {
    if (!profileOpen) return;
    const close = (e: MouseEvent) => { if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false); };
    const closeEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setProfileOpen(false); };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", closeEsc);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", closeEsc); };
  }, [profileOpen]);

  // Close search on outside click
  useEffect(() => {
    if (!searchOpen) return;
    const close = (e: MouseEvent) => { if (searchOverlayRef.current && !searchOverlayRef.current.contains(e.target as Node)) { setSearchOpen(false); setSearchQuery(""); } };
    const closeEsc = (e: KeyboardEvent) => { if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); } };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", closeEsc);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", closeEsc); };
  }, [searchOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 100);
  }, [searchOpen]);

  // Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // AI answer simulation
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) { setAiAnswer(""); setAiTyping(false); return; }
    const key = searchQuery.toLowerCase().trim().replace(/[?"]/g, "");
    const match = Object.keys(AI_ANSWERS).find(k => key.includes(k) || k.includes(key));
    if (match) {
      setAiTyping(true); setAiAnswer("");
      const t = setTimeout(() => { setAiTyping(false); setAiAnswer(AI_ANSWERS[match]); }, 1200);
      return () => clearTimeout(t);
    } else { setAiTyping(false); setAiAnswer(""); }
  }, [searchQuery]);

  // Search results
  const suggestions = useMemo<SearchResult[]>(() => {
    if (searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    const results: SearchResult[] = [];
    for (const p of PROJECTS) {
      if (p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.cluster.toLowerCase().includes(q)) {
        results.push({ type: "project", id: p.id, label: `${p.id} — ${p.name}`, sub: `${p.cluster} · ${p.capacity} · ${p.completion}%` });
      }
    }
    for (const a of ALERTS) {
      if (a.title.toLowerCase().includes(q) || a.project.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) {
        results.push({ type: "alert", id: a.id, label: a.title, sub: `${a.project} · ${a.category} · Risk: ${a.riskScore}` });
      }
    }
    return results.slice(0, 6);
  }, [searchQuery]);

  const criticalCount = ALERTS.filter(a => a.riskScore > 70).length;
  const isCXO = persona === "cxo";
  const totalAlertAndReviewCount = useMemo(() => {
    const alertCount = isCXO ? 3 : getPersonaAlerts(persona).length; // CXO has 3 alerts, others have 6
    const reviewCount = isCXO ? generateCXOReviewItems().length : generateReviewItems(persona).length;
    return alertCount + reviewCount;
  }, [persona, isCXO]);
  const expandedW = expandedWidth ? `${expandedWidth}px` : "200px";
  const collapsedW = "52px";

  return (
    <>
      <nav
        className="shrink-0 flex flex-col rounded-xl overflow-visible"
        style={{
          width: collapsed ? collapsedW : expandedW,
          minWidth: collapsed ? collapsedW : expandedW,
          background: "var(--surface-nav)",
          border: "1px solid var(--el-border)",
          padding: collapsed ? "8px 6px" : "8px 10px",
          gap: "4px",
          transition: collapsed || !expandedWidth
            ? "width 0.3s cubic-bezier(0.4,0,0.2,1), min-width 0.3s cubic-bezier(0.4,0,0.2,1), padding 0.3s"
            : "padding 0.3s",
          position: "relative",
          zIndex: 60,
        }}
      >
        {/* ── Top: Logo + collapse toggle ── */}
        <div className="flex items-center" style={{ gap: "8px", padding: "4px 2px 8px", minHeight: "40px" }}>
          <img
            src="https://cdn.brandfetch.io/domain/adanigreenenergy.com/w/820/h/567/logo?c=1idzqqDQyPtyolxFbwr"
            alt="Adani Green"
            style={{ width: "32px", height: "32px", objectFit: "contain", borderRadius: "6px", flexShrink: 0 }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          {!collapsed && (
            <>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden" }}>
                AKASHA
              </span>
              <Tip label="Collapse sidebar" side="right">
              <button
                className="ml-auto flex items-center justify-center shrink-0 transition-colors"
                style={{
                  width: "28px", height: "28px", borderRadius: "8px",
                  background: "var(--accent)",
                  border: "1px solid var(--border-subtle)",
                }}
                onClick={() => onCollapsedChange(true)}
              >
                <FirstPageIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
              </button>
              </Tip>
            </>
          )}
        </div>

        <div style={{ height: "1px", background: "var(--el-border)", margin: "0 2px 4px" }} />

        {/* ── Search trigger ── */}
        <Tip label={collapsed ? "Search (⌘K)" : ""} side="right">
        <button
          className="flex items-center rounded-lg transition-colors hover:bg-white/8"
          style={{
            gap: "8px",
            padding: collapsed ? "8px 0" : "7px 8px",
            justifyContent: collapsed ? "center" : "flex-start",
            background: "var(--el-deep)",
            border: "1px solid var(--el-border)",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "4px",
          }}
          onClick={() => setSearchOpen(true)}
        >
          <SearchIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
          {!collapsed && (
            <>
              <span style={{ fontSize: "10px", color: "var(--el-text-tertiary)", flex: 1, textAlign: "left" }}>Search...</span>
              <kbd style={{ fontSize: "9px", color: "var(--el-text-secondary)", background: "var(--accent)", border: "1px solid var(--border)", padding: "1px 4px", borderRadius: "3px" }}>&#8984;K</kbd>
            </>
          )}
        </button>
        </Tip>

        {/* ── Alerts nav — at top after search ── */}
        {alertsBellMode && (
          <div style={{ display: "flex", justifyContent: collapsed ? "center" : "flex-start" }}>
            <Tip label={collapsed ? `${totalAlertAndReviewCount} Alerts & Reviews` : ""} side="right">
            <button
              className={`relative flex items-center transition-colors hover:bg-white/8 rounded-md w-full ${activeModule === "alerts" ? "bg-foreground/10 text-foreground" : ""}`}
              style={{ gap: "8px", padding: collapsed ? "8px 0" : "7px 8px", justifyContent: collapsed ? "center" : "flex-start" }}
              onClick={() => onModuleChange("alerts")}
            >
              <div style={{ position: "relative" }}>
                <NotificationsIcon style={{ fontSize: 16, color: activeModule === "alerts" ? "var(--foreground)" : "var(--el-text-secondary)" }} />
                {collapsed && totalAlertAndReviewCount > 0 && (
                  <span style={{
                    position: "absolute", top: "-3px", right: "-6px", fontSize: "8px", fontWeight: 700, color: "#fff",
                    background: "#EF4444", borderRadius: 9999, minWidth: "14px", height: "14px",
                    padding: "0 3px",
                    display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, border: "1.5px solid var(--surface-nav)",
                  }}>{totalAlertAndReviewCount}</span>
                )}
              </div>
              {!collapsed && <span style={{ fontSize: "11px", color: activeModule === "alerts" ? "var(--foreground)" : "var(--el-text-secondary)", fontWeight: activeModule === "alerts" ? 600 : 500 }}>Alerts & Review</span>}
              {!collapsed && (
                <span
                  className="shrink-0 ml-auto"
                  style={{
                    background: "#EF4444", color: "#fff", fontSize: "9px", fontWeight: 700, borderRadius: 9999,
                    padding: "1px 4px", minWidth: "14px", textAlign: "center",
                  }}
                >
                  {totalAlertAndReviewCount}
                </span>
              )}
            </button>
            </Tip>
          </div>
        )}

        <div style={{ height: "1px", background: "var(--el-border)", margin: "4px 2px" }} />

        {/* ── Nav items (excluding alerts — moved to top) ── */}
        <div className="flex flex-col" style={{ gap: "2px" }}>
          {NAV_ITEMS.filter(nav => alertsBellMode ? nav.id !== "alerts" : true).map(nav => {
            const rawSubItems = getNavSubItems()[nav.id];
            // For projects, only show favorited projects (no dot indicator)
            const subItems = nav.id === "projects" && rawSubItems
              ? rawSubItems
                  .filter(sub => favoriteProjectIds?.has(sub.key))
                  .map(sub => ({ ...sub, dot: undefined }))
              : rawSubItems;
            const hasSubItems = !collapsed && subItems && subItems.length > 0;
            const isExpanded = expandedNavs[nav.id] ?? false;
            /* AI Lab should appear active when copilot is the active module */
            const isActive = activeModule === nav.id || (nav.id === "ai-lab" && activeModule === "copilot");

            return (
              <div key={nav.id} className="flex flex-col">
                <Tip label={collapsed ? nav.label : ""} side="right">
                <button
                  className={`flex items-center transition-colors ${isActive ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}
                  style={{
                    gap: "8px",
                    padding: collapsed ? "8px 0" : "7px 8px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: isActive ? 600 : 400,
                    justifyContent: collapsed ? "center" : "flex-start",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onClick={() => {
                    if (nav.soon) return;
                    onModuleChange(nav.id);
                    if (hasSubItems) {
                      setExpandedNavs(prev => ({ ...prev, [nav.id]: !prev[nav.id] }));
                    }
                  }}
                  disabled={nav.soon}
                >
                  {NAV_ICON_MAP[nav.icon] || <span style={{ fontSize: "14px" }}>{nav.icon}</span>}
                  {!collapsed && <span className="flex-1 text-left">{nav.label}</span>}
                  {nav.badge && (
                    <span
                      className="shrink-0"
                      style={{
                        background: "#EF4444", color: "#fff", fontSize: "9px", fontWeight: 700, borderRadius: 9999,
                        padding: "1px 4px", minWidth: "14px", textAlign: "center",
                        position: collapsed ? "absolute" : "relative",
                        top: collapsed ? "2px" : undefined,
                        right: collapsed ? "2px" : undefined,
                      }}
                    >
                      {nav.badge}
                    </span>
                  )}
                  {hasSubItems && (
                    <ChevronRightIcon
                      style={{
                        fontSize: 14,
                        color: "var(--el-text-tertiary)",
                        transition: "transform 0.2s ease",
                        transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </button>
                </Tip>

                {/* ── Animated sub-items ── */}
                <AnimatePresence initial={false}>
                  {hasSubItems && isExpanded && (
                    <motion.div
                      key={`sub-${nav.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <div className="flex flex-col" style={{ padding: "2px 0 2px 24px", gap: "1px" }}>
                        {subItems!.map(sub => {
                          const isSubActive = (sub.key === "copilot" && activeModule === "copilot");
                          return (
                          <button
                            key={sub.key}
                            className={`flex items-center transition-colors rounded-md ${isSubActive ? "text-foreground bg-foreground/8" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}
                            style={{
                              gap: "6px",
                              padding: "5px 8px",
                              fontSize: "10px",
                              fontWeight: isSubActive ? 600 : 400,
                              opacity: sub.soon ? 0.5 : 1,
                              cursor: sub.soon ? "default" : "pointer",
                            }}
                            onClick={() => {
                              if (!sub.soon) {
                                if (nav.id === "ai-lab" && sub.key === "copilot") {
                                  onModuleChange(sub.key as ModuleId);
                                } else if (nav.id === "projects") {
                                  onModuleChange("projects");
                                  onSelectProject?.(sub.key);
                                } else {
                                  onModuleChange(nav.id);
                                  if (nav.id === "ai-lab" && (sub.key === "automation" || sub.key === "simulation")) {
                                    onAILabTabChange?.(sub.key as "automation" | "simulation");
                                  }
                                }
                              }
                            }}
                          >
                            {sub.dot && (
                              <FiberManualRecordIcon style={{ fontSize: 7, color: sub.dot, flexShrink: 0 }} />
                            )}
                            <span className="truncate">{sub.label}</span>
                            {sub.soon && (
                              <span style={{ marginLeft: "auto", fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", background: "var(--accent)", color: "var(--el-text-tertiary)", padding: "1px 4px", borderRadius: "3px", lineHeight: 1.4, flexShrink: 0 }}>Soon</span>
                            )}
                          </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* ── Spacer ── */}
        <div className="flex-1" />

        {/* ── Theme toggle ── */}
        <AnimatedThemeToggler collapsed={collapsed} />

        {/* ── Bottom divider before profile ── */}
        <div style={{ height: "1px", background: "var(--el-border)", margin: "4px 2px" }} />

        {/* ── Profile ── */}
        <div ref={profileRef} className="relative">
          <Tip label={collapsed ? userProfile.name : ""} side="right">
          <button
            className="flex items-center transition-colors hover:bg-white/8 w-full rounded-md"
            style={{ gap: "8px", padding: collapsed ? "6px 0" : "6px 8px", justifyContent: collapsed ? "center" : "flex-start" }}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #0B74B0 0%, #06B6D4 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "10px", fontWeight: 700, color: "#fff",
            }}>
              {userProfile.initials}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0 text-left">
                <div className="text-foreground truncate" style={{ fontSize: "10px", fontWeight: 600 }}>{userProfile.name.split(" ")[0]}</div>
                <div className="text-muted-foreground truncate" style={{ fontSize: "9px" }}>{userProfile.title.split("—")[0].trim()}</div>
              </div>
            )}
            {!collapsed && <ExpandMoreIcon style={{ fontSize: 14, color: "var(--muted-foreground)", transform: profileOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s", flexShrink: 0 }} />}
          </button>
          </Tip>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
                className="border border-border/60 shadow-2xl z-50"
                style={{ position: "absolute", left: "100%", bottom: 0, marginLeft: "8px", borderRadius: "12px", minWidth: "260px", overflow: "hidden", background: "var(--popover)" }}
              >
                {/* User Identity */}
                <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-start" style={{ gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #0B74B0 0%, #06B6D4 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                      {userProfile.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 600 }}>{userProfile.name}</div>
                      <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "1px" }}>{userProfile.email}</div>
                    </div>
                  </div>
                </div>

                {/* Persona switch */}
                

                {/* Actions */}
                <div style={{ padding: "4px 6px", borderBottom: "1px solid var(--border)" }}>
                  <button className="w-full flex items-center rounded-md transition-colors text-muted-foreground" style={{ gap: "8px", padding: "7px 10px", fontSize: "11px", opacity: 0.5, cursor: "default" }}>
                    <FullscreenIcon style={{ fontSize: 14 }} /><span>Full Screen</span>
                    <span style={{ marginLeft: "auto", fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", background: "var(--accent)", color: "var(--el-text-tertiary)", padding: "2px 6px", borderRadius: "4px", lineHeight: 1.4 }}>Coming Soon</span>
                  </button>
                </div>

                {/* Settings */}
                <div style={{ padding: "4px 6px", borderBottom: "1px solid var(--border)" }}>
                  <button className="w-full flex items-center rounded-md transition-colors text-foreground hover:bg-white/8" style={{ gap: "8px", padding: "7px 10px", fontSize: "11px" }} onClick={() => { setProfileOpen(false); onOpenPreferences?.(); }}>
                    <TuneIcon style={{ fontSize: 14 }} /><span>Preferences</span>
                  </button>
                  <button className="w-full flex items-center rounded-md transition-colors text-muted-foreground" style={{ gap: "8px", padding: "7px 10px", fontSize: "11px", opacity: 0.5, cursor: "default" }}>
                    <SettingsIcon style={{ fontSize: 14 }} /><span>Settings</span>
                    <span style={{ marginLeft: "auto", fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", background: "var(--accent)", color: "var(--el-text-tertiary)", padding: "2px 6px", borderRadius: "4px", lineHeight: 1.4 }}>Coming Soon</span>
                  </button>
                  <button className="w-full flex items-center rounded-md transition-colors text-muted-foreground" style={{ gap: "8px", padding: "7px 10px", fontSize: "11px", opacity: 0.5, cursor: "default" }}>
                    <HelpOutlineIcon style={{ fontSize: 14 }} /><span>Help & Support</span>
                    <span style={{ marginLeft: "auto", fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", background: "var(--accent)", color: "var(--el-text-tertiary)", padding: "2px 6px", borderRadius: "4px", lineHeight: 1.4 }}>Coming Soon</span>
                  </button>
                </div>

                {/* Sign out */}
                <div style={{ padding: "4px 6px 6px" }}>
                  <button
                    className="w-full flex items-center rounded-md transition-colors text-[#EF4444]/80 hover:bg-[#EF4444]/10 hover:text-[#EF4444]"
                    style={{ gap: "8px", padding: "7px 10px", fontSize: "11px" }}
                    onClick={() => { setProfileOpen(false); onLogout(); }}
                  >
                    <LogoutIcon style={{ fontSize: 14 }} /><span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ═══ Expand FAB — shown when sidebar is collapsed ═══ */}
        <AnimatePresence>
          {collapsed && (
            <Tip label="Expand sidebar" side="right">
            <motion.button
              key="expand-fab"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="flex items-center justify-center hover:scale-110 pmag-sidenav-expand-fab"
              style={{
                position: "absolute",
                right: "-14px",
                top: "12px",
                zIndex: 61,
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                background: "var(--surface-overlay)",
                backdropFilter: "blur(12px)",
                border: "1px solid var(--border)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                cursor: "pointer",
                transition: "transform 0.2s cubic-bezier(0.4,0,0.2,1), box-shadow 0.2s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,0,0,0.45)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)"; }}
              onClick={() => onCollapsedChange(false)}
            >
              <LastPageIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
            </motion.button>
            </Tip>
          )}
        </AnimatePresence>
      </nav>

      {/* ═══ Search overlay (portal-like, positioned over main content) ═══ */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] flex items-start justify-center"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", paddingTop: "15vh" }}
          >
            <motion.div
              ref={searchOverlayRef}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="border border-border/60 shadow-2xl"
              style={{ borderRadius: "12px", width: "480px", maxWidth: "90vw", background: "var(--popover)", overflow: "hidden" }}
            >
              {/* Search input */}
              <div className="flex items-center" style={{ padding: "12px 16px", gap: "10px", borderBottom: "1px solid var(--border)" }}>
                <SearchIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
                <input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, alerts, or ask AI..."
                  className="flex-1 bg-transparent text-foreground outline-none"
                  style={{ fontSize: "13px" }}
                  onKeyDown={(e) => { if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); } }}
                />
                <kbd style={{ fontSize: "9px", color: "var(--el-text-tertiary)", background: "var(--accent)", border: "1px solid var(--border)", padding: "2px 6px", borderRadius: "3px" }}>ESC</kbd>
              </div>

              {/* AI Answer */}
              {(aiTyping || aiAnswer) && (
                <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-center" style={{ gap: "5px", marginBottom: "6px" }}>
                    <AutoAwesomeIcon style={{ fontSize: 11 }} className="text-[#A78BFA]" />
                    <span className="text-[#A78BFA]" style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em" }}>AI INSIGHT</span>
                  </div>
                  {aiTyping ? (
                    <div className="flex items-center" style={{ gap: "4px" }}>
                      <span className="text-muted-foreground" style={{ fontSize: "11px" }}>Analyzing project data</span>
                      <span className="text-muted-foreground animate-pulse" style={{ fontSize: "11px" }}>...</span>
                    </div>
                  ) : (
                    <p className="text-foreground" style={{ fontSize: "11px", lineHeight: 1.5 }}>{aiAnswer}</p>
                  )}
                </div>
              )}

              {/* Suggestions */}
              <div style={{ maxHeight: "300px", overflow: "auto" }}>
                {searchQuery.length < 2 ? (
                  <div className="flex flex-col" style={{ padding: "8px 12px", gap: "2px" }}>
                    <span className="text-muted-foreground" style={{ fontSize: "9px", letterSpacing: "0.06em", marginBottom: "4px" }}>ASK ANYTHING</span>
                    {askPrompts.map(s => (
                      <button key={s} className="flex items-center text-left text-secondary-foreground hover:text-foreground hover:bg-accent/30 transition-colors" style={{ fontSize: "11px", padding: "6px 8px", borderRadius: "6px", gap: "8px" }}
                        onClick={() => setSearchQuery(s)}>
                        <AutoAwesomeIcon style={{ fontSize: 11 }} className="text-[#A78BFA]/50 shrink-0" />
                        <span>{s}</span>
                      </button>
                    ))}
                    <div className="bg-border" style={{ height: "1px", margin: "6px 0" }} />
                    <span className="text-muted-foreground" style={{ fontSize: "9px", letterSpacing: "0.06em", marginBottom: "4px" }}>SEARCH</span>
                    {SEARCH_SUGGESTIONS.map(s => (
                      <button key={s} className="flex items-center text-left text-secondary-foreground hover:text-foreground hover:bg-accent/30 transition-colors" style={{ fontSize: "11px", padding: "6px 8px", borderRadius: "6px", gap: "8px" }}
                        onClick={() => setSearchQuery(s)}>
                        <SearchIcon style={{ fontSize: 11 }} className="text-muted-foreground shrink-0" />
                        <span>{s}</span>
                      </button>
                    ))}
                  </div>
                ) : suggestions.length > 0 && (
                  <div className="flex flex-col" style={{ padding: "4px" }}>
                    {!aiAnswer && !aiTyping && (
                      <span className="text-muted-foreground" style={{ fontSize: "9px", letterSpacing: "0.06em", padding: "6px 8px" }}>RESULTS</span>
                    )}
                    {suggestions.map(s => (
                      <button key={`${s.type}-${s.id}`} className="w-full flex items-center text-left hover:bg-accent rounded-md transition-colors" style={{ padding: "8px 10px", gap: "10px" }}
                        onClick={() => { setSearchOpen(false); setSearchQuery(""); }}>
                        <span style={{ fontSize: "9px", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: s.type === "project" ? "#06B6D420" : "#F59E0B20", color: s.type === "project" ? "#06B6D4" : "#F59E0B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                          {s.type === "project" ? "Project" : "Alert"}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-foreground truncate" style={{ fontSize: "12px" }}>{s.label}</div>
                          <div className="text-muted-foreground truncate" style={{ fontSize: "10px" }}>{s.sub}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}