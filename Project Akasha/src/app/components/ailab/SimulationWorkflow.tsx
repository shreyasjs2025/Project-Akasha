import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import SearchIcon from "@mui/icons-material/Search";
import HubIcon from "@mui/icons-material/Hub";
import ScienceIcon from "@mui/icons-material/Science";
import BoltIcon from "@mui/icons-material/Bolt";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupsIcon from "@mui/icons-material/Groups";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import RadarIcon from "@mui/icons-material/Radar";
import PanToolIcon from "@mui/icons-material/PanTool";
import { useIsMobile, useIsTablet } from "../useMediaQuery";
import { PROJECTS, type Persona, type Alert } from "../data";

/* ── Re-export types for external consumers ── */
export type { SimScenario } from "./sim-types";
import type { SimScenario, ConstraintValues, SimResult, ExecStep, ApprovalAttachment } from "./sim-types";

/* ── Imported data & helpers ── */
import {
  SCENARIOS, CXO_SCENARIOS,
  DEFAULT_CONSTRAINTS,
  SCENARIO_STRATEGIES, DEFAULT_STRATEGIES,
  SIM_PLACEHOLDERS, CXO_PLACEHOLDERS,
  SUGGESTIONS, CXO_SUGGESTIONS,
  getScenarioForAlert, buildSimResult,
  SIM_AGENT_LOGS,
} from "./sim-data";

/* ── Imported sub-components ── */
import { ScenarioPicker } from "./sim-wf-step0-picker";
import { StepperRow } from "./sim-wf-stepper";
import { Step1Detect } from "./sim-wf-step1-detect";
import { Step2Strategies } from "./sim-wf-step2-strategies";
import { Step3Simulate } from "./sim-wf-step3-simulate";
import { Step4Execute } from "./sim-wf-step4-execute";
import { Step5Report } from "./sim-wf-step5-report";

/* ── Re-export getScenarioForAlert for any external callers ── */
export { getScenarioForAlert };

/* ═══════════════════════════════════════════════════════════════ */
/* Main Simulation Workflow                                         */
/* ═══════════════════════════════════════════════════════════════ */
interface SimulationWorkflowProps { persona: Persona; initialScenario?: SimScenario | null; onBack?: () => void; initialStep?: number | null; reviewAlert?: Alert | null; }

export function SimulationWorkflow({ persona, initialScenario, onBack, initialStep, reviewAlert }: SimulationWorkflowProps) {
  const isMobileSim = useIsMobile();
  const isTabletSim = useIsTablet();
  const isCXO = persona === "cxo";
  const activeScenarios = isCXO ? CXO_SCENARIOS : SCENARIOS;
  const activePlaceholders = isCXO ? CXO_PLACEHOLDERS : SIM_PLACEHOLDERS;
  const activeSuggestions = isCXO ? CXO_SUGGESTIONS : SUGGESTIONS;

  /* State */
  const [selectedScenario, setSelectedScenario] = useState<SimScenario | null>(initialScenario ?? null);
  const [activeStep, setActiveStepRaw] = useState(initialStep != null ? initialStep : (initialScenario ? 1 : 0));
  const stepDirRef = useRef<1 | -1>(1);
  const setActiveStep = useCallback((next: number | ((prev: number) => number)) => {
    setActiveStepRaw(prev => {
      const resolved = typeof next === "function" ? next(prev) : next;
      stepDirRef.current = resolved >= prev ? 1 : -1;
      return resolved;
    });
  }, []);
  const [constraints, setConstraints] = useState<ConstraintValues>({ ...DEFAULT_CONSTRAINTS });
  const [strategiesGenerated, setStrategiesGenerated] = useState(false);
  const [generatingStrategies, setGeneratingStrategies] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string | null>(null);
  const [constraintsOpen, setConstraintsOpen] = useState(false);
  const [simState, setSimState] = useState<"idle" | "running" | "done">("idle");
  const [simProgress, setSimProgress] = useState(0);
  const [simPhase, setSimPhase] = useState<"init" | "sampling" | "converging" | "scoring" | "complete">("init");
  const [simLiveIter, setSimLiveIter] = useState(0);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [approvalSent, setApprovalSent] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const [simIterations, setSimIterations] = useState(1000);
  const [simConfidence, setSimConfidence] = useState(95);
  const [customStrategy, setCustomStrategy] = useState(false);
  const [customText, setCustomText] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  /* Step 1: project selection + detection */
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [allProjects, setAllProjects] = useState(false);
  const [simProjectSearch, setSimProjectSearch] = useState("");

  const SIM_VISIBLE_COUNT = 5;
  const simSortedProjects = useMemo(() =>
    [...PROJECTS].sort((a, b) => b.riskScore - a.riskScore),
    []
  );
  const simFilteredProjects = useMemo(() => {
    if (!simProjectSearch.trim()) return simSortedProjects;
    const q = simProjectSearch.toLowerCase();
    return simSortedProjects.filter(p =>
      p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.cluster.toLowerCase().includes(q)
    );
  }, [simSortedProjects, simProjectSearch]);
  const simDisplayProjects = useMemo(() =>
    simProjectSearch.trim() ? simFilteredProjects : simFilteredProjects.slice(0, SIM_VISIBLE_COUNT),
    [simFilteredProjects, simProjectSearch]
  );

  const [detecting, setDetecting] = useState(false);
  const [detectProgress, setDetectProgress] = useState(0);
  const [detected, setDetected] = useState(false);

  /* Agent workbench start times */
  const [detectStartTime, setDetectStartTime] = useState(0);
  const [strategyGenStartTime, setStrategyGenStartTime] = useState(0);
  const [simStartTime, setSimStartTime] = useState(0);
  const [simPhaseStartTime, setSimPhaseStartTime] = useState(0);
  const [execStepStartTime, setExecStepStartTime] = useState(0);

  /* Step 4: Execution state */
  const [execPhase, setExecPhase] = useState<"pre-approval" | "executing" | "hitl-paused" | "complete">("pre-approval");
  const [approvalMethod, setApprovalMethod] = useState<"pre-approval" | "hitl" | null>(null);
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [approvalDialogTarget, setApprovalDialogTarget] = useState<string | null>(null);
  const [approverStatuses, setApproverStatuses] = useState<Record<string, "pending" | "requested" | "approved">>({});
  const [execStepIdx, setExecStepIdx] = useState(-1);
  const [execSteps, setExecSteps] = useState<ExecStep[]>([]);
  const execTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const strategies = useMemo(() => { if (!selectedScenario) return []; return SCENARIO_STRATEGIES[selectedScenario.id] || DEFAULT_STRATEGIES; }, [selectedScenario]);
  const selectedStrategy = strategies.find(s => s.id === selectedStrategyId) ?? null;

  const executionApprovers = useMemo(() => {
    return selectedStrategy?.approvers?.length ? selectedStrategy.approvers : ["VP Operations", "CFO"];
  }, [selectedStrategy]);

  const needsApproval = useMemo(() => {
    return selectedStrategy?.approvalRequired !== false;
  }, [selectedStrategy]);

  const allApprovalsGranted = useMemo(() => {
    if (!needsApproval) return true;
    return executionApprovers.every(a => approverStatuses[a] === "approved");
  }, [needsApproval, executionApprovers, approverStatuses]);

  useEffect(() => { const i = setInterval(() => setPlaceholderIdx(p => (p + 1) % activePlaceholders.length), 10000); return () => clearInterval(i); }, [activePlaceholders.length]);
  useEffect(() => () => { if (execTimerRef.current) clearTimeout(execTimerRef.current); }, []);

  const handleConstraintChange = useCallback((patch: Partial<ConstraintValues>) => {
    setConstraints(prev => ({ ...prev, ...patch }));
    if (strategiesGenerated) { setStrategiesGenerated(false); setSelectedStrategyId(null); setSimState("idle"); setSimResult(null); setConstraintsOpen(false); }
  }, [strategiesGenerated]);

  const generateStrategies = useCallback(() => {
    setGeneratingStrategies(true); setGenProgress(0); setStrategyGenStartTime(Date.now());
    const interval = setInterval(() => { setGenProgress(p => { if (p >= 100) { clearInterval(interval); return 100; } return p + Math.random() * 20; }); }, 80);
    setTimeout(() => { clearInterval(interval); setGenProgress(100); setGeneratingStrategies(false); setStrategiesGenerated(true); setSelectedStrategyId(null); setConstraintsOpen(false); }, 1400);
  }, []);

  const runSimulation = useCallback(() => {
    if (!selectedStrategy || !selectedScenario) return;
    const nowTs = Date.now();
    setSimState("running"); setSimProgress(0); setSimLiveIter(0); setSimPhase("init"); setSimStartTime(nowTs); setSimPhaseStartTime(nowTs);
    const phases: Array<{ phase: typeof simPhase; at: number }> = [{ phase: "init", at: 0 }, { phase: "sampling", at: 0.08 }, { phase: "converging", at: 0.55 }, { phase: "scoring", at: 0.82 }, { phase: "complete", at: 0.98 }];
    const startTime = nowTs;
    let lastPhase = "init";
    const interval = setInterval(() => {
      const pct = Math.min(((Date.now() - startTime) / 3200) * 100, 100);
      setSimProgress(pct); setSimLiveIter(Math.round((pct / 100) * simIterations));
      for (let i = phases.length - 1; i >= 0; i--) { if (pct / 100 >= phases[i].at) { if (phases[i].phase !== lastPhase) { lastPhase = phases[i].phase; setSimPhaseStartTime(Date.now()); } setSimPhase(phases[i].phase); break; } }
    }, 50);
    setTimeout(() => { clearInterval(interval); setSimProgress(100); setSimLiveIter(simIterations); setSimPhase("complete"); setSimResult(buildSimResult(selectedStrategy, selectedScenario.title, simIterations)); setSimState("done"); }, 3200);
  }, [selectedStrategy, selectedScenario, simIterations]);

  const runDetection = useCallback(() => {
    setDetecting(true); setDetectProgress(0); setDetectStartTime(Date.now());
    const interval = setInterval(() => { setDetectProgress(p => { if (p >= 100) { clearInterval(interval); return 100; } return p + Math.random() * 5; }); }, 120);
    setTimeout(() => { clearInterval(interval); setDetectProgress(100); setDetecting(false); setDetected(true); }, 5500);
  }, []);

  useEffect(() => { if (initialScenario && !selectedScenario) { setSelectedScenario(initialScenario); setActiveStep(1); } }, [initialScenario]);

  /* Auto-bootstrap state when arriving from an alert review */
  useEffect(() => {
    if (!reviewAlert) return;
    const scenario = getScenarioForAlert(reviewAlert);
    setSelectedScenario(scenario);
    const strategies = SCENARIO_STRATEGIES[scenario.id] || DEFAULT_STRATEGIES;
    const recommended = strategies.find(s => s.recommended) || strategies[0];
    setStrategiesGenerated(true);
    setSelectedStrategyId(recommended.id);
    setDetected(true);
    setSelectedProjectIds([reviewAlert.project]);
    setSimState("done");
    setSimResult(buildSimResult(recommended, scenario.title, 1000));
    setActiveStep(initialStep != null ? initialStep : 4);
  }, [reviewAlert]);

  const resetExecState = useCallback(() => {
    setExecPhase("pre-approval"); setApprovalMethod(null); setApprovalDialogOpen(false); setApprovalDialogTarget(null);
    setApproverStatuses({}); setExecStepIdx(-1); setExecSteps([]);
    if (execTimerRef.current) clearTimeout(execTimerRef.current);
  }, []);

  const handleSelectScenario = (sc: SimScenario) => {
    setSelectedScenario(sc); setActiveStep(1);
    setConstraints({ ...DEFAULT_CONSTRAINTS }); setStrategiesGenerated(false); setSelectedStrategyId(null);
    setSimState("idle"); setSimResult(null); setApprovalSent(false); setEscalated(false);
    setConstraintsOpen(false); setSimIterations(1000); setSimConfidence(95);
    setCustomStrategy(false); setCustomText(""); setDetected(false); setDetecting(false);
    setSelectedProjectIds([]); setAllProjects(false);
    resetExecState();
  };

  /* Build execution steps when entering step 4 */
  const buildExecSteps = useCallback((isHitl?: boolean): ExecStep[] => {
    if (!selectedStrategy || !selectedScenario) return [];
    const baseSteps: ExecStep[] = [
      { id: "validate", label: "Pre-flight Validation", sub: "Verifying simulation parameters and constraints", status: "pending", duration: "1.2s", icon: SettingsIcon },
      { id: "resource-lock", label: "Resource Locking", sub: "Reserving crew, equipment, and materials", status: "pending", duration: "2.1s", icon: GroupsIcon },
    ];
    if (isHitl) {
      baseSteps.push({ id: "approval-gate", label: "Approval Gate", sub: "Pausing for stakeholder authorization", status: "pending", duration: "—", icon: PanToolIcon, requiresApproval: true });
    }
    baseSteps.push(
      { id: "procurement", label: "Procurement Initiation", sub: "Generating purchase orders and vendor notifications", status: "pending", duration: "1.8s", icon: AccountBalanceWalletIcon },
      { id: "schedule-update", label: "Schedule Recalibration", sub: "Updating master schedule and critical path", status: "pending", duration: "1.5s", icon: AccessTimeIcon },
      { id: "notify", label: "Stakeholder Notification", sub: "Sending alerts to project teams and managers", status: "pending", duration: "0.8s", icon: NotificationsActiveIcon },
      { id: "deploy", label: "Deployment Trigger", sub: "Activating strategy at site level", status: "pending", duration: "2.4s", icon: BoltIcon },
      { id: "monitor", label: "Monitoring Activation", sub: "Enabling real-time KPI tracking and AI watch", status: "pending", duration: "0.6s", icon: RadarIcon },
    );
    return baseSteps;
  }, [selectedStrategy, selectedScenario]);

  const runExecStepsFrom = useCallback((steps: ExecStep[], startIdx: number) => {
    let idx = startIdx;
    const runNext = () => {
      if (idx >= steps.length) { setExecPhase("complete"); return; }
      if (steps[idx].requiresApproval) {
        setExecStepIdx(idx);
        setExecSteps(prev => prev.map((s, i) => i === idx ? { ...s, status: "blocked" } : i < idx ? { ...s, status: "done" } : s));
        setExecPhase("hitl-paused");
        return;
      }
      setExecStepIdx(idx);
      setExecStepStartTime(Date.now());
      setExecSteps(prev => prev.map((s, i) => i === idx ? { ...s, status: "running" } : i < idx ? { ...s, status: "done" } : s));
      const delay = 800 + Math.random() * 1400;
      execTimerRef.current = setTimeout(() => {
        setExecSteps(prev => prev.map((s, i) => i === idx ? { ...s, status: "done" } : s));
        idx++;
        runNext();
      }, delay);
    };
    runNext();
  }, []);

  const startExecution = useCallback((isHitl?: boolean) => {
    const steps = buildExecSteps(isHitl);
    setExecSteps(steps); setExecStepIdx(0); setExecPhase("executing");
    runExecStepsFrom(steps, 0);
  }, [buildExecSteps, runExecStepsFrom]);

  const resumeAfterApprovalGate = useCallback(() => {
    setExecPhase("executing");
    setExecSteps(prev => {
      const gateIdx = prev.findIndex(s => s.requiresApproval && s.status === "blocked");
      if (gateIdx < 0) return prev;
      const updated = prev.map((s, i) => i === gateIdx ? { ...s, status: "done" as const } : s);
      setTimeout(() => runExecStepsFrom(updated, gateIdx + 1), 300);
      return updated;
    });
  }, [runExecStepsFrom]);

  const handleApprovalSend = useCallback((_msg: string, _attachments: ApprovalAttachment[]) => {
    const target = approvalDialogTarget;
    setApprovalDialogOpen(false);
    if (target) {
      setApproverStatuses(prev => ({ ...prev, [target]: "requested" }));
      setTimeout(() => {
        setApproverStatuses(prev => ({ ...prev, [target]: "approved" }));
        setApprovalSent(true);
      }, 1500 + Math.random() * 1500);
    }
  }, [approvalDialogTarget]);

  const toggleProject = (id: string) => {
    setAllProjects(false);
    setSelectedProjectIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    setDetected(false);
  };
  const toggleAllProjects = () => {
    setAllProjects(p => !p); setSelectedProjectIds([]); setDetected(false);
  };

  const stepDefs = [
    { num: 1, icon: SearchIcon, label: "Detect", completed: detected },
    { num: 2, icon: HubIcon, label: "Strategies", completed: strategiesGenerated && !!selectedStrategyId },
    { num: 3, icon: ScienceIcon, label: "Simulate", completed: simState === "done" },
    { num: 4, icon: BoltIcon, label: "Execute", completed: execPhase === "complete" },
    { num: 5, icon: AssessmentIcon, label: "Report", completed: simState === "done" && execPhase === "complete" },
  ];

  const getStepSummary = (stepNum: number, isActive: boolean, isPast: boolean): string | null => {
    if (isActive) return null;
    if (!isPast) return null;
    switch (stepNum) {
      case 1: {
        const scope = allProjects ? "All projects" : selectedProjectIds.length > 1 ? `${selectedProjectIds.length} projects` : selectedProjectIds[0] || "";
        const projData = !allProjects && selectedProjectIds.length === 1 ? PROJECTS.find(p => p.id === selectedProjectIds[0]) : null;
        const spiStr = projData ? ` · SPI ${projData.spi}` : "";
        return `${scope}${spiStr} · 4 issues`;
      }
      case 2: {
        if (!selectedStrategy) return null;
        const name = selectedStrategy.name.length > 24 ? selectedStrategy.name.substring(0, 22) + "…" : selectedStrategy.name;
        return `${name} · ${selectedStrategy.costDelta} · AI ${selectedStrategy.confidence}%`;
      }
      case 3: {
        if (!simResult) return null;
        return `${simResult.scenarioRuns.toLocaleString()} runs · ${simResult.riskReduction} risk · ${simResult.confidence}%`;
      }
      case 4: return `${execSteps.length} tasks · All complete`;
      case 5: return "Report ready";
      default: return null;
    }
  };

  const hasProjectSelection = allProjects || selectedProjectIds.length > 0;

  /* Auto-scroll to "Run Detection" button when scope is selected */
  const runDetectionRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (hasProjectSelection && !detected && !detecting) {
      const t = setTimeout(() => {
        runDetectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
      return () => clearTimeout(t);
    }
  }, [hasProjectSelection, detected, detecting]);

  /* Track previous step for beam animation direction */
  const clampedStepForRef = Math.min(activeStep, 5);
  const prevStepRef = useRef(clampedStepForRef);
  useEffect(() => {
    const timer = setTimeout(() => { prevStepRef.current = clampedStepForRef; }, 650);
    return () => clearTimeout(timer);
  }, [clampedStepForRef]);

  /* ═══════════════════════════════════════════════════════════════ */
  /* SCENARIO PICKER (Step 0)                                       */
  /* ═══════════════════════════════════════════════════════════════ */
  if (!selectedScenario || activeStep === 0) {
    return (
      <ScenarioPicker
        activeScenarios={activeScenarios}
        activePlaceholders={activePlaceholders}
        activeSuggestions={activeSuggestions}
        placeholderIdx={placeholderIdx}
        onSelectScenario={handleSelectScenario}
      />
    );
  }

  /* ═══════════════════════════════════════════════════════════════ */
  /* STEPPER UI (Steps 1-5)                                         */
  /* ═══════════════════════════════════════════════════════════════ */
  const maxStep = 5;
  const clampedStep = Math.min(activeStep, maxStep);

  return (
    <div style={{ flex: "1 1 0%", minHeight: 0, display: "flex", flexDirection: "column", background: "var(--card-bg-deep)" }}>
      {/* Stepper row */}
      <StepperRow
        stepDefs={stepDefs}
        clampedStep={clampedStep}
        prevStep={prevStepRef.current}
        detected={detected}
        getStepSummary={getStepSummary}
        onStepClick={(n) => setActiveStep(n)}
      />

      {/* Step content */}
      <div style={{ flex: "1 1 0%", minHeight: 0, overflowY: "auto", overflowX: "hidden" }} className="[&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded">
        <div style={{ padding: "16px 20px 32px" }}>
          <AnimatePresence mode="wait" custom={stepDirRef.current}>
            <motion.div key={clampedStep} custom={stepDirRef.current} initial="enter" animate="center" exit="exit" variants={{ enter: (d: number) => ({ opacity: 0, x: d * 20 }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: d * -20 }) }} transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}>

              {/* STEP 1: Detect */}
              {clampedStep === 1 && (
                <Step1Detect
                  selectedScenario={selectedScenario}
                  selectedProjectIds={selectedProjectIds}
                  allProjects={allProjects}
                  simProjectSearch={simProjectSearch}
                  setSimProjectSearch={setSimProjectSearch}
                  simDisplayProjects={simDisplayProjects}
                  simFilteredProjects={simFilteredProjects}
                  SIM_VISIBLE_COUNT={SIM_VISIBLE_COUNT}
                  toggleProject={toggleProject}
                  toggleAllProjects={toggleAllProjects}
                  hasProjectSelection={hasProjectSelection}
                  detected={detected}
                  detecting={detecting}
                  detectProgress={detectProgress}
                  detectStartTime={detectStartTime}
                  runDetection={runDetection}
                  runDetectionRef={runDetectionRef}
                  setActiveStep={(n) => setActiveStep(n)}
                />
              )}

              {/* STEP 2: Strategies */}
              {clampedStep === 2 && (
                <Step2Strategies
                  detected={detected}
                  strategiesGenerated={strategiesGenerated}
                  generatingStrategies={generatingStrategies}
                  genProgress={genProgress}
                  strategies={strategies}
                  selectedStrategyId={selectedStrategyId}
                  selectedStrategy={selectedStrategy}
                  constraints={constraints}
                  constraintsOpen={constraintsOpen}
                  setConstraintsOpen={setConstraintsOpen as any}
                  handleConstraintChange={handleConstraintChange}
                  generateStrategies={generateStrategies}
                  setSelectedStrategyId={setSelectedStrategyId}
                  strategyGenStartTime={strategyGenStartTime}
                  customStrategy={customStrategy}
                  setCustomStrategy={setCustomStrategy}
                  customText={customText}
                  setCustomText={setCustomText}
                  setActiveStep={(n) => setActiveStep(n)}
                />
              )}

              {/* STEP 3: Simulate */}
              {clampedStep === 3 && (
                <Step3Simulate
                  selectedStrategy={selectedStrategy}
                  selectedScenario={selectedScenario}
                  simState={simState}
                  simProgress={simProgress}
                  simPhase={simPhase}
                  simLiveIter={simLiveIter}
                  simIterations={simIterations}
                  setSimIterations={setSimIterations}
                  simConfidence={simConfidence}
                  setSimConfidence={setSimConfidence}
                  simResult={simResult}
                  simStartTime={simStartTime}
                  simPhaseStartTime={simPhaseStartTime}
                  runSimulation={runSimulation}
                  setSimState={setSimState}
                  setSimResult={setSimResult}
                  setSimProgress={setSimProgress}
                  setSimPhase={setSimPhase}
                  setSimLiveIter={setSimLiveIter}
                  setActiveStep={(n) => setActiveStep(n)}
                />
              )}

              {/* STEP 4: Execute */}
              {clampedStep === 4 && (
                <Step4Execute
                  selectedStrategy={selectedStrategy}
                  selectedScenario={selectedScenario}
                  simResult={simResult}
                  reviewAlert={reviewAlert ?? null}
                  execPhase={execPhase}
                  approvalMethod={approvalMethod}
                  setApprovalMethod={setApprovalMethod}
                  approvalDialogOpen={approvalDialogOpen}
                  setApprovalDialogOpen={setApprovalDialogOpen}
                  approvalDialogTarget={approvalDialogTarget}
                  setApprovalDialogTarget={setApprovalDialogTarget}
                  approverStatuses={approverStatuses}
                  executionApprovers={executionApprovers}
                  needsApproval={needsApproval}
                  allApprovalsGranted={allApprovalsGranted}
                  execSteps={execSteps}
                  execStepIdx={execStepIdx}
                  execStepStartTime={execStepStartTime}
                  escalated={escalated}
                  setEscalated={setEscalated}
                  startExecution={startExecution}
                  resumeAfterApprovalGate={resumeAfterApprovalGate}
                  handleApprovalSend={handleApprovalSend}
                  setActiveStep={(n) => setActiveStep(n)}
                />
              )}

              {/* STEP 5: Report */}
              {clampedStep === 5 && (
                <Step5Report
                  simResult={simResult}
                  simConfidence={simConfidence}
                  setActiveStep={(n) => setActiveStep(n)}
                  setSelectedScenario={setSelectedScenario as any}
                />
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}