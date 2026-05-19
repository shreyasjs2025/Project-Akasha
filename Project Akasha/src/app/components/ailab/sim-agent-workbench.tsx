import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ConstructionIcon from "@mui/icons-material/Construction";
import type { AgentLogs } from "./sim-types";

export function AgentWorkbench({ logs, startTime, completed }: { logs: AgentLogs; startTime: number; completed?: boolean }) {
  const [now, setNow] = useState(Date.now());
  const [collapsed, setCollapsed] = useState(!!completed);
  useEffect(() => {
    if (completed) return;
    const i = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(i);
  }, [completed]);

  const elapsed = completed ? Infinity : now - startTime;

  const lanes: { key: string; label: string; icon: React.ElementType; color: string; entries: typeof logs.seeing }[] = [
    { key: "seeing", label: completed ? "What the Agent Saw" : "SEEING", icon: VisibilityIcon, color: "#3B82F6", entries: logs.seeing },
    { key: "thinking", label: completed ? "What the Agent Thought" : "THINKING", icon: PsychologyIcon, color: "#A78BFA", entries: logs.thinking },
    { key: "doing", label: completed ? "What the Agent Did" : "DOING", icon: ConstructionIcon, color: "#10B981", entries: logs.doing },
  ];

  return (
    <div style={{ marginTop: "10px" }}>
      {completed && (
        <button
          className="flex items-center w-full transition-colors hover:bg-white/5 rounded-md"
          style={{ gap: "6px", padding: "4px 6px", marginBottom: collapsed ? "0" : "4px", cursor: "pointer", background: "transparent", border: "none" }}
          onClick={() => setCollapsed(p => !p)}
        >
          <CheckCircleIcon style={{ fontSize: 11, color: "#10B981" }} />
          <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", color: "var(--muted-foreground)" }}>AGENT ACTIVITY</span>
          <div style={{ flex: 1, height: "1px", background: "var(--border)", margin: "0 4px" }} />
          <ExpandMoreIcon style={{ fontSize: 13, color: "var(--muted-foreground)", transform: collapsed ? "rotate(-90deg)" : "rotate(0deg)", transition: "transform 0.15s" }} />
        </button>
      )}
      {!collapsed && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px", opacity: completed ? 0.75 : 1, transition: "opacity 0.2s" }}>
          {lanes.map(lane => {
            const Icon = lane.icon;
            const visibleEntries = lane.entries.filter(e => elapsed >= e.delayMs);
            const latestIdx = visibleEntries.length - 1;

            return (
              <div key={lane.key} style={{ padding: "8px 10px", borderRadius: "8px", background: "var(--card-bg)", border: `1px solid ${completed ? "var(--card-border)" : `${lane.color}20`}`, overflow: "hidden" }}>
                {/* Lane header */}
                <div className="flex items-center" style={{ gap: "5px", marginBottom: "6px" }}>
                  <Icon style={{ fontSize: 11, color: completed ? "var(--muted-foreground)" : lane.color }} />
                  <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: completed ? "0.02em" : "0.08em", color: completed ? "var(--muted-foreground)" : lane.color }}>{lane.label}</span>
                  {completed && <CheckCircleIcon style={{ fontSize: 9, color: "#10B981", marginLeft: "auto" }} />}
                </div>
                {/* Entries */}
                <div className="flex flex-col" style={{ gap: "4px", minHeight: completed ? "0" : "48px" }}>
                  {visibleEntries.map((entry, idx) => {
                    const isLatest = idx === latestIdx && !completed;
                    return (
                      <motion.div
                        key={`${lane.key}-${idx}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: completed ? 0.7 : isLatest ? 1 : 0.45, y: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="flex items-start"
                        style={{ gap: "5px" }}
                      >
                        {isLatest && !completed ? (
                          <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                            style={{ width: "4px", height: "4px", borderRadius: "50%", background: lane.color, flexShrink: 0, marginTop: "4px" }}
                          />
                        ) : (
                          <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: completed ? "#10B981" : "var(--muted-foreground)", flexShrink: 0, marginTop: "4px", opacity: completed ? 0.5 : 0.3 }} />
                        )}
                        <span style={{ fontSize: "10px", lineHeight: 1.4, color: completed ? "var(--muted-foreground)" : isLatest ? "var(--el-text-secondary)" : "var(--muted-foreground)" }}>{entry.text}</span>
                      </motion.div>
                    );
                  })}
                  {visibleEntries.length === 0 && !completed && (
                    <div className="flex items-center" style={{ gap: "4px", opacity: 0.4 }}>
                      <motion.div
                        animate={{ opacity: [0.2, 0.6, 0.2] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        style={{ width: "4px", height: "4px", borderRadius: "50%", background: lane.color }}
                      />
                      <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Waiting…</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
