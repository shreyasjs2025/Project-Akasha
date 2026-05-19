import { PreferencesModal, type Density, type ContrastMode } from "./components/PreferencesModal";
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ThemeProvider } from "next-themes";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
// LeftSidebar removed — Key Metrics panel fully eliminated
import { CenterPanel } from "./components/CenterPanel";
import { RightPanel } from "./components/RightPanel";
import { MetricsStrip } from "./components/MetricsStrip";
import { CopilotPanel } from "./components/CopilotPanel";
import { LoginScreen } from "./components/LoginScreen";
import { SideNav } from "./components/SideNav";
import { Tip } from "./components/ui/tip";

import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import FolderIcon from "@mui/icons-material/Folder";
import type { ModuleId, Persona } from "./components/data";
import { getPersonaAlerts, type Alert } from "./components/data";
import type { SimScenario } from "./components/ailab/SimulationWorkflow";
import { ContextDetailPanel, type ContextSelection } from "./components/ContextDetailPanel";
import { MapCanvas } from "./components/MapCanvas";
import type { KpiItem } from "./components/data";
import { PROJECT_PAGE_KPIS, PROJECTS, getProjectKpis } from "./components/data";
import { DevSimOverlay, DEV_SIM_OPTIONS, type DevSimState } from "./components/EmptyErrorStates";

import faviconSvg from "./assets/favicon.svg";
import { useIsTablet, useIsMobile } from "./components/useMediaQuery";
import { MobileBottomNav } from "./components/MobileBottomNav";

/* ── Resize handle (horizontal split) ── */
function VerticalHandle({ onDragging }: { onDragging?: (d: boolean) => void }) {
  return (
    <PanelResizeHandle
      className="group relative flex items-center justify-center"
      style={{ width: "8px", cursor: "col-resize" }}
      onDragging={onDragging}
    >
      <div
        className="rounded-full transition-all group-hover:bg-foreground/20 group-data-[resize-handle-active]:bg-foreground/30"
        style={{ width: "3px", height: "32px", background: "var(--border)" }}
      />
    </PanelResizeHandle>
  );
}

/* ── SideNav resize drag handle ── */
function SideNavResizeHandle({ onDrag }: { onDrag: (deltaX: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    lastX.current = e.clientX;
    const onMouseMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      const delta = ev.clientX - lastX.current;
      lastX.current = ev.clientX;
      onDrag(delta);
    };
    const onMouseUp = () => {
      dragging.current = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [onDrag]);

  return (
    <div
      className="group relative flex items-center justify-center shrink-0"
      style={{ width: "8px", cursor: "col-resize", zIndex: 61 }}
      onMouseDown={onMouseDown}
    >
      <div
        className="rounded-full transition-all group-hover:bg-foreground/20"
        style={{ width: "3px", height: "32px", background: "var(--border)" }}
      />
    </div>
  );
}

/* ── SBS split resize drag handle ── */
function SBSResizeHandle({ onDrag }: { onDrag: (deltaX: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    lastX.current = e.clientX;
    const onMouseMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      const delta = ev.clientX - lastX.current;
      lastX.current = ev.clientX;
      onDrag(delta);
    };
    const onMouseUp = () => {
      dragging.current = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [onDrag]);

  return (
    <div
      className="group relative flex items-center justify-center shrink-0"
      style={{ width: "8px", cursor: "col-resize", zIndex: 61, alignSelf: "stretch" }}
      onMouseDown={onMouseDown}
    >
      <div
        className="rounded-full transition-all group-hover:bg-foreground/20 group-active:bg-foreground/30"
        style={{ width: "3px", height: "32px", background: "var(--border)" }}
      />
    </div>
  );
}

/* ── Copilot resize drag handle (right side — drag left to widen) ── */
function CopilotResizeHandle({ onDrag }: { onDrag: (deltaX: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    lastX.current = e.clientX;
    const onMouseMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      const delta = ev.clientX - lastX.current;
      lastX.current = ev.clientX;
      onDrag(delta);
    };
    const onMouseUp = () => {
      dragging.current = false;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [onDrag]);

  return (
    <div
      className="group flex items-center justify-center shrink-0"
      style={{ width: "8px", cursor: "col-resize", zIndex: 61, alignSelf: "stretch" }}
      onMouseDown={onMouseDown}
    >
      <div
        className="rounded-full transition-all group-hover:bg-foreground/20"
        style={{ width: "3px", height: "32px", background: "var(--border)" }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Shared horizontal 3-panel row:
   Conditionally renders left / right panels based on collapse
   state. Uses a `key` that changes when panel config changes
   so PanelGroup remounts with clean defaultSizes — no stale
   autoSaveId state.
   ══════════════════════════════════════════════════════════════ */
function MapRow({
  rightVisible,
  rightCollapsed,
  setRightCollapsed,
  isDashboardOverview,
  isAILab,
  alertsBellMode,
  persona,
  activeModule,
  selectedProjectId,
  selectedAlertId,
  selectedDPRId,
  onSelectProject,
  onSelectAlert,
  onSelectDPR,
  agentProgress,
  agentRunning,
  onRunPipeline,
  onAbortPipeline,
  onModuleChange,
  handleCloseRight,
  onDragging,
  showProjectCards,
  onSelectMapState,
  selectedMapState,
  onRunSimulation,
  isTablet,
  isMobile: isMobileProp,
  forceShowOrthoKey,
  onViewOrtho,
}: {
  rightVisible: boolean;
  rightCollapsed: boolean;
  setRightCollapsed: (v: boolean) => void;
  isDashboardOverview: boolean;
  isAILab: boolean;
  alertsBellMode: boolean;
  persona: Persona;
  activeModule: ModuleId;
  selectedProjectId: string | null;
  selectedAlertId: string | null;
  selectedDPRId: string | null;
  onSelectProject: (id: string) => void;
  onSelectAlert: (id: string) => void;
  onSelectDPR: (id: string) => void;
  agentProgress: number;
  agentRunning: boolean;
  onRunPipeline: () => void;
  onAbortPipeline: () => void;
  onModuleChange: (id: ModuleId) => void;
  handleCloseRight: () => void;
  onDragging: (d: boolean) => void;
  showProjectCards?: boolean;
  onSelectMapState?: (stateName: string | null) => void;
  selectedMapState?: string | null;
  onRunSimulation?: (scenario: SimScenario) => void;
  isTablet?: boolean;
  isMobile?: boolean;
  forceShowOrthoKey?: number;
  onViewOrtho?: (surveyDate: string) => void;
}) {
  /* Compute default sizes based on what's visible */
  const rightDefault = rightVisible ? 45 : 0;
  const centerDefault = rightVisible ? 55 : 100;

  return (
    <PanelGroup
      key={`h-${rightVisible}`}
      direction="horizontal"
    >
      {/* ── Center ── */}
      <Panel id="center" defaultSize={centerDefault} minSize={20} order={2}>
        <div className={`h-full relative ${isMobileProp ? '' : 'rounded-xl'} border overflow-hidden`} style={{ borderColor: "var(--el-border)", background: "var(--el-chrome)" }}>
          {/* Floating right panel expand — bell (hidden on mobile — bottom nav replaces) */}
          <AnimatePresence>
            {!rightVisible && !isMobileProp && (activeModule === "dashboard" || activeModule === "projects") && (() => {
              const isProjectsMode = activeModule === "projects";
              const isCXO = persona === "cxo";
              const alertCount = isCXO ? 3 : getPersonaAlerts(persona).length; // CXO has 3 alerts
              const reviewCount = 4; // generateReviewItems returns 4 for all personas
              const totalCount = isProjectsMode ? PROJECTS.length : alertCount + reviewCount;
              return (
                <Tip label={isProjectsMode ? "Show project list" : "Expand live feed"} side="bottom">
                <motion.button
                  key="right-fab"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                  className="absolute z-20 flex items-center rounded-lg border hover:scale-105 backdrop-blur-xl transition-all"
                  style={{ top: "10px", right: "10px", height: isTablet ? "36px" : "29px", padding: isTablet ? "0 12px 0 10px" : "0 10px 0 8px", gap: "6px", background: "var(--card-bg)", borderColor: "var(--border)", boxShadow: "0 2px 10px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.04) inset" }}
                  onClick={() => {
                    setRightCollapsed(false);
                  }}
                >
                  <div style={{ position: "relative" }}>
                    {isProjectsMode
                      ? <FolderIcon style={{ fontSize: isTablet ? 15 : 13, color: "var(--muted-foreground)" }} />
                      : <NotificationsActiveIcon style={{ fontSize: isTablet ? 15 : 13, color: "var(--muted-foreground)" }} />
                    }
                    {totalCount > 0 && !isProjectsMode && (
                      <span style={{ position: "absolute", top: "-4px", right: "-5px", fontSize: "10px", fontWeight: 700, color: "#fff", background: "#EF4444", borderRadius: "50%", width: "14px", height: "14px", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, boxShadow: "0 0 5px rgba(239,68,68,0.4)" }}>
                        {totalCount}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: isTablet ? "11px" : "10px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.04em", textTransform: "uppercase", opacity: 0.85 }}>
                    {isProjectsMode ? "Projects" : (isTablet ? "Alerts" : "Feed")}
                  </span>
                </motion.button>
                </Tip>
              );
            })()}
          </AnimatePresence>
          <CenterPanel
            activeModule={activeModule}
            selectedProjectId={selectedProjectId}
            selectedAlertId={selectedAlertId}
            selectedDPRId={selectedDPRId}
            onSelectProject={onSelectProject}
            onSelectAlert={onSelectAlert}
            onSelectDPR={onSelectDPR}
            agentProgress={agentProgress}
            agentRunning={agentRunning}
            onRunPipeline={onRunPipeline}
            onAbortPipeline={onAbortPipeline}
            onModuleChange={onModuleChange}
            persona={persona}
            leftCollapsed={true}
            rightCollapsed={rightCollapsed}
            alertsBellMode={alertsBellMode}
            showProjectCards={showProjectCards}
            onSelectMapState={onSelectMapState}
            selectedMapState={selectedMapState}
            onRunSimulation={onRunSimulation}
            forceShowOrthoKey={forceShowOrthoKey}
          />
        </div>
      </Panel>

      {/* ── Right column ── */}
      {rightVisible && (
        <>
          <VerticalHandle onDragging={onDragging} />
          <Panel
            id="right"
            defaultSize={rightDefault}
            minSize={16}
            maxSize={50}
            collapsible
            collapsedSize={0}
            order={3}
            style={{ overflow: "hidden" }}
            onCollapse={() => setRightCollapsed(true)}
            onExpand={() => setRightCollapsed(false)}
          >
            <div style={{ height: "100%", minWidth: "200px" }}>
              <RightPanel
                activeModule={activeModule}
                selectedProjectId={activeModule === "projects" ? selectedProjectId : null}
                selectedAlertId={selectedAlertId}
                selectedDPRId={selectedDPRId}
                onClose={handleCloseRight}
                onSelectAlert={onSelectAlert}
                onSelectProject={onSelectProject}
                persona={persona}
                onCollapseRight={() => setRightCollapsed(true)}
                isCollapsed={false}
                onViewOrtho={onViewOrtho}
              />
            </div>
          </Panel>
        </>
      )}
    </PanelGroup>
  );
}

/* ══════════════════════════════════════════════════════════════ */

export default function App() {
  /* ── Viewport detection ── */
  const isTablet = useIsTablet();
  const isMobile = useIsMobile();
  const isSmallScreen = isMobile || isTablet;

  /* ── State ── */
  // COMMENTED OUT: Login screen bypassed, default to logged in as Admin (CXO persona)
  // const [loggedIn, setLoggedIn] = useState<boolean>(() => {
  //   try { return localStorage.getItem("akasha-logged-in") === "true"; } catch { return false; }
  // });
  const [loggedIn, setLoggedIn] = useState<boolean>(true);
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [persona, setPersona] = useState<Persona>(() => {
    try {
      const stored = localStorage.getItem("akasha-persona");
      if (stored && ["cxo", "pmag", "manager", "techcomm"].includes(stored)) return stored as Persona;
      return "cxo";
    } catch { return "cxo"; }
  });
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedDPRId, setSelectedDPRId] = useState<string | null>(null);

  // Panel collapse states
  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Side nav collapse state (normal mode)
  const [sideNavCollapsed, setSideNavCollapsed] = useState(true);

  // Favorite project IDs (max 5)
  const [favoriteProjectIds, setFavoriteProjectIds] = useState<Set<string>>(() => new Set());
  const handleToggleFavorite = useCallback((id: string) => {
    setFavoriteProjectIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 5) {
        next.add(id);
      }
      return next;
    });
  }, []);

  const layoutRef = useRef<HTMLDivElement>(null);

  // Agent pipeline state (Auto-PMAG)
  const [agentProgress, setAgentProgress] = useState(0);
  const [agentRunning, setAgentRunning] = useState(false);

  // Copilot sidebar state
  const [copilotCollapsed, setCopilotCollapsed] = useState(false);

  // Selected map state for copilot context
  const [selectedMapState, setSelectedMapState] = useState<string | null>(null);

  // Context mode: side-by-side detail + copilot
  const [contextSelection, setContextSelection] = useState<ContextSelection>(null);
  const [selectedKpiLabel, setSelectedKpiLabel] = useState<string | null>(null);

  /* ── Mutual exclusion: Copilot ↔ SideNav ── */
  const handleCopilotCollapsedChange = useCallback((collapsed: boolean) => {
    setCopilotCollapsed(collapsed);
    // When copilot opens, close sidenav
    if (!collapsed) {
      setSideNavCollapsed(true);
    }
  }, []);

  const handleSideNavCollapsedChange = useCallback((collapsed: boolean) => {
    setSideNavCollapsed(collapsed);
    // When sidenav opens, close copilot
    if (!collapsed) {
      setCopilotCollapsed(true);
    }
  }, []);

  // Simulation Lab navigation state
  const [initialSimScenario, setInitialSimScenario] = useState<SimScenario | null>(null);
  const [forceAILabTab, setForceAILabTab] = useState<"automation" | "simulation" | null>(null);
  const [reviewAlert, setReviewAlert] = useState<Alert | null>(null);
  const [initialSimStep, setInitialSimStep] = useState<number | null>(null);

  const [preferencesOpen, setPreferencesOpen] = useState(false);
  // Dev Tools: State Simulator
  const [devSimState, setDevSimState] = useState<DevSimState>(null);
  const [density, setDensity] = useState<Density>(() => {
    try { return (localStorage.getItem("akasha-density") as Density) || "dense"; } catch { return "dense"; }
  });
  // Persist density
  useEffect(() => {
    try { localStorage.setItem("akasha-density", density); } catch {}
  }, [density]);

  // Sync sim collapsed state with density — open by default in normal mode
  // (simCollapsed kept for future use but suppressed to avoid warnings)

  // Alerts bell mode preference
  const [alertsBellMode, setAlertsBellMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("akasha-alerts-bell");
      if (stored !== null) return stored === "true";
      return true; // default to bell mode
    } catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem("akasha-alerts-bell", String(alertsBellMode)); } catch {}
  }, [alertsBellMode]);

  // Show project cards on map preference
  const [showProjectCards, setShowProjectCards] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("akasha-show-project-cards");
      if (stored !== null) return stored === "true";
      return false; // default to hidden
    } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("akasha-show-project-cards", String(showProjectCards)); } catch {}
  }, [showProjectCards]);

  // SBS Panel preference (default: enabled)
  const [sbsPanelEnabled, setSbsPanelEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("akasha-sbs-panel");
      if (stored !== null) return stored === "true";
      return true;
    } catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem("akasha-sbs-panel", String(sbsPanelEnabled)); } catch {}
  }, [sbsPanelEnabled]);

  // Map State Tooltip preference (default: disabled when SBS is active)
  const [mapTooltipEnabled, setMapTooltipEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("akasha-map-tooltip");
      if (stored !== null) return stored === "true";
      return false;
    } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("akasha-map-tooltip", String(mapTooltipEnabled)); } catch {}
  }, [mapTooltipEnabled]);

  // WCAG Contrast mode preference
  const [contrastMode, setContrastMode] = useState<ContrastMode>(() => {
    try {
      const stored = localStorage.getItem("akasha-contrast-mode");
      if (stored === "wcag-aa" || stored === "wcag-aaa") return stored;
      return "default";
    } catch { return "default"; }
  });
  useEffect(() => {
    try { localStorage.setItem("akasha-contrast-mode", contrastMode); } catch {}
    const html = document.documentElement;
    // Use data-attribute (reliable, avoids next-themes class conflicts)
    html.setAttribute("data-contrast", contrastMode === "wcag-aa" ? "aa" : contrastMode === "wcag-aaa" ? "aaa" : "default");
    // Also maintain CSS classes as fallback
    html.classList.remove("contrast-aa", "contrast-aaa");
    if (contrastMode === "wcag-aa") html.classList.add("contrast-aa");
    else if (contrastMode === "wcag-aaa") html.classList.add("contrast-aaa");
    // Direct CSS variable injection for maximum reliability
    const isLight = html.classList.contains("light");
    if (contrastMode === "wcag-aa") {
      if (isLight) {
        html.style.setProperty("--muted-foreground", "rgba(0, 0, 0, 0.70)");
        html.style.setProperty("--secondary-foreground", "rgba(0, 0, 0, 0.70)");
        html.style.setProperty("--el-text-secondary", "rgba(0, 0, 0, 0.65)");
        html.style.setProperty("--el-text-tertiary", "rgba(0, 0, 0, 0.55)");
        html.style.setProperty("--el-text-quaternary", "rgba(0, 0, 0, 0.50)");
      } else {
        html.style.setProperty("--muted-foreground", "rgba(255, 255, 255, 0.58)");
        html.style.setProperty("--secondary-foreground", "rgba(255, 255, 255, 0.68)");
        html.style.setProperty("--el-text-secondary", "rgba(255, 255, 255, 0.58)");
        html.style.setProperty("--el-text-tertiary", "rgba(255, 255, 255, 0.50)");
        html.style.setProperty("--el-text-quaternary", "rgba(255, 255, 255, 0.45)");
      }
      html.style.setProperty("--text-tertiary", isLight ? "rgba(0, 0, 0, 0.55)" : "rgba(255, 255, 255, 0.58)");
      html.style.setProperty("--text-muted", isLight ? "rgba(0, 0, 0, 0.50)" : "rgba(255, 255, 255, 0.50)");
    } else if (contrastMode === "wcag-aaa") {
      if (isLight) {
        html.style.setProperty("--muted-foreground", "rgba(0, 0, 0, 0.80)");
        html.style.setProperty("--secondary-foreground", "rgba(0, 0, 0, 0.80)");
        html.style.setProperty("--el-text-secondary", "rgba(0, 0, 0, 0.80)");
        html.style.setProperty("--el-text-tertiary", "rgba(0, 0, 0, 0.72)");
        html.style.setProperty("--el-text-quaternary", "rgba(0, 0, 0, 0.65)");
      } else {
        html.style.setProperty("--muted-foreground", "rgba(255, 255, 255, 0.68)");
        html.style.setProperty("--secondary-foreground", "rgba(255, 255, 255, 0.75)");
        html.style.setProperty("--el-text-secondary", "rgba(255, 255, 255, 0.68)");
        html.style.setProperty("--el-text-tertiary", "rgba(255, 255, 255, 0.62)");
        html.style.setProperty("--el-text-quaternary", "rgba(255, 255, 255, 0.62)");
      }
      html.style.setProperty("--text-tertiary", isLight ? "#444444" : "rgba(255, 255, 255, 0.68)");
      html.style.setProperty("--text-muted", isLight ? "#555555" : "rgba(255, 255, 255, 0.62)");
    } else {
      // Default — remove direct overrides, let CSS cascade handle it
      html.style.removeProperty("--muted-foreground");
      html.style.removeProperty("--secondary-foreground");
      html.style.removeProperty("--el-text-secondary");
      html.style.removeProperty("--el-text-tertiary");
      html.style.removeProperty("--el-text-quaternary");
      html.style.removeProperty("--text-tertiary");
      html.style.removeProperty("--text-muted");
    }
  }, [contrastMode]);

  const handleLogin = useCallback((p: Persona) => {
    setPersona(p);
    setLoggedIn(true);
    setActiveModule("dashboard");
    try { localStorage.setItem("akasha-persona", p); } catch {}
  }, []);

  const handleLogout = useCallback(() => {
    setLoggedIn(false);
    setActiveModule("dashboard");
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
  }, []);

  /* ── Handlers ── */
  const handleModuleChange = useCallback((id: ModuleId) => {
    setActiveModule(id);
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
    setAgentProgress(0);
    setAgentRunning(false);
    // Clear context mode when navigating
    setContextSelection(null);
    setSelectedKpiLabel(null);
    setSelectedMapState(null);
    // Clear sim scenario if navigating away from ai-lab
    if (id !== "ai-lab") {
      setInitialSimScenario(null);
      setForceAILabTab(null);
      setReviewAlert(null);
      setInitialSimStep(null);
    }
    // Auto-collapse copilot sidebar when navigating to dedicated copilot page
    if (id === "copilot") {
      setCopilotCollapsed(true);
    }
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
  }, []);

  const handleSelectAlert = useCallback((id: string) => {
    setSelectedAlertId(id);
    setSelectedProjectId(null);
    setSelectedDPRId(null);
  }, []);

  const handleSelectDPR = useCallback((id: string) => {
    setSelectedDPRId(id);
    setSelectedProjectId(null);
    setSelectedAlertId(null);
  }, []);

  const pipelineIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleRunPipeline = useCallback(() => {
    setAgentRunning(true);
    setAgentProgress(0);
    let current = 0;
    if (pipelineIntervalRef.current) clearInterval(pipelineIntervalRef.current);
    pipelineIntervalRef.current = setInterval(() => {
      current++;
      setAgentProgress(current);
      if (current >= 8) {
        if (pipelineIntervalRef.current) clearInterval(pipelineIntervalRef.current);
        pipelineIntervalRef.current = null;
        setAgentRunning(false);
      }
    }, 8000);
  }, []);

  const handleAbortPipeline = useCallback(() => {
    if (pipelineIntervalRef.current) {
      clearInterval(pipelineIntervalRef.current);
      pipelineIntervalRef.current = null;
    }
    setAgentRunning(false);
    setAgentProgress(0);
  }, []);

  const handleCloseRight = useCallback(() => {
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
  }, []);

  /* ── Drone survey ortho view trigger ── */
  const [forceShowOrthoKey, setForceShowOrthoKey] = useState(0);
  const handleViewOrtho = useCallback((_surveyDate: string) => {
    // Reset dismissed state in ProjectsMapView so ortho re-appears
    setForceShowOrthoKey(prev => prev + 1);
  }, []);

  /** Navigate to AI Lab > Simulation tab with a pre-selected scenario */
  const handleRunSimulation = useCallback((scenario?: SimScenario) => {
    if (scenario) setInitialSimScenario(scenario);
    setForceAILabTab("simulation");
    setActiveModule("ai-lab");
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
    setContextSelection(null);
    setSelectedKpiLabel(null);
    setSelectedMapState(null);
  }, []);

  /** Navigate to AI Lab > Copilot Threads tab */
  const handleNavigateToThreads = useCallback(() => {
    // Navigate to dedicated Copilot full-page experience
    setActiveModule("copilot");
    setCopilotCollapsed(true);
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
  }, []);

  /** Navigate to AI Lab > Simulation > Execute step with alert context */
  const handleReviewAlert = useCallback((alert: Alert) => {
    setReviewAlert(alert);
    setInitialSimStep(4);
    setForceAILabTab("simulation");
    setActiveModule("ai-lab");
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
    setContextSelection(null);
    setSelectedKpiLabel(null);
    setSelectedMapState(null);
  }, []);

  /** Context mode: activate side-by-side detail + copilot */
  const handleContextSelect = useCallback((sel: ContextSelection) => {
    setContextSelection(sel);
    if (sel) {
      // Auto-open copilot and close sidenav for side-by-side view
      setCopilotCollapsed(false);
      setSideNavCollapsed(true);
      // Sync selectedMapState for copilot context
      if (sel.type === "map-state") setSelectedMapState(sel.id);
      if (sel.type === "kpi") setSelectedKpiLabel(sel.kpi.label);
      else setSelectedKpiLabel(null);
      if (sel.type === "project") { setSelectedProjectId(sel.id); setSelectedAlertId(null); }
      if (sel.type === "alert") { setSelectedAlertId(sel.id); setSelectedProjectId(null); }
    } else {
      setSelectedKpiLabel(null);
    }
  }, []);

  const handleCloseContext = useCallback(() => {
    setContextSelection(null);
    setSelectedKpiLabel(null);
    setSelectedMapState(null); // Reset map zoom to full India view
    setSelectedProjectId(null);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
    // Don't auto-close copilot — let user control it
  }, []);

  /** Wrapper: map state selection triggers context mode */
  const handleMapStateSelect = useCallback((stateName: string | null) => {
    setSelectedMapState(stateName);
    if (stateName && activeModule === "dashboard" && sbsPanelEnabled && !isMobile) {
      handleContextSelect({ type: "map-state", id: stateName });
    }
  }, [activeModule, handleContextSelect, sbsPanelEnabled, isMobile]);

  /** Wrapper: KPI card click triggers context mode */
  const handleKpiSelect = useCallback((kpi: KpiItem) => {
    handleContextSelect({ type: "kpi", kpi });
  }, [handleContextSelect]);

  /** Wrapper: project selection triggers context mode on dashboard */
  const handleSelectProjectWithContext = useCallback((id: string) => {
    setSelectedProjectId(id);
    setSelectedAlertId(null);
    setSelectedDPRId(null);
    if (isMobile) {
      // On mobile, navigate to full-screen projects page (progressive disclosure)
      setActiveModule("projects");
    } else if (activeModule === "dashboard") {
      handleContextSelect({ type: "project", id });
    }
  }, [activeModule, handleContextSelect, isMobile]);

  /** Wrapper: alert selection triggers context mode on dashboard */
  const handleSelectAlertWithContext = useCallback((id: string) => {
    setSelectedAlertId(id);
    setSelectedProjectId(null);
    setSelectedDPRId(null);
    if (isMobile) {
      setActiveModule("alerts");
    } else if (activeModule === "dashboard") {
      handleContextSelect({ type: "alert", id });
    }
  }, [activeModule, handleContextSelect, isMobile]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") {
        if (contextSelection) {
          handleCloseContext();
        } else {
          setSelectedProjectId(null);
          setSelectedAlertId(null);
          setSelectedDPRId(null);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [contextSelection, handleCloseContext]);

  /* ── Visibility flags ── */
  const isDashboardOverview = activeModule === "dashboard" && !selectedProjectId;
  const isAILab = activeModule === "ai-lab";
  const isProjects = activeModule === "projects";
  const isAlerts = activeModule === "alerts";
  const selectedProjectForKpis = isProjects && selectedProjectId ? PROJECTS.find(p => p.id === selectedProjectId) : null;
  const projectsKpis = selectedProjectForKpis ? getProjectKpis(selectedProjectForKpis) : PROJECT_PAGE_KPIS;
  const isFullScreen = isAILab || activeModule === "copilot" || isAlerts;
  const hasSelection = !!(selectedProjectId || selectedAlertId || selectedDPRId);
  const isSBSActive = !!contextSelection && activeModule === "dashboard";
  const isMapSBS = isSBSActive && contextSelection?.type === "map-state";

  // Effective collapsed = user choice OR contextual auto-collapse OR tablet/mobile viewport
  const rightEffectivelyCollapsed = isSmallScreen || rightCollapsed || !(activeModule === "dashboard" || activeModule === "projects" || hasSelection) || isFullScreen;

  // On tablet/mobile, force sidenav and copilot collapsed for screen real-estate
  const effectiveSideNavCollapsed = isSmallScreen || sideNavCollapsed;
  const effectiveCopilotCollapsed = isSmallScreen || copilotCollapsed;

  // On mobile, disable SBS mode entirely — use full-screen detail views
  const effectiveSBSActive = isSBSActive && !isMobile;

  // Drag handler
  const handleDragging = useCallback((dragging: boolean) => {
    layoutRef.current?.setAttribute("data-panel-dragging", String(dragging));
  }, []);

  // Side nav resizable width
  const [sideNavWidth, setSideNavWidth] = useState(200);
  const handleSideNavDrag = useCallback((deltaX: number) => {
    setSideNavWidth(prev => Math.max(160, Math.min(360, prev + deltaX)));
  }, []);

  // Copilot resizable width — 25% of the usable content area (viewport minus sidenav, padding, gaps)
  const [copilotWidthOverride, setCopilotWidthOverride] = useState<number | null>(null);
  const copilotWidth = copilotWidthOverride ?? Math.round((window.innerWidth - 16 - 52 - 8 - 8) * 0.25);
  const handleCopilotDrag = useCallback((deltaX: number) => {
    // Negative deltaX = dragging left = wider copilot
    setCopilotWidthOverride(prev => {
      const current = prev ?? Math.round((window.innerWidth - 16 - 52 - 8 - 8) * 0.25);
      return Math.max(200, Math.min(Math.round(window.innerWidth * 0.55), current - deltaX));
    });
  }, []);

  // SBS resizable column widths (percentages of container)
  const [sbsMapPct, setSbsMapPct] = useState(30);
  const [sbsDetailPct, setSbsDetailPct] = useState(50);
  const sbsContainerRef = useRef<HTMLDivElement>(null);

  // Reset SBS column widths when context type changes
  useEffect(() => {
    if (isMapSBS) {
      setSbsMapPct(30);
      setSbsDetailPct(35);
    } else if (isSBSActive) {
      setSbsDetailPct(50);
    }
  }, [isSBSActive, isMapSBS]);

  // Drag handler for the handle between Map and Detail (3-col only)
  const handleSBSMapDetailDrag = useCallback((deltaX: number) => {
    const containerW = sbsContainerRef.current?.offsetWidth || window.innerWidth;
    const deltaPct = (deltaX / containerW) * 100;
    setSbsMapPct(prev => {
      const next = Math.max(15, Math.min(50, prev + deltaPct));
      const actualDelta = next - prev;
      setSbsDetailPct(prevD => Math.max(15, prevD - actualDelta));
      return next;
    });
  }, []);

  // Drag handler for the handle between Detail and Copilot
  const handleSBSDetailCopilotDrag = useCallback((deltaX: number) => {
    const containerW = sbsContainerRef.current?.offsetWidth || window.innerWidth;
    const deltaPct = (deltaX / containerW) * 100;
    setSbsDetailPct(prev => {
      const next = Math.max(20, Math.min(70, prev + deltaPct));
      return next;
    });
  }, []);

  /* ── Coming Soon overlay helper ── */
  const comingSoonOverlay = (title: string, desc: string) => (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", background: "var(--surface-overlay)" }}>
      <div className="flex flex-col items-center" style={{ gap: "10px" }}>
        <span style={{ fontSize: "24px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.01em" }}>{title}</span>
        <span className="text-muted-foreground" style={{ fontSize: "11px", maxWidth: "280px", textAlign: "center", lineHeight: 1.5 }}>{desc}</span>
      </div>
    </div>
  );

  /* ── Shared map row props ── */
  const mapRowProps = {
    rightVisible: !rightEffectivelyCollapsed,
    rightCollapsed,
    setRightCollapsed,
    isDashboardOverview,
    isAILab,
    alertsBellMode,
    persona,
    activeModule,
    selectedProjectId,
    selectedAlertId,
    selectedDPRId,
    onSelectProject: handleSelectProjectWithContext,
    onSelectAlert: handleSelectAlertWithContext,
    onSelectDPR: handleSelectDPR,
    agentProgress,
    agentRunning,
    onRunPipeline: handleRunPipeline,
    onAbortPipeline: handleAbortPipeline,
    onModuleChange: handleModuleChange,
    handleCloseRight,
    onDragging: handleDragging,
    showProjectCards,
    onSelectMapState: handleMapStateSelect,
    selectedMapState,
    onRunSimulation: handleRunSimulation,
    isTablet,
    isMobile,
    forceShowOrthoKey,
    onViewOrtho: handleViewOrtho,
  };

  /* ── CenterPanel props (used for AI Lab bypass) ── */
  const centerPanelProps = {
    activeModule,
    selectedProjectId,
    selectedAlertId,
    selectedDPRId,
    onSelectProject: handleSelectProject,
    onSelectAlert: handleSelectAlert,
    onSelectDPR: handleSelectDPR,
    agentProgress,
    agentRunning,
    onRunPipeline: handleRunPipeline,
    onAbortPipeline: handleAbortPipeline,
    onModuleChange: handleModuleChange,
    persona,
    leftCollapsed: true,
    rightCollapsed: true,
    alertsBellMode,
    initialSimScenario,
    forceAILabTab,
    onSelectMapState: setSelectedMapState,
    selectedMapState,
    onRunSimulation: handleRunSimulation,
    onReviewAlert: handleReviewAlert,
    reviewAlert,
    initialSimStep,
    favoriteProjectIds,
    onToggleFavorite: handleToggleFavorite,
    forceShowOrthoKey,
  };

  /* ── Favicon ── */
  useEffect(() => {
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.type = "image/svg+xml";
    link.href = faviconSvg;
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AnimatePresence mode="wait">
      {/* COMMENTED OUT: Login screen bypassed for direct dashboard access */}
      {/* {!loggedIn ? (
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}>
        <LoginScreen onLogin={handleLogin} />
        </motion.div>
      ) : ( */}
      <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1], delay: 0.05 }} style={{ display: "contents" }}>
      {/* Preferences Modal */}
      <PreferencesModal
        open={preferencesOpen}
        onClose={() => setPreferencesOpen(false)}
        density={density}
        onDensityChange={setDensity}
        alertsBellMode={alertsBellMode}
        onAlertsBellModeChange={setAlertsBellMode}
        showProjectCards={showProjectCards}
        onShowProjectCardsChange={setShowProjectCards}
        contrastMode={contrastMode}
        onContrastModeChange={setContrastMode}
        devSimState={devSimState}
        onDevSimStateChange={setDevSimState}
        sbsPanelEnabled={sbsPanelEnabled}
        onSbsPanelEnabledChange={setSbsPanelEnabled}
        mapTooltipEnabled={mapTooltipEnabled}
        onMapTooltipEnabledChange={setMapTooltipEnabled}
      />

      {/* ── Dev Sim State Overlay — full-screen overlay when a simulation state is active ── */}
      <AnimatePresence>
        {devSimState && (
          <motion.div
            key="dev-sim-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[150] flex flex-col"
            style={{ background: "var(--background)", backdropFilter: "blur(16px)" }}
          >
            {/* Dismiss bar at top */}
            <div
              className="shrink-0 flex items-center justify-between"
              style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", background: "var(--card)" }}
            >
              <div className="flex items-center" style={{ gap: "8px" }}>
                <div className="animate-pulse" style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#F59E0B" }} />
                <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#F59E0B" }}>
                  DEV SIMULATION ACTIVE
                </span>
                <span className="text-muted-foreground" style={{ fontSize: "10px" }}>
                  — {DEV_SIM_OPTIONS.find(o => o.value === devSimState)?.label}
                </span>
              </div>
              <div className="flex items-center" style={{ gap: "8px" }}>
                <button
                  className="flex items-center transition-colors hover:bg-white/10"
                  style={{
                    gap: "4px", padding: "4px 12px", borderRadius: "6px",
                    background: "var(--accent)", border: "1px solid var(--border)",
                    cursor: "pointer", color: "var(--foreground)", fontSize: "10px", fontWeight: 500,
                  }}
                  onClick={() => setPreferencesOpen(true)}
                >
                  Switch State
                </button>
                <button
                  className="flex items-center transition-colors hover:bg-white/10"
                  style={{
                    gap: "4px", padding: "4px 12px", borderRadius: "6px",
                    background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)",
                    cursor: "pointer", color: "#EF4444", fontSize: "10px", fontWeight: 600,
                  }}
                  onClick={() => setDevSimState(null)}
                >
                  Exit Simulation
                </button>
              </div>
            </div>
            {/* State content */}
            <div className="flex-1 overflow-auto">
              <DevSimOverlay
                state={devSimState}
                onGoHome={() => { setDevSimState(null); setActiveModule("dashboard"); }}
                onRetry={() => setDevSimState(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Global Copilot expand FAB — hidden on mobile (bottom nav replaces it) ── */}
      <AnimatePresence>
      {activeModule !== "copilot" && effectiveCopilotCollapsed && !effectiveSBSActive && !isMobile && (
        <motion.div
          key="copilot-fab"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ position: "fixed", right: "18px", top: "18px", zIndex: 9999 }}
        >
        <Tip label="Expand Adani Intelligence" side="bottom">
        <button
          className="flex items-center rounded-lg border hover:scale-105 backdrop-blur-xl transition-all"
          style={{
            height: isTablet ? "36px" : "29px",
            padding: isTablet ? "0 12px 0 10px" : "0 10px 0 8px",
            gap: "6px",
            background: "linear-gradient(135deg, rgba(167,139,250,0.15), rgba(117,71,156,0.12))",
            borderColor: "rgba(167,139,250,0.40)",
            boxShadow: "0 3px 15px rgba(0,0,0,0.25), 0 0 0 1px rgba(167,139,250,0.10) inset",
            cursor: "pointer",
          }}
          onClick={() => {
            if (isTablet) {
              setActiveModule("copilot");
              setCopilotCollapsed(true);
            } else {
              handleCopilotCollapsedChange(false);
            }
          }}
        >
          <SmartToyIcon style={{ fontSize: isTablet ? 15 : 13, color: "#A78BFA" }} />
          <span style={{ fontSize: isTablet ? "11px" : "10px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.04em", textTransform: "uppercase", opacity: 0.85 }}>Adani Intelligence</span>
        </button>
        </Tip>
        </motion.div>
      )}
      </AnimatePresence>

      {density === "dense" ? (
      /* ═══════════════════════════════════════════════════════════
         DENSE MODE — side nav + everything in viewport, no scroll
         ═══════════════════════════════════════════════════════════ */
      <div ref={layoutRef} data-mobile={isMobile || undefined} className="fixed inset-0 overflow-hidden bg-background flex" style={{ fontFamily: "var(--font-inter)", paddingTop: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingLeft: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingRight: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingBottom: isMobile ? "80px" : effectiveSBSActive ? "0px" : isTablet ? "6px" : "8px", gap: "0px" }}>

        {/* ── Left: Side Navigation (hidden in SBS mode and on mobile — replaced by bottom nav) ── */}
        {!effectiveSBSActive && !isMobile && (
        <SideNav
          activeModule={activeModule}
          onModuleChange={handleModuleChange}
          persona={persona}
          onPersonaChange={setPersona}
          onLogout={handleLogout}
          onOpenPreferences={() => setPreferencesOpen(true)}
          alertsBellMode={alertsBellMode}
          onSelectAlert={handleSelectAlert}
          collapsed={effectiveSideNavCollapsed}
          onCollapsedChange={handleSideNavCollapsedChange}
          expandedWidth={sideNavWidth}
          onAILabTabChange={setForceAILabTab}
          onOpenCopilot={() => {
            setActiveModule("copilot");
            setCopilotCollapsed(true);
          }}
          favoriteProjectIds={favoriteProjectIds}
          onSelectProject={handleSelectProjectWithContext}
        />
        )}

        {/* ── Drag handle between SideNav and content ── */}
        {!effectiveSBSActive && !isMobile && !effectiveSideNavCollapsed && <SideNavResizeHandle onDrag={handleSideNavDrag} />}

        {/* ── Center: Main content column ── */}
        <div className={`flex-1 min-w-0 flex flex-col ${isFullScreen ? 'overflow-hidden' : 'overflow-hidden'}`} style={{ gap: effectiveSBSActive ? "0px" : isMobile ? "4px" : isTablet ? "4px" : "6px", marginLeft: (!effectiveSBSActive && !isMobile && effectiveSideNavCollapsed) ? (isTablet ? "6px" : "8px") : undefined }}>

          {/* ── Metrics Strip (dashboard overview + projects page, hidden in SBS) ── */}
          {(isDashboardOverview || isProjects) && !effectiveSBSActive && (
            <div className="shrink-0 overflow-hidden">
              <MetricsStrip
                key={isProjects ? `project-${selectedProjectId || "all"}` : "dashboard"}
                persona={persona}
                compact={isSmallScreen}
                scrollable={isSmallScreen || !effectiveSideNavCollapsed}
                onRunSimulation={(kpiLabel, actionType) => handleRunSimulation()}
                onKpiSelect={isProjects ? undefined : handleKpiSelect}
                customKpis={isProjects ? projectsKpis : undefined}
              />
            </div>
          )}

          {/* ── Main content (map row) or Context Detail Panel ── */}
          <div className={`${isFullScreen ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1 min-h-0'} relative`}>
            {effectiveSBSActive ? (
              <div
                ref={sbsContainerRef}
                className="h-full flex"
                style={{ position: "relative" }}
              >
                {/* Floating Exit SBS FAB */}
                <Tip label="Exit side-by-side view (Esc)" side="top">
                <button
                  className="flex items-center rounded-lg border hover:scale-105 backdrop-blur-xl transition-all"
                  style={{
                    position: "absolute", bottom: "16px", left: "50%", transform: "translateX(-50%)",
                    zIndex: 100, height: isTablet ? "44px" : "30px", padding: isTablet ? "0 18px 0 14px" : "0 14px 0 10px", gap: "6px",
                    background: "linear-gradient(135deg, rgba(189,56,97,0.18), rgba(117,71,156,0.14))",
                    borderColor: "rgba(189,56,97,0.40)",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.35), 0 0 0 1px rgba(189,56,97,0.10) inset",
                    cursor: "pointer",
                  }}
                  onClick={handleCloseContext}
                >
                  <CloseFullscreenIcon style={{ fontSize: isTablet ? 15 : 13, color: "#BD3861" }} />
                  <span style={{ fontSize: isTablet ? "11px" : "10px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>EXIT SBS VIEW</span>
                </button>
                </Tip>

                {/* COL 1: Map — only for map-state context, hidden on tablet */}
                {isMapSBS && !isTablet && (
                  <>
                    <div className="h-full overflow-hidden" style={{ width: `${sbsMapPct}%`, minWidth: "120px", position: "relative", background: "var(--el-chrome)", flexShrink: 0 }}>
                      <MapCanvas
                        selectedProjectId={null}
                        onSelectProject={(id) => { if (id) handleSelectProjectWithContext(id); }}
                        onSelectMapState={handleMapStateSelect}
                        selectedMapState={selectedMapState}
                        onRunSimulation={handleRunSimulation}
                        hideStateTooltip
                      />
                    </div>
                    <SBSResizeHandle onDrag={handleSBSMapDetailDrag} />
                  </>
                )}

                {/* COL 2: Context Detail Panel */}
                <div className="h-full overflow-hidden" style={{ width: isTablet ? "55%" : `${sbsDetailPct}%`, minWidth: "200px", flexShrink: 0 }}>
                  <ContextDetailPanel
                    key={`ctx-${contextSelection!.type}-${"id" in contextSelection! ? contextSelection!.id : "kpi"}`}
                    selection={contextSelection!}
                    onClose={handleCloseContext}
                    persona={persona}
                    onSelectProject={handleSelectProjectWithContext}
                    onRunSimulation={() => handleRunSimulation()}
                    onReviewAlert={handleReviewAlert}
                    fullScreen
                  />
                </div>
                {!isTablet && <SBSResizeHandle onDrag={handleSBSDetailCopilotDrag} />}

                {/* COL 3: Copilot */}
                <div className="h-full overflow-hidden" style={{ flex: 1, minWidth: isTablet ? "160px" : "200px" }}>
                  <CopilotPanel
                    collapsed={false}
                    onCollapsedChange={(collapsed) => { handleCopilotCollapsedChange(collapsed); if (collapsed) handleCloseContext(); }}
                    activeModule={activeModule}
                    persona={persona}
                    selectedProjectId={selectedProjectId}
                    selectedAlertId={selectedAlertId}
                    selectedMapState={selectedMapState}
                    selectedKpiLabel={selectedKpiLabel}
                    onNavigateToThreads={handleNavigateToThreads}
                    noBorderRadius
                  />
                </div>
              </div>
            ) : isFullScreen ? (
              <div className="h-full rounded-xl overflow-hidden" style={{ outline: "1px solid var(--el-border)", outlineOffset: "-1px", background: "var(--el-chrome)" }}>
                <CenterPanel {...centerPanelProps} />
              </div>
            ) : (
              <MapRow {...mapRowProps} />
            )}
          </div>
        </div>

        {/* ── Right: PMAG Copilot sidebar (resizable) — hidden when on dedicated Copilot page, SBS, or mobile ── */}
        <AnimatePresence>
        {activeModule !== "copilot" && !effectiveCopilotCollapsed && !effectiveSBSActive && !isMobile && (
        <motion.div
          key="copilot-sidebar-dense"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: copilotWidth, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="shrink-0 h-full flex"
          style={{ minWidth: 0, overflow: "hidden" }}
        >
          <CopilotResizeHandle onDrag={handleCopilotDrag} />
          <div className="flex-1 h-full" style={{ minWidth: "200px" }}>
            <CopilotPanel
              collapsed={effectiveCopilotCollapsed}
              onCollapsedChange={handleCopilotCollapsedChange}
              activeModule={activeModule}
              persona={persona}
              selectedProjectId={selectedProjectId}
              selectedAlertId={selectedAlertId}
              selectedMapState={selectedMapState}
              selectedKpiLabel={selectedKpiLabel}
              onNavigateToThreads={handleNavigateToThreads}
            />
          </div>
        </motion.div>
        )}
        </AnimatePresence>
      </div>
      ) : (
      /* ═════════════════════════════════════════════════════════
         NORMAL MODE — left side nav + scrollable main content
         ════���══════════════════════════════════════════════════════ */
      <div ref={layoutRef} data-mobile={isMobile || undefined} className="fixed inset-0 bg-background flex" style={{ fontFamily: "var(--font-inter)", paddingTop: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingLeft: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingRight: effectiveSBSActive ? "0px" : isMobile ? "0px" : isTablet ? "6px" : "8px", paddingBottom: isMobile ? "80px" : effectiveSBSActive ? "0px" : isTablet ? "6px" : "8px", gap: "0px" }}>

        {/* ── Left: Side Navigation (hidden in SBS mode and on mobile) ── */}
        {!effectiveSBSActive && !isMobile && (
        <SideNav
          activeModule={activeModule}
          onModuleChange={handleModuleChange}
          persona={persona}
          onPersonaChange={setPersona}
          onLogout={handleLogout}
          onOpenPreferences={() => setPreferencesOpen(true)}
          alertsBellMode={alertsBellMode}
          onSelectAlert={handleSelectAlert}
          collapsed={effectiveSideNavCollapsed}
          onCollapsedChange={handleSideNavCollapsedChange}
          expandedWidth={sideNavWidth}
          onAILabTabChange={setForceAILabTab}
          onOpenCopilot={() => {
            setActiveModule("copilot");
            setCopilotCollapsed(true);
          }}
          favoriteProjectIds={favoriteProjectIds}
          onSelectProject={handleSelectProjectWithContext}
        />
        )}

        {/* ── Drag handle between SideNav and content ── */}
        {!effectiveSBSActive && !isMobile && !effectiveSideNavCollapsed && <SideNavResizeHandle onDrag={handleSideNavDrag} />}

        {/* ── Right: Scrollable main content column ── */}
        <div className={`flex-1 min-w-0 flex flex-col ${effectiveSBSActive ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'}`} style={{ gap: effectiveSBSActive ? "0px" : isMobile ? "4px" : isTablet ? "4px" : "6px", marginLeft: (!effectiveSBSActive && !isMobile && effectiveSideNavCollapsed) ? (isTablet ? "6px" : "8px") : undefined }}>
          {/* ── Metrics Strip (dashboard overview + projects page, hidden in SBS) ── */}
          {(isDashboardOverview || isProjects) && !effectiveSBSActive && (
            <div className="shrink-0 overflow-hidden">
              <MetricsStrip
                key={isProjects ? `project-${selectedProjectId || "all"}` : "dashboard"}
                persona={persona}
                compact={isSmallScreen}
                scrollable={isSmallScreen || !effectiveSideNavCollapsed}
                onRunSimulation={(kpiLabel, actionType) => handleRunSimulation()}
                onKpiSelect={isProjects ? undefined : handleKpiSelect}
                customKpis={isProjects ? projectsKpis : undefined}
              />
            </div>
          )}

          {/* ── Map Row — takes ~full viewport height ── */}
          {isFullScreen ? (
            <div className="shrink-0 rounded-xl overflow-hidden" style={{ height: isMobile ? "calc(100vh - 70px)" : "calc(100vh - 80px)", minHeight: isMobile ? "300px" : "500px", outline: "1px solid var(--el-border)", outlineOffset: "-1px", background: "var(--el-chrome)", borderRadius: isMobile ? "0px" : undefined }}>
              <CenterPanel {...centerPanelProps} />
            </div>
          ) : effectiveSBSActive ? (
            <div
              ref={sbsContainerRef}
              className="flex-1 min-h-0 flex"
              style={{
                height: "100%",
                position: "relative",
              }}
            >
              {/* Floating Exit SBS FAB */}
              <Tip label="Exit side-by-side view (Esc)" side="top">
              <button
                className="flex items-center rounded-lg border hover:scale-105 backdrop-blur-xl transition-all"
                style={{
                  position: "absolute", bottom: "16px", left: "50%", transform: "translateX(-50%)",
                  zIndex: 100, height: isTablet ? "44px" : "30px", padding: isTablet ? "0 18px 0 14px" : "0 14px 0 10px", gap: "6px",
                  background: "linear-gradient(135deg, rgba(189,56,97,0.18), rgba(117,71,156,0.14))",
                  borderColor: "rgba(189,56,97,0.40)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.35), 0 0 0 1px rgba(189,56,97,0.10) inset",
                  cursor: "pointer",
                }}
                onClick={handleCloseContext}
              >
                <CloseFullscreenIcon style={{ fontSize: isTablet ? 15 : 13, color: "#BD3861" }} />
                <span style={{ fontSize: isTablet ? "11px" : "10px", fontWeight: 700, color: "var(--foreground)", letterSpacing: "0.06em", textTransform: "uppercase" }}>EXIT SBS VIEW</span>
              </button>
              </Tip>

              {/* COL 1: Map — hidden on tablet */}
              {isMapSBS && !isTablet && (
                <>
                  <div className="h-full overflow-hidden" style={{ width: `${sbsMapPct}%`, minWidth: "120px", position: "relative", background: "var(--el-chrome)", flexShrink: 0 }}>
                    <MapCanvas
                      selectedProjectId={null}
                      onSelectProject={(id) => { if (id) handleSelectProjectWithContext(id); }}
                      onSelectMapState={handleMapStateSelect}
                      selectedMapState={selectedMapState}
                      onRunSimulation={handleRunSimulation}
                      hideStateTooltip
                    />
                  </div>
                  <SBSResizeHandle onDrag={handleSBSMapDetailDrag} />
                </>
              )}

              {/* COL 2: Context Detail Panel */}
              <div className="h-full overflow-hidden" style={{ width: isTablet ? "55%" : `${sbsDetailPct}%`, minWidth: "200px", flexShrink: 0 }}>
                <ContextDetailPanel
                  key={`ctx-${contextSelection!.type}-${"id" in contextSelection! ? contextSelection!.id : "kpi"}`}
                  selection={contextSelection!}
                  onClose={handleCloseContext}
                  persona={persona}
                  onSelectProject={handleSelectProjectWithContext}
                  onRunSimulation={() => handleRunSimulation()}
                  onReviewAlert={handleReviewAlert}
                  fullScreen
                />
              </div>
              {!isTablet && <SBSResizeHandle onDrag={handleSBSDetailCopilotDrag} />}

              {/* COL 3: Copilot */}
              <div className="h-full overflow-hidden" style={{ flex: 1, minWidth: isTablet ? "160px" : "200px" }}>
                <CopilotPanel
                  collapsed={false}
                  onCollapsedChange={(collapsed) => { handleCopilotCollapsedChange(collapsed); if (collapsed) handleCloseContext(); }}
                  activeModule={activeModule}
                  persona={persona}
                  selectedProjectId={selectedProjectId}
                  selectedAlertId={selectedAlertId}
                  selectedMapState={selectedMapState}
                  selectedKpiLabel={selectedKpiLabel}
                  onNavigateToThreads={handleNavigateToThreads}
                  noBorderRadius
                />
              </div>
            </div>
          ) : (
            <div className="shrink-0 relative" style={{ height: isMobile ? "calc(100vh - 130px)" : "calc(100vh - 120px)", minHeight: isMobile ? "300px" : "500px" }}>
              <MapRow {...mapRowProps} />
            </div>
          )}
        </div>

        {/* ── Right: PMAG Copilot sidebar (resizable) — hidden when on dedicated Copilot page, SBS, or mobile ── */}
        <AnimatePresence>
        {activeModule !== "copilot" && !effectiveCopilotCollapsed && !effectiveSBSActive && !isMobile && (
        <motion.div
          key="copilot-sidebar-normal"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: copilotWidth, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="shrink-0 h-full flex"
          style={{ minWidth: 0, overflow: "hidden" }}
        >
          <CopilotResizeHandle onDrag={handleCopilotDrag} />
          <div className="flex-1 h-full" style={{ minWidth: "200px" }}>
            <CopilotPanel
              collapsed={effectiveCopilotCollapsed}
              onCollapsedChange={handleCopilotCollapsedChange}
              activeModule={activeModule}
              persona={persona}
              selectedProjectId={selectedProjectId}
              selectedAlertId={selectedAlertId}
              selectedMapState={selectedMapState}
              selectedKpiLabel={selectedKpiLabel}
              onNavigateToThreads={handleNavigateToThreads}
            />
          </div>
        </motion.div>
        )}
        </AnimatePresence>
      </div>
      )}
      </motion.div>
      {/* )} */} {/* COMMENTED OUT: Closing brace for login conditional */}
      </AnimatePresence>

      {/* ── Mobile Bottom Navigation ── */}
      {loggedIn && isMobile && (
        <MobileBottomNav
          activeModule={activeModule}
          onModuleChange={handleModuleChange}
          alertCount={(persona === "cxo" ? 3 : getPersonaAlerts(persona).length) + 4}
        />
      )}
    </ThemeProvider>
  );
}