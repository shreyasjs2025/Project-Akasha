import React from "react";
import { motion } from "motion/react";
import SearchIcon from "@mui/icons-material/Search";
import RadarIcon from "@mui/icons-material/Radar";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SpeedIcon from "@mui/icons-material/Speed";
import TimelineIcon from "@mui/icons-material/Timeline";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import HubIcon from "@mui/icons-material/Hub";
import type { SimScenario } from "./sim-types";
import { DETECT_AGENT_LOGS } from "./sim-data";
import { SeverityPie, RiskMatrix } from "./sim-charts";
import { NextStepCTA } from "./sim-ui";
import { AgentWorkbench } from "./sim-agent-workbench";
import { PROJECTS, type Project } from "../data";

interface Step1DetectProps {
  selectedScenario: SimScenario;
  selectedProjectIds: string[];
  allProjects: boolean;
  simProjectSearch: string;
  setSimProjectSearch: (v: string) => void;
  simDisplayProjects: Project[];
  simFilteredProjects: Project[];
  SIM_VISIBLE_COUNT: number;
  toggleProject: (id: string) => void;
  toggleAllProjects: () => void;
  hasProjectSelection: boolean;
  detected: boolean;
  detecting: boolean;
  detectProgress: number;
  detectStartTime: number;
  runDetection: () => void;
  runDetectionRef: React.RefObject<HTMLButtonElement | null>;
  setActiveStep: (n: number) => void;
}

export function Step1Detect({
  selectedScenario, selectedProjectIds, allProjects,
  simProjectSearch, setSimProjectSearch, simDisplayProjects, simFilteredProjects,
  SIM_VISIBLE_COUNT, toggleProject, toggleAllProjects,
  hasProjectSelection, detected, detecting, detectProgress, detectStartTime,
  runDetection, runDetectionRef, setActiveStep,
}: Step1DetectProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Project Selection */}
      <div>
        <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>SELECT SCOPE</div>
        {/* Search bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: "8px",
          padding: "6px 10px", borderRadius: "8px", marginBottom: "8px",
          background: "var(--el-inner)", border: "1px solid var(--border)",
        }}>
          <SearchIcon style={{ fontSize: 14, color: "var(--muted-foreground)", flexShrink: 0 }} />
          <input
            type="text"
            placeholder={`Search ${PROJECTS.length} projects…`}
            value={simProjectSearch}
            onChange={e => setSimProjectSearch(e.target.value)}
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              fontSize: "11px", color: "var(--foreground)", padding: "4px 0",
            }}
          />
          {simProjectSearch && (
            <button onClick={() => setSimProjectSearch("")} style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: "11px", color: "var(--muted-foreground)", padding: "0 2px",
            }}>{"\u2715"}</button>
          )}
        </div>
        <div style={{ fontSize: "9px", color: "var(--muted-foreground)", marginBottom: "6px", display: "flex", justifyContent: "space-between" }}>
          <span>Sorted by risk · Showing {simDisplayProjects.length} of {PROJECTS.length}</span>
          {!simProjectSearch.trim() && simFilteredProjects.length > SIM_VISIBLE_COUNT && (
            <span>Search to see all</span>
          )}
        </div>
        <div className="flex flex-wrap" style={{ gap: "6px" }}>
          <button onClick={toggleAllProjects} style={{ padding: "8px 14px", borderRadius: "8px", border: `1px solid ${allProjects ? "var(--foreground)" : "var(--border)"}`, background: allProjects ? "var(--accent)" : "var(--el-inner)", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
            <RadarIcon style={{ fontSize: 13, color: allProjects ? "var(--foreground)" : "var(--muted-foreground)" }} />
            <span style={{ fontSize: "11px", fontWeight: allProjects ? 600 : 400, color: allProjects ? "var(--foreground)" : "var(--muted-foreground)" }}>All Projects</span>
          </button>
          {simDisplayProjects.length === 0 && (
            <div style={{ padding: "12px 16px", fontSize: "11px", color: "var(--muted-foreground)", border: "1px dashed var(--border)", borderRadius: "8px", width: "100%" }}>
              No projects match "{simProjectSearch}"
            </div>
          )}
          {simDisplayProjects.map(p => { const sel = selectedProjectIds.includes(p.id); return (
            <button key={p.id} onClick={() => toggleProject(p.id)} style={{ padding: "8px 14px", borderRadius: "8px", border: `1px solid ${sel ? "var(--foreground)" : "var(--border)"}`, background: sel ? "var(--accent)" : "var(--el-inner)", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}>
              {p.status === "critical" ? <ReportProblemIcon style={{ fontSize: 14, color: "#EF4444", flexShrink: 0 }} /> : p.status === "risk" ? <WarningAmberIcon style={{ fontSize: 14, color: "#F59E0B", flexShrink: 0 }} /> : p.status === "completed" ? <CheckCircleOutlineIcon style={{ fontSize: 14, color: "#3B82F6", flexShrink: 0 }} /> : <CheckCircleIcon style={{ fontSize: 14, color: "#10B981", flexShrink: 0 }} />}
              <div style={{ textAlign: "left" }}><div style={{ fontSize: "11px", fontWeight: sel ? 600 : 400, color: sel ? "var(--foreground)" : "var(--el-text-secondary)" }}>{p.name.split(" ").slice(0, 2).join(" ")}</div><div style={{ fontSize: "9px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{p.id} · Risk {p.riskScore}</div></div>
              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: p.spi >= 0.95 ? "#10B981" : p.spi >= 0.85 ? "#F59E0B" : "#EF4444", fontWeight: 600 }}>SPI {p.spi}</span>
            </button>
          ); })}
        </div>
      </div>

      {/* Run Detection */}
      {hasProjectSelection && !detected && !detecting && (
        <button ref={runDetectionRef} onClick={runDetection} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "12px", borderRadius: "8px", border: "none", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", color: "#FFF", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
          <SearchIcon style={{ fontSize: 16 }} /> Run AI Problem Detection
        </button>
      )}

      {/* Detection progress */}
      {detecting && (
        <div style={{ padding: "16px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          <div className="flex items-center" style={{ gap: "8px", marginBottom: "8px" }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}><RadarIcon style={{ fontSize: 16, color: "#A78BFA" }} /></motion.div>
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>AI Scanning…</span>
            <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#A78BFA" }}>{Math.round(Math.min(detectProgress, 100))}%</span>
          </div>
          <div style={{ height: "4px", borderRadius: "2px", background: "var(--el-inner)", overflow: "hidden" }}>
            <motion.div animate={{ width: `${Math.min(detectProgress, 100)}%` }} transition={{ duration: 0.1 }} style={{ height: "100%", borderRadius: "2px", background: "linear-gradient(90deg, #0B74B0, #75479C, #BD3861)" }} />
          </div>
          <div style={{ fontSize: "9px", color: "var(--muted-foreground)", marginTop: "6px" }}>Analyzing {allProjects ? "all projects" : selectedProjectIds.join(", ")} · {selectedScenario.title} scenario</div>
          <AgentWorkbench logs={DETECT_AGENT_LOGS} startTime={detectStartTime} />
        </div>
      )}

      {/* Detection Results */}
      {detected && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* KPI summary */}
          <div className="pmag-sim-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
            {(() => { const proj = PROJECTS.find(p => selectedProjectIds.includes(p.id) && (p.status === "critical" || p.status === "risk")) || PROJECTS[0]; return [
              { label: "SPI", value: String(proj.spi), color: proj.spi >= 0.95 ? "#10B981" : proj.spi >= 0.85 ? "#F59E0B" : "#EF4444", icon: SpeedIcon },
              { label: "Risk Score", value: `${proj.riskScore}`, color: proj.riskScore >= 70 ? "#EF4444" : proj.riskScore >= 40 ? "#F59E0B" : "#10B981", icon: WarningAmberIcon },
              { label: "Completion", value: `${proj.completion}%`, color: proj.completion >= (proj.expectedCompletion ?? 0) ? "#10B981" : "#F59E0B", icon: TimelineIcon },
              { label: "Budget Used", value: proj.spent, color: "var(--foreground)", icon: AccountBalanceWalletIcon },
            ]; })().map(kpi => (
              <div key={kpi.label} style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--divider-line)" }}>
                <div className="flex items-center" style={{ gap: "4px", marginBottom: "6px" }}><kpi.icon style={{ fontSize: 11, color: "var(--muted-foreground)" }} /><span style={{ fontSize: "9px", color: "var(--el-text-secondary)" }}>{kpi.label}</span></div>
                <div style={{ fontSize: "16px", fontWeight: 700, fontFamily: "var(--font-mono)", color: kpi.color }}>{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Issues */}
          <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--divider-line)" }}>
            <div className="flex items-center" style={{ gap: "8px", marginBottom: "10px" }}>
              <WarningAmberIcon style={{ fontSize: 13, color: "#F59E0B" }} />
              <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>AI-Detected Issues</span>
              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 7px", borderRadius: "9999px", background: "#EF444415", color: "#EF4444", border: "1px solid #EF444420" }}>2 CRITICAL</span>
              <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 7px", borderRadius: "9999px", background: "#F59E0B15", color: "#F59E0B", border: "1px solid #F59E0B20" }}>2 WARNING</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {[{ text: "Module installation 6 days behind baseline — cascading delay risk to grid connection", sev: "critical" as const }, { text: "Critical path float eroded from 8 → 2 days — imminent schedule breach", sev: "critical" as const }, { text: "Civil team at 78% capacity — foundation pours at risk for Block 4", sev: "warning" as const }, { text: "Equipment utilization 78% vs 85% target — Crane CR-07 maintenance overdue 15 days", sev: "warning" as const }].map((issue, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "8px 10px", borderRadius: "6px", background: issue.sev === "critical" ? "#EF444406" : "#F59E0B06", border: `1px solid ${issue.sev === "critical" ? "#EF444412" : "#F59E0B12"}` }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: issue.sev === "critical" ? "#EF4444" : "#F59E0B", flexShrink: 0, marginTop: "5px" }} />
                  <span style={{ fontSize: "10px", lineHeight: 1.6, color: "var(--el-text-secondary)", flex: 1 }}>{issue.text}</span>
                  <span style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "0.04em", padding: "2px 6px", borderRadius: "3px", background: issue.sev === "critical" ? "#EF444415" : "#F59E0B15", color: issue.sev === "critical" ? "#EF4444" : "#F59E0B", textTransform: "uppercase", flexShrink: 0 }}>{issue.sev === "critical" ? "CRITICAL" : "WARNING"}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Visualizations */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <SeverityPie />
            <RiskMatrix selectedProjectIds={selectedProjectIds} allProjects={allProjects} />
          </div>

          {/* Persisted Agent Workbench from detection phase */}
          <AgentWorkbench logs={DETECT_AGENT_LOGS} startTime={0} completed />

          <NextStepCTA label="Proceed to Strategy Selection" sublabel="Configure constraints and generate AI strategies" onClick={() => setActiveStep(2)} icon={HubIcon} />
        </div>
      )}
    </div>
  );
}