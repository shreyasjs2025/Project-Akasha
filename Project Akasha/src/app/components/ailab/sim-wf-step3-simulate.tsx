import React from "react";
import { motion } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScienceIcon from "@mui/icons-material/Science";
import BoltIcon from "@mui/icons-material/Bolt";
import HubIcon from "@mui/icons-material/Hub";
import RefreshIcon from "@mui/icons-material/Refresh";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import type { Strategy, SimScenario, SimResult } from "./sim-types";
import { SIM_AGENT_LOGS, SIM_COMBINED_LOGS } from "./sim-data";
import { ConvergenceChart, DistributionHistogram } from "./sim-charts";
import { NextStepCTA } from "./sim-ui";
import { AgentWorkbench } from "./sim-agent-workbench";

interface Step3SimulateProps {
  selectedStrategy: Strategy | null;
  selectedScenario: SimScenario | null;
  simState: "idle" | "running" | "done";
  simProgress: number;
  simPhase: "init" | "sampling" | "converging" | "scoring" | "complete";
  simLiveIter: number;
  simIterations: number;
  setSimIterations: (n: number) => void;
  simConfidence: number;
  setSimConfidence: (n: number) => void;
  simResult: SimResult | null;
  simStartTime: number;
  simPhaseStartTime: number;
  runSimulation: () => void;
  setSimState: (s: "idle" | "running" | "done") => void;
  setSimResult: (r: SimResult | null) => void;
  setSimProgress: (n: number) => void;
  setSimPhase: (p: "init" | "sampling" | "converging" | "scoring" | "complete") => void;
  setSimLiveIter: (n: number) => void;
  setActiveStep: (n: number) => void;
}

export function Step3Simulate({
  selectedStrategy, selectedScenario,
  simState, simProgress, simPhase, simLiveIter,
  simIterations, setSimIterations, simConfidence, setSimConfidence,
  simResult, simPhaseStartTime,
  runSimulation, setSimState, setSimResult, setSimProgress, setSimPhase, setSimLiveIter,
  setActiveStep,
}: Step3SimulateProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {!selectedStrategy ? (
        <div className="flex flex-col items-center justify-center" style={{ padding: "40px 16px", gap: "10px" }}>
          <ScienceIcon style={{ fontSize: 28, color: "var(--muted-foreground)" }} /><div style={{ fontSize: "12px", color: "var(--el-text-secondary)" }}>No strategy selected</div>
          <NextStepCTA label="Go to Strategies" onClick={() => setActiveStep(2)} icon={HubIcon} />
        </div>
      ) : simState === "idle" ? (
        <div className="flex flex-col" style={{ gap: "12px" }}>
          {/* Strategy under test */}
          <div className="flex items-center" style={{ gap: "10px", padding: "10px 14px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <div style={{ width: "30px", height: "30px", borderRadius: "7px", background: "linear-gradient(135deg, #A78BFA20, #7C3AED20)", border: "1px solid #A78BFA30", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ScienceIcon style={{ fontSize: 14, color: "#A78BFA" }} /></div>
            <div style={{ flex: 1 }}><div style={{ fontSize: "10px", color: "var(--muted-foreground)", letterSpacing: "0.04em", marginBottom: "1px" }}>STRATEGY UNDER TEST</div><div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{selectedStrategy.name}</div></div>
            <button onClick={() => setActiveStep(2)} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "5px", border: "1px solid var(--card-border)", background: "transparent", color: "var(--el-text-secondary)", fontSize: "10px", cursor: "pointer" }}><HubIcon style={{ fontSize: 11 }} /> Change</button>
          </div>

          {/* Simulation settings */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            {/* Analysis Depth */}
            <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)", display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>ANALYSIS DEPTH</div>
              <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "10px" }}>How thoroughly should the AI analyze outcomes? Deeper analysis takes longer but gives more reliable results.</div>
              <div className="flex" style={{ gap: "4px", marginTop: "auto" }}>
                {[
                  { n: 100,   label: "Quick",    sub: "~2 sec",  color: "#F59E0B" },
                  { n: 1000,  label: "Standard", sub: "~10 sec", color: "#10B981", recommended: true },
                  { n: 10000, label: "Deep",     sub: "~60 sec", color: "#A78BFA" },
                ].map(({ n, label, sub, color, recommended }) => {
                  const sel = simIterations === n;
                  return (
                    <button key={n} onClick={() => setSimIterations(n)} style={{
                      flex: 1, padding: "8px 4px", borderRadius: "6px", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
                      background: sel ? `${color}18` : "var(--card-bg-sunken)",
                      border: sel ? `1px solid ${color}50` : "1px solid var(--card-border)",
                      transition: "all 0.15s", position: "relative",
                    }}>
                      {recommended && (
                        <span style={{ position: "absolute", top: "-7px", fontSize: "10px", fontWeight: 600, letterSpacing: "0.03em", padding: "0px 5px", borderRadius: "3px", background: `${color}20`, color, border: `1px solid ${color}40` }}>AI PICK</span>
                      )}
                      <span style={{ fontSize: "11px", fontWeight: 600, color: sel ? color : "var(--el-text-secondary)" }}>{label}</span>
                      <span style={{ fontSize: "10px", color: sel ? color : "var(--muted-foreground)", opacity: sel ? 0.8 : 0.5 }}>{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accuracy Level */}
            <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)", display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>ACCURACY LEVEL</div>
              <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "10px" }}>How precise should the predictions be? Higher accuracy means tighter confidence bounds around the results.</div>
              <div className="flex" style={{ gap: "4px", marginTop: "auto" }}>
                {[
                  { n: 90, label: "Good",      color: "#F59E0B" },
                  { n: 95, label: "High",      color: "#3B82F6", recommended: true },
                  { n: 99, label: "Very High", color: "#A78BFA" },
                ].map(({ n, label, color, recommended }) => {
                  const sel = simConfidence === n;
                  return (
                    <button key={n} onClick={() => setSimConfidence(n)} style={{
                      flex: 1, padding: "8px 4px", borderRadius: "6px", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
                      background: sel ? `${color}18` : "var(--card-bg-sunken)",
                      border: sel ? `1px solid ${color}50` : "1px solid var(--card-border)",
                      transition: "all 0.15s", position: "relative",
                    }}>
                      {recommended && (
                        <span style={{ position: "absolute", top: "-7px", fontSize: "10px", fontWeight: 600, letterSpacing: "0.03em", padding: "0px 5px", borderRadius: "3px", background: `${color}20`, color, border: `1px solid ${color}40` }}>AI PICK</span>
                      )}
                      <span style={{ fontSize: "11px", fontWeight: 600, color: sel ? color : "var(--el-text-secondary)" }}>{label}</span>
                      <span style={{ fontSize: "10px", color: sel ? color : "var(--muted-foreground)", opacity: sel ? 0.8 : 0.5 }}>{n}%</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* What the AI will do */}
          <div style={{ padding: "10px 14px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
            <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>WHAT HAPPENS NEXT</div>
            <div style={{ display: "flex", gap: "10px" }}>
              {[
                { icon: "\uD83D\uDD0D", text: "AI runs thousands of possible scenarios based on real project data" },
                { icon: "\uD83D\uDCCA", text: "Results show the most likely outcome, best case, and worst case" },
                { icon: "\u2705", text: "You get a clear go / no-go recommendation with confidence score" },
              ].map((item, i) => (
                <div key={i} style={{ flex: 1, display: "flex", alignItems: "flex-start", gap: "6px" }}>
                  <span style={{ fontSize: "13px", lineHeight: 1, flexShrink: 0 }}>{item.icon}</span>
                  <span style={{ fontSize: "10px", color: "var(--el-text-secondary)", lineHeight: 1.5 }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <NextStepCTA label="Run Simulation" onClick={runSimulation} icon={PlayArrowIcon} />
        </div>
      ) : simState === "running" ? (
        <div className="flex flex-col items-center" style={{ padding: "20px 16px" }}>
          <div style={{ position: "relative", width: "110px", height: "110px", marginBottom: "10px" }}>
            <svg width="110" height="110" viewBox="0 0 110 110" style={{ transform: "rotate(-90deg)" }}><circle cx="55" cy="55" r="46" fill="none" stroke="#2A2A2A" strokeWidth="5" /><circle cx="55" cy="55" r="46" fill="none" stroke="#A78BFA" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${Math.min(simProgress, 100) * 2.89} 289`} style={{ transition: "stroke-dasharray 0.1s linear" }} /></svg>
            <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: "22px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)", lineHeight: 1 }}>{Math.round(Math.min(simProgress, 100))}%</div>
              <div style={{ fontSize: "9px", color: "var(--muted-foreground)", marginTop: "3px" }}>{simLiveIter.toLocaleString()} / {simIterations.toLocaleString()}</div>
            </div>
          </div>
          {/* Phase pipeline */}
          <div style={{ display: "flex", alignItems: "center", gap: "0", marginBottom: "12px", width: "100%", maxWidth: "500px" }}>
            {(["init", "sampling", "converging", "scoring"] as const).map((p, i) => { const labels = { init: "Initializing", sampling: "Sampling", converging: "Converging", scoring: "Scoring" }; const phaseOrder = ["init", "sampling", "converging", "scoring"]; const currentIdx = phaseOrder.indexOf(simPhase); const isActive = i === currentIdx; const isPast = i < currentIdx;
              return (<div key={p} style={{ display: "contents" }}>
                {i > 0 && (
                  <div style={{ flex: "0 0 auto", display: "flex", alignItems: "center", position: "relative", width: "28px", height: "14px", marginBottom: "14px" }}>
                    <div style={{ position: "absolute", left: 0, right: "5px", top: "50%", height: "2px", marginTop: "-1px", background: isPast ? "#10B981" : isActive ? "#A78BFA" : "var(--card-border)", borderRadius: "1px", transition: "background 0.3s" }} />
                    <svg width="6" height="8" viewBox="0 0 6 8" style={{ position: "absolute", right: "0px", top: "50%", marginTop: "-4px" }}>
                      <path d="M0 0 L5 4 L0 8" fill="none" stroke={isPast ? "#10B981" : isActive ? "#A78BFA" : "var(--card-border)"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "stroke 0.3s" }} />
                    </svg>
                  </div>
                )}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: isActive ? "10px" : "7px", height: isActive ? "10px" : "7px", borderRadius: "50%", background: isActive ? "#A78BFA" : isPast ? "#10B981" : "var(--muted-foreground)", boxShadow: isActive ? "0 0 8px #A78BFA66" : "none", marginBottom: "3px", transition: "all 0.3s" }} />
                  <span style={{ fontSize: "9px", fontWeight: isActive ? 600 : 400, color: isActive ? "var(--foreground)" : isPast ? "#10B981" : "var(--muted-foreground)" }}>{labels[p]}</span>
                </div>
              </div>);
            })}
          </div>
          {/* Live convergence chart */}
          <div style={{ width: "100%", maxWidth: "500px" }}><ConvergenceChart progress={simProgress} iterations={simIterations} /></div>
          {/* Agent Workbench for current simulation phase */}
          <div style={{ width: "100%", maxWidth: "600px", marginTop: "6px" }}>
            {SIM_AGENT_LOGS[simPhase] && (
              <AgentWorkbench logs={SIM_AGENT_LOGS[simPhase]} startTime={simPhaseStartTime} />
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col" style={{ gap: "0" }}>
          <div className="flex items-center" style={{ gap: "8px", marginBottom: "8px" }}>
            <CheckCircleIcon style={{ fontSize: 13, color: "#10B981" }} /><span style={{ fontSize: "11px", fontWeight: 600, color: "#10B981" }}>Simulation Complete</span>
            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "#777" }}>{simIterations.toLocaleString()} iter · {simConfidence}% CI</span>
            <div style={{ flex: 1 }} />
            <button onClick={() => { setSimState("idle"); setSimResult(null); setSimProgress(0); setSimPhase("init"); setSimLiveIter(0); }} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "4px 10px", borderRadius: "5px", border: "1px solid var(--card-border)", background: "transparent", color: "var(--el-text-secondary)", fontSize: "9px", cursor: "pointer" }}><RefreshIcon style={{ fontSize: 11 }} /> Re-configure</button>
          </div>
          {simResult && (<div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "6px", marginBottom: "8px" }}>
            {[{ label: "SPI IMPACT", value: simResult.spiImpact, color: "#10B981" }, { label: "COST DELTA", value: simResult.costDelta, color: "#3B82F6" }, { label: "RISK REDUCTION", value: simResult.riskReduction, color: "#10B981" }, { label: "SCHEDULE", value: simResult.completionDelta, color: "#F59E0B" }, { label: "CONFIDENCE", value: `${simResult.confidence}%`, color: simResult.confidence >= 80 ? "#10B981" : "#F59E0B" }].map(r => (
              <div key={r.label} style={{ padding: "7px 10px", borderRadius: "6px", background: "var(--card-bg)", border: "1px solid var(--card-border)", position: "relative", overflow: "hidden" }}><div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: r.color }} /><div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", color: "#777", marginBottom: "2px" }}>{r.label}</div><div style={{ fontSize: "14px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)" }}>{r.value}</div></div>))}
          </div>)}
          {/* Problem -> Strategy -> Solution -> Benefits flow */}
          {simResult && selectedStrategy && selectedScenario && (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
                {/* Problem */}
                <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "#EF4444", marginBottom: "6px" }}>PROBLEM DETECTED</div>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)", marginBottom: "2px" }}>{selectedScenario.title}</div>
                  <div style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.5 }}>{selectedScenario.desc} — affecting project timeline and budget targets.</div>
                </div>
                {/* Chosen Strategy */}
                <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid #A78BFA30" }}>
                  <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "#A78BFA", marginBottom: "6px" }}>CHOSEN STRATEGY</div>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)", marginBottom: "2px" }}>{selectedStrategy.name}</div>
                  <div style={{ fontSize: "9px", color: "var(--muted-foreground)", lineHeight: 1.5 }}>{selectedStrategy.description}</div>
                </div>
                {/* Solution */}
                <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid #3B82F630" }}>
                  <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "#3B82F6", marginBottom: "6px" }}>SIMULATED SOLUTION</div>
                  <div style={{ fontSize: "10px", color: "var(--el-text-secondary)", lineHeight: 1.6 }}>{simResult.summary}</div>
                </div>
                {/* Benefits */}
                <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid #10B98130" }}>
                  <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "#10B981", marginBottom: "6px" }}>PROJECTED BENEFITS</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <div className="flex items-center justify-between"><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Schedule Recovery</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "#10B981" }}>{simResult.completionDelta}</span></div>
                    <div className="flex items-center justify-between"><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Risk Mitigated</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "#10B981" }}>{simResult.riskReduction}</span></div>
                    <div className="flex items-center justify-between"><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>SPI Improvement</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "#3B82F6" }}>{simResult.spiImpact}</span></div>
                    <div className="flex items-center justify-between"><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>New Target Date</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--foreground)" }}>{simResult.newCompletionDate}</span></div>
                  </div>
                </div>
              </div>
              <DistributionHistogram />
            </div>
          )}
          {/* Persisted Agent Workbench from simulation phase */}
          <AgentWorkbench logs={SIM_COMBINED_LOGS} startTime={0} completed />

          <NextStepCTA label="Proceed to Execution" sublabel="Review approvals and execute" onClick={() => setActiveStep(4)} icon={BoltIcon} />
        </div>
      )}
    </div>
  );
}