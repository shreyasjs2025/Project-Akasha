import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import ScienceIcon from "@mui/icons-material/Science";
import { type Persona } from "./data";
import { AutoPMAGView } from "./ailab/AutoPMAGView";
import { SimulationWorkflow, type SimScenario } from "./ailab/SimulationWorkflow";
import type { Alert } from "./data";
import { useIsMobile, useIsTablet } from "./useMediaQuery";

/* ═══════════════════════════════════════════════════════════════ */
/* Main AI Lab — full-width equal-split tab switcher              */
/* ═══════════════════════════════════════════════════════════════ */
type AILabTab = "automation" | "simulation";

interface AILabPipelineProps {
  selectedProjectId: string | null;
  onSelectProject?: (id: string) => void;
  agentProgress?: number;
  agentRunning?: boolean;
  onRunPipeline?: () => void;
  onAbortPipeline?: () => void;
  persona?: Persona;
  /** If set, auto-switch to Simulation Lab tab with this scenario */
  initialSimScenario?: SimScenario | null;
  /** Force a specific tab (used for external navigation) */
  forceTab?: AILabTab | null;
  /** Alert being reviewed — passed through to SimulationWorkflow */
  reviewAlert?: Alert | null;
  /** Initial step to open in SimulationWorkflow */
  initialSimStep?: number | null;
}

export function AILabPipeline({ persona = "cxo", initialSimScenario, forceTab, reviewAlert, initialSimStep }: AILabPipelineProps) {
  const [activeTab, setActiveTab] = useState<AILabTab>("automation");
  const isMobileAI = useIsMobile();
  const isTabletAI = useIsTablet();

  // Auto-switch to simulation tab when an initial scenario is provided
  useEffect(() => {
    if (forceTab && (forceTab === "automation" || forceTab === "simulation")) setActiveTab(forceTab);
  }, [forceTab]);

  useEffect(() => {
    if (initialSimScenario) setActiveTab("simulation");
  }, [initialSimScenario]);

  const tabs: { key: AILabTab; label: string; sub: string; icon: React.ReactNode }[] = [
    { key: "automation", label: "Automation & Alert Intelligence", sub: "Automated pipeline monitor", icon: <SmartToyIcon style={{ fontSize: 15 }} /> },
    { key: "simulation", label: "Simulation Lab", sub: "Interactive AI assistant", icon: <ScienceIcon style={{ fontSize: 15 }} /> },
  ];

  return (
    /* Absolute fill guarantees the component takes ALL available space from the positioned ancestor */
    <div style={{ minHeight: "100%", height: "100%", display: "flex", flexDirection: "column", background: "var(--el-chrome)" }}>

      {/* ─── Tab bar — full width, equal split ─── */}
      <div style={{ flexShrink: 0, display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: "1px solid var(--border)" }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              style={{
                position: "relative",
                display: "flex", alignItems: "center", justifyContent: "center",
                gap: "8px", padding: isMobileAI ? "14px 12px" : isTabletAI ? "14px 12px" : "12px 12px",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
                /* M3: 48dp minimum touch target */
                minHeight: "48px",
              }}
              onClick={() => setActiveTab(tab.key)}
            >
              {/* Adani gradient active indicator */}
              {isActive && (
                <motion.div
                  layoutId="ailab-tab-indicator"
                  transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  style={{
                    position: "absolute", bottom: "-1px", left: 0, right: 0, height: "2px",
                    background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)",
                    borderRadius: "1px 1px 0 0",
                  }}
                />
              )}
              <div style={{
                width: "26px", height: "26px", borderRadius: "4px", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: isActive ? "var(--accent)" : "var(--el-inner)",
              }}>
                <span style={{ color: isActive ? "var(--muted-foreground)" : "var(--el-text-tertiary)" }}>{tab.icon}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                <span style={{
                  fontSize: "11px", fontWeight: isActive ? 600 : 600,
                  color: isActive ? "var(--foreground)" : "var(--el-text-secondary)",
                  lineHeight: 1.2,
                }}>{tab.label}</span>
                <span style={{
                  fontSize: "9px",
                  color: "var(--el-text-tertiary)",
                  lineHeight: 1.3,
                }}>{tab.sub}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ─── Tab content — fills all remaining height ─── */}
      <div style={{ flex: "1 1 0%", minHeight: 0, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <AnimatePresence mode="wait">
          {activeTab === "automation" ? (
            <motion.div
              key="automation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 0%", minHeight: 0, height: "100%" }}
            >
              <AutoPMAGView persona={persona} />
            </motion.div>
          ) : (
            <motion.div
              key="simulation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ display: "flex", flexDirection: "column", flex: "1 1 0%", minHeight: 0, height: "100%" }}
            >
              <SimulationWorkflow
                persona={persona}
                initialScenario={initialSimScenario}
                reviewAlert={reviewAlert}
                initialStep={initialSimStep}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}