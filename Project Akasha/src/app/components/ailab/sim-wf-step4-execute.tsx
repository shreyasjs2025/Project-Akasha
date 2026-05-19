import React from "react";
import { motion, AnimatePresence } from "motion/react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScienceIcon from "@mui/icons-material/Science";
import BoltIcon from "@mui/icons-material/Bolt";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupsIcon from "@mui/icons-material/Groups";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import SendIcon from "@mui/icons-material/Send";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import GavelIcon from "@mui/icons-material/Gavel";
import VerifiedIcon from "@mui/icons-material/Verified";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import PanToolIcon from "@mui/icons-material/PanTool";
import type { Strategy, SimScenario, SimResult, ExecStep, ApprovalAttachment } from "./sim-types";
import { EXEC_AGENT_LOGS } from "./sim-data";
import { NextStepCTA } from "./sim-ui";
import { AgentWorkbench } from "./sim-agent-workbench";
import { ApprovalRequestDialog } from "./sim-approval-dialog";
import { PROJECTS, type Alert } from "../data";

interface Step4ExecuteProps {
  selectedStrategy: Strategy | null;
  selectedScenario: SimScenario | null;
  simResult: SimResult | null;
  reviewAlert: Alert | null;
  execPhase: "pre-approval" | "executing" | "hitl-paused" | "complete";
  approvalMethod: "pre-approval" | "hitl" | null;
  setApprovalMethod: (m: "pre-approval" | "hitl" | null) => void;
  approvalDialogOpen: boolean;
  setApprovalDialogOpen: (v: boolean) => void;
  approvalDialogTarget: string | null;
  setApprovalDialogTarget: (v: string | null) => void;
  approverStatuses: Record<string, "pending" | "requested" | "approved">;
  executionApprovers: string[];
  needsApproval: boolean;
  allApprovalsGranted: boolean;
  execSteps: ExecStep[];
  execStepIdx: number;
  execStepStartTime: number;
  escalated: boolean;
  setEscalated: (v: boolean) => void;
  startExecution: (isHitl?: boolean) => void;
  resumeAfterApprovalGate: () => void;
  handleApprovalSend: (msg: string, attachments: ApprovalAttachment[]) => void;
  setActiveStep: (n: number) => void;
}

export function Step4Execute({
  selectedStrategy, selectedScenario, simResult, reviewAlert,
  execPhase, approvalMethod, setApprovalMethod,
  approvalDialogOpen, setApprovalDialogOpen,
  approvalDialogTarget, setApprovalDialogTarget,
  approverStatuses, executionApprovers, needsApproval, allApprovalsGranted,
  execSteps, execStepStartTime,
  escalated, setEscalated,
  startExecution, resumeAfterApprovalGate, handleApprovalSend,
  setActiveStep,
}: Step4ExecuteProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {/* Alert Context Banner */}
      {reviewAlert && (() => {
        const project = PROJECTS.find(p => p.id === reviewAlert.project);
        const sevColors: Record<string, string> = { critical: "#EF4444", high: "#F59E0B", medium: "#10B981", low: "#10B981" };
        const sevColor = sevColors[reviewAlert.severity] || "#6B7280";
        return (
          <div style={{ marginBottom: "14px", padding: "12px 14px", borderRadius: "10px", background: `${sevColor}08`, border: `1px solid ${sevColor}25`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, ${sevColor}, ${sevColor}60)` }} />
            <div className="flex items-start" style={{ gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: `${sevColor}15`, border: `1px solid ${sevColor}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>
                <NotificationsActiveIcon style={{ fontSize: 15, color: sevColor }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="flex items-center" style={{ gap: "6px", marginBottom: "4px" }}>
                  <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", color: sevColor, textTransform: "uppercase" as const }}>ALERT CONTEXT</span>
                  <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: "3px", background: `${sevColor}18`, color: sevColor, textTransform: "uppercase" as const }}>{reviewAlert.severity}</span>
                  <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>{reviewAlert.timestamp}</span>
                </div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", marginBottom: "3px" }}>{reviewAlert.title}</div>
                <div style={{ fontSize: "10px", color: "var(--el-text-secondary)", lineHeight: 1.45, marginBottom: "6px" }}>{reviewAlert.description}</div>
                <div className="flex items-center flex-wrap" style={{ gap: "6px" }}>
                  <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "var(--el-inner)", border: "1px solid var(--border)", color: "var(--el-text-secondary)" }}>{project?.name || reviewAlert.project}</span>
                  <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: `${sevColor}12`, color: sevColor, border: `1px solid ${sevColor}25` }}>Risk: {reviewAlert.riskScore}%</span>
                  <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "#3B82F612", color: "#3B82F6", border: "1px solid #3B82F625" }}>AI Conf: {reviewAlert.confidence}%</span>
                  <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "var(--el-inner)", border: "1px solid var(--border)", color: "var(--el-text-secondary)" }}>{reviewAlert.category}</span>
                </div>
              </div>
            </div>
            <div style={{ marginTop: "10px", padding: "8px 10px", borderRadius: "6px", background: "var(--el-inner)", border: "1px solid var(--border)" }}>
              <div className="flex items-center" style={{ gap: "5px", marginBottom: "4px" }}>
                <SmartToyIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.05em", textTransform: "uppercase" as const }}>AI RECOMMENDATION</span>
              </div>
              <div style={{ fontSize: "10px", color: "var(--el-text-secondary)", lineHeight: 1.45 }}>
                This alert was analyzed and matched to the <strong style={{ color: "var(--foreground)" }}>{selectedScenario?.title}</strong> scenario. The recommended strategy <strong style={{ color: "var(--foreground)" }}>{selectedStrategy?.name}</strong> addresses this risk with {selectedStrategy?.confidence}% confidence. Review the execution plan below and approve to proceed.
              </div>
            </div>
          </div>
        );
      })()}
      {!simResult ? (
        <div className="flex flex-col items-center justify-center" style={{ padding: "40px 20px", gap: "10px" }}><BoltIcon style={{ fontSize: 28, color: "var(--muted-foreground)" }} /><div style={{ fontSize: "12px", color: "var(--el-text-secondary)" }}>Run simulation first</div><NextStepCTA label="Go to Simulation" onClick={() => setActiveStep(3)} icon={ScienceIcon} /></div>
      ) : (
        <div style={{ display: "contents" }}>
          {/* PHASE: PRE-APPROVAL */}
          {execPhase === "pre-approval" && (
            <div style={{ display: "contents" }}>
              {/* Strategy summary bar */}
              <div className="flex items-center" style={{ gap: "10px", padding: "10px 14px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)", marginBottom: "12px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "7px", background: "linear-gradient(135deg, #A78BFA20, #7C3AED20)", border: "1px solid #A78BFA30", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><BoltIcon style={{ fontSize: 14, color: "#A78BFA" }} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{selectedStrategy?.name}</div>
                  <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{selectedScenario?.title} · {selectedStrategy?.costDelta} · {selectedStrategy?.timeDelta}</div>
                </div>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  {[{ label: "Cost", value: selectedStrategy?.costDelta || "", color: "#F59E0B" }, { label: "Risk ↓", value: selectedStrategy ? `${selectedStrategy.riskReduction}%` : "", color: "#10B981" }, { label: "Conf", value: selectedStrategy ? `${selectedStrategy.confidence}%` : "", color: "#3B82F6" }].map(c => (
                    <span key={c.label} style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: `${c.color}12`, color: c.color, border: `1px solid ${c.color}25` }}>{c.label}: {c.value}</span>
                  ))}
                </div>
              </div>

              {needsApproval ? (
                <div style={{ display: "contents" }}>
                  {/* APPROVAL METHOD SELECTOR */}
                  {!approvalMethod && (
                    <div style={{ display: "contents" }}>
                      <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#F59E0B08", border: "1px solid #F59E0B25", marginBottom: "14px" }}>
                        <div className="flex items-center" style={{ gap: "8px", marginBottom: "3px" }}>
                          <GavelIcon style={{ fontSize: 14, color: "#F59E0B" }} />
                          <span style={{ fontSize: "11px", fontWeight: 600, color: "#F59E0B" }}>Approval Required</span>
                          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>·</span>
                          <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{executionApprovers.length} approver{executionApprovers.length !== 1 ? "s" : ""}</span>
                        </div>
                        <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5 }}>
                          Choose how approvals are handled during execution. Select the approach that best fits your governance requirements.
                        </div>
                      </div>

                      <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>APPROVAL METHOD</div>
                      <div className="flex flex-col" style={{ gap: "8px" }}>
                        {/* Option 1: Pre-Approval */}
                        <button
                          onClick={() => setApprovalMethod("pre-approval")}
                          style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "14px 16px", borderRadius: "10px", background: "var(--card-bg)", border: "1px solid var(--card-border)", cursor: "pointer", textAlign: "left", transition: "border-color 0.2s, background 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = "#A78BFA50"; e.currentTarget.style.background = "#A78BFA08"; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--card-border)"; e.currentTarget.style.background = "var(--card-bg)"; }}
                        >
                          <div style={{ width: "36px", height: "36px", borderRadius: "9px", background: "linear-gradient(135deg, #A78BFA15, #7C3AED15)", border: "1px solid #A78BFA30", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <VerifiedUserIcon style={{ fontSize: 17, color: "#A78BFA" }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="flex items-center" style={{ gap: "6px", marginBottom: "3px" }}>
                              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Pre-Approval</span>
                              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: "3px", background: "#A78BFA18", color: "#A78BFA", textTransform: "uppercase" as const }}>RECOMMENDED</span>
                            </div>
                            <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "6px" }}>
                              Collect all required approvals before execution begins. No work starts until every stakeholder has authorized the strategy.
                            </div>
                            <div className="flex items-center" style={{ gap: "8px" }}>
                              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "#10B98112", color: "#10B981", border: "1px solid #10B98125" }}>Zero risk</span>
                              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "#F59E0B12", color: "#F59E0B", border: "1px solid #F59E0B25" }}>Slower start</span>
                            </div>
                          </div>
                          <ArrowForwardIcon style={{ fontSize: 16, color: "var(--muted-foreground)", marginTop: "2px" }} />
                        </button>

                        {/* Option 2: Human-in-the-Loop */}
                        <button
                          onClick={() => setApprovalMethod("hitl")}
                          style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "14px 16px", borderRadius: "10px", background: "var(--card-bg)", border: "1px solid var(--card-border)", cursor: "pointer", textAlign: "left", transition: "border-color 0.2s, background 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = "#3B82F650"; e.currentTarget.style.background = "#3B82F608"; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--card-border)"; e.currentTarget.style.background = "var(--card-bg)"; }}
                        >
                          <div style={{ width: "36px", height: "36px", borderRadius: "9px", background: "linear-gradient(135deg, #3B82F615, #2563EB15)", border: "1px solid #3B82F630", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <PanToolIcon style={{ fontSize: 17, color: "#3B82F6" }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="flex items-center" style={{ gap: "6px", marginBottom: "3px" }}>
                              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>Human-in-the-Loop</span>
                              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.05em", padding: "1px 5px", borderRadius: "3px", background: "#3B82F618", color: "#3B82F6", textTransform: "uppercase" as const }}>FAST START</span>
                            </div>
                            <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "6px" }}>
                              Begin execution immediately for non-critical steps. Execution pauses at an approval gate when authorization is needed before proceeding further.
                            </div>
                            <div className="flex items-center" style={{ gap: "8px" }}>
                              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "#3B82F612", color: "#3B82F6", border: "1px solid #3B82F625" }}>Faster start</span>
                              <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600, padding: "2px 6px", borderRadius: "4px", background: "#F59E0B12", color: "#F59E0B", border: "1px solid #F59E0B25" }}>Partial rollback risk</span>
                            </div>
                          </div>
                          <ArrowForwardIcon style={{ fontSize: 16, color: "var(--muted-foreground)", marginTop: "2px" }} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* PRE-APPROVAL METHOD */}
                  {approvalMethod === "pre-approval" && (
                    <div style={{ display: "contents" }}>
                      <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#A78BFA08", border: "1px solid #A78BFA25", marginBottom: "12px" }}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center" style={{ gap: "8px" }}>
                            <VerifiedUserIcon style={{ fontSize: 14, color: "#A78BFA" }} />
                            <span style={{ fontSize: "11px", fontWeight: 600, color: "#A78BFA" }}>Pre-Approval Mode</span>
                          </div>
                          <button onClick={() => { setApprovalMethod(null); }} style={{ fontSize: "10px", color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "2px" }}>Change method</button>
                        </div>
                        <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginTop: "3px" }}>
                          All {executionApprovers.length} approver{executionApprovers.length !== 1 ? "s" : ""} must authorize before execution begins.
                        </div>
                      </div>

                      {/* Approvers list */}
                      <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>APPROVERS ({Object.values(approverStatuses).filter(s => s === "approved").length}/{executionApprovers.length} APPROVED)</div>
                      <div className="flex flex-col" style={{ gap: "6px", marginBottom: "12px" }}>
                        {executionApprovers.map(a => {
                          const status = approverStatuses[a] || "pending";
                          const statusConfig = {
                            pending: { color: "var(--muted-foreground)", bg: "var(--card-bg)", border: "var(--card-border)", label: "PENDING", icon: HourglassTopIcon },
                            requested: { color: "#F59E0B", bg: "#F59E0B08", border: "#F59E0B30", label: "AWAITING", icon: HourglassTopIcon },
                            approved: { color: "#10B981", bg: "#10B98108", border: "#10B98130", label: "APPROVED", icon: VerifiedIcon },
                          }[status];
                          const SI = statusConfig.icon;
                          return (
                            <div key={a} className="flex items-center" style={{ gap: "10px", padding: "10px 14px", borderRadius: "8px", background: statusConfig.bg, border: `1px solid ${statusConfig.border}` }}>
                              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: status === "approved" ? "#10B98118" : "linear-gradient(135deg, #0B74B0, #75479C)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                {status === "approved" ? <VerifiedIcon style={{ fontSize: 16, color: "#10B981" }} /> : <span style={{ fontSize: "11px", fontWeight: 700, color: "#FFF" }}>{a.slice(0, 2).toUpperCase()}</span>}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>{a}</div>
                                <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                                  {status === "pending" ? "Approval not yet requested" : status === "requested" ? "Approval request sent — awaiting response…" : "Authorization granted"}
                                </div>
                              </div>
                              <div className="flex items-center" style={{ gap: "6px" }}>
                                <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", padding: "2px 8px", borderRadius: "4px", color: statusConfig.color, background: `${statusConfig.color}15`, border: `1px solid ${statusConfig.color}30`, textTransform: "uppercase" as const }}>{statusConfig.label}</span>
                                {status === "pending" && (
                                  <button onClick={() => { setApprovalDialogTarget(a); setApprovalDialogOpen(true); }} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 12px", borderRadius: "6px", border: "none", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", color: "#FFF", fontSize: "10px", fontWeight: 600, cursor: "pointer" }}>
                                    <SendIcon style={{ fontSize: 11 }} /> Request
                                  </button>
                                )}
                                {status === "requested" && (
                                  <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                                    <SI style={{ fontSize: 16, color: "#F59E0B" }} />
                                  </motion.div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Escalate option */}
                      {!escalated ? (
                        <button onClick={() => setEscalated(true)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #EF444430", background: "transparent", color: "#EF4444", fontSize: "10px", cursor: "pointer", marginBottom: "8px" }}>
                          <NotificationsActiveIcon style={{ fontSize: 12 }} /> Escalate to Leadership
                        </button>
                      ) : (
                        <div className="flex items-center" style={{ gap: "5px", padding: "6px 8px", borderRadius: "5px", background: "#EF444410", border: "1px solid #EF444425", marginBottom: "8px" }}>
                          <NotificationsActiveIcon style={{ fontSize: 11, color: "#EF4444" }} />
                          <span style={{ fontSize: "10px", color: "#EF4444", fontWeight: 500 }}>Escalated — War room triggered</span>
                        </div>
                      )}

                      {/* Execute button */}
                      <div style={{ marginTop: "8px", paddingTop: "12px", borderTop: "1px solid var(--divider-line)" }}>
                        <button onClick={() => startExecution(false)} disabled={!allApprovalsGranted} style={{
                          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                          padding: "12px 20px", borderRadius: "8px", border: "none", cursor: allApprovalsGranted ? "pointer" : "default",
                          background: allApprovalsGranted ? "linear-gradient(135deg, #10B981, #059669)" : "var(--card-bg-sunken)",
                          color: allApprovalsGranted ? "#FFF" : "var(--muted-foreground)", fontSize: "12px", fontWeight: 600,
                          opacity: allApprovalsGranted ? 1 : 0.5, transition: "opacity 0.2s",
                        }}>
                          <PlayArrowIcon style={{ fontSize: 16 }} /> {allApprovalsGranted ? "Begin Execution" : `Awaiting ${executionApprovers.length - Object.values(approverStatuses).filter(s => s === "approved").length} Approval${executionApprovers.length - Object.values(approverStatuses).filter(s => s === "approved").length !== 1 ? "s" : ""}`}
                        </button>
                        {!allApprovalsGranted && (
                          <div style={{ fontSize: "10px", color: "#777", textAlign: "center", marginTop: "4px" }}>
                            All approvals must be granted before execution can proceed
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* HITL METHOD */}
                  {approvalMethod === "hitl" && (
                    <div style={{ display: "contents" }}>
                      <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#3B82F608", border: "1px solid #3B82F625", marginBottom: "12px" }}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center" style={{ gap: "8px" }}>
                            <PanToolIcon style={{ fontSize: 14, color: "#3B82F6" }} />
                            <span style={{ fontSize: "11px", fontWeight: 600, color: "#3B82F6" }}>Human-in-the-Loop Mode</span>
                          </div>
                          <button onClick={() => { setApprovalMethod(null); }} style={{ fontSize: "10px", color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "2px" }}>Change method</button>
                        </div>
                        <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.5, marginTop: "3px" }}>
                          Execution starts immediately. Pre-flight validation and resource locking proceed first, then pauses at an approval gate for stakeholder authorization before critical steps.
                        </div>
                      </div>

                      {/* Visual execution pipeline preview */}
                      <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>EXECUTION PIPELINE</div>
                      <div style={{ padding: "10px 12px", borderRadius: "8px", background: "var(--card-bg)", border: "1px solid var(--card-border)", marginBottom: "12px" }}>
                        {[
                          { label: "Pre-flight Validation", icon: SettingsIcon, color: "#10B981", phase: "auto" },
                          { label: "Resource Locking", icon: GroupsIcon, color: "#10B981", phase: "auto" },
                          { label: "Approval Gate", icon: PanToolIcon, color: "#F59E0B", phase: "gate" },
                          { label: "Procurement + Remaining Steps", icon: BoltIcon, color: "#3B82F6", phase: "post" },
                        ].map((item, i) => {
                          const ItemIcon = item.icon;
                          return (
                            <div key={i} style={{ display: "contents" }}>
                              <div className="flex items-center" style={{ gap: "8px", padding: "6px 0" }}>
                                <div style={{ width: "22px", height: "22px", borderRadius: "6px", background: `${item.color}15`, border: `1px solid ${item.color}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                  <ItemIcon style={{ fontSize: 12, color: item.color }} />
                                </div>
                                <span style={{ fontSize: "11px", color: "var(--foreground)", flex: 1 }}>{item.label}</span>
                                <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", padding: "1px 6px", borderRadius: "3px", background: item.phase === "auto" ? "#10B98115" : item.phase === "gate" ? "#F59E0B15" : "#3B82F615", color: item.phase === "auto" ? "#10B981" : item.phase === "gate" ? "#F59E0B" : "#3B82F6", textTransform: "uppercase" as const }}>
                                  {item.phase === "auto" ? "AUTO" : item.phase === "gate" ? "PAUSES HERE" : "AFTER APPROVAL"}
                                </span>
                              </div>
                              {i < 3 && (
                                <div style={{ marginLeft: "10px", width: "2px", height: "8px", background: i === 1 ? "#F59E0B40" : "var(--border)", borderRadius: "1px" }} />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ paddingTop: "4px" }}>
                        <button onClick={() => startExecution(true)} style={{
                          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                          padding: "12px 20px", borderRadius: "8px", border: "none", cursor: "pointer",
                          background: "linear-gradient(135deg, #3B82F6, #2563EB)", color: "#FFF", fontSize: "12px", fontWeight: 600,
                        }}>
                          <PlayArrowIcon style={{ fontSize: 16 }} /> Start Execution with Gate
                        </button>
                        <div style={{ fontSize: "10px", color: "#777", textAlign: "center", marginTop: "4px" }}>
                          Runs immediately — pauses at approval gate for authorization
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* No approval needed */
                <div style={{ display: "contents" }}>
                  <div style={{ padding: "12px 16px", borderRadius: "8px", background: "#10B98108", border: "1px solid #10B98125", marginBottom: "12px" }}>
                    <div className="flex items-center" style={{ gap: "8px" }}>
                      <CheckCircleIcon style={{ fontSize: 15, color: "#10B981" }} />
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "#10B981" }}>No Additional Approvals Required</span>
                    </div>
                    <div style={{ fontSize: "10px", color: "var(--muted-foreground)", marginTop: "2px" }}>This strategy can be executed immediately.</div>
                  </div>
                  <div style={{ paddingTop: "4px" }}>
                    <button onClick={() => startExecution(false)} style={{
                      width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                      padding: "12px 20px", borderRadius: "8px", border: "none", cursor: "pointer",
                      background: "linear-gradient(135deg, #10B981, #059669)", color: "#FFF", fontSize: "12px", fontWeight: 600,
                    }}>
                      <PlayArrowIcon style={{ fontSize: 16 }} /> Begin Execution
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHASE: EXECUTING */}
          {(execPhase === "executing" || execPhase === "hitl-paused") && (
            <div style={{ display: "contents" }}>
              <div className="flex items-center" style={{ gap: "8px", marginBottom: "12px" }}>
                {execPhase === "hitl-paused" ? (
                  <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}>
                    <PanToolIcon style={{ fontSize: 16, color: "#F59E0B" }} />
                  </motion.div>
                ) : (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                    <SettingsIcon style={{ fontSize: 16, color: "#A78BFA" }} />
                  </motion.div>
                )}
                <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--foreground)" }}>{execPhase === "hitl-paused" ? "Approval Gate Reached" : "Execution In Progress"}</span>
                <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: execPhase === "hitl-paused" ? "#F59E0B" : "#A78BFA" }}>{execSteps.filter(s => s.status === "done").length}/{execSteps.length} steps</span>
              </div>

              {/* Progress bar */}
              <div style={{ height: "4px", borderRadius: "2px", background: "var(--el-inner)", overflow: "hidden", marginBottom: "14px" }}>
                <motion.div
                  animate={{ width: `${(execSteps.filter(s => s.status === "done").length / execSteps.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                  style={{ height: "100%", borderRadius: "2px", background: execPhase === "hitl-paused" ? "linear-gradient(90deg, #10B981, #F59E0B)" : "linear-gradient(90deg, #10B981, #059669)" }}
                />
              </div>

              {/* Steps */}
              <div className="flex flex-col" style={{ gap: "4px" }}>
                {execSteps.map((step, i) => {
                  const SI = step.icon;
                  const isRunning = step.status === "running";
                  const isDone = step.status === "done";
                  const isBlocked = step.status === "blocked";
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 2 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      style={{ borderRadius: "8px", overflow: "hidden", border: `1px solid ${isBlocked ? "#F59E0B40" : isRunning ? "#A78BFA30" : isDone ? "#10B98120" : "var(--card-border)"}`, background: isBlocked ? "#F59E0B0A" : isRunning ? "#A78BFA08" : isDone ? "#10B98105" : "var(--card-bg)" }}
                    >
                      <div className="flex items-center" style={{ gap: "10px", padding: "8px 12px" }}>
                        <div style={{ width: "28px", height: "28px", borderRadius: "7px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                          background: isDone ? "#10B98118" : isBlocked ? "#F59E0B18" : isRunning ? "#A78BFA18" : "var(--el-inner)",
                          border: `1px solid ${isDone ? "#10B98130" : isBlocked ? "#F59E0B40" : isRunning ? "#A78BFA30" : "var(--card-border)"}`,
                        }}>
                          {isDone ? <TaskAltIcon style={{ fontSize: 14, color: "#10B981" }} /> :
                           isBlocked ? <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}><PanToolIcon style={{ fontSize: 13, color: "#F59E0B" }} /></motion.div> :
                           isRunning ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}><SettingsIcon style={{ fontSize: 13, color: "#A78BFA" }} /></motion.div> :
                           <SI style={{ fontSize: 13, color: "var(--muted-foreground)" }} />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: "11px", fontWeight: 600, color: isDone ? "var(--el-text-secondary)" : isBlocked ? "#F59E0B" : isRunning ? "var(--foreground)" : "var(--muted-foreground)" }}>{step.label}</div>
                          <div style={{ fontSize: "10px", color: isBlocked ? "#F59E0B" : isRunning ? "#A78BFA" : "var(--muted-foreground)" }}>{isBlocked ? "Awaiting stakeholder authorization…" : isRunning ? "Processing…" : step.sub}</div>
                        </div>
                        <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: isDone ? "#10B981" : isBlocked ? "#F59E0B" : isRunning ? "#A78BFA" : "var(--muted-foreground)" }}>
                          {isDone ? "✓ Done" : isBlocked ? "Blocked" : isRunning ? "Running" : step.duration || "—"}
                        </span>
                      </div>

                      {/* Inline HITL approval gate UI */}
                      {isBlocked && step.requiresApproval && (
                        <div style={{ padding: "10px 12px", borderTop: "1px solid #F59E0B20" }}>
                          <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>APPROVERS ({Object.values(approverStatuses).filter(s => s === "approved").length}/{executionApprovers.length} APPROVED)</div>
                          <div className="flex flex-col" style={{ gap: "5px", marginBottom: "10px" }}>
                            {executionApprovers.map(a => {
                              const aStatus = approverStatuses[a] || "pending";
                              const aConfig = {
                                pending: { color: "var(--muted-foreground)", bg: "var(--card-bg)", border: "var(--card-border)", label: "PENDING", icon: HourglassTopIcon },
                                requested: { color: "#F59E0B", bg: "#F59E0B08", border: "#F59E0B30", label: "AWAITING", icon: HourglassTopIcon },
                                approved: { color: "#10B981", bg: "#10B98108", border: "#10B98130", label: "APPROVED", icon: VerifiedIcon },
                              }[aStatus];
                              const AIcon = aConfig.icon;
                              return (
                                <div key={a} className="flex items-center" style={{ gap: "8px", padding: "8px 10px", borderRadius: "6px", background: aConfig.bg, border: `1px solid ${aConfig.border}` }}>
                                  <div style={{ width: "26px", height: "26px", borderRadius: "50%", background: aStatus === "approved" ? "#10B98118" : "linear-gradient(135deg, #0B74B0, #75479C)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                    {aStatus === "approved" ? <VerifiedIcon style={{ fontSize: 13, color: "#10B981" }} /> : <span style={{ fontSize: "10px", fontWeight: 700, color: "#FFF" }}>{a.slice(0, 2).toUpperCase()}</span>}
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--foreground)" }}>{a}</div>
                                    <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                                      {aStatus === "pending" ? "Not yet requested" : aStatus === "requested" ? "Awaiting response…" : "Authorized"}
                                    </div>
                                  </div>
                                  <div className="flex items-center" style={{ gap: "5px" }}>
                                    <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.04em", padding: "2px 6px", borderRadius: "3px", color: aConfig.color, background: `${aConfig.color}15`, textTransform: "uppercase" as const }}>{aConfig.label}</span>
                                    {aStatus === "pending" && (
                                      <button onClick={() => { setApprovalDialogTarget(a); setApprovalDialogOpen(true); }} style={{ display: "flex", alignItems: "center", gap: "3px", padding: "4px 10px", borderRadius: "5px", border: "none", background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)", color: "#FFF", fontSize: "10px", fontWeight: 600, cursor: "pointer" }}>
                                        <SendIcon style={{ fontSize: 10 }} /> Request
                                      </button>
                                    )}
                                    {aStatus === "requested" && (
                                      <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                                        <AIcon style={{ fontSize: 14, color: "#F59E0B" }} />
                                      </motion.div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <button onClick={resumeAfterApprovalGate} disabled={!allApprovalsGranted} style={{
                            width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                            padding: "10px 16px", borderRadius: "7px", border: "none", cursor: allApprovalsGranted ? "pointer" : "default",
                            background: allApprovalsGranted ? "linear-gradient(135deg, #10B981, #059669)" : "var(--card-bg-sunken)",
                            color: allApprovalsGranted ? "#FFF" : "var(--muted-foreground)", fontSize: "11px", fontWeight: 600,
                            opacity: allApprovalsGranted ? 1 : 0.5, transition: "opacity 0.2s",
                          }}>
                            <PlayArrowIcon style={{ fontSize: 14 }} /> {allApprovalsGranted ? "Resume Execution" : `Awaiting ${executionApprovers.length - Object.values(approverStatuses).filter(s => s === "approved").length} Approval${executionApprovers.length - Object.values(approverStatuses).filter(s => s === "approved").length !== 1 ? "s" : ""}`}
                          </button>
                        </div>
                      )}

                      {/* Agent Workbench */}
                      {(isRunning || isDone) && EXEC_AGENT_LOGS[step.id] && (
                        <div style={{ padding: "0 12px 8px", borderTop: `1px solid ${isDone ? "#10B98115" : "#A78BFA15"}` }}>
                          <AgentWorkbench logs={EXEC_AGENT_LOGS[step.id]} startTime={execStepStartTime} completed={isDone} />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PHASE: COMPLETE */}
          {execPhase === "complete" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ display: "contents" }}>
              {/* Success banner */}
              <div style={{ padding: "16px", borderRadius: "10px", background: "linear-gradient(135deg, #10B98108, #05966808)", border: "1px solid #10B98130", marginBottom: "12px" }}>
                <div className="flex items-center" style={{ gap: "10px", marginBottom: "6px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#10B98118", border: "1px solid #10B98130", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <TaskAltIcon style={{ fontSize: 20, color: "#10B981" }} />
                  </div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#10B981" }}>Execution Complete</div>
                    <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{selectedStrategy?.name} has been deployed successfully</div>
                  </div>
                </div>
              </div>

              {/* Completed steps summary */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", gap: "0" }}>
                <div style={{ paddingRight: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "8px" }}>EXECUTED STEPS</div>
                  {execSteps.map((step) => (
                    <div key={step.id} className="flex items-center" style={{ gap: "8px", padding: "5px 0", borderBottom: "1px solid var(--divider-line)" }}>
                      <TaskAltIcon style={{ fontSize: 12, color: "#10B981" }} />
                      <span style={{ fontSize: "11px", color: "var(--el-text-secondary)", flex: 1 }}>{step.label}</span>
                      <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#10B981" }}>{"✓"}</span>
                    </div>
                  ))}
                  <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginTop: "14px", marginBottom: "4px" }}>AUDIT TRAIL</div>
                  {[
                    { time: new Date(Date.now() - 12000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), event: "Strategy selected", actor: "System", icon: SettingsIcon },
                    { time: new Date(Date.now() - 9000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), event: "Simulation completed", actor: "AI Engine", icon: SmartToyIcon },
                    ...(needsApproval ? [{ time: new Date(Date.now() - 6000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), event: approvalMethod === "hitl" ? "HITL gate approved" : "Pre-approvals granted", actor: "Stakeholders", icon: VerifiedIcon }] : []),
                    { time: new Date(Date.now() - 3000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), event: "Execution completed", actor: "System", icon: TaskAltIcon },
                    ...(escalated ? [{ time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), event: "Escalated", actor: "Operator", icon: NotificationsActiveIcon }] : []),
                  ].map((e, i) => { const AI = e.icon; return (
                    <div key={i} className="flex items-center" style={{ gap: "8px", padding: "4px 0" }}><AI style={{ fontSize: 11, color: "var(--muted-foreground)" }} /><span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>{e.time}</span><span style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>{e.event}</span><span style={{ fontSize: "10px", color: "#777", marginLeft: "auto" }}>{e.actor}</span></div>
                  ); })}
                </div>
                <div style={{ background: "var(--card-border)" }} />
                <div style={{ paddingLeft: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>IMPACT SUMMARY</div>
                  <div className="flex flex-col" style={{ gap: "6px", marginBottom: "10px" }}>
                    {[
                      { label: "Schedule Recovery", value: simResult?.completionDelta || "", color: "#10B981" },
                      { label: "Risk Mitigated", value: simResult?.riskReduction || "", color: "#10B981" },
                      { label: "Cost Impact", value: simResult?.costDelta || "", color: "#F59E0B" },
                      { label: "SPI Improvement", value: simResult?.spiImpact || "", color: "#3B82F6" },
                      { label: "New Target Date", value: simResult?.newCompletionDate || "", color: "var(--foreground)" },
                    ].map(m => (
                      <div key={m.label} className="flex items-center justify-between" style={{ padding: "6px 8px", borderRadius: "5px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                        <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>{m.label}</span>
                        <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: m.color }}>{m.value}</span>
                      </div>
                    ))}
                  </div>
                  {needsApproval && (
                    <div style={{ display: "contents" }}>
                      <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "4px" }}>APPROVERS</div>
                      {executionApprovers.map(a => (
                        <div key={a} className="flex items-center" style={{ gap: "6px", padding: "4px 6px", marginBottom: "2px", borderRadius: "4px", background: "var(--card-bg-elevated)" }}>
                          <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#10B98118", display: "flex", alignItems: "center", justifyContent: "center" }}><VerifiedIcon style={{ fontSize: 10, color: "#10B981" }} /></div>
                          <span style={{ fontSize: "10px", color: "var(--el-text-secondary)", flex: 1 }}>{a}</span>
                          <span style={{ fontSize: "10px", color: "#10B981" }}>Approved</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <NextStepCTA label="View Report" onClick={() => setActiveStep(5)} icon={AssessmentIcon} />
                </div>
              </div>
            </motion.div>
          )}

          {/* Approval Request Dialog */}
          <AnimatePresence>
            {approvalDialogOpen && selectedStrategy && selectedScenario && (
              <ApprovalRequestDialog
                open={approvalDialogOpen}
                onClose={() => setApprovalDialogOpen(false)}
                onSend={handleApprovalSend}
                strategy={selectedStrategy}
                scenario={selectedScenario}
                simResult={simResult}
                approvers={approvalDialogTarget ? [approvalDialogTarget] : executionApprovers}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}