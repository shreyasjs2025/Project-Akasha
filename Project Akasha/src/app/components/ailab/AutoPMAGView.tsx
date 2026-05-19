import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ScheduleIcon from "@mui/icons-material/Schedule";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RadarIcon from "@mui/icons-material/Radar";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PsychologyIcon from "@mui/icons-material/Psychology";
import BuildIcon from "@mui/icons-material/Build";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchIcon from "@mui/icons-material/Search";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { PROJECTS, STATUS_MAP, type ProjectStatus } from "../data";
import { type Persona } from "../data";
import { useIsMobile, useIsTablet } from "../useMediaQuery";
import {
  PIPELINE_STEPS, PERSONA_SCHEDULE, STEP_DETAIL_DATA, PORTFOLIO_KPIS, PIPELINE_STATS, EXEC_ACTIONS,
  ICON_CLR, ICON_BD,
  generateTimelines, getTimelineKpis, getTimelineSteps, getTimelineLastCompleted, getTimelineStats,
  getProjectKpis, getProjectPipelineSteps, getProjectStats,
  type PipelineStat,
} from "./ailab-data";
import { TimelineStrip } from "./TimelineStrip";
import { StepDetailDialog } from "./StepDetailDialog";
import { PortfolioKpiCard } from "./PortfolioKpiCard";
import { RiskGauge } from "../RightPanel";

/* ═══════════════════════════════════════════════════════════════ */
/* Status Shape — Material UI status icons                        */
/* ReportProblem = critical, WarningAmber = at-risk,              */
/* CheckCircle = on-track, CheckCircleOutline = completed         */
/* ═══════════════════════════════════════════════════════════════ */
const STATUS_ICON_MAP: Record<ProjectStatus, React.ElementType> = {
  critical: ReportProblemIcon,
  risk: WarningAmberIcon,
  ok: CheckCircleIcon,
  completed: CheckCircleOutlineIcon,
};

function StatusShape({ status, size = 10 }: { status: ProjectStatus; size?: number }) {
  const { color } = STATUS_MAP[status] || STATUS_MAP.ok;
  const Icon = STATUS_ICON_MAP[status] || STATUS_ICON_MAP.ok;
  return <Icon style={{ fontSize: size, color, flexShrink: 0 }} />;
}

/* ═══════════════════════════════════════════════════════════════ */
/* Auto-PMAG View                                                  */
/* ═══════════════════════════════════════════════════════════════ */
export function AutoPMAGView({ persona }: { persona: Persona }) {
  const isMobileAuto = useIsMobile();
  const isTabletAuto = useIsTablet();
  const schedule = PERSONA_SCHEDULE[persona] || PERSONA_SCHEDULE.cxo;
  const baseKpis = PORTFOLIO_KPIS[persona] || PORTFOLIO_KPIS.cxo;
  const baseStats = PIPELINE_STATS[persona] || PIPELINE_STATS.cxo;
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set([1]));
  const [detailStepIdx, setDetailStepIdx] = useState<number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [allProjects, setAllProjects] = useState(false);
  /* Track which bullet is expanded per step — key: "stepId-bulletIdx" */
  const [expandedBullet, setExpandedBullet] = useState<string | null>(null);
  /* Track which steps have agent reasoning expanded */
  const [expandedAgentReasoning, setExpandedAgentReasoning] = useState<Set<string>>(new Set());
  /* Project search */
  const [projectSearch, setProjectSearch] = useState("");

  const VISIBLE_PROJECT_COUNT = 5;
  const sortedProjects = useMemo(() =>
    [...PROJECTS].sort((a, b) => b.riskScore - a.riskScore),
    []
  );
  const filteredProjects = useMemo(() => {
    if (!projectSearch.trim()) return sortedProjects;
    const q = projectSearch.toLowerCase();
    return sortedProjects.filter(p =>
      p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.cluster.toLowerCase().includes(q)
    );
  }, [sortedProjects, projectSearch]);
  const displayProjects = useMemo(() =>
    projectSearch.trim() ? filteredProjects : filteredProjects.slice(0, VISIBLE_PROJECT_COUNT),
    [filteredProjects, projectSearch]
  );

  const [viewMode, setViewMode] = useState<"select" | "results">("select");

  const timelines = useMemo(() => generateTimelines(persona), [persona]);
  const currentIdx = useMemo(() => {
    const ci = timelines.findIndex(t => t.isCurrent);
    return ci >= 0 ? ci : timelines.length - 1;
  }, [timelines]);
  const [selectedTimelineIdx, setSelectedTimelineIdx] = useState(currentIdx);

  useEffect(() => {
    const tl = generateTimelines(persona);
    const ci = tl.findIndex(t => t.isCurrent);
    setSelectedTimelineIdx(ci >= 0 ? ci : tl.length - 1);
    setExpandedSteps(new Set([1]));
    setDetailStepIdx(null);
    setSelectedProjectId(null);
    setAllProjects(false);
    setViewMode("select");
  }, [persona]);

  const selectedTimeline = timelines[selectedTimelineIdx];
  const isFutureTimeline = selectedTimeline?.nextRunIn != null;

  const portfolioKpis = useMemo(() => getTimelineKpis(baseKpis, selectedTimelineIdx, currentIdx), [baseKpis, selectedTimelineIdx, currentIdx]);
  const pipelineSteps = useMemo(() => getTimelineSteps(PIPELINE_STEPS, selectedTimelineIdx, currentIdx), [selectedTimelineIdx, currentIdx]);
  const stats = useMemo(() => getTimelineStats(baseStats, selectedTimelineIdx, currentIdx), [baseStats, selectedTimelineIdx, currentIdx]);
  const lastCompleted = useMemo(() => getTimelineLastCompleted(timelines, selectedTimelineIdx, schedule.lastRun), [timelines, selectedTimelineIdx, schedule.lastRun]);

  const effectiveProjectId = allProjects ? null : selectedProjectId;
  const displayKpis = useMemo(() => {
    if (!effectiveProjectId) return portfolioKpis;
    return getProjectKpis(portfolioKpis, effectiveProjectId);
  }, [portfolioKpis, effectiveProjectId]);

  const displaySteps = useMemo(() => {
    if (!effectiveProjectId) return pipelineSteps;
    return getProjectPipelineSteps(pipelineSteps, effectiveProjectId);
  }, [pipelineSteps, effectiveProjectId]);

  const displayStats = useMemo(() => {
    if (!effectiveProjectId) return stats;
    return getProjectStats(stats, effectiveProjectId);
  }, [stats, effectiveProjectId]);

  const scopeProjects = useMemo(() => {
    if (!effectiveProjectId) return PROJECTS;
    return PROJECTS.filter(p => p.id === effectiveProjectId);
  }, [effectiveProjectId]);

  const selectedProjectData = effectiveProjectId ? PROJECTS.find(p => p.id === effectiveProjectId) : null;

  const hasProjectSelection = allProjects || selectedProjectId !== null;

  const viewResultsRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to "View Results" button when user selects a scope
  useEffect(() => {
    if (hasProjectSelection && !isFutureTimeline && viewMode === "select") {
      // Small delay to allow AnimatePresence to render the CTA
      const timer = setTimeout(() => {
        viewResultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [hasProjectSelection, isFutureTimeline, viewMode, selectedProjectId, allProjects]);

  const toggleStep = (id: number) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedSteps(new Set(displaySteps.map(s => s.id)));
  const collapseAll = () => setExpandedSteps(new Set());
  const allExpanded = expandedSteps.size === displaySteps.length;

  const handleTimelineSelect = useCallback((idx: number, _curIdx: number) => {
    setSelectedTimelineIdx(idx);
    setExpandedSteps(new Set([1]));
    setDetailStepIdx(null);
  }, []);

  const handleProjectSelect = (projectId: string) => {
    if (selectedProjectId === projectId) {
      setSelectedProjectId(null);
    } else {
      setSelectedProjectId(projectId);
      setAllProjects(false);
    }
  };

  const handleAllProjectsToggle = () => {
    setAllProjects(true);
    setSelectedProjectId(null);
  };

  const handleViewResults = () => {
    setViewMode("results");
    setExpandedSteps(new Set([1]));
    setDetailStepIdx(null);
    setExpandedBullet(null);
  };

  const handleBackToSelect = () => {
    setViewMode("select");
    setExpandedSteps(new Set([1]));
    setDetailStepIdx(null);
    setExpandedBullet(null);
  };

  /* ═════════════════════════���═════════════════════════════════════ */
  /* RENDER                                                          */
  /* ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ minHeight: "100%", display: "flex", flexDirection: "column", overflow: "auto" }}>

      <AnimatePresence mode="wait">
        {viewMode === "select" ? (
          /* ════════════════════════════════════════════════════════ */
          /* SELECTION LANDING STATE — connected stepper layout       */
          /* ═════════════════════════════════════════════════════════ */
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ flex: 1, display: "flex", flexDirection: "column", padding: isMobileAuto ? "12px 12px 16px" : isTabletAuto ? "14px 14px 18px" : "16px 16px 20px" }}
          >
            {/* Connected stepper container */}
            <div style={{ position: "relative", paddingLeft: "32px" }}>
              {/* Connecting vertical line */}
              <div style={{
                position: "absolute", left: "12px", top: "14px", bottom: "14px", width: "1.5px",
                background: "linear-gradient(to bottom, var(--border), var(--divider-line))",
                borderRadius: "1px",
              }} />

              {/* ── STEP 1: Select Timeline ── */}
              <div style={{ position: "relative", marginBottom: "20px" }}>
                {/* Step circle */}
                <div style={{
                  position: "absolute", left: "-32px", top: "2px",
                  width: "24px", height: "24px", borderRadius: "50%",
                  background: "var(--card-bg)", border: "1.5px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  zIndex: 2,
                }}>
                  <CalendarMonthIcon style={{ fontSize: 12, color: "var(--foreground)" }} />
                </div>

                {/* Label row */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  marginBottom: "10px", paddingTop: "2px",
                }}>
                  <span style={{
                    fontSize: "12px", fontWeight: 600,
                    color: "var(--foreground)",
                  }}>
                    Select Timeline
                  </span>
                  <span style={{
                    fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 500,
                    color: "var(--muted-foreground)", marginLeft: "auto",
                  }}>
                    {schedule.frequency}
                  </span>
                </div>

                {/* Timeline pills */}
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                  {timelines.map((tl, idx) => {
                    const isSelected = selectedTimelineIdx === idx;
                    const isFuture = tl.nextRunIn != null;
                    return (
                      <motion.button
                        key={tl.id}
                        onClick={() => setSelectedTimelineIdx(idx)}
                        layout
                        animate={{
                          borderColor: isSelected ? "var(--foreground)" : "var(--border)",
                          background: isSelected ? "var(--accent)" : "var(--el-inner)",
                          opacity: isFuture ? 0.55 : 1,
                        }}
                        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                        style={{
                          display: "flex", alignItems: "center", gap: "6px",
                          padding: "7px 10px", borderRadius: "8px",
                          border: "1px solid",
                          cursor: "pointer", textAlign: "left",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <motion.div
                              animate={{
                                fontWeight: isSelected ? 600 : 500,
                                color: isSelected ? "var(--foreground)" : "var(--muted-foreground)",
                              }}
                              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                              style={{
                                fontSize: "11px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {tl.label}
                            </motion.div>
                            {tl.isCurrent && (
                              <span style={{
                                fontSize: "8px", fontWeight: 600,
                                color: "#10B981",
                                background: "rgba(16, 185, 129, 0.15)",
                                border: "1px solid rgba(16, 185, 129, 0.3)",
                                borderRadius: "4px",
                                padding: "1px 5px",
                                letterSpacing: "0.04em",
                              }}>
                                CURRENT
                              </span>
                            )}
                          </div>
                          <div style={{
                            display: "flex", alignItems: "center", gap: "6px", marginTop: "2px",
                          }}>
                            {isFuture ? (
                              <span style={{
                                fontSize: "9px", fontFamily: "var(--font-mono)",
                                color: "var(--muted-foreground)",
                              }}>
                                in {tl.nextRunIn}
                              </span>
                            ) : (
                              <div style={{ display: "contents" }}>
                                {tl.alerts > 0 && (
                                  <span style={{
                                    fontSize: "9px", fontFamily: "var(--font-mono)",
                                    color: tl.alerts >= 5 ? "#F59E0B" : "var(--foreground)",
                                    fontWeight: 600,
                                  }}>
                                    {tl.alerts} alert{tl.alerts !== 1 ? "s" : ""}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* ── STEP 2: Select Scope ── */}
              <div style={{ position: "relative" }}>
                {/* Step circle */}
                <div style={{
                  position: "absolute", left: "-32px", top: "2px",
                  width: "24px", height: "24px", borderRadius: "50%",
                  background: "var(--card-bg)", border: "1.5px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  zIndex: 2,
                }}>
                  <FolderOpenIcon style={{ fontSize: 12, color: "var(--foreground)" }} />
                </div>

                {/* Label */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  marginBottom: "10px", paddingTop: "2px",
                }}>
                  <span style={{
                    fontSize: "12px", fontWeight: 600,
                    color: "var(--foreground)",
                  }}>
                    Select Scope
                  </span>
                </div>

                {/* "All Projects" card */}
                <button
                  onClick={handleAllProjectsToggle}
                  style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "10px 12px", borderRadius: "8px",
                    border: allProjects
                      ? "1px solid var(--foreground)"
                      : "1px solid var(--border)",
                    background: allProjects
                      ? "var(--accent)"
                      : "var(--el-inner)",
                    cursor: "pointer", textAlign: "left",
                    transition: "all 0.2s ease",
                    marginBottom: "8px", width: "100%",
                  }}
                >
                  <div style={{
                    width: "26px", height: "26px", borderRadius: "6px",
                    background: allProjects ? "var(--accent)" : "var(--el-inner)",
                    border: allProjects ? "1px solid var(--border)" : "1px solid var(--border)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <RadarIcon style={{ fontSize: 13, color: allProjects ? "var(--foreground)" : "var(--muted-foreground)" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: "11px", fontWeight: allProjects ? 600 : 500,
                      color: allProjects ? "var(--foreground)" : "var(--muted-foreground)",
                    }}>
                      All Projects
                    </div>
                    <div style={{
                      fontSize: "10px", color: "var(--muted-foreground)", marginTop: "2px",
                    }}>
                      Portfolio-wide analysis across {PROJECTS.length} projects
                    </div>
                  </div>
                  {allProjects && (
                    <div style={{
                      width: "8px", height: "8px", borderRadius: "50%",
                      background: "var(--accent-foreground)",
                      flexShrink: 0,
                    }} />
                  )}
                </button>

                {/* Divider */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  margin: "4px 0 8px",
                }}>
                  <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                  <span style={{ fontSize: "9px", fontWeight: 500, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.08em" }}>or select a project</span>
                  <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
                </div>

                {/* Project search */}
                <div style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  padding: "5px 8px", borderRadius: "6px",
                  background: "var(--el-inner)", border: "1px solid var(--border)",
                }}>
                  <SearchIcon style={{ fontSize: 13, color: "var(--muted-foreground)", flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder={`Search ${PROJECTS.length} projects…`}
                    value={projectSearch}
                    onChange={e => setProjectSearch(e.target.value)}
                    style={{
                      flex: 1, background: "transparent", border: "none", outline: "none",
                      fontSize: "11px", color: "var(--foreground)",
                      padding: "4px 0",
                    }}
                  />
                  {projectSearch && (
                    <button onClick={() => setProjectSearch("")} style={{
                      background: "none", border: "none", cursor: "pointer",
                      fontSize: "11px", color: "var(--muted-foreground)", padding: "0 2px",
                    }}>✕</button>
                  )}
                </div>

                {/* Sorted by risk label */}
                <div style={{
                  fontSize: "9px", color: "var(--muted-foreground)", letterSpacing: "0.04em",
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  marginTop: "8px",
                }}>
                  <span>Sorted by risk · Top {displayProjects.length} of {PROJECTS.length}</span>
                  {!projectSearch.trim() && filteredProjects.length > VISIBLE_PROJECT_COUNT && (
                    <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>
                      Search to see all
                    </span>
                  )}
                </div>

                {/* Individual project cards */}
                <div style={{ display: "grid", gridTemplateColumns: isMobileAuto ? "1fr" : "1fr 1fr", gap: "6px", marginTop: "8px" }}>
                  {displayProjects.length === 0 && (
                    <div style={{
                      padding: "16px", textAlign: "center",
                      fontSize: "11px", color: "var(--muted-foreground)",
                      border: "1px dashed var(--border)", borderRadius: "8px",
                      gridColumn: "1 / -1",
                    }}>
                      No projects match "{projectSearch}"
                    </div>
                  )}
                  {displayProjects.map(p => {
                    const isActive = selectedProjectId === p.id;
                    const statusColor = STATUS_MAP[p.status]?.color || "#10B981";
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleProjectSelect(p.id)}
                        style={{
                          display: "flex", alignItems: "center", gap: "8px",
                          padding: "9px 10px", borderRadius: "8px",
                          border: isActive
                            ? "1px solid var(--foreground)"
                            : "1px solid var(--border)",
                          background: isActive
                            ? "var(--accent)"
                            : "var(--el-inner)",
                          cursor: "pointer", textAlign: "left",
                          transition: "all 0.2s ease",
                          width: "100%",
                        }}
                      >
                        <div style={{
                          width: "26px", height: "26px", borderRadius: "6px",
                          background: "var(--el-inner)",
                          border: "1px solid var(--border)",
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>
                          <StatusShape status={p.status} size={11} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: "11px", fontWeight: isActive ? 600 : 500,
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                          }}>
                            {p.name}
                          </div>
                          <div style={{
                            display: "flex", alignItems: "center", gap: "8px",
                            marginTop: "3px",
                          }}>
                            <span style={{
                              fontSize: "9px", fontFamily: "var(--font-mono)",
                              color: "var(--muted-foreground)",
                            }}>
                              {p.capacity}
                            </span>
                            <span style={{ fontSize: "9px", color: "#666666" }}>|</span>
                            <span style={{
                              fontSize: "9px", fontFamily: "var(--font-mono)",
                              color: p.spi >= 0.95 ? "#10B981" : p.spi >= 0.85 ? "#F59E0B" : "#EF4444",
                              fontWeight: 600,
                            }}>
                              SPI {p.spi}
                            </span>
                          </div>
                        </div>
                        <RiskGauge score={p.riskScore} size={24} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* View Results CTA */}
            <AnimatePresence>
              {hasProjectSelection && !isFutureTimeline && (
                <motion.div
                  ref={viewResultsRef}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                  style={{ marginTop: "20px", paddingLeft: "32px" }}
                >
                  {/* Selection summary */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: "6px",
                    marginBottom: "12px", flexWrap: "wrap",
                  }}>
                    <span style={{
                      fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)",
                      letterSpacing: "0.04em", textTransform: "uppercase",
                    }}>
                      Selection
                    </span>
                    <span style={{
                      fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)",
                      padding: "2px 8px", borderRadius: "4px",
                      background: "var(--accent)", border: "1px solid var(--border)",
                    }}>
                      {selectedTimeline?.label || "Current"}
                    </span>
                    <span style={{ fontSize: "9px", color: "#666666" }}>+</span>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "5px",
                      fontSize: "10px", color: "var(--muted-foreground)",
                      padding: "2px 8px", borderRadius: "4px",
                      background: "var(--accent)", border: "1px solid var(--border)",
                    }}>
                      {selectedProjectData && <StatusShape status={selectedProjectData.status} size={11} />}
                      {allProjects ? "All Projects" : selectedProjectData?.name || ""}
                    </span>
                  </div>

                  <button
                    onClick={handleViewResults}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                      width: "100%", padding: "10px",
                      borderRadius: "8px", border: "none",
                      background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)",
                      color: "#FFFFFF", fontSize: "12px", fontWeight: 600,
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <PlayArrowIcon style={{ fontSize: 16 }} />
                    View Results
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Future timeline notice */}
            {isFutureTimeline && hasProjectSelection && (
              <div style={{
                marginTop: "16px", marginLeft: "32px", display: "flex", flexDirection: "column",
                alignItems: "center", padding: "16px", gap: "8px",
                borderRadius: "8px", background: "var(--el-inner)",
                border: "1px solid var(--border)",
              }}>
                <ScheduleIcon style={{ fontSize: 22, color: "var(--muted-foreground)" }} />
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--el-text-secondary)", marginBottom: "4px" }}>
                    Not Yet Run
                  </div>
                  <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.6 }}>
                    This {schedule.frequency.toLowerCase()} run for <span style={{ color: "var(--muted-foreground)", fontWeight: 500 }}>{selectedTimeline?.label}</span> will
                    be available in <span style={{ fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--el-text-secondary)" }}>{selectedTimeline?.nextRunIn}</span>
                  </div>
                </div>
              </div>
            )}

            {/* spacer */}
            <div style={{ flex: 1 }} />

            {/* About Automation & Alert Intelligence */}
            <div style={{
              marginTop: "12px",
              display: "flex", alignItems: "flex-start", gap: "8px",
              padding: "10px 12px", borderRadius: "6px",
              background: "var(--el-inner)",
              border: "1px solid var(--divider-line)",
            }}>
              <InfoOutlinedIcon style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: "1px", flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", marginBottom: "4px" }}>About Automation & Alert Intelligence</div>
                <p style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.6, margin: 0 }}>
                  Automation & Alert Intelligence is an AI-powered system that continuously monitors your renewable energy portfolio. It ingests DPRs, reconciles schedule and cost data, detects anomalies,
                  and generates executive-ready insights — all autonomously.
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ═════════════════════════════════════════════════════════ */
          /* RESULTS VIEW                                              */
          /* ═════════════════════════════════════════════════════════ */
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            {/* Timeline strip */}
            <TimelineStrip persona={persona} onSelect={handleTimelineSelect} selectedIdx={selectedTimelineIdx} />

            {/* Back / Change Selection bar */}
            <div style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "8px 16px 4px", flexShrink: 0,
            }}>
              <button
                onClick={handleBackToSelect}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "4px",
                  padding: "4px 10px", borderRadius: "6px",
                  background: "var(--accent)",
                  border: "1px solid var(--border)",
                  cursor: "pointer", transition: "all 0.15s ease",
                }}
              >
                <ArrowBackIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: "9px", fontWeight: 500, color: "var(--muted-foreground)" }}>
                  Change Scope
                </span>
              </button>
              {/* Current selection summary chips */}
              <div style={{ display: "flex", alignItems: "center", gap: "5px", flex: 1, minWidth: 0 }}>
                {allProjects ? (
                  <span style={{
                    fontSize: "10px", fontWeight: 600,
                    color: "var(--el-text-secondary)",
                    padding: "3px 8px", borderRadius: "4px",
                    background: "var(--accent)",
                    border: "1px solid var(--border)",
                    whiteSpace: "nowrap",
                  }}>
                    All Projects
                  </span>
                ) : selectedProjectData ? (
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: "5px",
                    fontSize: "10px", fontWeight: 600,
                    color: "var(--el-text-secondary)",
                    padding: "3px 8px", borderRadius: "4px",
                    background: "var(--accent)",
                    border: "1px solid var(--border)",
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>
                    <StatusShape status={selectedProjectData.status} size={11} />
                    {selectedProjectData.name}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Future timeline — "Not yet run" state */}
            {isFutureTimeline ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px" }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%",
                  background: "var(--el-inner)", border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <ScheduleIcon style={{ fontSize: 26, color: "var(--muted-foreground)" }} />
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--el-text-secondary)", marginBottom: "6px" }}>
                    Not Yet Run
                  </div>
                  <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.6, maxWidth: "300px" }}>
                    This {schedule.frequency.toLowerCase()} pipeline run for <span style={{ color: "var(--muted-foreground)", fontWeight: 500 }}>{selectedTimeline?.label}</span> has not been executed yet.
                  </div>
                  <div style={{
                    marginTop: "12px", display: "inline-flex", alignItems: "center", gap: "6px",
                    padding: "6px 14px", borderRadius: "6px",
                    background: "var(--el-inner)",
                    border: "1px solid var(--border)",
                  }}>
                    <ScheduleIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                    <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                      Will be run in <span style={{ fontWeight: 600, color: "var(--text-bright)", fontFamily: "var(--font-mono)" }}>{selectedTimeline?.nextRunIn}</span>
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* GROUP 1: Key Metrics */}
                <div style={{
                  flexShrink: 0, margin: "10px 14px 0",
                  borderRadius: "8px",
                  background: "var(--el-inner)",
                  border: "1px solid var(--border)",
                  padding: "10px 14px 10px",
                }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "8px" }}>
                    <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)" }}>
                      {selectedProjectData
                        ? <>{selectedProjectData.name} <span style={{ fontWeight: 400, color: "var(--muted-foreground)" }}>({selectedProjectData.id})</span></>
                        : "Key Metrics"
                      }
                      {" "}as on {lastCompleted.replace(' · ', ', ')}
                    </span>
                  </div>
                  <div className="flex" style={{ gap: "6px", height: "88px" }}>
                    {displayKpis.map(k => (
                      <PortfolioKpiCard key={k.label} kpi={k} />
                    ))}
                  </div>
                </div>

                {/* GROUP 2: Pipeline Steps */}
                <div style={{ padding: "10px 14px 24px" }}>
                  <div style={{
                    borderRadius: "8px",
                    background: "var(--el-inner)",
                    border: "1px solid var(--border)",
                    padding: "10px 14px",
                  }}>

                    {/* Pipeline header */}
                    <div style={{ marginBottom: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                        <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--foreground)" }}>Pipeline Steps</span>
                        <div style={{ flex: 1 }} />
                        <button
                          onClick={allExpanded ? collapseAll : expandAll}
                          style={{
                            display: "flex", alignItems: "center", gap: "4px",
                            padding: "4px 10px", borderRadius: "5px", border: "1px solid var(--border)",
                            background: "var(--accent)", cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {allExpanded
                            ? <UnfoldLessIcon style={{ fontSize: 13, color: "var(--el-text-secondary)" }} />
                            : <UnfoldMoreIcon style={{ fontSize: 13, color: "var(--el-text-secondary)" }} />
                          }
                          <span style={{ fontSize: "9px", fontWeight: 500, color: "var(--el-text-secondary)" }}>
                            {allExpanded ? "Collapse All" : "Expand All"}
                          </span>
                        </button>
                      </div>

                      {/* Scope chips */}
                      <div style={{
                        display: "flex", alignItems: "center", gap: "5px", flexWrap: "wrap",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        background: "var(--el-inner)",
                        border: "1px solid var(--border)",
                      }}>
                        <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", color: "var(--muted-foreground)", textTransform: "uppercase", flexShrink: 0, marginRight: "4px" }}>Scope</span>
                        {scopeProjects.map(p => (
                          <div key={p.id} style={{
                            display: "inline-flex", alignItems: "center", gap: "6px",
                            padding: "4px 10px", borderRadius: "6px",
                            background: "var(--accent)", border: "1px solid var(--border)",
                          }}>
                            <StatusShape status={p.status} size={11} />
                            <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--text-bright)" }}>{p.name}</span>
                            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>{p.id}</span>
                            {p.alerts > 0 && (
                              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, color: p.alerts >= 3 ? "#F59E0B" : "var(--muted-foreground)" }}>
                                {p.alerts}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Vertical step timeline */}
                    <div style={{ position: "relative", paddingLeft: "28px" }}>
                      <div style={{
                        position: "absolute", left: "11px", top: "6px", bottom: "6px", width: "1.5px",
                        background: "linear-gradient(to bottom, var(--border), var(--divider-line))",
                        borderRadius: "1px",
                      }} />

                      {displaySteps.map((step, stepIndex) => {
                        const isExpanded = expandedSteps.has(step.id);
                        const confColor = step.confidence >= 90 ? "#10B981" : step.confidence >= 85 ? "#F59E0B" : "#EF4444";
                        const StepIcon = step.icon;
                        const isLastStep = stepIndex === displaySteps.length - 1;
                        const stepAlertCount = STEP_DETAIL_DATA[step.id]?.risksIdentified?.filter(r => r.alertTriggered).length ?? 0;

                        return (
                          <div key={step.id} style={{ position: "relative", marginBottom: "4px" }}>
                            <div style={{
                              position: "absolute", left: "-28px", top: "7px",
                              width: "22px", height: "22px",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              zIndex: 2,
                            }}>
                              <div style={{
                                width: "22px", height: "22px", borderRadius: "50%",
                                background: "var(--card-bg-deep)", border: `1.5px solid ${ICON_BD}`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                              }}>
                                <StepIcon style={{ fontSize: 12, color: ICON_CLR }} />
                              </div>
                            </div>

                            <button
                              style={{
                                width: "100%", textAlign: "left", borderRadius: "6px",
                                padding: "10px 12px 10px 8px",
                                background: isExpanded ? "var(--el-inner)" : "transparent",
                                border: "none", cursor: "pointer",
                                display: "flex", alignItems: isExpanded ? "flex-start" : "center",
                              }}
                              onClick={() => toggleStep(step.id)}
                            >
                              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: isExpanded ? "3px" : "0px", minWidth: 0 }}>
                                <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--foreground)" }}>
                                  {step.name}
                                </span>
                                {isExpanded && (
                                  <span style={{ fontSize: "10px", color: "var(--el-text-secondary)", lineHeight: 1.4 }}>
                                    {step.subtitle}
                                  </span>
                                )}
                              </div>
                              {stepAlertCount > 0 && (
                                <span style={{
                                  display: "inline-flex", alignItems: "center", gap: "3px",
                                  fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600,
                                  color: "#F59E0B",
                                  marginTop: isExpanded ? "2px" : "0px",
                                }}>
                                  <NotificationImportantIcon style={{ fontSize: 10, color: "#F59E0B" }} />
                                  {stepAlertCount} alert{stepAlertCount !== 1 ? "s" : ""}
                                </span>
                              )}
                              <KeyboardArrowDownIcon style={{
                                fontSize: 15, color: "var(--muted-foreground)", marginLeft: "4px", marginTop: isExpanded ? "1px" : "0px",
                                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                                transition: "transform 0.2s ease",
                              }} />
                            </button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                                  style={{ overflow: "hidden" }}
                                >
                                  <div style={{ padding: "4px 12px 12px 8px" }}>
                                    {/* ── Agent Activity: Seeing / Thinking / Doing ── */}
                                    {step.agentActivity && (() => {
                                      const isAgentOpen = expandedAgentReasoning.has(step.id);
                                      return (
                                        <div style={{ marginBottom: "12px" }}>
                                          <button
                                            className="flex items-center w-full transition-colors"
                                            style={{
                                              gap: "6px", padding: "6px 8px",
                                              background: "transparent", border: "1px solid var(--border)",
                                              borderRadius: isAgentOpen ? "8px 8px 0 0" : "8px",
                                              cursor: "pointer", color: "var(--muted-foreground)",
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--accent)"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setExpandedAgentReasoning(prev => {
                                                const next = new Set(prev);
                                                if (next.has(step.id)) next.delete(step.id);
                                                else next.add(step.id);
                                                return next;
                                              });
                                            }}
                                          >
                                            <PsychologyIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                                            <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.01em", flex: 1, textAlign: "left" }}>
                                              {isAgentOpen ? "Hide Agent's Reasoning" : "Show Agent's Reasoning"}
                                            </span>
                                            <KeyboardArrowDownIcon style={{
                                              fontSize: 14, color: "var(--muted-foreground)",
                                              transform: isAgentOpen ? "rotate(180deg)" : "rotate(0deg)",
                                              transition: "transform 0.15s ease",
                                            }} />
                                          </button>
                                          <AnimatePresence initial={false}>
                                            {isAgentOpen && (
                                              <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                                                style={{ overflow: "hidden", border: "1px solid var(--border)", borderTop: "none", borderRadius: "0 0 8px 8px" }}
                                              >
                                                {([
                                                  { key: "seeing", label: "What the Agent Saw", icon: VisibilityIcon, color: "#06B6D4", text: step.agentActivity.seeing },
                                                  { key: "thinking", label: "What the Agent Thought", icon: PsychologyIcon, color: "#A78BFA", text: step.agentActivity.thinking },
                                                  { key: "doing", label: "What the Agent Did", icon: BuildIcon, color: "#10B981", text: step.agentActivity.doing },
                                                ] as const).map((phase, pi) => {
                                                  const PhaseIcon = phase.icon;
                                                  return (
                                                    <div key={phase.key} style={{
                                                      display: "flex", alignItems: "flex-start", gap: "10px",
                                                      padding: "10px 12px",
                                                      background: "transparent",
                                                      borderBottom: pi < 2 ? "1px solid var(--border)" : "none",
                                                    }}>
                                                      <div style={{
                                                        width: "22px", height: "22px", borderRadius: "6px",
                                                        background: "transparent",
                                                        border: `1px solid ${phase.color}40`,
                                                        display: "flex", alignItems: "center", justifyContent: "center",
                                                        flexShrink: 0, marginTop: "1px",
                                                      }}>
                                                        <PhaseIcon style={{ fontSize: 12, color: phase.color }} />
                                                      </div>
                                                      <div style={{ flex: 1, minWidth: 0 }}>
                                                        <span style={{
                                                          fontSize: "9px", fontWeight: 700, letterSpacing: "0.02em",
                                                          color: phase.color,
                                                          display: "block", marginBottom: "3px",
                                                        }}>
                                                          {phase.label}
                                                        </span>
                                                        <span style={{
                                                          fontSize: "10px", color: "var(--foreground)",
                                                          lineHeight: 1.6, display: "block",
                                                        }}>
                                                          {phase.text}
                                                        </span>
                                                      </div>
                                                    </div>
                                                  );
                                                })}
                                              </motion.div>
                                            )}
                                          </AnimatePresence>
                                        </div>
                                      );
                                    })()}

                                    {/* ── Findings (expandable reasoning per bullet) ── */}
                                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "10px" }}>
                                      {step.bullets.map((b, i) => {
                                        const bulletKey = `${step.id}-${i}`;
                                        const isBulletOpen = expandedBullet === bulletKey;
                                        const hasReasoning = !!b.reasoning;
                                        return (
                                          <div key={i}>
                                            <button
                                              style={{
                                                display: "flex", alignItems: "flex-start", gap: "8px",
                                                width: "100%", textAlign: "left", border: "none",
                                                background: isBulletOpen ? "var(--accent)" : "transparent",
                                                borderRadius: "6px", padding: "6px 8px",
                                                cursor: hasReasoning ? "pointer" : "default",
                                                transition: "background 0.15s ease",
                                              }}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                if (hasReasoning) {
                                                  setExpandedBullet(prev => prev === bulletKey ? null : bulletKey);
                                                }
                                              }}
                                            >
                                              {hasReasoning ? (
                                                <ChevronRightIcon style={{
                                                  fontSize: 14, color: "var(--muted-foreground)",
                                                  flexShrink: 0, marginTop: "1px",
                                                  transform: isBulletOpen ? "rotate(90deg)" : "rotate(0deg)",
                                                  transition: "transform 0.2s ease",
                                                }} />
                                              ) : (
                                                <span style={{
                                                  width: "5px", height: "5px", borderRadius: "50%",
                                                  background: "var(--muted-foreground)", flexShrink: 0,
                                                  marginTop: "6px", marginLeft: "4px", marginRight: "5px",
                                                }} />
                                              )}
                                              <span style={{
                                                fontSize: "10px",
                                                color: "var(--foreground)",
                                                lineHeight: 1.6, flex: 1,
                                                fontWeight: isBulletOpen ? 600 : 400,
                                              }}>
                                                {b.text}
                                              </span>
                                              {b.isRisk && (
                                                <span style={{
                                                  fontSize: "9px", fontWeight: 600, letterSpacing: "0.03em",
                                                  background: "var(--accent)", color: "#F59E0B",
                                                  padding: "1px 5px", borderRadius: "2px", lineHeight: 1.4,
                                                  flexShrink: 0, marginTop: "2px", whiteSpace: "nowrap",
                                                }}>RISK</span>
                                              )}
                                            </button>
                                            <AnimatePresence>
                                              {isBulletOpen && b.reasoning && (
                                                <motion.div
                                                  initial={{ height: 0, opacity: 0 }}
                                                  animate={{ height: "auto", opacity: 1 }}
                                                  exit={{ height: 0, opacity: 0 }}
                                                  transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                                                  style={{ overflow: "hidden" }}
                                                >
                                                  <div style={{
                                                    margin: "0 8px 6px 22px",
                                                    padding: "10px 12px",
                                                    borderRadius: "6px",
                                                    background: "rgba(167,139,250,0.04)",
                                                    borderLeft: "2px solid rgba(167,139,250,0.3)",
                                                  }}>
                                                    <div style={{
                                                      display: "flex", alignItems: "center", gap: "5px",
                                                      marginBottom: "6px",
                                                    }}>
                                                      <PsychologyIcon style={{ fontSize: 11, color: "#A78BFA" }} />
                                                      <span style={{
                                                        fontSize: "9px", fontWeight: 700, letterSpacing: "0.05em",
                                                        textTransform: "uppercase", color: "#A78BFA",
                                                      }}>
                                                        Agent Reasoning
                                                      </span>
                                                    </div>
                                                    <p style={{
                                                      fontSize: "10px", color: "var(--foreground)",
                                                      lineHeight: 1.7, margin: 0,
                                                    }}>
                                                      {b.reasoning}
                                                    </p>
                                                  </div>
                                                </motion.div>
                                              )}
                                            </AnimatePresence>
                                          </div>
                                        );
                                      })}
                                    </div>
                                    <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", marginBottom: "8px" }}>
                                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", flex: 1 }}>
                                        {step.integrations.map(name => (
                                          <span key={name} style={{
                                            fontSize: "9px", padding: "2px 6px", borderRadius: "3px",
                                            background: "var(--accent)",
                                            border: "1px solid var(--border)",
                                            color: "var(--muted-foreground)",
                                          }}>{name}</span>
                                        ))}
                                      </div>
                                      <button
                                        onClick={(e) => { e.stopPropagation(); setDetailStepIdx(stepIndex); }}
                                        style={{
                                          display: "inline-flex", alignItems: "center", gap: "4px",
                                          padding: "4px 10px", borderRadius: "4px", border: "none",
                                          background: "transparent", cursor: "pointer",
                                          transition: "all 0.15s ease", fontSize: "10px", fontWeight: 500,
                                          color: "var(--foreground)", flexShrink: 0,
                                        }}
                                      >
                                        <OpenInNewIcon style={{ fontSize: 11, color: "var(--foreground)" }} />
                                        View Details
                                      </button>
                                    </div>
                                    <div style={{
                                      display: "flex", alignItems: "center", gap: "12px",
                                      paddingTop: "6px", borderTop: "1px solid var(--divider-line)",
                                    }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                        <span style={{ fontSize: "10px", color: "var(--el-text-secondary)" }}>Agent time</span>
                                        <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--foreground)", fontWeight: 500 }}>{step.time}</span>
                                      </div>
                                      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                        <span style={{ fontSize: "10px", color: "var(--el-text-secondary)" }}>Confidence</span>
                                        <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: confColor }}>{step.confidence}%</span>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {isLastStep && (
                              <div style={{
                                marginTop: "12px", marginLeft: "-28px", paddingLeft: "28px",
                                paddingTop: "14px", borderTop: "1px solid var(--border)",
                              }}>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                  {EXEC_ACTIONS.map(a => {
                                    const AIcon = a.icon;
                                    return (
                                      <button key={a.label} style={{
                                        display: "flex", alignItems: "center", gap: "5px",
                                        padding: "7px 12px", borderRadius: "6px",
                                        border: "1px solid var(--border)",
                                        background: "var(--accent)",
                                        cursor: "pointer", transition: "all 0.15s ease",
                                      }}>
                                        <AIcon style={{ fontSize: 13, color: "var(--el-text-secondary)" }} />
                                        <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--text-bright)" }}>
                                          {a.label}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* FOOTER: Agent Stats + About Automation & Alert Intelligence */}
                <div style={{
                  marginTop: "auto",
                  borderTop: "1px solid var(--border)",
                  background: "var(--el-inner)",
                  padding: "20px 20px 24px",
                }}>
                  {displayStats.length > 0 && (
                    <div style={{ marginBottom: "16px" }}>
                      <div className="flex items-center" style={{ gap: "6px", marginBottom: "10px" }}>
                        <TrendingUpIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.04em", textTransform: "uppercase" }}>Agent Stats</span>
                      </div>
                      <div style={{
                        display: "flex", flexWrap: "wrap", gap: "0",
                        borderRadius: "8px",
                        background: "var(--el-inner)",
                        border: "1px solid var(--border)",
                        overflow: "hidden",
                      }}>
                        {displayStats.map((s, i) => (
                          <div key={s.label} style={{ display: "flex", alignItems: "stretch", flex: 1, minWidth: 0 }}>
                            {i > 0 && (
                              <div style={{ width: "1px", flexShrink: 0, background: "var(--border)", margin: "4px 0" }} />
                            )}
                            <div style={{
                              flex: 1, padding: "8px 14px",
                              display: "flex", flexDirection: "column", alignItems: "center",
                              minWidth: 0,
                            }}>
                              <span style={{ fontSize: "12px", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--el-text-secondary)", lineHeight: 1.2 }}>
                                {s.value}
                              </span>
                              <span style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.3, whiteSpace: "nowrap", marginTop: "2px" }}>
                                {s.label}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{
                    display: "flex", alignItems: "flex-start", gap: "10px",
                    padding: "12px 14px",
                    borderRadius: "8px",
                    background: "var(--el-inner)",
                    border: "1px solid var(--divider-line)",
                  }}>
                    <InfoOutlinedIcon style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: "1px", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", marginBottom: "4px" }}>About Automation & Alert Intelligence</div>
                      <p style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.6, margin: 0 }}>
                        Automation & Alert Intelligence is an AI-powered system that continuously monitors your renewable energy portfolio. It ingests DPRs, reconciles schedule and cost data, detects anomalies,
                        and generates executive-ready insights — all autonomously. Each step is powered by specialised agents with configurable confidence thresholds.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step Detail Dialog */}
                <AnimatePresence>
                  {detailStepIdx !== null && (
                    <StepDetailDialog
                      stepIdx={detailStepIdx}
                      onClose={() => setDetailStepIdx(null)}
                      onNavigate={(idx) => setDetailStepIdx(idx)}
                      steps={pipelineSteps}
                    />
                  )}
                </AnimatePresence>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}