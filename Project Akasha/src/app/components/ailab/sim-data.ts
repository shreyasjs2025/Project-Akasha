import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import BoltIcon from "@mui/icons-material/Bolt";
import type { Alert } from "../data";
import type { SimScenario, Strategy, Priority, ConstraintValues, Viability, SimResult, AgentLogs } from "./sim-types";

/* ═══════════════════════════════════════════════════════════════ */
/* Scenarios                                                        */
/* ═══════════════════════════════════════════════════════════════ */

export const SCENARIOS: SimScenario[] = [
  { id: "schedule-accel", title: "Schedule Recovery", desc: "Critical path fast-track", icon: TrendingUpIcon, color: "#3B82F6" },
  { id: "risk-cascade", title: "Risk Cascade", desc: "Multi-project impact model", icon: WarningAmberIcon, color: "#EF4444" },
  { id: "budget-realloc", title: "Budget Reallocation", desc: "Cross-project cost shift", icon: AccountBalanceWalletIcon, color: "#A78BFA" },
  { id: "weather-impact", title: "Weather Disruption", desc: "Monsoon & climate impact", icon: ThunderstormIcon, color: "#F59E0B" },
  { id: "resource-opt", title: "Resource Balancing", desc: "Labor & equipment optimize", icon: GroupsIcon, color: "#10B981" },
];

export const CXO_SCENARIOS: SimScenario[] = [
  { id: "portfolio-risk", title: "Portfolio Risk Model", desc: "Board-level risk exposure", icon: WarningAmberIcon, color: "#EF4444" },
  { id: "capex-forecast", title: "CapEx Reforecast", desc: "Quarterly capital outlook", icon: AccountBalanceWalletIcon, color: "#A78BFA" },
  { id: "capacity-timeline", title: "MW Commissioning", desc: "Capacity addition timeline", icon: TrendingUpIcon, color: "#3B82F6" },
  { id: "revenue-impact", title: "Revenue at Risk", desc: "Delay-to-revenue impact", icon: ThunderstormIcon, color: "#F59E0B" },
  { id: "resource-strategy", title: "Strategic Rebalance", desc: "Cross-portfolio optimization", icon: GroupsIcon, color: "#10B981" },
];

/* ═══════════════════════════════════════════════════════════════ */
/* Constraint presets & defaults                                    */
/* ═══════════════════════════════════════════════════════════════ */

export const PRIORITY_PRESETS: Record<Exclude<Priority, "custom">, Pick<ConstraintValues, "budget" | "deadline" | "riskTolerance">> = {
  fastest: { budget: 0, deadline: 5, riskTolerance: 80 },
  balanced: { budget: 100, deadline: 14, riskTolerance: 50 },
  cheapest: { budget: 40, deadline: 25, riskTolerance: 25 },
};
export const DEFAULT_CONSTRAINTS: ConstraintValues = { priority: "balanced", budget: 100, deadline: 14, riskTolerance: 50, protectCriticalPath: true, allowOvertime: false };

/* ═══════════════════════════════════════════════════════════════ */
/* Viability config                                                 */
/* ═══════════════════════════════════════════════════════════════ */

export const viabilityConfig: Record<Viability, { color: string; bg: string; border: string; label: string }> = {
  viable:     { color: "#10B981", bg: "#10B98112", border: "#10B98130", label: "VIABLE" },
  borderline: { color: "#F59E0B", bg: "#F59E0B12", border: "#F59E0B30", label: "BORDERLINE" },
  exceeds:    { color: "#EF4444", bg: "#EF444412", border: "#EF444430", label: "EXCEEDS" },
};

export function getStrategyViability(s: Strategy, c: ConstraintValues): Viability {
  const costNum = parseFloat(s.costDelta.replace(/[^0-9.]/g, "")) || 0;
  const budgetExceeded = c.budget > 0 && costNum > c.budget;
  const riskTooHigh = c.riskTolerance < 30 && s.riskReduction < 50;
  const tooSlow = c.priority === "fastest" && s.timeDelta.includes("+");
  if (budgetExceeded || (riskTooHigh && tooSlow)) return "exceeds";
  if (riskTooHigh || tooSlow || (c.budget > 0 && costNum > c.budget * 0.7)) return "borderline";
  return "viable";
}

/* ═══════════════════════════════════════════════════════════════ */
/* Chatbox data                                                     */
/* ═══════════════════════════════════════════════════════════════ */

export const SIM_PLACEHOLDERS = ['"What if monsoon delays GJ-01 by 2 weeks?"', '"Fast-track TN-01 civil work — model cost impact"', '"Reallocate RJ-02 surplus budget to TN-01"', '"Simulate resource balancing across all 3 sites"'];
export const CXO_PLACEHOLDERS = ['"What\'s our Q4 revenue at risk if Tirunelveli slips?"', '"Model CapEx reforecast, reallocate ₹142 Cr variance"', '"Will we hit 2,450 MW target by year end?"'];
export const SUGGESTIONS = [
  { id: "sug-tn01", label: "TN-01 SPI Recovery", color: "#EF4444", prompt: "Simulate SPI recovery plan for TN-01 Tirunelveli" },
  { id: "sug-monsoon", label: "Monsoon Risk GJ-01", color: "#F59E0B", prompt: "IMD heavy rainfall alert for Kutch corridor" },
  { id: "sug-budget", label: "Budget Reallocation", color: "#A78BFA", prompt: "Reallocate RJ-02 surplus to TN-01" },
  { id: "sug-accel", label: "Accelerate RJ-02", color: "#10B981", prompt: "Accelerate RJ-02 commissioning by 3 weeks" },
];
export const CXO_SUGGESTIONS = [
  { id: "csug-q4", label: "Q4 Delivery Risk", color: "#EF4444", prompt: "Model portfolio-wide Q4 delivery risk" },
  { id: "csug-budget", label: "₹142 Cr Variance", color: "#F59E0B", prompt: "Portfolio cost variance ₹142 Cr optimization" },
  { id: "csug-capacity", label: "2,450 MW Target", color: "#3B82F6", prompt: "Model commissioning scenarios for 2,450 MW target" },
];

/* ═══════════════════════════════════════════════════════════════ */
/* Strategies                                                       */
/* ═══════════════════════════════════════════════════════════════ */

export const SCENARIO_STRATEGIES: Record<string, Strategy[]> = {
  "schedule-accel": [
    { id: "sa1", name: "Crew Augmentation + 2nd Shift", recommended: true, confidence: 91, description: "Add 2 installation crews and extend to 10-hour shifts for 45 days.", rationale: "Fastest recovery path. 94% historical success rate.", costDelta: "+₹6.8 Cr", timeDelta: "−10 days", riskReduction: 83, tradeoffs: "Higher labor cost. 5-day ramp-up.", approvalRequired: true, approvers: ["VP Operations", "CFO"] },
    { id: "sa2", name: "Fast-Track Critical Path Overlap", recommended: false, confidence: 74, description: "Overlap module installation with string testing. Deploy concurrent QC teams.", rationale: "Moderate recovery. 82% reliability from GJ-01 Phase III.", costDelta: "+₹3.2 Cr", timeDelta: "−8 days", riskReduction: 62, tradeoffs: "Quality risk. 15% rework probability." },
    { id: "sa3", name: "Resource Reallocation from RJ-02", recommended: false, confidence: 68, description: "Pull 40% crew from Bhadla (SPI 1.02) to accelerate.", rationale: "Zero procurement cost. RJ-02 has 12-day buffer.", costDelta: "+₹18L", timeDelta: "−5 days", riskReduction: 55, tradeoffs: "Reduces RJ-02 buffer to 7 days." },
  ],
  "risk-cascade": [
    { id: "rc1", name: "Phase Reschedule — Critical Path Protect", recommended: true, confidence: 89, description: "Delay Phase-VIII by 7 days, protect grid commissioning.", rationale: "Phase-VII has regulatory deadline. Phase-VIII has 15-day float.", costDelta: "−₹4.2 Cr (penalty avoided)", timeDelta: "+7 days (Phase-VIII)", riskReduction: 86, tradeoffs: "Phase-VIII team idle 7 days.", approvalRequired: true, approvers: ["Project Director", "CFO"] },
    { id: "rc2", name: "Parallel Commissioning Tracks", recommended: false, confidence: 72, description: "Run independent commissioning for completed blocks.", rationale: "3 blocks ready. Partial revenue earlier.", costDelta: "+₹1.5 Cr", timeDelta: "−12 days (partial)", riskReduction: 65, tradeoffs: "DISCOM approval per block." },
    { id: "rc3", name: "Vendor Acceleration + Penalty Waiver", recommended: false, confidence: 58, description: "Negotiate vendor acceleration for penalty waiver.", rationale: "Addresses root cause. Saves ₹2.1 Cr.", costDelta: "−₹2.1 Cr", timeDelta: "−4 days", riskReduction: 45, tradeoffs: "Sets negotiation precedent." },
  ],
  "budget-realloc": [
    { id: "br1", name: "Cross-Project Budget Transfer", recommended: true, confidence: 88, description: "Transfer ₹310 Cr underspend from RJ-02 to TN-01.", rationale: "RJ-02 underspent. TN-01 has ₹89 Cr overrun.", costDelta: "Net ₹0", timeDelta: "−8 days (TN-01)", riskReduction: 78, tradeoffs: "Board approval required.", approvalRequired: true, approvers: ["CFO", "Board"] },
    { id: "br2", name: "Phased Acceleration Funding", recommended: false, confidence: 76, description: "Release ₹6.8 Cr in two phases.", rationale: "Performance-gated. Lower initial commitment.", costDelta: "+₹6.8 Cr", timeDelta: "−6 days", riskReduction: 65, tradeoffs: "Slower than full upfront." },
    { id: "br3", name: "Procurement Optimization", recommended: false, confidence: 62, description: "Renegotiate 3 packages for 8-12% savings.", rationale: "Market favorable. 10% historical savings.", costDelta: "−₹4-6 Cr", timeDelta: "0 days", riskReduction: 40, tradeoffs: "2-3 week negotiation time." },
  ],
  "weather-impact": [
    { id: "wi1", name: "Pre-Monsoon Acceleration Sprint", recommended: true, confidence: 85, description: "30-day sprint on weather-sensitive activities.", rationale: "IMD heavy monsoon Jun 15 - Aug 30.", costDelta: "+₹4.2 Cr", timeDelta: "−15 days", riskReduction: 82, tradeoffs: "Crew fatigue risk.", approvalRequired: true, approvers: ["VP Operations"] },
    { id: "wi2", name: "Monsoon-Proof Scheduling", recommended: false, confidence: 71, description: "Prioritize indoor activities during monsoon.", rationale: "60% work can proceed under cover.", costDelta: "+₹80L", timeDelta: "+5 days", riskReduction: 58, tradeoffs: "Schedule resequencing needed." },
    { id: "wi3", name: "Weather Insurance + Buffer", recommended: false, confidence: 64, description: "Purchase weather delay insurance + 10-day buffer.", rationale: "₹2 Cr/day coverage for stoppages.", costDelta: "+₹1.5 Cr", timeDelta: "+10 days", riskReduction: 42, tradeoffs: "Sunk cost if mild monsoon." },
  ],
  "resource-opt": [
    { id: "ro1", name: "AI-Optimized Resource Balancing", recommended: true, confidence: 90, description: "ML redistribution of 340 workers and 28 equipment units.", rationale: "Current allocation 65% optimal. 23 swaps identified.", costDelta: "+₹45L", timeDelta: "−6 days", riskReduction: 75, tradeoffs: "5-day transition period." },
    { id: "ro2", name: "Contractor Augmentation", recommended: false, confidence: 78, description: "Onboard L&T subcontractor. 35-worker team in 7 days.", rationale: "Pre-qualified. No onboarding delay.", costDelta: "+₹2.8 Cr", timeDelta: "−8 days", riskReduction: 70, tradeoffs: "Higher per-worker cost." },
    { id: "ro3", name: "Equipment Sharing Protocol", recommended: false, confidence: 65, description: "Inter-site sharing: 6 cranes, 4 cable-laying machines.", rationale: "Utilization: RJ-02(62%), GJ-01(85%), TN-01(91%).", costDelta: "−₹1.2 Cr", timeDelta: "0 days", riskReduction: 48, tradeoffs: "Transport downtime 1-2 days." },
  ],
};

export const DEFAULT_STRATEGIES: Strategy[] = [
  { id: "def1", name: "Portfolio-Wide Recovery", recommended: true, confidence: 87, description: "Coordinated recovery across all 3 projects.", rationale: "87% probability to recover within 5% of baseline.", costDelta: "+₹12 Cr", timeDelta: "−14 days", riskReduction: 78, tradeoffs: "CFO approval. Cross-project overhead.", approvalRequired: true, approvers: ["CFO", "VP Operations"] },
  { id: "def2", name: "Selective Acceleration", recommended: false, confidence: 73, description: "Focus on TN-01 only.", rationale: "₹4.2 Cr penalty exposure on TN-01.", costDelta: "+₹6.8 Cr", timeDelta: "−10 days", riskReduction: 62, tradeoffs: "GJ-01 risk unaddressed." },
  { id: "def3", name: "Monitor & Respond", recommended: false, confidence: 55, description: "Weekly AI risk assessment. Intervene if SPI < 0.85.", rationale: "Minimum cost. Projects may self-correct.", costDelta: "₹0", timeDelta: "0 days", riskReduction: 30, tradeoffs: "Passive. Delayed response risk." },
];

/* ═══════════════════════════════════════════════════════════════ */
/* Alert → Scenario mapping                                         */
/* ═══════════════════════════════════════════════════════════════ */

const ALERT_CATEGORY_TO_SCENARIO: Record<string, string> = {
  "Schedule": "schedule-accel",
  "Cost": "budget-realloc",
  "Weather": "weather-impact",
  "Resource": "resource-opt",
  "Quality": "risk-cascade",
  "Reconciliation": "risk-cascade",
  "DPR": "risk-cascade",
  "Data Quality": "risk-cascade",
  "System": "risk-cascade",
  "Milestone": "schedule-accel",
  "Reporting": "risk-cascade",
  "Procurement": "budget-realloc",
  "Compliance": "risk-cascade",
  "Safety": "risk-cascade",
};

export function getScenarioForAlert(alert: Alert): SimScenario {
  const scenarioId = ALERT_CATEGORY_TO_SCENARIO[alert.category] || "risk-cascade";
  return SCENARIOS.find(s => s.id === scenarioId) || SCENARIOS[1]; // fallback to Risk Cascade
}

export function buildSimResult(strategy: Strategy, scenarioTitle: string, iterations: number): SimResult {
  return {
    spiImpact: `+${(strategy.riskReduction * 0.003).toFixed(2)}`, costDelta: strategy.costDelta,
    riskReduction: `−${strategy.riskReduction}%`, completionDelta: strategy.timeDelta,
    newCompletionDate: "Mar 18, 2026",
    summary: `${strategy.name} applied to ${scenarioTitle}: reduces risk by ${strategy.riskReduction}% with ${strategy.costDelta} cost impact. AI confidence: ${strategy.confidence}%.`,
    confidence: strategy.confidence, scenarioRuns: iterations,
    recommendations: [`Approve ${strategy.name} within 48 hours`, "Weekly progress review for 3 weeks", "Monitor SPI daily", "Prepare contingency plan"],
  };
}

/* ═══════════════════════════════════════════════════════════════ */
/* Helpers                                                          */
/* ═══════════════════════════════════════════════════════════════ */

export function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }
export function getRiskLabel(v: number) { return v <= 20 ? "Very Conservative" : v <= 40 ? "Conservative" : v <= 60 ? "Balanced" : v <= 80 ? "Moderate" : "Aggressive"; }

/* ═══════════════════════════════════════════════════════════════ */
/* Agent Logs                                                       */
/* ═══════════════════════════════════════════════════════════════ */

export const DETECT_AGENT_LOGS: AgentLogs = {
  seeing: [
    { text: "Reading project schedules for TN-01, GJ-01, RJ-02…", delayMs: 0 },
    { text: "Scanning SPI/CPI metrics from last 30 days…", delayMs: 1200 },
    { text: "Pulling weather data from IMD API…", delayMs: 2400 },
    { text: "Loading equipment utilization telemetry…", delayMs: 3600 },
  ],
  thinking: [
    { text: "TN-01 SPI 0.78 is below threshold 0.85 — flagging as critical", delayMs: 500 },
    { text: "GJ-01 monsoon exposure window overlaps critical path activities", delayMs: 1800 },
    { text: "Cross-referencing budget variance with schedule delay patterns…", delayMs: 3000 },
    { text: "RJ-02 ahead of schedule — resource redeployment candidate", delayMs: 4200 },
  ],
  doing: [
    { text: "Querying PMAG database for schedule baselines…", delayMs: 300 },
    { text: "Running anomaly detection on 45 data streams…", delayMs: 1500 },
    { text: "Classifying 4 issues by severity using ensemble model…", delayMs: 2800 },
    { text: "Building risk heatmap from cross-project dependencies…", delayMs: 4000 },
  ],
};

export const STRATEGY_AGENT_LOGS: AgentLogs = {
  seeing: [
    { text: "Loading historical recovery data from 12 past projects…", delayMs: 0 },
    { text: "Reading constraint parameters: priority, budget, deadline…", delayMs: 400 },
    { text: "Analyzing resource availability across 3 active sites…", delayMs: 800 },
  ],
  thinking: [
    { text: "Crew augmentation has 94% historical success rate at this scale", delayMs: 200 },
    { text: "Fast-track overlap introduces 15% rework probability — borderline", delayMs: 600 },
    { text: "Budget transfer from RJ-02 is net-zero but requires board approval", delayMs: 1000 },
  ],
  doing: [
    { text: "Evaluating 847 strategy combinations against constraints…", delayMs: 100 },
    { text: "Ranking strategies by risk-adjusted ROI…", delayMs: 500 },
    { text: "Generating confidence scores via ensemble model…", delayMs: 900 },
  ],
};

export const SIM_AGENT_LOGS: Record<string, AgentLogs> = {
  init: {
    seeing: [{ text: "Loading selected strategy parameters and constraints…", delayMs: 0 }],
    thinking: [{ text: "Preparing random seed generators for Monte Carlo sampling", delayMs: 100 }],
    doing: [{ text: "Initializing simulation engine with scenario variables…", delayMs: 200 }],
  },
  sampling: {
    seeing: [
      { text: "Reading probability distributions for cost, schedule, risk…", delayMs: 0 },
      { text: "Monitoring convergence metrics across iteration batches…", delayMs: 1500 },
    ],
    thinking: [
      { text: "Schedule recovery path has bimodal distribution — adjusting sample density", delayMs: 300 },
      { text: "Cost impact variance narrowing — approaching statistical significance", delayMs: 1800 },
    ],
    doing: [
      { text: "Running parallel iteration batches on simulation engine…", delayMs: 100 },
      { text: "Aggregating intermediate results from sampling threads…", delayMs: 1200 },
    ],
  },
  converging: {
    seeing: [{ text: "Observing confidence interval convergence rate…", delayMs: 0 }],
    thinking: [{ text: "Standard error below threshold — results are statistically stable", delayMs: 400 }],
    doing: [{ text: "Computing final confidence intervals and percentile bounds…", delayMs: 200 }],
  },
  scoring: {
    seeing: [{ text: "Reading raw simulation outputs across all iterations…", delayMs: 0 }],
    thinking: [{ text: "Applying risk-adjusted scoring model to rank outcomes", delayMs: 300 }],
    doing: [{ text: "Generating simulation result summary and impact metrics…", delayMs: 100 }],
  },
};

/* Combined simulation logs for post-completion review */
export const SIM_COMBINED_LOGS: AgentLogs = {
  seeing: [
    ...SIM_AGENT_LOGS.init.seeing,
    ...SIM_AGENT_LOGS.sampling.seeing,
    ...SIM_AGENT_LOGS.converging.seeing,
    ...SIM_AGENT_LOGS.scoring.seeing,
  ].map(e => ({ ...e, delayMs: 0 })),
  thinking: [
    ...SIM_AGENT_LOGS.init.thinking,
    ...SIM_AGENT_LOGS.sampling.thinking,
    ...SIM_AGENT_LOGS.converging.thinking,
    ...SIM_AGENT_LOGS.scoring.thinking,
  ].map(e => ({ ...e, delayMs: 0 })),
  doing: [
    ...SIM_AGENT_LOGS.init.doing,
    ...SIM_AGENT_LOGS.sampling.doing,
    ...SIM_AGENT_LOGS.converging.doing,
    ...SIM_AGENT_LOGS.scoring.doing,
  ].map(e => ({ ...e, delayMs: 0 })),
};

export const EXEC_AGENT_LOGS: Record<string, AgentLogs> = {
  validate: {
    seeing: [{ text: "Reading simulation parameters and strategy constraints…", delayMs: 0 }],
    thinking: [{ text: "All parameters within acceptable bounds — pre-flight check passed", delayMs: 200 }],
    doing: [{ text: "Running pre-flight validation suite (12 checks)…", delayMs: 100 }],
  },
  "resource-lock": {
    seeing: [{ text: "Checking crew availability across TN-01, GJ-01, RJ-02…", delayMs: 0 }],
    thinking: [{ text: "RJ-02 has 40% idle crew capacity — locking for redeployment", delayMs: 300 }],
    doing: [{ text: "Reserving 2 installation crews + equipment allocations…", delayMs: 100 }],
  },
  procurement: {
    seeing: [{ text: "Reading vendor catalogue and pre-qualified supplier list…", delayMs: 0 }],
    thinking: [{ text: "L&T subcontractor is pre-qualified — fastest onboarding path", delayMs: 300 }],
    doing: [{ text: "Generating purchase orders and vendor notification emails…", delayMs: 100 }],
  },
  "schedule-update": {
    seeing: [{ text: "Loading master project schedule and critical path data…", delayMs: 0 }],
    thinking: [{ text: "Recalculating critical path with new resource assignments", delayMs: 300 }],
    doing: [{ text: "Updating Primavera P6 schedule via API integration…", delayMs: 100 }],
  },
  notify: {
    seeing: [{ text: "Identifying stakeholder notification list for affected projects…", delayMs: 0 }],
    thinking: [{ text: "Prioritizing site managers and VP Operations for immediate alert", delayMs: 200 }],
    doing: [{ text: "Dispatching email + in-app notifications to 8 stakeholders…", delayMs: 100 }],
  },
  deploy: {
    seeing: [{ text: "Verifying site-level readiness for strategy deployment…", delayMs: 0 }],
    thinking: [{ text: "TN-01 site team confirmed ready — initiating deployment sequence", delayMs: 300 }],
    doing: [{ text: "Activating strategy at site level — issuing work orders…", delayMs: 100 }],
  },
  monitor: {
    seeing: [{ text: "Connecting to real-time KPI data streams for affected projects…", delayMs: 0 }],
    thinking: [{ text: "Setting SPI watch threshold at 0.85 with 4-hour review cycle", delayMs: 200 }],
    doing: [{ text: "Enabling AI monitoring dashboard with automatic alert triggers…", delayMs: 100 }],
  },
};
