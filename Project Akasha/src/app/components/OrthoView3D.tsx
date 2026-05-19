import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import BoltIcon from "@mui/icons-material/Bolt";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import FlightIcon from "@mui/icons-material/Flight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import StopIcon from "@mui/icons-material/Stop";
import { Tip } from "./ui/tip";
import { STATUS_MAP, getProjectTimeline, type Project, type ProjectTimelineEvent } from "./data";

/* ─── Static orthomosaic images ─── */
// 100% completion — full solar farm installed
import orthoComplete from "figma:asset/51a9c437900c226668c66af1009a8d8336b098f2.png";
// ~50% completion — construction in progress
import orthoConstruction from "figma:asset/43f0af2d691f4519aac370fa40368021f2def784.png";

/*
 * ─────────────────────────────────────────────────────────────────────────────
 * NOTE: The interactive 3D canvas orthomosaic (OrthoView3D) has been
 * temporarily replaced with static orthomosaic imagery for client presentation
 * purposes. The static images are photorealistic top-down renders:
 *   • orthoComplete     → 100% completion (full panel installation)
 *   • orthoConstruction → ~50% completion (construction phase)
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ─── Main Component ─── */
interface OrthoView3DProps {
  project: Project;
  onClose: () => void;
  onBackToMap?: () => void;
}

export function OrthoView3D({ project, onClose, onBackToMap }: OrthoView3DProps) {
  const statusColor = STATUS_MAP[project.status].color;

  /* ─── Drone survey selector ─── */
  const timeline = useMemo(() => getProjectTimeline(project), [project]);
  const droneSurveys = useMemo(() => {
    return timeline
      .filter((e: ProjectTimelineEvent) => e.type === "drone_survey" && e.surveyOrthoAvailable)
      .sort((a: ProjectTimelineEvent, b: ProjectTimelineEvent) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [timeline]);

  // Compute expected progress for each survey date (linear from project start to COD)
  const surveyWithExpected = useMemo(() => {
    const allDates = timeline.map((e: ProjectTimelineEvent) => new Date(e.date).getTime()).sort((a: number, b: number) => a - b);
    const startMs = allDates[0] ?? Date.now();
    const endMs = allDates[allDates.length - 1] ?? Date.now();
    const spanMs = endMs - startMs || 1;
    return droneSurveys.map((s: ProjectTimelineEvent) => {
      const surveyMs = new Date(s.date).getTime();
      const linearExpected = Math.round(((surveyMs - startMs) / spanMs) * 100);
      return { ...s, expectedProgress: Math.min(100, Math.max(0, linearExpected)) };
    });
  }, [droneSurveys, timeline]);

  const [selectedSurveyIdx, setSelectedSurveyIdx] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownBtnRef = useRef<HTMLButtonElement>(null);

  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  useEffect(() => {
    if (!dropdownOpen || !dropdownBtnRef.current) return;
    const rect = dropdownBtnRef.current.getBoundingClientRect();
    setDropdownPos({ top: rect.bottom + 4, left: rect.left });
  }, [dropdownOpen]);

  // ── Playback state ──
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chronologicalSurveys = useMemo(() => [...surveyWithExpected].reverse(), [surveyWithExpected]);
  const [playbackStep, setPlaybackStep] = useState(0);

  useEffect(() => { setSelectedSurveyIdx(0); setDropdownOpen(false); setIsPlaying(false); setIsPaused(false); }, [project.id]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && dropdownRef.current.contains(target)) return;
      const portalMenu = document.querySelector('[data-ortho-dropdown-portal]');
      if (portalMenu && portalMenu.contains(target)) return;
      setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropdownOpen]);

  // ── Playback timer ──
  useEffect(() => {
    if (!isPlaying || isPaused) return;
    if (chronologicalSurveys.length === 0) return;
    const chronoIdx = playbackStep;
    const descIdx = chronologicalSurveys.length - 1 - chronoIdx;
    setSelectedSurveyIdx(descIdx);

    playTimerRef.current = setTimeout(() => {
      if (chronoIdx >= chronologicalSurveys.length - 1) {
        setIsPlaying(false);
        setIsPaused(false);
      } else {
        setPlaybackStep(prev => prev + 1);
      }
    }, 2500);
    return () => { if (playTimerRef.current) clearTimeout(playTimerRef.current); };
  }, [isPlaying, isPaused, playbackStep, chronologicalSurveys]);

  const handlePlay = useCallback(() => {
    setDropdownOpen(false);
    setPlaybackStep(0);
    setIsPlaying(true);
    setIsPaused(false);
  }, []);

  const handlePauseResume = useCallback(() => {
    setIsPaused(p => !p);
  }, []);

  const handleStop = useCallback(() => {
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    setIsPlaying(false);
    setIsPaused(false);
    setSelectedSurveyIdx(0);
  }, []);

  const activeSurvey = surveyWithExpected[selectedSurveyIdx] ?? surveyWithExpected[0];
  const surveyActual = activeSurvey?.surveyProgress ?? project.completion;
  // surveyExpected, isBehind, barColor used only in drone survey dropdown (historical context)
  const surveyExpected = activeSurvey?.expectedProgress ?? project.completion;
  const isBehind = surveyActual < surveyExpected;
  const barColor = isBehind ? (surveyExpected - surveyActual > 10 ? "#EF4444" : "#F59E0B") : "#10B981";

  const capacityMW = parseFloat(project.capacity.replace(/[^0-9.]/g, "")) || 0;
  // surveyMW kept for playback HUD label context
  const surveyMW = (capacityMW * surveyActual / 100).toFixed(0);
  void surveyMW; // suppressed — display uses displayMW from project.completion

  const fmtDate = (d: string) => {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };
  const shortLabel = (title: string) => title.replace(/^Drone Survey\s*—?\s*/i, "").trim();

  /* ─── Select static image based on completion ─── */
  // ≥ 85% → full installation image; otherwise → construction-in-progress image
  // Uses project.completion directly so all displays (overlay, KPI strip, project list) are consistent.
  const orthoImage = project.completion >= 85 ? orthoComplete : orthoConstruction;
  const orthoPhase = project.completion >= 85 ? "Fully Installed" : "Under Construction";
  const orthoLabel = `${project.completion}% — ${orthoPhase}`;

  // Display values derived from project.completion (canonical source of truth)
  const displayCompletion = project.completion;
  const displayMW = (capacityMW * displayCompletion / 100).toFixed(0);
  const displayIsBehind = displayCompletion < project.expectedCompletion;
  const displayBarColor = displayIsBehind
    ? (project.expectedCompletion - displayCompletion > 10 ? "#EF4444" : "#F59E0B")
    : "#10B981";

  return (
    <div className="w-full h-full relative overflow-hidden" style={{ background: "var(--card, #1A1A1E)" }}>
      {/* ── Header — back + title + survey dropdown ── */}
      <div className="absolute z-20 flex items-center" style={{
        top: "10px", left: "14px",
        gap: "6px",
      }}>
        <Tip label="Back to Map" side="bottom">
          <button
            onClick={() => { onClose(); onBackToMap?.(); }}
            className="flex items-center justify-center rounded-md transition-colors"
            style={{
              width: "32px", height: "32px", cursor: "pointer",
              color: "var(--muted-foreground)", border: "1px solid var(--border)",
              background: "var(--popover)", borderRadius: "8px",
              flexShrink: 0,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            <ArrowBackIcon style={{ fontSize: 14 }} />
          </button>
        </Tip>
        <div className="flex items-center" style={{
          gap: "5px",
          background: "var(--popover)", border: "1px solid var(--border)",
          borderRadius: "8px", padding: "5px 10px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        }}>
          <SolarPowerIcon style={{ fontSize: 12, color: statusColor }} />
          <span style={{
            fontSize: "10px", fontWeight: 700, color: "var(--foreground)",
            fontFamily: "var(--font-inter)",
          }}>
            Orthomosaic View
          </span>
          <span style={{
            fontSize: "10px", color: "var(--muted-foreground)",
            fontFamily: "var(--font-mono)",
          }}>
            · {orthoLabel}
          </span>
        </div>

        {/* ── Drone Survey Dropdown ── */}
        {surveyWithExpected.length > 0 && (
          <div ref={dropdownRef} style={{ position: "relative" }}>
            <button
              ref={dropdownBtnRef}
              onClick={() => setDropdownOpen(o => !o)}
              className="flex items-center transition-colors"
              style={{
                gap: "5px", cursor: "pointer",
                background: "var(--popover)", border: "1px solid var(--border)",
                borderRadius: "8px", padding: "5px 10px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                color: "var(--foreground)",
              }}
            >
              <FlightIcon style={{ fontSize: 11, color: "#0B74B0" }} />
              <span style={{
                fontSize: "10px", fontWeight: 600, fontFamily: "var(--font-mono)",
                whiteSpace: "nowrap", color: "var(--foreground)",
              }}>
                {activeSurvey ? fmtDate(activeSurvey.date) : "Select Survey"}
              </span>
              {activeSurvey && (
                <span style={{
                  fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)",
                  fontFamily: "var(--font-mono)",
                }}>
                  ({shortLabel(activeSurvey.title)})
                </span>
              )}
              <KeyboardArrowDownIcon style={{
                fontSize: 14, color: "var(--muted-foreground)",
                transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }} />
            </button>

            {createPortal(
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: "fixed",
                      top: dropdownPos.top, left: dropdownPos.left,
                      background: "var(--popover)", border: "1px solid var(--border)",
                      borderRadius: "8px", padding: "4px",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                      minWidth: "320px", zIndex: 9999,
                      maxHeight: "320px", overflowY: "auto",
                    }}
                    data-ortho-dropdown-portal
                  >
                    {/* ── Play Progress button ── */}
                    {chronologicalSurveys.length > 1 && (
                      <>
                        <button
                          onClick={handlePlay}
                          className="flex items-center w-full transition-colors rounded-md"
                          style={{
                            padding: "8px 10px", cursor: "pointer",
                            background: "linear-gradient(135deg, rgba(11,116,176,0.12), rgba(189,56,97,0.12))",
                            border: "1px solid rgba(11,116,176,0.3)",
                            borderRadius: "6px", gap: "8px",
                          }}
                        >
                          <div style={{
                            width: "22px", height: "22px", borderRadius: "50%",
                            background: "linear-gradient(135deg, #0B74B0, #BD3861)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0,
                          }}>
                            <PlayArrowIcon style={{ fontSize: 13, color: "#fff" }} />
                          </div>
                          <div className="flex flex-col" style={{ gap: "1px" }}>
                            <span style={{
                              fontSize: "10px", fontWeight: 700, color: "var(--foreground)",
                              fontFamily: "var(--font-inter)",
                            }}>
                              Play Progress Over Time
                            </span>
                            <span style={{
                              fontSize: "10px", color: "var(--muted-foreground)",
                              fontFamily: "var(--font-mono)",
                            }}>
                              {chronologicalSurveys.length} surveys · auto slideshow
                            </span>
                          </div>
                        </button>
                        <div style={{ height: "1px", background: "var(--border)", margin: "4px 0" }} />
                      </>
                    )}

                    {surveyWithExpected.map((s, i) => {
                      const isSelected = i === selectedSurveyIdx;
                      const prog = s.surveyProgress ?? 0;
                      const exp = s.expectedProgress;
                      const behind = prog < exp;
                      const sColor = behind ? (exp - prog > 10 ? "#EF4444" : "#F59E0B") : "#10B981";
                      return (
                        <button
                          key={s.id}
                          onClick={() => { setSelectedSurveyIdx(i); setDropdownOpen(false); }}
                          className="flex flex-col w-full text-left transition-colors rounded-md"
                          style={{
                            padding: "8px 10px", cursor: "pointer",
                            background: isSelected ? "var(--accent)" : "transparent",
                            border: isSelected ? "1px solid var(--foreground)" : "1px solid transparent",
                            borderRadius: "6px",
                            marginBottom: i < surveyWithExpected.length - 1 ? "2px" : 0,
                          }}
                        >
                          <div className="flex items-center justify-between w-full" style={{ gap: "8px" }}>
                            <div className="flex items-center" style={{ gap: "5px", flexShrink: 0 }}>
                              <FlightIcon style={{ fontSize: 10, color: "#0B74B0" }} />
                              <span style={{
                                fontSize: "10px", fontWeight: isSelected ? 700 : 500,
                                color: isSelected ? "var(--foreground)" : "var(--muted-foreground)",
                                fontFamily: "var(--font-mono)", whiteSpace: "nowrap",
                              }}>
                                {fmtDate(s.date)}
                              </span>
                            </div>
                            <span style={{
                              fontSize: "10px", fontWeight: 500,
                              color: "var(--muted-foreground)", fontFamily: "var(--font-mono)",
                              whiteSpace: "nowrap",
                            }}>
                              {shortLabel(s.title)}
                            </span>
                          </div>
                          <div style={{ marginTop: "5px" }}>
                            <div className="flex items-center justify-between" style={{ marginBottom: "2px" }}>
                              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: sColor, fontWeight: 600 }}>
                                {prog}%
                              </span>
                              {behind && (
                                <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                                  Exp {exp}%
                                </span>
                              )}
                            </div>
                            <div style={{ position: "relative", height: "3px", background: "var(--el-inner)", borderRadius: "2px" }}>
                              {behind && (
                                <div style={{ position: "absolute", top: 0, left: 0, width: `${exp}%`, height: "100%", background: `${sColor}25`, borderRadius: "2px" }} />
                              )}
                              <div style={{ position: "absolute", top: 0, left: 0, width: `${prog}%`, height: "100%", background: sColor, borderRadius: "2px" }} />
                              {behind && (
                                <div style={{
                                  position: "absolute", top: "50%", left: `${exp}%`,
                                  transform: "translate(-50%, -50%)",
                                  width: "5px", height: "5px", borderRadius: "50%",
                                  background: "var(--popover)", border: `1px solid ${sColor}`,
                                }} />
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body
            )}
          </div>
        )}
      </div>

      {/* ── Static Orthomosaic Image Viewport ── */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ background: "var(--card, #1A1A1E)" }}>
        <img
          key={orthoImage}
          src={orthoImage}
          alt={`Orthomosaic — ${project.name} — ${orthoLabel}`}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center",
            userSelect: "none",
            pointerEvents: "none",
            // Subtle fade-in when image changes (survey selection)
            transition: "opacity 0.35s ease",
          }}
        />
      </div>

      {/* ─ Legend — bottom-right ─ */}
      <div className="absolute" style={{
        bottom: "14px", right: "14px",
        background: "var(--popover)", border: "1px solid var(--border)",
        borderRadius: "10px", padding: "10px 12px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.35)",
        minWidth: "170px",
        zIndex: 10,
      }}>
        <div className="flex flex-col" style={{ gap: "8px" }}>
          {/* Project identity */}
          <div className="flex flex-col" style={{ gap: "3px" }}>
            <div className="flex items-center" style={{ gap: "5px" }}>
              <SolarPowerIcon style={{ fontSize: 11, color: statusColor }} />
              <span className="truncate" style={{ fontSize: "11px", fontWeight: 700, color: "var(--foreground)", maxWidth: "160px" }}>
                {project.name}
              </span>
            </div>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <span className="flex items-center" style={{ gap: "2px", fontSize: "10px", color: "var(--muted-foreground)" }}>
                <LocationOnIcon style={{ fontSize: 10 }} />{project.cluster}
              </span>
              <span style={{
                fontSize: "10px", fontWeight: 600, color: statusColor,
                background: `${statusColor}15`, borderRadius: "3px",
                padding: "0px 4px", fontFamily: "var(--font-mono)",
              }}>
                {project.id}
              </span>
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border)" }} />

          {/* MW capacity & completion */}
          <div className="flex flex-col" style={{ gap: "4px" }}>
            <div className="flex items-center justify-between">
              <span className="flex items-center" style={{ gap: "3px", fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                <BoltIcon style={{ fontSize: 10 }} />Installed
              </span>
              <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--foreground)", fontFamily: "var(--font-mono)" }}>
                {displayMW}/{capacityMW} MW
              </span>
            </div>
            <div className="flex items-center justify-between" style={{ marginBottom: "2px" }}>
              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: displayBarColor, fontWeight: 700 }}>
                {displayCompletion}%
              </span>
              {displayIsBehind ? (
                <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                  Expected {project.expectedCompletion}%
                </span>
              ) : (
                <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                  On Track
                </span>
              )}
            </div>
            <div style={{ position: "relative", height: "4px", background: "var(--el-inner)", borderRadius: "2px" }}>
              {displayIsBehind && (
                <div style={{ position: "absolute", top: 0, left: 0, width: `${project.expectedCompletion}%`, height: "100%", background: `${displayBarColor}25`, borderRadius: "2px" }} />
              )}
              <div style={{ position: "absolute", top: 0, left: 0, width: `${displayCompletion}%`, height: "100%", background: displayBarColor, borderRadius: "2px", transition: "width 0.4s ease" }} />
              {displayIsBehind && (
                <div style={{
                  position: "absolute", top: "50%", left: `${project.expectedCompletion}%`,
                  transform: "translate(-50%, -50%)",
                  width: "7px", height: "7px", borderRadius: "50%",
                  background: "var(--popover)", border: `1.5px solid ${displayBarColor}`,
                  zIndex: 2,
                }}>
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "3px", height: "3px", borderRadius: "50%", background: displayBarColor }} />
                </div>
              )}
            </div>
          </div>

          <div style={{ height: "1px", background: "var(--border)" }} />

          {/* Image legend */}
          <div className="flex flex-col" style={{ gap: "3px" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <div style={{ width: "12px", height: "7px", background: "#2A4F7A", borderRadius: "1px", border: "0.5px solid #3A6FA0" }} />
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>Active Panels</span>
            </div>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <div style={{ width: "12px", height: "7px", background: "#C8A870", borderRadius: "1px", border: "0.5px solid #A08050" }} />
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>Under Construction</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─ Metadata — top-right ─ */}
      <div className="absolute" style={{ top: "10px", right: "14px", zIndex: 10 }}>
        <div className="flex flex-col items-end" style={{ gap: "2px" }}>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-mono)" }}>
            Orthomosaic · {project.id}
          </span>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", fontFamily: "var(--font-mono)" }}>
            {activeSurvey ? `Survey: ${fmtDate(activeSurvey.date)}` : "No survey selected"}
          </span>
        </div>
      </div>

      {/* ─ Playback HUD — bottom-center when playing ─ */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className="absolute z-30"
            style={{
              bottom: "16px", left: "50%", transform: "translateX(-50%)",
              background: "var(--popover)", border: "1px solid var(--border)",
              borderRadius: "12px", padding: "10px 16px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
              minWidth: "320px",
            }}
          >
            <div className="flex flex-col" style={{ gap: "8px" }}>
              <div className="flex items-center" style={{ gap: "10px" }}>
                <button
                  onClick={handlePauseResume}
                  className="flex items-center justify-center transition-colors"
                  style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: "linear-gradient(135deg, #0B74B0, #BD3861)",
                    cursor: "pointer", border: "none", flexShrink: 0,
                  }}
                >
                  {isPaused
                    ? <PlayArrowIcon style={{ fontSize: 14, color: "#fff" }} />
                    : <PauseIcon style={{ fontSize: 14, color: "#fff" }} />
                  }
                </button>
                <button
                  onClick={handleStop}
                  className="flex items-center justify-center transition-colors"
                  style={{
                    width: "28px", height: "28px", borderRadius: "50%",
                    background: "var(--el-inner)", border: "1px solid var(--border)",
                    cursor: "pointer", color: "var(--muted-foreground)", flexShrink: 0,
                  }}
                >
                  <StopIcon style={{ fontSize: 14 }} />
                </button>
                <div className="flex flex-col flex-1" style={{ gap: "1px", minWidth: 0 }}>
                  <div className="flex items-center" style={{ gap: "5px" }}>
                    <FlightIcon style={{ fontSize: 10, color: "#0B74B0" }} />
                    <span style={{
                      fontSize: "11px", fontWeight: 700, color: "var(--foreground)",
                      fontFamily: "var(--font-inter)",
                    }}>
                      {activeSurvey ? shortLabel(activeSurvey.title) : "—"}
                    </span>
                    {isPaused && (
                      <span style={{
                        fontSize: "10px", fontWeight: 600, color: "#F59E0B",
                        fontFamily: "var(--font-mono)", letterSpacing: "0.05em",
                      }}>
                        PAUSED
                      </span>
                    )}
                  </div>
                  <span style={{
                    fontSize: "10px", color: "var(--muted-foreground)",
                    fontFamily: "var(--font-mono)",
                  }}>
                    {activeSurvey ? fmtDate(activeSurvey.date) : "—"} · {surveyActual}%
                  </span>
                </div>
                <span style={{
                  fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)",
                  fontFamily: "var(--font-mono)", whiteSpace: "nowrap",
                }}>
                  {playbackStep + 1}/{chronologicalSurveys.length}
                </span>
              </div>
              {/* Timeline dots */}
              <div className="flex items-center" style={{ gap: "3px" }}>
                {chronologicalSurveys.map((s, i) => {
                  const isCurrent = i === playbackStep;
                  const isPast = i < playbackStep;
                  return (
                    <div key={s.id} className="flex items-center" style={{ flex: 1, gap: "3px" }}>
                      <div style={{
                        flex: 1, height: "3px", borderRadius: "2px",
                        background: isPast || isCurrent
                          ? "linear-gradient(90deg, #0B74B0, #BD3861)"
                          : "var(--el-inner)",
                        opacity: isCurrent ? 1 : isPast ? 0.6 : 0.3,
                        transition: "all 0.4s ease",
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}