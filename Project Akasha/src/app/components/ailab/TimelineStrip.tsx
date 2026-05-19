import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import EventIcon from "@mui/icons-material/Event";
import ScheduleIcon from "@mui/icons-material/Schedule";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import { generateTimelines, PERSONA_SCHEDULE } from "./ailab-data";

/* ═══════════════════════════════════════════════════════════════ */
/* Timeline Navigation Strip                                       */
/* ═══════════════════════════════════════════════════════════════ */
export function TimelineStrip({ persona, onSelect, selectedIdx: controlledIdx }: { persona: string; onSelect: (idx: number, currentIdx: number) => void; selectedIdx: number }) {
  const timelines = generateTimelines(persona);
  const currentIdx = timelines.findIndex(t => t.isCurrent);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const freq = PERSONA_SCHEDULE[persona]?.frequency || "Daily (EOD)";
  const pillContainerRef = React.useRef<HTMLDivElement>(null);

  const selectedIdx = controlledIdx;
  const setSelectedIdx = (v: number | ((p: number) => number)) => {
    const next = typeof v === "function" ? v(selectedIdx) : v;
    onSelect(next, currentIdx);
  };

  const canPrev = selectedIdx > 0;
  const canNext = selectedIdx < timelines.length - 1;

  return (
    <div style={{ position: "relative" }}>
      <div style={{
        display: "flex", alignItems: "center", gap: "6px", padding: "12px 20px 12px",
        borderBottom: "1px solid var(--divider-line)",
      }}>
        {/* Left chevron */}
        <button
          onClick={() => canPrev && setSelectedIdx(i => i - 1)}
          style={{
            width: "32px", height: "32px", borderRadius: "6px", border: "none",
            background: canPrev ? "var(--accent)" : "transparent",
            cursor: canPrev ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center",
            opacity: canPrev ? 1 : 0.25, transition: "all 0.15s ease", flexShrink: 0,
          }}
        >
          <ChevronLeftIcon style={{ fontSize: 18, color: "var(--foreground)" }} />
        </button>

        {/* Timeline pills — animated sliding background */}
        <div
          ref={pillContainerRef}
          style={{
            flex: 1, display: "flex", gap: "3px", overflowX: "auto", scrollbarWidth: "none",
            justifyContent: "center", position: "relative", padding: "2px 0",
          }}
          className="[&::-webkit-scrollbar]:hidden"
        >
          {timelines.map((tl, i) => {
            const isSelected = i === selectedIdx;
            const isCur = tl.isCurrent;
            const isFuture = tl.nextRunIn != null;
            const alertColor = tl.alerts >= 5 ? "#EF4444" : tl.alerts >= 3 ? "#F59E0B" : "#10B981";
            return (
              <button
                key={tl.id}
                onClick={() => setSelectedIdx(i)}
                style={{
                  position: "relative",
                  padding: "8px 18px 8px 18px", borderRadius: "6px", border: "none", cursor: "pointer",
                  fontSize: "11px", fontWeight: isSelected ? 600 : 400, whiteSpace: "nowrap",
                  background: "transparent",
                  color: isSelected ? "var(--foreground)" : isFuture ? "var(--el-text-tertiary)" : isCur ? "var(--foreground)" : "var(--el-text-secondary)",
                  transition: "color 0.2s ease",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
                  minWidth: "60px", zIndex: 1,
                }}
              >
                {/* Animated sliding background */}
                {isSelected && (
                  <motion.div
                    layoutId={`timeline-pill-bg-${persona}`}
                    style={{
                      position: "absolute", inset: 0, borderRadius: "6px",
                      background: "var(--accent)",
                      border: "1px solid var(--border)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.8 }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", gap: "3px" }}>
                  {tl.shortLabel}
                </span>
                {/* Alert count badge */}
                <span style={{
                  position: "relative", zIndex: 2,
                  fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 500,
                  color: isFuture ? "var(--el-text-tertiary)" : isSelected ? alertColor : `${alertColor}bb`,
                  display: "flex", alignItems: "center", gap: "2px",
                  lineHeight: 1,
                }}>
                  {isFuture ? (
                    <ScheduleIcon style={{ fontSize: 9, color: "var(--el-text-tertiary)" }} />
                  ) : tl.alerts > 0 ? (
                    <NotificationImportantIcon style={{ fontSize: 9, color: isSelected ? alertColor : `${alertColor}88` }} />
                  ) : null}
                  {isFuture ? "—" : tl.alerts > 0 ? tl.alerts : "✓"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right chevron */}
        <button
          onClick={() => canNext && setSelectedIdx(i => i + 1)}
          style={{
            width: "32px", height: "32px", borderRadius: "6px", border: "none",
            background: canNext ? "var(--accent)" : "transparent",
            cursor: canNext ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center",
            opacity: canNext ? 1 : 0.25, transition: "all 0.15s ease", flexShrink: 0,
          }}
        >
          <ChevronRightIcon style={{ fontSize: 18, color: "var(--foreground)" }} />
        </button>

        {/* Calendar icon */}
        <button
          onClick={() => setCalendarOpen(v => !v)}
          style={{
            width: "32px", height: "32px", borderRadius: "6px", border: "none",
            background: calendarOpen ? "var(--accent)" : "var(--el-inner)",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.15s ease", flexShrink: 0,
          }}
        >
          <EventIcon style={{ fontSize: 14, color: calendarOpen ? "var(--foreground)" : "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* ─── Calendar dropdown ─── */}
      <AnimatePresence>
        {calendarOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "absolute", top: "100%", right: "20px", zIndex: 50,
              background: "var(--popover)", border: "1px solid var(--border)",
              borderRadius: "8px", padding: "12px", minWidth: "240px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ fontSize: "9px", fontWeight: 600, color: "var(--el-text-tertiary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "8px" }}>
              {freq.includes("Daily") ? "Select Day" : freq === "Weekly" ? "Select Week" : "Select Month"}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {timelines.map((tl, i) => {
                const isSelected = i === selectedIdx;
                const isFuture = tl.nextRunIn != null;
                const alertColor = tl.alerts >= 5 ? "#EF4444" : tl.alerts >= 3 ? "#F59E0B" : "#10B981";
                return (
                  <button
                    key={tl.id}
                    onClick={() => { setSelectedIdx(i); setCalendarOpen(false); }}
                    style={{
                      padding: "7px 10px", borderRadius: "4px", border: "none",
                      background: isSelected ? "var(--accent)" : "transparent",
                      cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: "8px",
                      transition: "all 0.1s ease",
                    }}
                  >
                    <span style={{ fontSize: "10px", color: isSelected ? "var(--foreground)" : isFuture ? "var(--el-text-tertiary)" : "var(--el-text-secondary)", fontWeight: isSelected ? 600 : 400, flex: 1, fontFamily: "var(--font-mono)" }}>
                      {tl.label}
                      {tl.isCurrent && (
                        <span style={{ fontSize: "9px", color: "#10B981", fontWeight: 500, marginLeft: "6px" }}>Now</span>
                      )}
                    </span>
                    <span style={{ width: "60px", textAlign: "right", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "flex-end", gap: "4px" }}>
                      {isFuture ? (
                        <span style={{ fontSize: "9px", color: "var(--el-text-tertiary)", fontStyle: "italic" }}>Scheduled</span>
                      ) : (
                        <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: alertColor, fontWeight: 500 }}>
                          {tl.alerts > 0 ? `${tl.alerts} alerts` : "Clean"}
                        </span>
                      )}
                    </span>
                    <span style={{ width: "14px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {isSelected && (
                        <CheckCircleIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}