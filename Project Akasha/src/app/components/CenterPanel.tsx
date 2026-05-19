import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import FolderIcon from "@mui/icons-material/Folder";
import DescriptionIcon from "@mui/icons-material/Description";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ThumbDownAltOutlinedIcon from "@mui/icons-material/ThumbDownAltOutlined";
import {
  PROJECTS, ALERTS, DPR_DATA, STATUS_MAP,
  type ModuleId, type Persona, type Alert,
  getRiskColor,
  getPersonaAlerts,
} from "./data";
import { MapCanvas } from "./MapCanvas";
import { AILabPipeline } from "./AILabPipeline";
import type { SimScenario } from "./ailab/SimulationWorkflow";
import { CopilotFullPage } from "./ailab/CopilotFullPage";
import { AlertsPage } from "./AlertsPage";
import { ProjectsPage } from "./ProjectsPage";
import { Tip } from "./ui/tip";
import { ProjectsMapView } from "./ProjectsMapView";

/* ─── Stagger container + child variants ─── */
/* Apple-style subtle reveal: minimal travel, gentle fade */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03, delayChildren: 0.02 } },
};
const staggerItem = {
  hidden: { opacity: 0, y: 2 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } },
};
const staggerItemScale = {
  hidden: { opacity: 0, scale: 0.99, y: 2 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] } },
};

/* ─── Shared layout transition for panel-resize morphing ─── */
const layoutTransition = { layout: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as const } };

/* ─── Shared Progress Bar ─── */
function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ height: "4px", background: "var(--el-inner)", borderRadius: "2px", overflow: "hidden" }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(pct, 100)}%` }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
        style={{ height: "100%", background: color, borderRadius: "2px" }}
      />
    </div>
  );
}

/* ─── Status Badge ── */
function StatusBadge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span style={{ background: `${color}1a`, color, border: `1px solid ${color}33`, borderRadius: 9999, padding: "2px 8px", fontSize: "9px", fontWeight: 600, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

/* ─── "View More" button ─── */
function ViewMoreButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
      style={{ gap: "4px", fontSize: "9px", fontWeight: 500, padding: "4px 0" }}
      onClick={onClick}
    >
      {label} <ArrowForwardIcon style={{ fontSize: 11 }} />
    </button>
  );
}

/* ─── Bento Section Card ─── */
function BentoCard({ title, icon, headerRight, children, enableDragScroll }: {
  title: string;
  icon: React.ReactNode;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  enableDragScroll?: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startY: 0, scrollStart: 0 });

  const onDragMouseDown = useCallback((e: React.MouseEvent) => {
    if (!enableDragScroll || e.button !== 0) return;
    const el = contentRef.current;
    if (!el) return;
    dragState.current = { active: true, startY: e.clientY, scrollStart: el.scrollTop };
    el.style.cursor = "grabbing";
    el.style.userSelect = "none";
  }, [enableDragScroll]);

  useEffect(() => {
    if (!enableDragScroll) return;
    const onMove = (e: MouseEvent) => {
      if (!dragState.current.active) return;
      const el = contentRef.current;
      if (!el) return;
      el.scrollTop = dragState.current.scrollStart - (e.clientY - dragState.current.startY);
    };
    const onUp = () => {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      const el = contentRef.current;
      if (el) { el.style.cursor = ""; el.style.userSelect = ""; }
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
  }, [enableDragScroll]);

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col" style={{ minHeight: 0 }}>
      <div className="flex items-center justify-between shrink-0" style={{ padding: "6px 10px", borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center" style={{ gap: "6px" }}>
          <span style={{ color: "#06B6D4", display: "flex" }}>{icon}</span>
          <span className="text-foreground" style={{ fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{title}</span>
        </div>
        {headerRight}
      </div>
      <div
        ref={contentRef}
        className={`flex-1 ${enableDragScroll ? '[&::-webkit-scrollbar]:hidden' : ''}`}
        style={{
          padding: "6px 10px",
          overflow: enableDragScroll ? "hidden auto" : "visible",
          scrollbarWidth: "none",
          cursor: enableDragScroll ? "grab" : undefined,
        }}
        onMouseDown={onDragMouseDown}
      >
        {children}
      </div>
    </div>
  );
}

/* ─── Truncation-aware tooltip (Shadcn-anchored, delayed) ─── */
function TruncTooltip({ text, style, className }: { text: string; style?: React.CSSProperties; className?: string }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const checkTruncation = useCallback(() => {
    const el = spanRef.current;
    if (el) setIsTruncated(el.scrollWidth > el.clientWidth);
  }, []);

  return (
    <Tip label={isTruncated ? text : ""} side="top" sideOffset={4}>
      <span
        ref={spanRef}
        className={className}
        style={style}
        onMouseEnter={checkTruncation}
      >
        {text}
      </span>
    </Tip>
  );
}

/* ─── Page transition variants for module switching ─── */
const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: [0.4, 0, 1, 1] } },
};

/* ════════════════════════════════════════════════════════════════ */
/* Dashboard Center — Map + Condensed Bento Summaries              */
/* ════════════════════════════════════════════════════════════════ */
function DashboardCenter({
  onSelectProject,
  onSelectAlert,
  onModuleChange,
  persona,
  leftCollapsed,
  rightCollapsed,
  alertsBellMode,
  showProjectCards,
  onSelectMapState,
  selectedMapState,
  onRunSimulation,
  onReviewAlert,
}: {
  onSelectProject: (id: string) => void;
  onSelectAlert: (id: string) => void;
  onModuleChange: (id: ModuleId) => void;
  persona: Persona;
  leftCollapsed?: boolean;
  rightCollapsed?: boolean;
  alertsBellMode?: boolean;
  showProjectCards?: boolean;
  onSelectMapState?: (stateName: string | null) => void;
  selectedMapState?: string | null;
  onRunSimulation?: (scenario: SimScenario) => void;
  onReviewAlert?: (alert: Alert) => void;
}) {
  const criticalAlerts = getPersonaAlerts(persona).filter(a => a.riskScore > 70);
  const showDPR = persona !== "cxo";
  const showAgents = persona !== "cxo";
  const showAlertsBento = persona !== "cxo" && !alertsBellMode;
  const [hoveredExpMarker, setHoveredExpMarker] = useState<string | null>(null);
  const [projectsHeight, setProjectsHeight] = useState(0);
  const [hoveredCardProject, setHoveredCardProject] = useState<string | null>(null);

  /* Measure projects overlay height for layer control positioning */
  const projectsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = projectsRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => { setProjectsHeight(entry.contentRect.height); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build bento cards
  const bentoCards: React.ReactNode[] = [];

  // Alerts — hidden for CXO (already in Live Feed right panel)
  if (showAlertsBento) {
    bentoCards.push(
      <BentoCard
        key="alerts"
        title={`Alerts (${getPersonaAlerts(persona).length})`}
        icon={<WarningAmberIcon style={{ fontSize: 14 }} />}
        headerRight={<ViewMoreButton label="View All" onClick={() => onModuleChange("alerts")} />}
        enableDragScroll
      >
        <div className="flex flex-col" style={{ gap: "4px" }}>
          {criticalAlerts.map(a => (
            <AlertBentoItem
              key={a.id}
              alert={a}
              onSelectAlert={onSelectAlert}
              onModuleChange={onModuleChange}
              onReviewAlert={onReviewAlert}
            />
          ))}
        </div>
      </BentoCard>
    );
  }

  // DPR — hidden for CXO
  if (showDPR) {
    bentoCards.push(
      <BentoCard
        key="dpr"
        title="DPR Tracker"
        icon={<DescriptionIcon style={{ fontSize: 14 }} />}
        headerRight={DPR_DATA.length > 0 ? <ViewMoreButton label="View All" onClick={() => onModuleChange("dpr")} /> : undefined}
      >
        {DPR_DATA.length === 0 ? (
          <div className="flex flex-col items-center justify-center" style={{ padding: "20px 0", gap: "8px" }}>
            <DescriptionIcon style={{ fontSize: 32, color: "var(--muted-foreground)", opacity: 0.3 }} />
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)", textAlign: "center" }}>No DPR data available</span>
          </div>
        ) : (
          <div className="flex flex-col" style={{ gap: "5px" }}>
            {DPR_DATA.map(dpr => (
              <div key={dpr.id} className="flex items-center justify-between" style={{ padding: "2px 0" }}>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: dpr.status === "processed" ? "#10B981" : dpr.status === "processing" ? "#3B82F6" : "#EF4444", flexShrink: 0 }} />
                  <span className="text-foreground" style={{ fontSize: "10px" }}>{dpr.project}</span>
                </div>
                <span style={{ fontSize: "9px", fontWeight: 600, color: dpr.status === "processed" ? "#10B981" : dpr.status === "processing" ? "#3B82F6" : "#EF4444" }}>
                  {dpr.status === "processed" ? "Done" : dpr.status === "processing" ? `${dpr.activities} acts` : "Missing"}
                </span>
              </div>
            ))}
            <div className="flex items-center" style={{ gap: "6px", marginTop: "2px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "9px" }}>Today: 2/3 submitted</span>
            </div>
          </div>
        )}
      </BentoCard>
    );
  }

  // Agents — hidden for CXO
  if (showAgents) {
    bentoCards.push(
      <BentoCard
        key="agents"
        title="Agents"
        icon={<SmartToyIcon style={{ fontSize: 14 }} />}
        headerRight={<ViewMoreButton label="View All" onClick={() => onModuleChange("ai-lab")} />}
      >
        <div className="flex flex-col" style={{ gap: "3px" }}>
          <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
            <span className="text-foreground" style={{ fontSize: "12px", fontWeight: 700 }}>8/8</span>
            <StatusBadge color="#10B981">All Live</StatusBadge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "9px" }}>Avg Response</span>
            <span className="text-foreground" style={{ fontSize: "10px", fontFamily: "var(--font-mono)" }}>2.8s</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "9px" }}>Success Rate</span>
            <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>99.2%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "9px" }}>Last 24h Runs</span>
            <span className="text-foreground" style={{ fontSize: "10px", fontFamily: "var(--font-mono)" }}>127</span>
          </div>
        </div>
      </BentoCard>
    );
  }

  const bentoColumns = `repeat(${bentoCards.length}, 1fr)`;

  return (
    <div className="h-full flex flex-col">
      {/* Map + overlaid project cards — map is spatial context, projects take generous bottom area */}
      <motion.div layout transition={layoutTransition} className="flex-1 min-h-0 overflow-hidden relative" style={{ minHeight: "200px" }}>
        <MapCanvas selectedProjectId={null} onSelectProject={(id) => { if (id) onSelectProject(id); }} leftCollapsed={leftCollapsed} rightCollapsed={rightCollapsed} bottomOffset={showProjectCards ? projectsHeight : 0} highlightedProjectId={hoveredCardProject} onSelectMapState={onSelectMapState} selectedMapState={selectedMapState} onRunSimulation={onRunSimulation} />

        {/* Project cards floating at bottom of map — generous height */}
        <AnimatePresence>
        {showProjectCards && (
        <motion.div
          ref={projectsRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute bottom-0 left-0 right-0 z-10"
          style={{ padding: "10px 10px", background: "linear-gradient(to top, var(--surface-overlay) 0%, var(--surface-overlay) 40%, transparent 100%)" }}
        >

          <motion.div layout transition={layoutTransition} className="flex project-cards-scroll" style={{ gap: "8px", overflowX: "auto", overflowY: "hidden", flexWrap: "nowrap" }} variants={staggerContainer} initial="hidden" animate="show">
            {PROJECTS.map((p) => {
              const statusColor = STATUS_MAP[p.status].color;
              const isBehind = p.completion < p.expectedCompletion;
              const expectedPct = Math.min(p.expectedCompletion, 100);
              return (
              <motion.button
                key={p.id}
                layout
                transition={layoutTransition}
                variants={staggerItemScale}
                className="rounded-lg border transition-all hover:border-foreground/20 text-left group relative shrink-0"
                style={{ flex: "1 1 180px", maxWidth: "280px", minWidth: "160px", padding: "8px 10px", background: "var(--card)", borderColor: hoveredCardProject === p.id ? `${statusColor}40` : "var(--el-border)" }}
                onClick={() => onSelectProject(p.id)}
                onMouseEnter={() => setHoveredCardProject(p.id)}
                onMouseLeave={() => setHoveredCardProject(null)}
              >
                {/* Row 1: Name + Capacity · SPI */}
                <div className="flex items-center justify-between" style={{ gap: "6px", marginBottom: "6px" }}>
                  <div className="flex items-center" style={{ gap: "5px", minWidth: 0, overflow: "hidden" }}>
                    <TruncTooltip text={p.name} style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }} />
                    <span style={{ fontSize: "9px", fontWeight: 500, color: "var(--muted-foreground)", whiteSpace: "nowrap", flexShrink: 0 }}>{p.capacity}</span>
                  </div>
                  <span className="flex items-center shrink-0" style={{ gap: "3px", fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                    SPI <span style={{ fontWeight: 700, color: statusColor }}>{p.spi.toFixed(2)}</span>
                  </span>
                </div>

                {/* Row 2: Dual progress bar */}
                <div style={{ position: "relative" }}>
                  {/* Labels above bar */}
                  <div className="flex items-center justify-between" style={{ marginBottom: "3px" }}>
                    <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                      {p.completion}%
                    </span>
                    {isBehind && (
                      <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                        Expected {expectedPct}%
                      </span>
                    )}
                  </div>
                  {/* Bar track */}
                  <div style={{ position: "relative", height: "4px", background: "var(--el-inner)", borderRadius: "2px" }}>
                    {/* Expected fill — tonal */}
                    {isBehind && (
                      <div style={{ position: "absolute", top: 0, left: 0, width: `${expectedPct}%`, height: "100%", background: `${statusColor}25`, borderRadius: "2px" }} />
                    )}
                    {/* Actual fill — solid */}
                    <div style={{ position: "absolute", top: 0, left: 0, width: `${p.completion}%`, height: "100%", background: statusColor, borderRadius: "2px", transition: "width 0.4s ease" }} />
                    {/* Expected marker dot */}
                    {isBehind && (
                      <div
                        className="expected-marker"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: `${expectedPct}%`,
                          transform: "translate(-50%, -50%)",
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: "var(--card)",
                          border: `1.5px solid ${statusColor}`,
                          cursor: "default",
                          zIndex: 2,
                        }}
                        onMouseEnter={() => setHoveredExpMarker(p.id)}
                        onMouseLeave={() => setHoveredExpMarker(null)}
                      >
                        {/* Inner dot */}
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "3px", height: "3px", borderRadius: "50%", background: statusColor }} />
                        {/* Hover tooltip */}
                        <AnimatePresence>
                        {hoveredExpMarker === p.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
                            onMouseEnter={() => setHoveredExpMarker(p.id)}
                            onMouseLeave={() => setHoveredExpMarker(null)}
                            style={{
                              position: "absolute",
                              bottom: "calc(100% + 8px)",
                              left: "50%",
                              transform: "translateX(-50%)",
                              width: "200px",
                              background: "var(--surface-overlay)",
                              border: `1px solid ${statusColor}40`,
                              borderRadius: "6px",
                              padding: "8px 10px",
                              backdropFilter: "blur(12px)",
                              boxShadow: `0 4px 16px rgba(0,0,0,0.6), 0 0 6px ${statusColor}15`,
                              zIndex: 50,
                            }}
                          >
                            <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
                              <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: statusColor, flexShrink: 0 }} />
                              <span style={{ fontSize: "9px", fontWeight: 700, color: statusColor, fontFamily: "var(--font-mono)" }}>
                                Expected: {expectedPct}%
                              </span>
                              <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)", fontFamily: "var(--font-mono)", marginLeft: "auto" }}>
                                Δ {p.expectedCompletion - p.completion}%
                              </span>
                            </div>
                            {p.delayReason && (
                              <div style={{ fontSize: "9px", color: "var(--el-text-secondary)", lineHeight: 1.5, marginBottom: "6px" }}>
                                {p.delayReason}
                              </div>
                            )}
                            <div
                              style={{
                                fontSize: "9px", fontWeight: 600, color: statusColor,
                                background: `${statusColor}12`, border: `1px solid ${statusColor}25`,
                                borderRadius: "4px", padding: "2px 8px", display: "inline-block",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              View Details →
                            </div>
                          </motion.div>
                        )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>
              </motion.button>
              );
            })}
            {/* View All — as a card */}
            <motion.button
              layout
              transition={layoutTransition}
              variants={staggerItemScale}
              className="rounded-lg border transition-all hover:border-foreground/30 flex flex-col items-center justify-center"
              style={{ flex: "0 0 auto", minWidth: "70px", padding: "10px 16px", background: "var(--card)", borderColor: "var(--border)", borderStyle: "dashed" }}
              onClick={() => onModuleChange("projects")}
            >
              <OpenInNewIcon style={{ fontSize: 16, color: "var(--el-text-tertiary)", marginBottom: "4px" }} />
              <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", whiteSpace: "nowrap" }}>View All</span>
            </motion.button>
          </motion.div>
        </motion.div>
        )}
        </AnimatePresence>
      </motion.div>

      {/* Condensed Bento Summary Row — hidden for CXO (alerts in Live Feed, no DPR/Agents) */}
      <AnimatePresence>
      {bentoCards.length > 0 && persona !== "cxo" && (
        <motion.div
          layout
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="shrink-0 overflow-hidden"
        >
          <div className="grid pmag-bento-grid" style={{ gridTemplateColumns: bentoColumns, gap: "6px", maxHeight: "160px", padding: "6px" }}>
            {bentoCards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1], delay: 0.04 * i }}
              >
                {card}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
      </AnimatePresence>

    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Alerts Center                                                    */
/* ═══════════════════════════════════════════════════════════════ */
function AlertsCenter({ onSelectAlert, selectedAlertId }: { onSelectAlert: (id: string) => void; selectedAlertId: string | null }) {
  const alerts = ALERTS;
  return (
    <div className="h-full overflow-y-auto" style={{ padding: "16px" }}>
      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col" style={{ gap: "8px" }}>
        {alerts.map((a) => {
          const isActive = selectedAlertId === a.id;
          return (
            <motion.button
              key={a.id}
              variants={staggerItem}
              className={`rounded-lg border text-left transition-all ${!isActive ? "hover:border-foreground/20" : ""}`}
              style={{
                padding: "12px 14px",
                background: isActive ? "var(--accent)" : "var(--card)",
                borderColor: isActive ? "var(--foreground)" : "var(--border)",
              }}
              onClick={() => onSelectAlert(a.id)}
            >
              <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  <WarningAmberIcon style={{ fontSize: 13, color: getRiskColor(a.riskScore) }} />
                  <span className="text-foreground" style={{ fontSize: "11px", fontWeight: 600 }}>{a.title}</span>
                </div>
                <span style={{ fontSize: "10px", fontWeight: 600, fontFamily: "var(--font-mono)", color: getRiskColor(a.riskScore) }}>
                  {a.riskScore}
                </span>
              </div>
              <div className="text-muted-foreground" style={{ fontSize: "10px" }}>{a.category} · {a.project}</div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* DPR Center                                                       */
/* ════════════════════════════════════════════════════════════════ */
function DPRCenter({ onSelectDPR, selectedDPRId }: { onSelectDPR: (id: string) => void; selectedDPRId: string | null }) {
  return (
    <div className="h-full overflow-y-auto" style={{ padding: "16px" }}>
      {DPR_DATA.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full" style={{ gap: "16px" }}>
          <DescriptionIcon style={{ fontSize: 64, color: "var(--muted-foreground)", opacity: 0.2 }} />
          <div className="flex flex-col items-center" style={{ gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--foreground)" }}>No DPR Data Available</span>
            <span style={{ fontSize: "11px", color: "var(--muted-foreground)", textAlign: "center", maxWidth: "300px" }}>
              Daily Progress Reports will appear here once they are submitted and processed.
            </span>
          </div>
        </div>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="flex flex-col" style={{ gap: "8px" }}>
          {DPR_DATA.map((dpr) => {
            const isActive = selectedDPRId === dpr.id;
            const statusColor = dpr.status === "processed" ? "#10B981" : dpr.status === "processing" ? "#3B82F6" : "#EF4444";
            return (
              <motion.button
                key={dpr.id}
                variants={staggerItem}
                className={`rounded-lg border text-left transition-all ${!isActive ? "hover:border-foreground/20" : ""}`}
                style={{
                  padding: "12px 14px",
                  background: isActive ? "var(--accent)" : "var(--card)",
                  borderColor: isActive ? "var(--foreground)" : "var(--border)",
                }}
                onClick={() => onSelectDPR(dpr.id)}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: "4px" }}>
                  <span className="text-foreground" style={{ fontSize: "11px", fontWeight: 600 }}>{dpr.project} — {dpr.date}</span>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: statusColor, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {dpr.status}
                  </span>
                </div>
                <div className="text-muted-foreground" style={{ fontSize: "10px" }}>
                  {dpr.activities} activities · {dpr.labor} labor · {dpr.weather}
                </div>
                {dpr.issues.length > 0 && (
                  <div style={{ fontSize: "10px", color: "#EF4444", marginTop: "4px" }}>
                    {dpr.issues.join(", ")}
                  </div>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Projects Center                                                  */
/* ════════════════════════════════════════════════════════════════ */
function ProjectsCenter({ onSelectProject, selectedProjectId, persona }: { onSelectProject: (id: string) => void; selectedProjectId: string | null; persona: Persona }) {
  return (
    <div className="h-full overflow-y-auto" style={{ padding: "16px" }}>
      <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid" style={{ gap: "8px", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
        {PROJECTS.map((p) => {
          const isActive = selectedProjectId === p.id;
          const statusColor = STATUS_MAP[p.status].color;
          const StatusIcon = p.status === "ok" ? CheckCircleOutlineIcon : p.status === "risk" ? WarningAmberIcon : ErrorOutlineIcon;
          return (
            <motion.button
              key={p.id}
              variants={staggerItemScale}
              className={`rounded-lg border text-left transition-all ${!isActive ? "hover:border-foreground/20" : ""}`}
              style={{
                padding: "12px 14px",
                background: isActive ? "var(--accent)" : "var(--card)",
                borderColor: isActive ? "var(--foreground)" : "var(--border)",
              }}
              onClick={() => onSelectProject(p.id)}
            >
              <div className="flex items-center justify-between" style={{ marginBottom: "6px" }}>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  <FolderIcon style={{ fontSize: 13, color: statusColor }} />
                  <span className="text-foreground" style={{ fontSize: "11px", fontWeight: 600 }}>{p.name}</span>
                </div>
                <StatusIcon style={{ fontSize: 13, color: statusColor }} />
              </div>
              <ProgressBar pct={p.completion} color={statusColor} />
              <div className="flex items-center justify-between" style={{ marginTop: "6px" }}>
                <span className="text-muted-foreground" style={{ fontSize: "10px" }}>{p.capacity} · SPI {p.spi.toFixed(2)}</span>
                <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: statusColor }}>{p.completion}%</span>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* Main CenterPanel export                                          */
/* ════════════════════════════════════════════════════════════════ */
interface CenterPanelProps {
  activeModule: ModuleId;
  persona: Persona;
  selectedProjectId: string | null;
  selectedAlertId: string | null;
  selectedDPRId: string | null;
  onSelectProject: (id: string) => void;
  onSelectAlert: (id: string) => void;
  onSelectDPR: (id: string) => void;
  agentProgress: number;
  agentRunning: boolean;
  onRunPipeline: () => void;
  onAbortPipeline?: () => void;
  onModuleChange: (id: ModuleId) => void;
  leftCollapsed?: boolean;
  rightCollapsed?: boolean;
  alertsBellMode?: boolean;
  initialSimScenario?: SimScenario | null;
  forceAILabTab?: "automation" | "simulation" | null;
  showProjectCards?: boolean;
  onSelectMapState?: (stateName: string | null) => void;
  selectedMapState?: string | null;
  onRunSimulation?: (scenario: SimScenario) => void;
  onReviewAlert?: (alert: Alert) => void;
  reviewAlert?: Alert | null;
  initialSimStep?: number | null;
  favoriteProjectIds?: Set<string>;
  onToggleFavorite?: (id: string) => void;
  forceShowOrthoKey?: number;
}

export function CenterPanel({
  activeModule, selectedProjectId, selectedAlertId, selectedDPRId,
  onSelectProject, onSelectAlert, onSelectDPR,
  agentProgress, agentRunning, onRunPipeline, onAbortPipeline,
  onModuleChange, persona, leftCollapsed, rightCollapsed, alertsBellMode,
  initialSimScenario, forceAILabTab, showProjectCards,
  onSelectMapState, selectedMapState, onRunSimulation,
  onReviewAlert, reviewAlert, initialSimStep,
  favoriteProjectIds, onToggleFavorite, forceShowOrthoKey,
}: CenterPanelProps) {

  const renderContent = () => {
    /* Dashboard uses map + bento summaries */
    if (activeModule === "dashboard") {
      return (
        <DashboardCenter
          onSelectProject={onSelectProject}
          onSelectAlert={onSelectAlert}
          onModuleChange={onModuleChange}
          persona={persona}
          leftCollapsed={leftCollapsed}
          rightCollapsed={rightCollapsed}
          alertsBellMode={alertsBellMode}
          showProjectCards={showProjectCards}
          onSelectMapState={onSelectMapState}
          selectedMapState={selectedMapState}
          onRunSimulation={onRunSimulation}
          onReviewAlert={onReviewAlert}
        />
      );
    }

    /* AI Lab uses full-height Auto-PMAG monitor */
    if (activeModule === "ai-lab") {
      return (
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <AILabPipeline
            selectedProjectId={selectedProjectId}
            agentProgress={agentProgress}
            agentRunning={agentRunning}
            onRunPipeline={onRunPipeline}
            onAbortPipeline={onAbortPipeline}
            persona={persona}
            initialSimScenario={initialSimScenario}
            forceTab={forceAILabTab}
            reviewAlert={reviewAlert}
            initialSimStep={initialSimStep}
          />
        </div>
      );
    }

    /* Copilot full-page experience */
    if (activeModule === "copilot") {
      return (
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <CopilotFullPage persona={persona} />
        </div>
      );
    }

    /* Projects page */
    if (activeModule === "projects") {
      return <ProjectsPage
        selectedProjectId={selectedProjectId}
        onSelectProject={onSelectProject}
        persona={persona}
        favoriteProjectIds={favoriteProjectIds}
        onToggleFavorite={onToggleFavorite}
      />;
    }

    /* Alerts list */
    if (activeModule === "alerts") {
      return <AlertsPage onSelectAlert={onSelectAlert} selectedAlertId={selectedAlertId} persona={persona} onReviewAlert={onReviewAlert} />;
    }

    /* DPR list */
    if (activeModule === "dpr") {
      return <DPRCenter onSelectDPR={onSelectDPR} selectedDPRId={selectedDPRId} />;
    }

    /* Fallback — dashboard map */
    return (
      <DashboardCenter
        onSelectProject={onSelectProject}
        onSelectAlert={onSelectAlert}
        onModuleChange={onModuleChange}
        persona={persona}
        leftCollapsed={leftCollapsed}
        rightCollapsed={rightCollapsed}
        alertsBellMode={alertsBellMode}
        showProjectCards={showProjectCards}
        onSelectMapState={onSelectMapState}
        selectedMapState={selectedMapState}
        onRunSimulation={onRunSimulation}
        onReviewAlert={onReviewAlert}
      />
    );
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeModule}
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ height: "100%", width: "100%" }}
      >
        {renderContent()}
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── Alert Bento Item ─── */
function AlertBentoItem({ alert, onSelectAlert, onModuleChange, onReviewAlert }: { alert: Alert; onSelectAlert: (id: string) => void; onModuleChange: (id: ModuleId) => void; onReviewAlert?: (alert: Alert) => void }) {
  const [hovered, setHovered] = useState(false);
  const inlineBtnBase: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: "3px",
    padding: "2px 6px", borderRadius: "3px", fontSize: "10px", fontWeight: 600,
    cursor: "pointer", whiteSpace: "nowrap", lineHeight: 1, border: "1px solid",
    transition: "background 0.1s ease, border-color 0.1s ease",
    flexShrink: 0, height: "20px",
  };
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelectAlert(alert.id)}
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        height: "26px",
        padding: "0 6px",
        borderRadius: "5px",
        cursor: "pointer",
        background: hovered ? "var(--accent)" : "transparent",
        gap: "6px",
      }}
    >
      {/* Risk dot — always visible */}
      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: getRiskColor(alert.riskScore), flexShrink: 0 }} />

      {/* Title — flex:1 so it fills space and truncates */}
      <span
        style={{
          flex: "1 1 0%",
          minWidth: 0,
          fontSize: "10px",
          fontWeight: 500,
          color: "var(--foreground)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          lineHeight: "26px",
        }}
      >
        {alert.title}
      </span>

      {/* RIGHT ZONE: either category chip OR action buttons — never both */}
      {hovered ? (
        <span style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "4px", flexShrink: 0 }}>
          <button
            style={{ ...inlineBtnBase, color: "var(--foreground)", background: "var(--card)", borderColor: "var(--border)" }}
            onClick={(e) => { e.stopPropagation(); if (onReviewAlert) onReviewAlert(alert); else onSelectAlert(alert.id); }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--el-inner)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--card)"; e.currentTarget.style.borderColor = "var(--border)"; }}
          >
            <VisibilityOutlinedIcon style={{ fontSize: 11 }} />
            <span>Review</span>
          </button>
          <button
            style={{ ...inlineBtnBase, color: "#34d399", background: "rgba(16,185,129,0.08)", borderColor: "rgba(16,185,129,0.2)" }}
            onClick={(e) => { e.stopPropagation(); }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.18)"; e.currentTarget.style.borderColor = "rgba(16,185,129,0.35)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.08)"; e.currentTarget.style.borderColor = "rgba(16,185,129,0.2)"; }}
          >
            <ThumbUpAltOutlinedIcon style={{ fontSize: 11 }} />
            <span>Approve</span>
          </button>
          <button
            style={{ ...inlineBtnBase, color: "#f87171", background: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.2)" }}
            onClick={(e) => { e.stopPropagation(); }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.18)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.35)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)"; }}
          >
            <ThumbDownAltOutlinedIcon style={{ fontSize: 11 }} />
            <span>Deny</span>
          </button>
        </span>
      ) : (
        <span
          style={{
            flexShrink: 0,
            fontSize: "10px",
            color: "var(--muted-foreground)",
            whiteSpace: "nowrap",
          }}
        >
          {alert.category}
        </span>
      )}
    </div>
  );
}