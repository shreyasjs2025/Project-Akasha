import React from "react";
import { motion } from "motion/react";
import ScienceIcon from "@mui/icons-material/Science";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailIcon from "@mui/icons-material/Email";
import type { SimResult } from "./sim-types";
import { ImpactWaterfall } from "./sim-charts";
import { NextStepCTA } from "./sim-ui";

interface Step5ReportProps {
  simResult: SimResult | null;
  simConfidence: number;
  setActiveStep: (n: number) => void;
  setSelectedScenario: (sc: null) => void;
}

export function Step5Report({ simResult, simConfidence, setActiveStep, setSelectedScenario }: Step5ReportProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {!simResult ? (
        <div className="flex flex-col items-center justify-center" style={{ padding: "40px 20px", gap: "10px" }}><AssessmentIcon style={{ fontSize: 28, color: "var(--muted-foreground)" }} /><div style={{ fontSize: "12px", color: "var(--el-text-secondary)" }}>Complete simulation first</div><NextStepCTA label="Go to Simulation" onClick={() => setActiveStep(3)} icon={ScienceIcon} /></div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <div className="pmag-sim-kpi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginBottom: "12px" }}>
            {[{ label: "Schedule", value: simResult.completionDelta, sub: `ETA: ${simResult.newCompletionDate}`, color: "#10B981", icon: AccessTimeIcon }, { label: "Cost", value: simResult.costDelta, sub: `Conf: ${simResult.confidence}%`, color: "#3B82F6", icon: AccountBalanceWalletIcon }, { label: "Risk", value: simResult.riskReduction, sub: `SPI: ${simResult.spiImpact}`, color: "#10B981", icon: ScienceIcon }, { label: "Iterations", value: simResult.scenarioRuns.toLocaleString(), sub: `CI: ${simConfidence}%`, color: "#F59E0B", icon: AssessmentIcon }].map(card => { const CI = card.icon; return (
              <div key={card.label} style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg-elevated)", border: "1px solid var(--card-border)" }}>
                <div className="flex items-center" style={{ gap: "5px", marginBottom: "4px" }}><CI style={{ fontSize: 12, color: card.color }} /><span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)" }}>{card.label.toUpperCase()}</span></div>
                <div style={{ fontSize: "18px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--foreground)", marginBottom: "1px" }}>{card.value}</div>
                <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{card.sub}</div>
              </div>
            ); })}
          </div>
          <div style={{ padding: "12px 14px", borderRadius: "6px", background: "var(--card-bg-sunken)", border: "1px solid var(--card-border)", marginBottom: "12px" }}>
            <div className="flex items-center" style={{ gap: "5px", marginBottom: "5px" }}><SmartToyIcon style={{ fontSize: 12, color: "#A78BFA" }} /><span style={{ fontSize: "9px", fontWeight: 600, color: "#A78BFA" }}>AI EXECUTIVE SUMMARY</span></div>
            <p style={{ fontSize: "11px", color: "var(--el-text-secondary)", lineHeight: 1.5 }}>{simResult.summary}</p>
          </div>
          {/* Impact waterfall */}
          <ImpactWaterfall result={simResult} />
          <div style={{ padding: "12px 14px", borderRadius: "8px", background: "var(--el-inner)", border: "1px solid var(--divider-line)", marginTop: "12px", marginBottom: "12px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)", marginBottom: "8px" }}>Recommended Actions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {simResult.recommendations.map((rec, i) => (<div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", padding: "6px 8px", borderRadius: "5px", background: "var(--el-inner)" }}><span style={{ width: "18px", height: "18px", borderRadius: "50%", background: "var(--card-bg-sunken)", border: "1px solid var(--card-border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--el-text-secondary)", flexShrink: 0 }}>{i + 1}</span><span style={{ fontSize: "10px", lineHeight: 1.5, color: "var(--el-text-secondary)" }}>{rec}</span></div>))}
            </div>
          </div>
          <div className="flex items-center" style={{ gap: "6px" }}>
            {[{ label: "Download", icon: FileDownloadIcon }, { label: "Copy", icon: ContentCopyIcon }, { label: "Email", icon: EmailIcon }].map(a => (<button key={a.label} style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, justifyContent: "center", padding: "8px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "transparent", color: "var(--el-text-secondary)", fontSize: "10px", fontWeight: 500, cursor: "pointer" }}><a.icon style={{ fontSize: 12 }} /> {a.label}</button>))}
          </div>
          <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--divider-line)" }}>
            <button onClick={() => { setSelectedScenario(null); setActiveStep(0); }} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--el-inner)", color: "var(--el-text-secondary)", fontSize: "11px", fontWeight: 500, cursor: "pointer" }}><ScienceIcon style={{ fontSize: 14 }} /> Start New Simulation</button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
