import React from "react";
import { motion } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

interface StepDef {
  num: number;
  icon: React.ElementType;
  label: string;
  completed: boolean;
}

interface StepperRowProps {
  stepDefs: StepDef[];
  clampedStep: number;
  prevStep: number;
  detected: boolean;
  getStepSummary: (stepNum: number, isActive: boolean, isPast: boolean) => string | null;
  onStepClick: (stepNum: number) => void;
}

export function StepperRow({ stepDefs, clampedStep, prevStep, detected, getStepSummary, onStepClick }: StepperRowProps) {
  return (
    <div className="shrink-0" style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: "0" }}>
        {stepDefs.map((step, idx) => {
          const active = clampedStep === step.num;
          const past = step.completed;
          const Icon = step.icon;
          const future = !active && !past;
          const connectorFilled = idx > 0 && (past || active);
          const beamAnimating = idx > 0 && active && prevStep !== clampedStep;
          const isLocked = step.num >= 2 && !detected;
          const summaryText = getStepSummary(step.num, active, past);

          return (
            <div key={step.num} style={{ display: "contents" }}>
              {/* Connector between steps */}
              {idx > 0 && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "24px", flexShrink: 0, position: "relative" }}>
                  {/* Background line */}
                  <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: "1.5px", marginTop: "-0.75px", background: "var(--border)", borderRadius: "1px" }} />
                  {/* Filled line */}
                  <motion.div
                    initial={beamAnimating ? { scaleX: 0 } : { scaleX: connectorFilled ? 1 : 0 }}
                    animate={{ scaleX: connectorFilled ? 1 : 0 }}
                    transition={beamAnimating ? { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] } : { duration: 0.25, ease: "easeOut" }}
                    style={{
                      position: "absolute", left: 0, right: 0, top: "50%", height: "1.5px", marginTop: "-0.75px",
                      background: past ? "#10B981" : "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)",
                      borderRadius: "1px", transformOrigin: "left center",
                    }}
                  />
                  {/* Chevron icon */}
                  <ArrowForwardIosIcon style={{
                    fontSize: 8, position: "relative", zIndex: 1,
                    color: connectorFilled ? (past ? "#10B981" : "#A78BFA") : "var(--muted-foreground)",
                    opacity: connectorFilled ? 1 : 0.35,
                    transition: "color 0.3s, opacity 0.3s",
                  }} />
                  {/* Beam animation */}
                  {beamAnimating && (
                    <motion.div
                      initial={{ left: "0%", opacity: 0.8 }}
                      animate={{ left: "100%", opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                      style={{
                        position: "absolute", top: "50%", marginTop: "-3px",
                        width: "12px", height: "6px", borderRadius: "3px",
                        background: "radial-gradient(ellipse, rgba(167,139,250,0.5), transparent)",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
              )}
              {/* Step node */}
              <button
                onClick={() => { if (!isLocked) onStepClick(step.num); }}
                style={{
                  flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "8px",
                  padding: "7px 10px", borderRadius: "8px",
                  cursor: isLocked ? "not-allowed" : "pointer",
                  opacity: isLocked ? 0.4 : 1,
                  background: active ? "var(--accent)" : "transparent",
                  border: active ? "1px solid var(--border)" : "1px solid transparent",
                  transition: "background 0.2s, border-color 0.2s, opacity 0.2s",
                }}
              >
                {/* Step icon circle */}
                <div style={{ position: "relative", flexShrink: 0 }}>
                  {active && (
                    <motion.div
                      layoutId="step-ring"
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                      style={{
                        position: "absolute", inset: "-3px", borderRadius: "50%",
                        border: "1.5px solid #75479C50",
                        background: "radial-gradient(circle, rgba(117,71,156,0.08), transparent 70%)",
                      }}
                    />
                  )}
                  <div style={{
                    width: "26px", height: "26px", borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: active
                      ? "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)"
                      : past ? "#10B98115" : "var(--card-bg-sunken)",
                    border: `1.5px solid ${active ? "#75479C" : past ? "#10B98145" : "var(--card-border)"}`,
                    transition: "all 0.25s ease",
                  }}>
                    {past && !active ? (
                      <CheckCircleIcon style={{ fontSize: 14, color: "#10B981" }} />
                    ) : (
                      <Icon style={{ fontSize: 12, color: active ? "#FFF" : future ? "var(--muted-foreground)" : "var(--el-text-secondary)" }} />
                    )}
                  </div>
                </div>
                {/* Step text */}
                <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "1px" }}>
                  <span style={{
                    fontSize: "11px", fontWeight: active ? 600 : past ? 500 : 400,
                    color: active ? "var(--foreground)" : past ? "var(--el-text-secondary)" : "var(--muted-foreground)",
                    whiteSpace: "nowrap", lineHeight: 1.2,
                  }}>
                    {step.label}
                  </span>
                  {summaryText && (
                    <span className="truncate" style={{
                      fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 500,
                      color: "#10B981",
                      maxWidth: "100%", lineHeight: 1.2, opacity: 0.85,
                    }}>
                      {summaryText}
                    </span>
                  )}
                  {active && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.6 }}
                      transition={{ duration: 0.2 }}
                      style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.2 }}
                    >
                      In progress
                    </motion.span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
