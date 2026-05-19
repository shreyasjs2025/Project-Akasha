import React from "react";
import { motion } from "motion/react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import ScienceIcon from "@mui/icons-material/Science";
import HubIcon from "@mui/icons-material/Hub";
import type { Strategy, ConstraintValues } from "./sim-types";
import { getStrategyViability, cap, STRATEGY_AGENT_LOGS } from "./sim-data";
import { StrategyRadar } from "./sim-charts";
import { NextStepCTA, ConstraintsPanel, StrategyCard } from "./sim-ui";
import { AgentWorkbench } from "./sim-agent-workbench";

interface Step2StrategiesProps {
  detected: boolean;
  strategiesGenerated: boolean;
  generatingStrategies: boolean;
  genProgress: number;
  strategies: Strategy[];
  selectedStrategyId: string | null;
  selectedStrategy: Strategy | null;
  constraints: ConstraintValues;
  constraintsOpen: boolean;
  setConstraintsOpen: (fn: (prev: boolean) => boolean) => void;
  handleConstraintChange: (patch: Partial<ConstraintValues>) => void;
  generateStrategies: () => void;
  setSelectedStrategyId: (id: string) => void;
  strategyGenStartTime: number;
  customStrategy: boolean;
  setCustomStrategy: (v: boolean) => void;
  customText: string;
  setCustomText: (v: string) => void;
  setActiveStep: (n: number) => void;
}

export function Step2Strategies({
  detected, strategiesGenerated, generatingStrategies, genProgress,
  strategies, selectedStrategyId, selectedStrategy,
  constraints, constraintsOpen, setConstraintsOpen,
  handleConstraintChange, generateStrategies, setSelectedStrategyId,
  strategyGenStartTime, customStrategy, setCustomStrategy,
  customText, setCustomText, setActiveStep,
}: Step2StrategiesProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {!detected ? (
        <div className="flex flex-col items-center justify-center" style={{ padding: "40px 16px", gap: "10px" }}>
          <SearchIcon style={{ fontSize: 28, color: "var(--muted-foreground)" }} />
          <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--el-text-secondary)" }}>Detection Required</div>
          <div style={{ fontSize: "10px", color: "var(--muted-foreground)", textAlign: "center", maxWidth: "300px", lineHeight: 1.5 }}>Select your project scope and run AI Problem Detection in the Detect step before generating strategies.</div>
          <NextStepCTA label="Go to Detect" onClick={() => setActiveStep(1)} icon={SearchIcon} />
        </div>
      ) : !strategiesGenerated ? (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 38%) 1px 1fr", gap: "0" }}>
          <div style={{ paddingRight: "20px" }}><ConstraintsPanel c={constraints} onChange={handleConstraintChange} onGenerate={generateStrategies} generating={generatingStrategies} genProgress={genProgress} generated={strategiesGenerated} /></div>
          <div style={{ background: "var(--card-border)" }} />
          <div className="flex flex-col items-center justify-center" style={{ paddingLeft: "20px" }}>
            {generatingStrategies ? (
              <div style={{ width: "100%", padding: "0 8px" }}>
                <div className="flex items-center" style={{ gap: "8px", marginBottom: "10px" }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}>
                    <AutoAwesomeIcon style={{ fontSize: 16, color: "#A78BFA" }} />
                  </motion.div>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>AI Agent Working…</span>
                </div>
                <AgentWorkbench logs={STRATEGY_AGENT_LOGS} startTime={strategyGenStartTime} />
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--card-bg-elevated)", border: "1px solid var(--card-border)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "10px" }}><AutoAwesomeIcon style={{ fontSize: 18, color: "var(--muted-foreground)" }} /></div>
                <div style={{ fontSize: "12px", color: "var(--el-text-secondary)", fontWeight: 600, marginBottom: "6px" }}>Ready to Generate</div>
                <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.6, textAlign: "center", maxWidth: "280px" }}>Configure your recovery priority and constraints, then click <strong style={{ color: "var(--el-text-secondary)" }}>Generate AI Strategies</strong> to get optimized recovery options.</div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: "12px" }}>
            <button className="flex items-center w-full" style={{ padding: "8px 12px", borderRadius: constraintsOpen ? "8px 8px 0 0" : "8px", gap: "8px", background: constraintsOpen ? "var(--card-bg-elevated)" : "transparent", border: "1px solid #2E2E2E", cursor: "pointer" }} onClick={() => setConstraintsOpen(p => !p)}>
              <TuneIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} /><span style={{ fontSize: "11px", fontWeight: 500, color: "var(--el-text-secondary)" }}>Constraints</span><div style={{ flex: 1 }} />
              {[cap(constraints.priority), constraints.budget === 0 ? "No limit" : `\u2264\u20B9${constraints.budget}Cr`, `${constraints.deadline}d`, `Risk ${constraints.riskTolerance}%`].map(p => (<span key={p} style={{ fontSize: "9px", fontFamily: "var(--font-mono)", padding: "2px 6px", borderRadius: "4px", background: "var(--card-bg-sunken)", color: "var(--el-text-secondary)", border: "1px solid var(--card-border)" }}>{p}</span>))}
              <ExpandMoreIcon style={{ fontSize: 14, color: "var(--muted-foreground)", transform: constraintsOpen ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.15s" }} />
            </button>
            {constraintsOpen && (<div style={{ padding: "14px 16px 16px", background: "var(--card-bg-elevated)", border: "1px solid var(--card-border)", borderTopWidth: 0, borderRadius: "0 0 8px 8px" }}><ConstraintsPanel c={constraints} onChange={handleConstraintChange} onGenerate={generateStrategies} generating={generatingStrategies} genProgress={genProgress} generated={strategiesGenerated} /></div>)}
          </div>
          <div className="flex items-center" style={{ gap: "8px", marginBottom: "10px" }}>
            <AutoAwesomeIcon style={{ fontSize: 12, color: "#A78BFA" }} />
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>AI-Generated Strategies</span>
            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 7px", borderRadius: "9999px", background: "#A78BFA15", color: "#A78BFA", border: "1px solid #A78BFA20" }}>{strategies.length} OPTIONS</span>
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Select one to proceed</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: selectedStrategyId ? "1fr 1px minmax(220px, 35%)" : "1fr", gap: "0" }}>
            {/* Left: strategy list */}
            <div style={{ paddingRight: selectedStrategyId ? "16px" : "0" }}>
              <div className="flex flex-col" style={{ gap: "5px" }}>{strategies.map(s => (<StrategyCard key={s.id} strategy={s} selected={selectedStrategyId === s.id} onSelect={() => setSelectedStrategyId(s.id)} viability={getStrategyViability(s, constraints)} />))}</div>
              {!customStrategy ? (<button className="flex items-center w-full hover:bg-white/5 transition-colors" style={{ marginTop: "6px", padding: "8px 10px", borderRadius: "6px", border: "1px dashed var(--card-border)", gap: "6px" }} onClick={() => setCustomStrategy(true)}><AddIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} /><span style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>Custom strategy…</span></button>
              ) : (<div style={{ marginTop: "6px", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "var(--card-bg-elevated)" }}><textarea value={customText} onChange={e => setCustomText(e.target.value)} rows={2} placeholder="Describe your custom strategy…" className="w-full bg-transparent text-foreground outline-none resize-none placeholder:text-muted-foreground" style={{ fontSize: "11px", lineHeight: 1.5 }} /><div className="flex items-center justify-end" style={{ gap: "8px", marginTop: "6px" }}><button style={{ fontSize: "11px", color: "var(--muted-foreground)" }} onClick={() => { setCustomStrategy(false); setCustomText(""); }}>Cancel</button><button style={{ fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "4px", background: "var(--accent)", border: "1px solid var(--card-border)", color: "var(--foreground)" }} disabled={!customText.trim()}>Add</button></div></div>)}
            </div>
            {/* Divider + Right: radar */}
            {selectedStrategyId && (<div style={{ display: "contents" }}><div style={{ background: "var(--card-border)" }} /><div style={{ paddingLeft: "16px", position: "sticky", top: "0", alignSelf: "start" }}><StrategyRadar strategies={strategies} selectedId={selectedStrategyId} />
              {/* Strategy quick stats */}
              {selectedStrategy && (<div style={{ marginTop: "10px", padding: "10px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>SELECTED STRATEGY</div>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)", marginBottom: "4px" }}>{selectedStrategy.name}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {[{ label: "Cost Impact", value: selectedStrategy.costDelta, color: selectedStrategy.costDelta.startsWith("\u2212") || selectedStrategy.costDelta.startsWith("-") ? "#10B981" : "#F59E0B" }, { label: "Time Impact", value: selectedStrategy.timeDelta, color: selectedStrategy.timeDelta.startsWith("\u2212") || selectedStrategy.timeDelta.startsWith("-") ? "#10B981" : "#F59E0B" }, { label: "Risk Reduction", value: `${selectedStrategy.riskReduction}%`, color: "#10B981" }, { label: "AI Confidence", value: `${selectedStrategy.confidence}%`, color: selectedStrategy.confidence >= 80 ? "#10B981" : "#F59E0B" }].map(s => (<div key={s.label} className="flex items-center justify-between"><span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{s.label}</span><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, color: s.color }}>{s.value}</span></div>))}
                </div>
              </div>)}
            </div></div>)}
          </div>
          {/* Persisted Agent Workbench from strategy generation */}
          <AgentWorkbench logs={STRATEGY_AGENT_LOGS} startTime={0} completed />

          <NextStepCTA label="Proceed to Simulation" sublabel={selectedStrategyId ? `Strategy: ${selectedStrategy?.name}` : "Select a strategy first"} onClick={() => setActiveStep(3)} disabled={!selectedStrategyId} icon={ScienceIcon} />
        </div>
      )}
    </div>
  );
}