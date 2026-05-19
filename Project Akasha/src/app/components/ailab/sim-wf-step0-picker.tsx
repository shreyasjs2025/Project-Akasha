import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ScienceIcon from "@mui/icons-material/Science";
import BoltIcon from "@mui/icons-material/Bolt";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import AddIcon from "@mui/icons-material/Add";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { SimScenario } from "./sim-types";
import { useIsMobile, useIsTablet } from "../useMediaQuery";
import { SIM_HISTORY } from "./sim-history-data";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

interface ScenarioPickerProps {
  activeScenarios: SimScenario[];
  activePlaceholders: string[];
  activeSuggestions: { id: string; label: string; color: string; prompt: string }[];
  placeholderIdx: number;
  onSelectScenario: (sc: SimScenario) => void;
}

export function ScenarioPicker({
  activeScenarios, activePlaceholders, activeSuggestions,
  placeholderIdx, onSelectScenario,
}: ScenarioPickerProps) {
  const isMobileSim = useIsMobile();
  const isTabletSim = useIsTablet();

  const [chatQuery, setChatQuery] = useState("");
  const [textFocused, setTextFocused] = useState(false);
  const [textHovered, setTextHovered] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* Custom simulation NLP state */
  const [customSimOpen, setCustomSimOpen] = useState(false);
  const [customSimText, setCustomSimText] = useState("");
  const [customSimProcessing, setCustomSimProcessing] = useState(false);
  const customSimRef = useRef<HTMLTextAreaElement>(null);

  /* History visibility state */
  const [visibleHistoryCount, setVisibleHistoryCount] = useState(3);

  const currentPlaceholder = activePlaceholders[placeholderIdx % activePlaceholders.length];

  const handleCustomSimSubmit = () => {
    if (!customSimText.trim() || customSimProcessing) return;
    setCustomSimProcessing(true);
    setTimeout(() => {
      const txt = customSimText.toLowerCase();
      let icon: React.ElementType = ScienceIcon;
      let color = "#A78BFA";
      let title = "Custom Simulation";
      if (txt.includes("schedule") || txt.includes("delay") || txt.includes("timeline") || txt.includes("deadline")) { icon = TrendingUpIcon; color = "#3B82F6"; title = "Schedule Scenario"; }
      else if (txt.includes("risk") || txt.includes("failure") || txt.includes("cascade")) { icon = WarningAmberIcon; color = "#EF4444"; title = "Risk Scenario"; }
      else if (txt.includes("budget") || txt.includes("cost") || txt.includes("capex") || txt.includes("fund")) { icon = AccountBalanceWalletIcon; color = "#A78BFA"; title = "Cost Scenario"; }
      else if (txt.includes("weather") || txt.includes("monsoon") || txt.includes("rain") || txt.includes("storm")) { icon = ThunderstormIcon; color = "#F59E0B"; title = "Weather Scenario"; }
      else if (txt.includes("resource") || txt.includes("labor") || txt.includes("crew") || txt.includes("manpower")) { icon = GroupsIcon; color = "#10B981"; title = "Resource Scenario"; }
      const words = customSimText.trim().split(/\s+/);
      if (words.length <= 5) title = customSimText.trim();
      else if (words.length <= 8) title = words.slice(0, 6).join(" ") + "…";

      const customScenario: SimScenario = {
        id: `custom-${Date.now()}`,
        title,
        desc: customSimText.trim().length > 60 ? customSimText.trim().substring(0, 57) + "…" : customSimText.trim(),
        icon,
        color,
        prompt: customSimText.trim(),
      };
      setCustomSimProcessing(false);
      onSelectScenario(customScenario);
    }, 1800);
  };

  return (
    <div style={{ flex: "1 1 0%", minHeight: 0, display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, overflow: "auto", padding: "20px" }}>
        {/* Full chatbox */}
        <div style={{ marginBottom: "20px" }}>
          <div className="relative" style={{ borderRadius: "8px", padding: "1px" }} onMouseEnter={() => setTextHovered(true)} onMouseLeave={() => setTextHovered(false)}>
            {/* Animated conic gradient border */}
            <div className="absolute inset-0 rounded-[8px] transition-opacity duration-300" style={{ opacity: textHovered || textFocused ? 1 : 0, background: textFocused ? "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 33%, #BD3861 66%, #0B74B0 100%)" : "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)", animation: textHovered || textFocused ? "simBorderSpin 3.5s linear infinite" : "none", filter: "blur(0.5px)" }} />
            {/* Glow */}
            <div className="absolute inset-[-2px] rounded-[10px] transition-opacity duration-300" style={{ opacity: textHovered && !textFocused ? 0.5 : 0, background: "conic-gradient(from var(--sim-border-angle, 0deg), #0B74B0, #75479C 8%, #BD3861 16%, transparent 22%, transparent 100%)", animation: textHovered && !textFocused ? "simBorderSpin 3.5s linear infinite" : "none", filter: "blur(8px)" }} />
            <div className="relative flex flex-col rounded-[7px] overflow-hidden transition-all" style={{ background: "var(--card-bg)", border: "1px solid var(--el-border)", minHeight: "120px" }}>
              <div className="flex flex-col flex-1 min-h-0 relative" style={{ padding: "8px 10px", gap: "4px" }}>
                <div className="relative flex-1 min-h-0" style={{ minHeight: "40px" }}>
                  <textarea ref={textareaRef} value={chatQuery} onChange={e => setChatQuery(e.target.value)} onFocus={() => setTextFocused(true)} onBlur={() => setTimeout(() => setTextFocused(false), 150)} className="absolute inset-0 w-full h-full bg-transparent text-foreground outline-none resize-none" style={{ fontSize: "10px", lineHeight: "1.5" }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && chatQuery.trim()) { e.preventDefault(); setChatQuery(""); } }} />
                  {!chatQuery && (
                    <div className="absolute inset-0 flex items-start pointer-events-none" style={{ paddingTop: "2px" }}>
                      <div className="flex items-center" style={{ gap: "5px" }}>
                        <AutoAwesomeIcon style={{ fontSize: 10 }} className="text-muted-foreground shrink-0" />
                        <AnimatePresence mode="wait">
                          <motion.span key={`ph-${placeholderIdx}`} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.25, ease: "easeOut" }} className="truncate" style={{ fontSize: "10px", backgroundImage: "var(--sim-placeholder-gradient)", backgroundSize: "300% 100%", backgroundPosition: "100% 0", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", animation: "simPlaceholderSweep 1.6s ease-out forwards" }}>{currentPlaceholder}</motion.span>
                        </AnimatePresence>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-end" style={{ gap: "6px" }}>
                  {!chatQuery.trim() && (
                    <div className="flex-1 min-w-0 flex flex-wrap items-center" style={{ gap: "4px" }}>
                      {activeSuggestions.map(s => (<button key={s.id} className="inline-flex items-center rounded-full border transition-colors hover:brightness-125" style={{ gap: "4px", padding: "3px 10px", fontSize: "9px", fontWeight: 500, color: "var(--el-text-secondary)", background: "var(--accent)", borderColor: "var(--border)", cursor: "pointer" }} onClick={e => { e.stopPropagation(); setChatQuery(s.prompt); }}><BoltIcon style={{ fontSize: 9, color: s.color }} />{s.label}</button>))}
                    </div>
                  )}
                  {chatQuery.trim() && <div className="flex-1" />}
                  <button className="flex items-center justify-center shrink-0 rounded-md transition-all" style={{ minWidth: "26px", height: "26px", background: chatQuery.trim() ? "#A78BFA" : "transparent", opacity: chatQuery.trim() ? 1 : 0.45, color: chatQuery.trim() ? "var(--primary-foreground)" : "#C4B5FD" }} disabled={!chatQuery.trim()} onClick={() => setChatQuery("")}><SendIcon style={{ fontSize: 12 }} /></button>
                </div>
              </div>
            </div>
          </div>
          <style>{`@property --sim-border-angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; } @keyframes simBorderSpin { to { --sim-border-angle: 360deg; } } @keyframes simPlaceholderSweep { 0% { background-position: 100% 0; } 100% { background-position: 0% 0; } } @keyframes customSimShimmer { 0%, 100% { background-position: 200% 0; } 50% { background-position: -50% 0; } }`}</style>
        </div>

        {/* Scenario Grid */}
        <div style={{ fontSize: isMobileSim ? "11px" : "10px", fontWeight: 600, color: "var(--muted-foreground)", marginBottom: "10px", letterSpacing: "0.06em", textTransform: "uppercase" }}>Or select a simulation template</div>
        <div style={{ display: "grid", gridTemplateColumns: isMobileSim ? "1fr" : isTabletSim ? "repeat(auto-fill, minmax(180px, 1fr))" : "repeat(auto-fill, minmax(200px, 1fr))", gap: isMobileSim || isTabletSim ? "10px" : "8px" }}>
          {activeScenarios.map(sc => { const Icon = sc.icon; return (
            <button key={sc.id} onClick={() => onSelectScenario(sc)} className="hover:bg-white/[0.03] transition-colors" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--el-inner)", cursor: "pointer", textAlign: "left" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: `${sc.color}15`, border: `1px solid ${sc.color}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon style={{ fontSize: 15, color: sc.color }} /></div>
              <div><div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "2px" }}>{sc.title}</div><div style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{sc.desc}</div></div>
            </button>
          ); })}

          {/* Create Custom Simulation card */}
          {!customSimOpen && (
            <button
              onClick={() => { setCustomSimOpen(true); setTimeout(() => customSimRef.current?.focus(), 100); }}
              className="hover:bg-white/[0.03] transition-colors"
              style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "14px 16px", borderRadius: "10px",
                border: "2px dashed var(--border)",
                background: "var(--el-inner)", cursor: "pointer", textAlign: "left",
              }}
            >
              <div style={{
                width: "32px", height: "32px", borderRadius: "8px",
                background: "var(--accent)",
                border: "1px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <AddIcon style={{ fontSize: 15, color: "var(--muted-foreground)" }} />
              </div>
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "2px" }}>Custom Simulation</div>
                <div style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Describe in natural language</div>
              </div>
            </button>
          )}
        </div>

        {/* Custom Simulation NLP Input Panel */}
        <AnimatePresence>
          {customSimOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ overflow: "hidden" }}
            >
              <div style={{
                borderRadius: "12px",
                border: "1px solid rgba(167,139,250,0.3)",
                background: "var(--card-bg)",
                padding: "16px",
              }}>
                {/* Header */}
                <div className="flex items-center justify-between" style={{ marginBottom: "12px" }}>
                  <div className="flex items-center" style={{ gap: "8px" }}>
                    <div style={{
                      width: "28px", height: "28px", borderRadius: "7px",
                      background: "linear-gradient(135deg, rgba(11,116,176,0.15), rgba(189,56,97,0.15))",
                      border: "1px solid rgba(167,139,250,0.25)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <AutoAwesomeIcon style={{ fontSize: 13, color: "#A78BFA" }} />
                    </div>
                    <div>
                      <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Create Custom Simulation</div>
                      <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Describe your scenario — AI will parse and configure it</div>
                    </div>
                  </div>
                  <button
                    onClick={() => { setCustomSimOpen(false); setCustomSimText(""); setCustomSimProcessing(false); }}
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      color: "var(--muted-foreground)", padding: "4px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <CloseIcon style={{ fontSize: 14 }} />
                  </button>
                </div>

                {/* Textarea */}
                <div style={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  background: "var(--el-inner)",
                  padding: "10px 12px",
                  marginBottom: "10px",
                }}>
                  <textarea
                    ref={customSimRef}
                    value={customSimText}
                    onChange={e => setCustomSimText(e.target.value)}
                    placeholder="e.g. &quot;What happens if monsoon delays Kutch foundation work by 3 weeks while we simultaneously lose 20% labor due to festival season?&quot;"
                    disabled={customSimProcessing}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && customSimText.trim()) { e.preventDefault(); handleCustomSimSubmit(); } }}
                    style={{
                      width: "100%", minHeight: "72px", maxHeight: "140px",
                      background: "transparent", border: "none", outline: "none",
                      color: customSimProcessing ? "var(--muted-foreground)" : "var(--foreground)",
                      fontSize: "11px", lineHeight: "1.6", resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                </div>

                {/* Example prompts */}
                <div className="flex flex-wrap items-center" style={{ gap: "4px", marginBottom: "12px" }}>
                  <span style={{ fontSize: "9px", color: "var(--muted-foreground)", marginRight: "4px" }}>Try:</span>
                  {[
                    "Simulate 40% labor shortage across all sites for 2 months",
                    "Model inverter failure cascade at Tirunelveli",
                    "What if steel prices increase 25% mid-project?",
                  ].map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => { setCustomSimText(ex); customSimRef.current?.focus(); }}
                      disabled={customSimProcessing}
                      className="transition-colors hover:brightness-125"
                      style={{
                        padding: "3px 8px", borderRadius: "12px",
                        fontSize: "9px", fontWeight: 500,
                        color: "var(--el-text-secondary)",
                        background: "var(--accent)",
                        border: "1px solid var(--border)",
                        cursor: customSimProcessing ? "default" : "pointer",
                        opacity: customSimProcessing ? 0.5 : 1,
                      }}
                    >
                      {ex.length > 40 ? ex.substring(0, 38) + "…" : ex}
                    </button>
                  ))}
                </div>

                {/* Submit button */}
                <button
                  onClick={handleCustomSimSubmit}
                  disabled={!customSimText.trim() || customSimProcessing}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                    padding: "10px 20px", borderRadius: "8px", border: "none",
                    cursor: !customSimText.trim() || customSimProcessing ? "default" : "pointer",
                    background: !customSimText.trim() ? "var(--card-bg-sunken)" : "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)",
                    color: !customSimText.trim() ? "var(--muted-foreground)" : "#FFF",
                    fontSize: "12px", fontWeight: 600,
                    opacity: !customSimText.trim() ? 0.5 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  {customSimProcessing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#FFF", borderRadius: "50%" }}
                      />
                      Parsing scenario with AI…
                    </>
                  ) : (
                    <>
                      <ScienceIcon style={{ fontSize: 15 }} />
                      Create & Run Simulation
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Simulation Run History */}
        <div style={{ marginTop: "32px" }}>
          <div className="flex items-center" style={{ gap: "8px", marginBottom: "16px" }}>
            <AccessTimeIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>
              Recent Simulation Runs
            </span>
            <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", background: "var(--accent)", borderRadius: "9999px", padding: "2px 8px" }}>
              {SIM_HISTORY.length}
            </span>
          </div>

          <div className="flex flex-col" style={{ gap: "8px" }}>
            {SIM_HISTORY.slice(0, visibleHistoryCount).map((entry, idx) => {
              const Icon = entry.icon;
              const statusIcon = entry.status === "completed" ? CheckCircleIcon : ErrorOutlineIcon;
              const statusColor = entry.status === "completed" ? "#10B981" : entry.status === "failed" ? "#EF4444" : "#F59E0B";

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  className="rounded-lg border transition-all hover:border-foreground/20 cursor-pointer"
                  style={{
                    padding: "12px 14px",
                    background: "var(--card-bg)",
                    borderColor: "var(--border)",
                  }}
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between" style={{ marginBottom: "8px" }}>
                    <div className="flex items-center flex-1 min-w-0" style={{ gap: "8px" }}>
                      <div style={{
                        width: "24px", height: "24px", borderRadius: "6px",
                        background: `${entry.color}15`,
                        border: `1px solid ${entry.color}30`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <Icon style={{ fontSize: 12, color: entry.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="truncate" style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>
                          {entry.scenario}
                        </div>
                        <div className="truncate" style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                          {entry.project}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center shrink-0" style={{ gap: "5px" }}>
                      {React.createElement(statusIcon, { style: { fontSize: 12, color: statusColor } })}
                      <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>
                        {entry.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Key result */}
                  <div style={{
                    fontSize: "10px",
                    color: "var(--el-text-secondary)",
                    lineHeight: 1.5,
                    marginBottom: "6px",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}>
                    {entry.keyResult}
                  </div>

                  {/* Footer stats */}
                  <div className="flex items-center flex-wrap" style={{ gap: "10px" }}>
                    <div className="flex items-center" style={{ gap: "4px" }}>
                      <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>Duration:</span>
                      <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)" }}>{entry.duration}</span>
                    </div>
                    {entry.status === "completed" && (
                      <div className="flex items-center" style={{ gap: "4px" }}>
                        <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>Confidence:</span>
                        <span style={{ fontSize: "9px", fontWeight: 600, color: entry.color }}>{entry.confidence}%</span>
                      </div>
                    )}
                    <div className="flex items-center" style={{ gap: "4px" }}>
                      <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)" }}>Iterations:</span>
                      <span style={{ fontSize: "9px", fontWeight: 600, fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
                        {entry.iterations.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* View More button */}
            {visibleHistoryCount < SIM_HISTORY.length && (
              <motion.button
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-lg border transition-all hover:border-foreground/20 hover:bg-accent/50"
                style={{
                  padding: "10px 14px",
                  background: "var(--card-bg)",
                  borderColor: "var(--border)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
                onClick={() => setVisibleHistoryCount(prev => Math.min(prev + 5, SIM_HISTORY.length))}
              >
                <AddIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)" }}>
                  View More ({SIM_HISTORY.length - visibleHistoryCount} remaining)
                </span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}