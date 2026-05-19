import React from "react";
/* ─── MUI Icons — per-step + UI chrome ─── */
import InboxIcon from "@mui/icons-material/Inbox";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import SyncIcon from "@mui/icons-material/Sync";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DescriptionIcon from "@mui/icons-material/Description";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import EmailIcon from "@mui/icons-material/Email";
import ShareIcon from "@mui/icons-material/Share";
import PrintIcon from "@mui/icons-material/Print";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import TableChartIcon from "@mui/icons-material/TableChart";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
/* ─── MUI Icons — portfolio KPI cards ─── */
import PieChartIcon from "@mui/icons-material/PieChart";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import SpeedIcon from "@mui/icons-material/Speed";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import SecurityIcon from "@mui/icons-material/Security";

/* ═══════════════════════════════════════════════════════════════ */
/* Type definitions                                                */
/* ═══════════════════════════════════════════════════════════════ */
export interface StepBullet { text: string; isRisk?: boolean; reasoning?: string; }

export interface AgentActivity {
  seeing: string;
  thinking: string;
  doing: string;
}

export interface PipelineStep {
  id: number;
  name: string;
  subtitle: string;
  icon: React.ElementType;
  time: string;
  confidence: number;
  bullets: StepBullet[];
  integrations: string[];
  agentActivity: AgentActivity;
}

export interface StepDetailData {
  analysisSummary: string;
  dataSourcesAnalyzed: { name: string; records: number; type: string }[];
  detailedFindings: { category: string; items: { text: string; severity?: "info" | "warning" | "critical" }[] }[];
  risksIdentified: { risk: string; severity: "high" | "medium" | "critical"; alertTriggered: boolean; alertSentTo?: string }[];
  files: { name: string; type: "xlsx" | "pdf" | "csv" | "gdrive" | "pptx"; size: string; url: string }[];
}

export interface PortfolioKPI {
  label: string;
  value: string;
  altValue?: string;
  altLastRun?: string;
  icon: React.ElementType;
  trend: number;
  trendPeriod: string;
  sparkSeed: number[];
  lastRunInfo: string;
  hoverType: "completion" | "budget" | "variance" | "spi" | "alerts" | "risk";
  hoverData?: Record<string, number>;
}

export interface PipelineStat { value: string; label: string; }

export interface TimelineEntry { id: string; label: string; shortLabel: string; isCurrent: boolean; alerts: number; nextRunIn?: string; }

export type DialogTab = "overview" | "risks" | "sources";

/* ═══════════════════════════════════════════════════════════════ */
/* Constants                                                        */
/* ═══════════════════════════════════════════════════════════════ */
export const ICON_CLR = "rgba(255,255,255,0.62)";
export const ICON_BD  = "rgba(255,255,255,0.18)";

/* ═══════════════════════════════════════════════════════════════ */
/* Pipeline step data — from agent-pipeline-report.md             */
/* ═══════════════════════════════════════════════════════════════ */
export const PIPELINE_STEPS: PipelineStep[] = [
  { id: 1, name: "DPR Ingestion & Validation", subtitle: "Parses daily progress reports, validates entries against schema", icon: InboxIcon, time: "2.1s", confidence: 93,
    agentActivity: {
      seeing: "Reading DPR_RJ02_20260307.xlsx from SharePoint — 23 line-item activities across 8 work zones, HR roster with 142 workers, and equipment tracker with 28 asset entries.",
      thinking: "Cross-referencing DPR entries against the schema for completeness. Checking that each activity has progress %, manpower, and equipment fields. Comparing headcount to roster and flagging maintenance-overdue assets.",
      doing: "Validating all 23 activities against the DPR schema. Reconciling manpower logs with HR roster. Flagging 2 equipment units whose last-service date exceeds the 30-day threshold.",
    },
    bullets: [
      { text: "Processed 23 activities from daily progress report", reasoning: "Parsed the structured Excel file (DPR_RJ02_20260307.xlsx) containing 23 rows of activity data. Each row was validated for mandatory fields: Activity ID, Description, Planned %, Actual %, Manpower Count, Equipment Used, and Remarks. All 23 entries passed schema validation; however, 5 activities from the P6 baseline had no corresponding DPR entry, suggesting they may have been skipped or not yet started." },
      { text: "Validated manpower: 142 workers logged across 8 work zones", reasoning: "Cross-referenced the DPR manpower section against the HR_Roster_Mar2026.csv file. Total headcount of 142 is 12% below the planned 162 workers. Breakdown: Electrical team fully staffed (38/38), Mechanical team at 90% (27/30), but Civil team significantly understaffed at 75% (24/32). The civil team shortage is concentrated in Zone 3 and Zone 5 where foundation pours are scheduled this week." },
      { text: "Equipment utilization: 28 units tracked, 2 units flagged for maintenance", reasoning: "Scanned the Equipment_Tracker_v4.xlsx against the asset management system's maintenance schedule. Crane #CR-07 was last serviced 45 days ago (limit: 30 days) — this is a safety compliance risk. Excavator #EX-12 has logged 520 operating hours since last service (limit: 500 hours). Both units require immediate maintenance intervention. Overall fleet utilization is 78% against an 85% target, primarily due to idle time on 3 concrete mixers waiting for material delivery." },
    ], integrations: ["SharePoint", "Google Drive", "Excel"] },
  { id: 2, name: "Schedule Reconciliation", subtitle: "Maps DPR actuals to P6 baseline, detects drift", icon: CalendarMonthIcon, time: "3.8s", confidence: 91,
    agentActivity: {
      seeing: "Loading Primavera P6 baseline (Rev 14) with 847 activities and mapping today's 23 DPR actuals against corresponding WBS elements. Also loading milestone tracker (42 milestones) and critical path export (156 CP activities).",
      thinking: "Comparing planned vs. actual progress for each activity. Computing schedule variance (SV) and detecting drift patterns. The module installation critical path is of highest concern — pace indicates 6-day overshoot. Float erosion from 8 to 2 days signals increasing risk.",
      doing: "Updating progress percentages for 23 activities in the reconciliation engine. Recalculating critical path float. Generating drift alerts for 3 activities exceeding the 15% variance threshold.",
    },
    bullets: [
      { text: "Baseline: Module installation typically completes in 18 days", reasoning: "Historical analysis of 14 prior module installation campaigns across RJ-01, GJ-01, and TN-01 shows a median completion time of 18 days for comparable scope (800-1000 modules per block). The P6 baseline Rev 14 allocates 18 days for Block 3 module installation (Activity MOD-INST-B3), which aligns with the historical benchmark. This baseline was approved by the PMO on Feb 15, 2026." },
      { text: "Current pace shows 24-day completion — 6 days behind schedule", isRisk: true, reasoning: "At the current installation rate of 847 modules in 14 days (60.5 modules/day), the projected completion for the 1,200-module Block 3 scope is 19.8 days of actual work. However, accounting for the 3 rain days lost and 2 days of reduced crew availability, the effective pace yields a 24-day completion timeline. This represents a 33% schedule overrun. The drift accelerated in the last 5 days — daily installation rate dropped from 72 modules/day to 54 modules/day, correlating with the civil team understaffing identified in Step 1." },
      { text: "Identified 3 activities with schedule drift > 15%", reasoning: "Three specific activities exceed the 15% drift threshold: (1) MOD-INST-B3 at 33% drift — module installation in Block 3 due to labor and weather; (2) MOD-INST-B4 at 22% drift — cascading delay from Block 3 dependencies; (3) INV-CIVIL-B3 at 18% drift — inverter room foundation delayed because the civil team was redeployed to cover Block 3 shortfall. Together, these three activities consume 62% of the remaining critical path float." },
    ], integrations: ["Oracle P6", "SAP ERP"] },
  { id: 3, name: "Variance Analysis", subtitle: "Computes SPI, CPI and cost variances across work packages", icon: ShowChartIcon, time: "2.6s", confidence: 89,
    agentActivity: {
      seeing: "Pulling earned value data from Power BI — planned value (PV), earned value (EV), and actual cost (AC) across all active work packages. Also loading Snowflake cost tables for material procurement and labor billing.",
      thinking: "Computing SPI = EV/PV and CPI = EV/AC for each work package. SPI of 0.91 means we're earning 91% of planned value per time unit — below the 1.0 target. The ₹89.2 Cr variance is driven primarily by transformer procurement cost overruns and expedited shipping fees.",
      doing: "Generating variance breakdown by work package and cost category. Flagging critical path activities with productivity decline. Producing trend charts showing SPI trajectory over last 4 reporting periods.",
    },
    bullets: [
      { text: "SPI below target: 0.91 (target: 1.0)", reasoning: "Schedule Performance Index (SPI) = EV / PV = ₹312.5 Cr / ₹343.4 Cr = 0.91. This means for every ₹1 of planned work, only ₹0.91 worth of work has been completed. The SPI has been declining over the last 4 periods: 0.97 → 0.95 → 0.93 → 0.91, indicating an accelerating schedule slippage. The primary contributors are module installation (SPI 0.78) and inverter civil works (SPI 0.82), while cable laying (SPI 1.04) is slightly ahead." },
      { text: "CPI analysis: ₹89.2 Cr variance from planned spend", reasoning: "Cost Performance Index (CPI) = EV / AC = ₹312.5 Cr / ₹401.7 Cr = 0.78. The ₹89.2 Cr unfavorable variance breaks down as: Transformer procurement ₹42.3 Cr over budget (global supply chain delays forced spot purchasing at 18% premium), expedited shipping for switchgear ₹18.7 Cr, labor overtime for schedule recovery attempts ₹15.8 Cr, and material wastage ₹12.4 Cr (higher-than-expected module breakage during monsoon handling)." },
      { text: "Critical path activities showing 22% productivity decline", isRisk: true, reasoning: "Analyzing the last 14 days of earned value data for the 8 critical path activities, the composite productivity rate has dropped from 4.2 units/day to 3.28 units/day — a 22% decline. Root cause breakdown: 40% attributable to weather disruptions (3 monsoon days), 35% to civil team understaffing (per Step 1 findings), and 25% to equipment downtime (2 cranes pending maintenance). If the productivity decline is not reversed within the next 7 days, the project completion date will slip by an additional 8-10 days beyond the current forecast." },
    ], integrations: ["Power BI", "Snowflake"] },
  { id: 4, name: "Risk & Delay Detection", subtitle: "AI pattern matching for delay triggers and risk cascades", icon: WarningAmberIcon, time: "4.2s", confidence: 87,
    agentActivity: {
      seeing: "Scanning historical delay patterns from 47 completed renewable projects in the Adani portfolio. Loading AccuWeather 14-day forecast for the project region. Pulling resource allocation data from Databricks ML feature store.",
      thinking: "The inverter installation delay pattern matches a signature seen in 3 prior projects (GJ-01 Phase 2, RJ-01 Block 7, TN-01 Block 2) where civil work delays cascaded into electrical commissioning. Weather model shows 78% probability of additional heavy rain. Resource constraint at 78% compounds both risks.",
      doing: "Running cascade risk simulation using Monte Carlo with 10,000 iterations. Computing probability-weighted delay impact for each risk factor. Generating risk heat map and alerting on high/critical thresholds.",
    },
    bullets: [
      { text: "High-risk pattern: Inverter installation delays affecting grid connection", isRisk: true, reasoning: "Pattern matching engine identified a delay signature with 89% similarity to 3 historical cases: (1) GJ-01 Phase 2 (2024) — inverter civil delay caused 18-day grid connection slip, (2) RJ-01 Block 7 (2024) — similar cascade caused 14-day slip, (3) TN-01 Block 2 (2025) — 21-day slip with ₹12 Cr cost impact. In the current project, INV-CIVIL-B3 is 18% behind schedule (Step 2), and the grid connection milestone (Apr 15) has only 2 days of remaining float. Monte Carlo simulation (10,000 iterations) shows 73% probability of grid connection delay if no intervention is taken." },
      { text: "Weather impact: 3 days lost to monsoon in last 14 days", reasoning: "AccuWeather historical data confirms 3 workdays lost to heavy rainfall (>50mm) on Mar 2, Mar 4, and Mar 6. The 14-day forecast shows a 78% probability of another 2-3 heavy rain days in the coming week, with a tropical depression forming over the Bay of Bengal. Adjusted for weather probability, the expected additional weather-related delay is 1.8 working days. Combined with the existing 6-day schedule drift, this creates a compound risk of 7.8 days total delay. Historical monsoon impact analysis for this region shows an average of 5.2 lost workdays per month during the March-June period." },
      { text: "Resource constraint: Civil work team at 78% capacity", isRisk: true, reasoning: "The civil work team has 24 of 32 planned workers (75% staffing, but effectively 78% capacity due to overtime). Root cause analysis: The labor contractor (Rathi Construction) is facing a regional labor shortage due to concurrent highway projects in the area offering higher daily wages (₹850/day vs. ₹720/day at our site). Cascade impact analysis: Civil team constraints directly affect foundation pours for Block 4 (scheduled to start Mar 10), which feeds into the module installation critical path. Each day of civil delay adds 1.3 days to the overall project timeline due to curing time dependencies. Risk mitigation requires either wage adjustment (+18%) or engaging a backup contractor (3-day mobilization time)." },
    ], integrations: ["AccuWeather", "Databricks"] },
  { id: 5, name: "What-If Scenario Generation", subtitle: "Generates recovery scenarios with cost-benefit trade-offs", icon: ShuffleIcon, time: "5.1s", confidence: 85,
    agentActivity: {
      seeing: "Loading resource pool availability from HR system, vendor rate cards from procurement database, and historical recovery outcomes from 12 similar schedule interventions across the Adani portfolio.",
      thinking: "Evaluating 3 primary recovery strategies against the constraints: budget remaining (₹148 Cr), available labor pool (regional market), equipment availability, and quality compliance requirements. The hybrid approach scores highest on the multi-criteria decision matrix (cost-effectiveness × schedule recovery × risk).",
      doing: "Running optimization model with 3 scenario branches. Computing cost-benefit ratio, schedule recovery trajectory, and residual risk score for each. Generating recommendation with confidence intervals.",
    },
    bullets: [
      { text: "Scenario A: Add 2 crews → 12-day schedule recovery (Cost: ₹8.5 Cr)", reasoning: "Modeled the addition of 2 full installation crews (16 workers each, 32 total) from the standby labor pool at RJ-01 (which completed Block 9 last week). Ramp-up time: 3 days for mobilization and safety induction. Sustained productivity gain: +42 modules/day. Cost breakdown: Labor mobilization ₹2.1 Cr, accommodation & transport ₹1.8 Cr, overtime premium ₹2.4 Cr, supervision & tools ₹2.2 Cr. Recovery trajectory: 4 days to reach full productivity, then 12 calendar days to recover the 6-day schedule drift (net 8-day acceleration). Confidence: 82%. Risk: Moderate — dependent on RJ-01 crew availability and no additional weather disruptions." },
      { text: "Scenario B: Fast-track critical path → 8-day recovery (Risk: Quality)", reasoning: "This scenario compresses the critical path by overlapping activities that are normally sequential: (1) Starting Block 4 module installation before Block 3 is 100% complete (80% threshold instead of 95%), (2) Parallel commissioning of completed strings while installation continues, (3) Eliminating 2 days of buffer between civil completion and module mounting. Recovery: 8 calendar days. Cost: ₹3.2 Cr (additional QC inspectors, night-shift lighting, parallel testing equipment). Risk: HIGH — reduced quality gate compliance. Historical data shows fast-tracking increases rework rate by 15-22%, and 3 of 5 past fast-track attempts resulted in commissioning punch-list items that added 4-6 days back." },
      { text: "Recommended: Hybrid approach with phased resource augmentation", reasoning: "The optimization model recommends a hybrid of Scenario A (partial) + targeted fast-tracking: Phase 1 (Days 1-3): Mobilize 1 additional crew from RJ-01 (16 workers) for ₹4.2 Cr, and begin parallel string testing on completed Block 2. Phase 2 (Days 4-10): Assess weather window — if favorable, authorize weekend overtime for existing crews (+₹1.8 Cr). Phase 3 (Days 10-15): Evaluate progress — if recovery is tracking, avoid further fast-tracking. Total cost: ₹6.0 Cr (29% less than Scenario A alone). Expected recovery: 10-12 days. Confidence: 78%. This approach balances cost, schedule, and quality risk while maintaining flexibility to escalate if conditions worsen." },
    ], integrations: ["MATLAB", "Databricks ML"] },
  { id: 6, name: "P6 Schedule Update", subtitle: "Pushes reconciled actuals and forecasts back to Primavera P6", icon: SyncIcon, time: "1.9s", confidence: 96,
    agentActivity: {
      seeing: "Reading the reconciled progress data from Steps 1-5 — 23 updated activity records, 2 new critical path activities, and the revised completion forecast. Also loading the current P6 project file (Rev 14) for update.",
      thinking: "Preparing the update payload: progress percentages, actual start/finish dates, remaining durations, and resource assignments. The critical path recalculation will shift 2 activities (CABLE-TEST-B3 and GRID-CONNECT-B3) onto the critical path due to the reduced float.",
      doing: "Writing 23 activity progress updates to Oracle P6 via API. Triggering critical path recalculation. Publishing updated Gantt chart and milestone dashboard. Logging all changes with audit trail.",
    },
    bullets: [
      { text: "Updated 23 activity progress records in Primavera P6", reasoning: "Pushed the following updates via Oracle P6 REST API (batch update mode): 23 activity actual progress percentages (from DPR), 8 resource assignment updates (reflecting actual vs. planned manpower), 3 constraint date modifications (weather delay adjustments), and 2 logic relationship updates (predecessor lag adjustments for curing time). All updates were committed in a single transaction with rollback capability. Audit log entry created: P6_UPDATE_20260307_RJ02_v15." },
      { text: "Recalculated critical path: 2 new activities on critical path", reasoning: "After updating progress, the P6 scheduling engine recalculated the critical path using CPM (Critical Path Method). Two activities that previously had 3-5 days of float have moved onto the critical path: (1) CABLE-TEST-B3 (cable testing Block 3) — float reduced from 5 days to 0 due to the module installation delay pushing its early start forward; (2) GRID-CONNECT-B3 (grid connection Block 3) — float reduced from 3 days to 0 as the cascading delay consumed all remaining buffer. The total number of critical path activities increased from 12 to 14." },
      { text: "Project completion forecast: Mar 15, 2025 (10 days delay)", reasoning: "The P6 resource-loaded schedule now projects a completion date of March 15, 2025 — 10 calendar days beyond the baseline target of March 5. This forecast assumes: (1) No further weather disruptions, (2) Current resource levels maintained, (3) No additional scope changes. If the recommended hybrid recovery plan from Step 5 is approved and executed, the forecast improves to March 7-9 (2-4 days delay). The 10-day delay triggers a contractual penalty clause review — the EPC contract allows 5 grace days before liquidated damages of ₹15 Lakh/day apply." },
    ], integrations: ["Oracle P6", "Jira"] },
  { id: 7, name: "Notification & Workflow", subtitle: "Routes alerts to stakeholders and triggers review workflows", icon: NotificationsActiveIcon, time: "1.1s", confidence: 98,
    agentActivity: {
      seeing: "Loading the stakeholder matrix and escalation policy from the project governance framework. Checking alert thresholds: schedule drift >15% triggers PM alert, risk score >70 triggers PMO escalation, cost variance >10% triggers CFO notification.",
      thinking: "The schedule drift (33% on MOD-INST-B3) and risk score (82) both exceed critical thresholds. This requires multi-level notification: immediate PM alert, PMO escalation, and CXO weekly digest flagging. Resource allocation review meeting should be auto-triggered per the governance protocol.",
      doing: "Dispatching 3 targeted alerts via Slack and Teams. Updating the PMO Dashboard with real-time risk metrics. Creating a calendar invite for the resource allocation review meeting with pre-populated agenda.",
    },
    bullets: [
      { text: "Alert sent to Project Manager: Schedule intervention required", reasoning: "Generated high-priority alert (ALT-RJ02-0307-01) and dispatched to Project Manager Kavitha Raman via: (1) Slack DM with structured alert card — includes risk score, affected activities, and recommended actions; (2) Microsoft Teams notification in the #rj02-critical channel; (3) Email with one-click approval links for the recommended recovery plan. Alert acknowledgment SLA: 2 hours. If unacknowledged, auto-escalation to PMO Director Arjun Desai at the 2-hour mark." },
      { text: "PMO Dashboard updated with latest risk metrics", reasoning: "Published the following updates to the real-time PMO Dashboard (Power BI Embedded): (1) Project risk score updated from 65 to 82 (moved from 'At Risk' to 'Critical' zone); (2) SPI trend chart updated with latest 0.91 data point; (3) Critical path visualization refreshed with 14 activities highlighted; (4) Weather risk overlay updated with the 14-day forecast probability map; (5) Resource utilization heatmap refreshed showing the civil team gap. Dashboard cache invalidated to ensure all stakeholders see current data within 30 seconds." },
      { text: "Workflow triggered: Resource allocation review meeting", reasoning: "Auto-created a meeting invitation per the governance protocol (GOV-PROC-007: Critical Schedule Intervention). Meeting details: Date — Mar 8, 2026, 9:00 AM IST. Attendees — PM (Kavitha Raman), PMO Director (Arjun Desai), Construction Head (Raj Malhotra), Labor Contractor Rep (Rathi Construction). Agenda pre-populated: (1) Review schedule drift root causes, (2) Evaluate hybrid recovery plan from Auto-PMAG, (3) Approve/modify resource augmentation, (4) Set daily monitoring cadence. The meeting invite includes a link to the full Auto-PMAG report and the What-If Scenario comparison." },
    ], integrations: ["Slack", "Teams"] },
  { id: 8, name: "Report Generation", subtitle: "Compiles executive summaries and detailed variance reports", icon: DescriptionIcon, time: "3.4s", confidence: 94,
    agentActivity: {
      seeing: "Aggregating outputs from all 7 preceding pipeline steps — DPR validation results, schedule reconciliation data, variance metrics, risk assessments, scenario analyses, P6 updates, and notification logs.",
      thinking: "Structuring the report into 3 tiers: (1) Executive summary for CXO — 1-page dashboard with RAG status and key decisions needed, (2) PMO-level report with detailed metrics and trend analysis, (3) Site-level technical report with activity-by-activity breakdown and action items.",
      doing: "Generating 3 report variants using the template engine. Extracting 5 high-priority action items with owners and deadlines. Publishing to Google Docs and Confluence with version control and access permissions.",
    },
    bullets: [
      { text: "Executive summary generated for CXO dashboard", reasoning: "Compiled a 1-page executive summary (CXO_ExecSum_RJ02_20260307.pdf) with the following sections: (1) Project Health RAG — RED status with key metric callouts (SPI 0.91, CPI 0.78, Risk Score 82); (2) Critical Decision Required — approval needed for ₹6.0 Cr hybrid recovery plan; (3) Financial Impact Summary — ₹89.2 Cr cost variance, ₹15 Lakh/day penalty risk starting Mar 10; (4) Recovery Options Comparison — side-by-side of 3 scenarios with recommendation highlighted; (5) Next 7-Day Outlook — weather risk, resource mobilization timeline, expected progress. Report auto-published to the CXO Dashboard tile and flagged in the daily digest email." },
      { text: "Detailed variance report: 12 pages with root cause analysis", reasoning: "Generated the full variance report (VAR_RPT_RJ02_20260307.pdf, 12 pages) containing: (1) Schedule Variance Detail — activity-level SV and drift analysis for all 23 DPR activities; (2) Cost Variance Breakdown — waterfall chart showing ₹89.2 Cr variance decomposed by cost category; (3) Root Cause Analysis — fishbone diagram linking 6 delay drivers to their upstream causes; (4) Critical Path Analysis — Gantt excerpt with 14 CP activities highlighted; (5) Resource Analysis — manpower and equipment utilization charts; (6) Weather Impact Assessment — precipitation data overlay on productivity chart; (7) Recovery Plan Detail — Hybrid scenario implementation roadmap." },
      { text: "Action items extracted: 5 high-priority tasks identified", reasoning: "Extracted and assigned 5 action items from the analysis: (1) URGENT — Approve hybrid recovery plan (₹6.0 Cr) → Owner: PMO Director, Deadline: Mar 8 EOD; (2) URGENT — Mobilize 1 crew from RJ-01 → Owner: Construction Head, Deadline: Mar 9; (3) HIGH — Schedule crane maintenance for CR-07 → Owner: Site Engineer, Deadline: Mar 8; (4) HIGH — Negotiate wage adjustment with Rathi Construction → Owner: Procurement Head, Deadline: Mar 10; (5) MEDIUM — Update baseline schedule Rev 15 with approved changes → Owner: Planner Lead, Deadline: Mar 12. All action items published to Jira with auto-tracking enabled." },
    ], integrations: ["Google Docs", "Confluence"] },
];

/* ─── Persona schedule ─── */
export const PERSONA_SCHEDULE: Record<string, { frequency: string; lastRun: string; nextRun: string }> = {
  cxo:     { frequency: "Monthly",     lastRun: "Mar 1 · 11:30 PM",  nextRun: "Apr 1 · 11:30 PM" },
  planner: { frequency: "Daily (EOD)", lastRun: "Mar 7 · 11:30 PM",  nextRun: "Mar 8 · 11:30 PM" },
  pmo:     { frequency: "Daily (EOD)", lastRun: "Mar 7 · 11:30 PM",  nextRun: "Mar 8 · 11:30 PM" },
  manager: { frequency: "Weekly",      lastRun: "Mar 3 · 06:00 AM",  nextRun: "Mar 10 · 06:00 AM" },
};

/* ─── Rich detail data per step for the dialog ─── */
export const STEP_DETAIL_DATA: Record<number, StepDetailData> = {
  1: {
    analysisSummary: "Ingested and validated Daily Progress Report (DPR) dated Mar 7, 2026 for Rajasthan Phase-II (RJ-02). Parsed 23 line-item activities across 8 work zones, cross-referenced manpower logs against HR roster, and validated equipment utilization entries against asset management system.",
    dataSourcesAnalyzed: [
      { name: "DPR_RJ02_20260307.xlsx", records: 23, type: "Activity Log" },
      { name: "HR_Roster_Mar2026.csv", records: 142, type: "Manpower Records" },
      { name: "Equipment_Tracker_v4.xlsx", records: 28, type: "Asset Records" },
      { name: "Material_Receipt_Log.xlsx", records: 56, type: "Material Entries" },
    ],
    detailedFindings: [
      { category: "Activity Progress", items: [
        { text: "23 of 28 planned activities reported — 5 activities have no progress entry", severity: "warning" },
        { text: "Module mounting: 847 modules installed (target: 900), 94.1% achievement" },
        { text: "Cable laying: 2.4 km completed, cumulative 18.7 km of 22 km scope" },
        { text: "Inverter room civil work: Foundation pour completed for Bay 3 & 4" },
      ]},
      { category: "Manpower Analysis", items: [
        { text: "142 workers logged across 8 work zones — 12% below planned 162 headcount", severity: "warning" },
        { text: "Electrical team fully staffed (38/38), Civil team understaffed (24/32)", severity: "warning" },
        { text: "Average overtime: 1.8 hrs/worker — within acceptable limits" },
      ]},
      { category: "Equipment Utilization", items: [
        { text: "28 units tracked — 2 cranes flagged for scheduled maintenance overdue", severity: "critical" },
        { text: "Crane #CR-07 last serviced 45 days ago (limit: 30 days)", severity: "critical" },
        { text: "Overall equipment utilization: 78% (target: 85%)" },
      ]},
    ],
    risksIdentified: [
      { risk: "5 activities with no DPR entry — possible unreported delays", severity: "medium", alertTriggered: false },
      { risk: "Crane #CR-07 maintenance overdue by 15 days — safety compliance risk", severity: "critical", alertTriggered: false },
      { risk: "Civil team understaffing (75% capacity) may delay foundation work", severity: "high", alertTriggered: false },
    ],
    files: [
      { name: "DPR_RJ02_20260307.xlsx", type: "xlsx", size: "2.4 MB", url: "#" },
      { name: "DPR_Validation_Report.pdf", type: "pdf", size: "1.1 MB", url: "#" },
      { name: "Manpower_Analysis_Mar7.csv", type: "csv", size: "340 KB", url: "#" },
      { name: "Equipment_Status_Report.xlsx", type: "xlsx", size: "890 KB", url: "#" },
    ],
  },
  2: {
    analysisSummary: "Mapped DPR actuals against Primavera P6 baseline schedule (Rev 14). Detected 6-day schedule drift on module installation critical path, with 3 activities exceeding 15% variance threshold. Baseline-to-actual reconciliation completed across 23 active work packages.",
    dataSourcesAnalyzed: [
      { name: "P6_Baseline_Rev14.xer", records: 847, type: "Schedule Activities" },
      { name: "DPR_Actuals_Mar7.xlsx", records: 23, type: "Progress Updates" },
      { name: "Milestone_Tracker.xlsx", records: 42, type: "Milestone Records" },
      { name: "Critical_Path_Export.csv", records: 156, type: "CP Activities" },
    ],
    detailedFindings: [
      { category: "Schedule Performance", items: [
        { text: "Module installation: 18-day baseline vs 24-day actual pace — 6 days behind", severity: "critical" },
        { text: "Cable laying on track: 14-day baseline vs 13.5-day actual — slightly ahead" },
        { text: "Inverter commissioning: Not yet started, baseline start was Mar 5", severity: "warning" },
      ]},
      { category: "Critical Path Impact", items: [
        { text: "3 activities on critical path showing drift > 15%: MOD-INST-B3, MOD-INST-B4, INV-CIVIL-B3", severity: "critical" },
        { text: "Critical path float reduced from 8 days to 2 days over last 2 weeks", severity: "warning" },
        { text: "Grid connection milestone (Apr 15) at risk if current pace continues", severity: "critical" },
      ]},
      { category: "Baseline Comparison", items: [
        { text: "Overall physical progress: 61% actual vs 68% planned — 7% gap" },
        { text: "Earned Value: ₹1,842 Cr against planned ₹1,962 Cr" },
      ]},
    ],
    risksIdentified: [
      { risk: "Module installation 6 days behind — cascading delay to string testing", severity: "critical", alertTriggered: true, alertSentTo: "Project Manager, CXO Dashboard" },
      { risk: "Inverter commissioning not started (2 days past baseline start)", severity: "high", alertTriggered: true, alertSentTo: "Electrical Lead, Planner" },
      { risk: "Critical path float at 2 days — any further slip triggers overall delay", severity: "high", alertTriggered: true, alertSentTo: "PMO, Project Director" },
    ],
    files: [
      { name: "Schedule_Reconciliation_Mar7.xlsx", type: "xlsx", size: "3.2 MB", url: "#" },
      { name: "Critical_Path_Analysis.pdf", type: "pdf", size: "2.8 MB", url: "#" },
      { name: "Baseline_vs_Actual_Export.csv", type: "csv", size: "1.5 MB", url: "#" },
      { name: "P6_Update_Payload.xer", type: "xlsx", size: "4.1 MB", url: "#" },
    ],
  },
  3: {
    analysisSummary: "Computed Schedule Performance Index (SPI), Cost Performance Index (CPI), and earned value metrics across all active work packages. Identified ₹89.2 Cr cost variance with 22% productivity decline in critical path activities. Variance analysis covers 847 activities across 3 project sites.",
    dataSourcesAnalyzed: [
      { name: "Cost_Ledger_Mar2026.xlsx", records: 1240, type: "Cost Entries" },
      { name: "EV_Calculations_v3.xlsx", records: 847, type: "EV Records" },
      { name: "Budget_Baseline_Rev8.xlsx", records: 156, type: "Budget Lines" },
      { name: "Productivity_Tracker.csv", records: 312, type: "Productivity Logs" },
    ],
    detailedFindings: [
      { category: "Cost Performance", items: [
        { text: "CPI: 0.96 — ₹89.2 Cr cost overrun against planned spend of ₹2,050 Cr", severity: "warning" },
        { text: "Major overrun in civil works: ₹42 Cr (cement price escalation + rework)", severity: "critical" },
        { text: "Electrical works under budget by ₹12 Cr due to favorable cable procurement" },
      ]},
      { category: "Schedule Performance", items: [
        { text: "SPI: 0.91 — earning value at 91% of planned rate", severity: "warning" },
        { text: "Productivity decline: 22% on critical path activities (module installation)", severity: "critical" },
        { text: "Non-critical activities SPI: 1.04 — performing above baseline" },
      ]},
      { category: "Variance Breakdown", items: [
        { text: "Material cost variance: +₹38 Cr (steel & cement price escalation)" },
        { text: "Labor cost variance: +₹22 Cr (overtime + additional crew mobilization)" },
        { text: "Equipment cost variance: +₹29 Cr (crane rental extension + maintenance)" },
      ]},
    ],
    risksIdentified: [
      { risk: "Cement price escalation (18% above estimate) driving civil cost overrun", severity: "high", alertTriggered: true, alertSentTo: "Procurement Head, Finance" },
      { risk: "22% productivity decline indicates systemic issue — not weather alone", severity: "critical", alertTriggered: true, alertSentTo: "Project Director, PMO" },
      { risk: "If trend continues, EAC will exceed BAC by ₹142 Cr at completion", severity: "high", alertTriggered: true, alertSentTo: "CXO Dashboard, Finance" },
    ],
    files: [
      { name: "Variance_Analysis_Mar2026.xlsx", type: "xlsx", size: "4.5 MB", url: "#" },
      { name: "EV_Dashboard_Export.pdf", type: "pdf", size: "3.2 MB", url: "#" },
      { name: "Cost_Breakdown_Detail.csv", type: "csv", size: "2.1 MB", url: "#" },
      { name: "SPI_CPI_Trends.pptx", type: "pptx", size: "5.8 MB", url: "#" },
    ],
  },
  4: {
    analysisSummary: "AI pattern-matching engine analyzed 14 days of operational data, weather feeds, resource logs, and historical delay patterns. Identified 3 high-confidence risk triggers: inverter installation delay cascade, monsoon weather impact, and resource capacity constraint. Cross-referenced with 247 historical delay patterns from similar solar EPC projects.",
    dataSourcesAnalyzed: [
      { name: "Historical_Delays_DB.csv", records: 247, type: "Delay Patterns" },
      { name: "Weather_Feed_14d.json", records: 336, type: "Hourly Weather" },
      { name: "Resource_Capacity.xlsx", records: 89, type: "Resource Records" },
      { name: "Delay_Register_v6.xlsx", records: 34, type: "Active Delays" },
      { name: "Vendor_Performance.xlsx", records: 18, type: "Vendor Scores" },
    ],
    detailedFindings: [
      { category: "Delay Pattern Analysis", items: [
        { text: "Inverter installation delay matches Pattern #47: 'Equipment delivery cascade' with 87% confidence", severity: "critical" },
        { text: "Similar pattern in GJ-01 project (2024) led to 22-day overall delay" },
        { text: "Root cause: Transformer delivery delayed by 18 days, blocking inverter bay energization" },
      ]},
      { category: "Weather Impact Assessment", items: [
        { text: "3 working days lost to monsoon in last 14 days (Mar 2, 4, 6)", severity: "warning" },
        { text: "Forecast: 2 more rain days expected in next 7 days (60% probability)" },
        { text: "Cumulative weather impact this quarter: 8 days — 3 days above seasonal average" },
      ]},
      { category: "Resource & Capacity", items: [
        { text: "Civil work team at 78% capacity — 8 workers short of requirement", severity: "warning" },
        { text: "Electrical team: Specialized cable jointers unavailable until Mar 15", severity: "warning" },
        { text: "Crane availability: 2 of 6 cranes under maintenance, limiting lift operations" },
      ]},
    ],
    risksIdentified: [
      { risk: "Inverter installation delays will cascade to grid connection (18-day potential impact)", severity: "critical", alertTriggered: true, alertSentTo: "Project Director, Grid Connection Team, CXO" },
      { risk: "Monsoon forecast: 2 additional days expected — schedule buffer exhausted", severity: "medium", alertTriggered: true, alertSentTo: "Site Manager, Planner" },
      { risk: "Civil crew at 78% — foundation work for Bay 5 & 6 will slip without augmentation", severity: "high", alertTriggered: true, alertSentTo: "Resource Manager, HR" },
      { risk: "Vendor delay on transformer delivery — procurement escalation needed", severity: "critical", alertTriggered: true, alertSentTo: "Procurement Head, Vendor Manager" },
    ],
    files: [
      { name: "Risk_Assessment_Mar2026.pdf", type: "pdf", size: "6.2 MB", url: "#" },
      { name: "Weather_Impact_Analysis.xlsx", type: "xlsx", size: "1.8 MB", url: "#" },
      { name: "Delay_Pattern_Matching.csv", type: "csv", size: "950 KB", url: "#" },
      { name: "Resource_Gap_Analysis.xlsx", type: "xlsx", size: "2.3 MB", url: "#" },
      { name: "Risk_Register_Updated.xlsx", type: "xlsx", size: "3.4 MB", url: "#" },
    ],
  },
  5: {
    analysisSummary: "Generated 3 recovery scenarios using Monte Carlo simulation (10,000 iterations) and resource optimization algorithms. Each scenario evaluated for schedule recovery, cost impact, quality risk, and implementation feasibility. Recommended hybrid approach with phased resource augmentation offers best risk-adjusted ROI.",
    dataSourcesAnalyzed: [
      { name: "Monte_Carlo_Model_v3.xlsx", records: 10000, type: "Simulation Runs" },
      { name: "Resource_Pool_Database.xlsx", records: 245, type: "Available Resources" },
      { name: "Cost_Rate_Matrix.xlsx", records: 89, type: "Rate Cards" },
      { name: "Schedule_What_If_Base.xer", records: 847, type: "Schedule Model" },
    ],
    detailedFindings: [
      { category: "Scenario A: Crew Augmentation", items: [
        { text: "Add 2 additional installation crews (16 workers each) for 45 days" },
        { text: "Schedule recovery: 12 days — brings project back to within 2 days of baseline" },
        { text: "Cost: ₹8.5 Cr (labor + accommodation + equipment rental)" },
        { text: "Risk: Moderate — new crews need 5-day ramp-up period" },
      ]},
      { category: "Scenario B: Fast-Track Critical Path", items: [
        { text: "Overlap module installation with string testing (normally sequential)" },
        { text: "Schedule recovery: 8 days — partial recovery only", severity: "warning" },
        { text: "Cost: ₹3.2 Cr (additional QC staff + rework contingency)" },
        { text: "Risk: High — quality concerns with parallel activities", severity: "warning" },
      ]},
      { category: "Scenario C: Hybrid (Recommended)", items: [
        { text: "Phase 1 (Week 1-2): Add 1 crew + extend work hours to 10-hr shifts" },
        { text: "Phase 2 (Week 3-6): Add 2nd crew based on Phase 1 performance" },
        { text: "Schedule recovery: 10 days — 83% confidence of baseline recovery" },
        { text: "Cost: ₹6.8 Cr — 20% less than Scenario A with comparable recovery" },
      ]},
    ],
    risksIdentified: [
      { risk: "Fast-track option (B) has 35% probability of rework — not recommended standalone", severity: "high", alertTriggered: false },
      { risk: "Crew augmentation requires 2-week lead time for mobilization", severity: "medium", alertTriggered: false },
      { risk: "Budget impact of recommended scenario needs CFO approval (>₹5 Cr threshold)", severity: "medium", alertTriggered: false },
    ],
    files: [
      { name: "Scenario_Analysis_Report.pdf", type: "pdf", size: "8.4 MB", url: "#" },
      { name: "Monte_Carlo_Results.xlsx", type: "xlsx", size: "12.1 MB", url: "#" },
      { name: "Cost_Benefit_Comparison.pptx", type: "pptx", size: "4.6 MB", url: "#" },
      { name: "Resource_Mobilization_Plan.xlsx", type: "xlsx", size: "2.8 MB", url: "#" },
    ],
  },
  6: {
    analysisSummary: "Pushed reconciled actuals, recalculated forecasts, and updated resource assignments back to Primavera P6 (Production environment). Updated 23 activity progress records, recalculated critical path, and generated new project completion forecast. All changes logged with audit trail.",
    dataSourcesAnalyzed: [
      { name: "P6_Production_Snapshot.xer", records: 847, type: "Current Schedule" },
      { name: "Reconciled_Actuals.xlsx", records: 23, type: "Progress Updates" },
      { name: "Resource_Assignments.xlsx", records: 156, type: "Assignments" },
      { name: "P6_API_Response_Log.json", records: 23, type: "API Responses" },
    ],
    detailedFindings: [
      { category: "Schedule Updates", items: [
        { text: "23 activity progress records successfully updated in P6" },
        { text: "Critical path recalculated: 2 new activities added (INV-COMM-B3, GRID-PREP)" },
        { text: "Project completion forecast updated: Mar 15, 2025 → Mar 25, 2025 (10-day delay)" },
        { text: "Resource leveling applied — no over-allocations detected" },
      ]},
      { category: "Forecast Changes", items: [
        { text: "Completion date moved from Mar 15 to Mar 25 (+10 days)", severity: "warning" },
        { text: "Grid connection milestone: Apr 15 → Apr 22 (+7 days)", severity: "warning" },
        { text: "Commercial operation date (COD) still within contractual deadline (Apr 30)" },
      ]},
      { category: "Audit Trail", items: [
        { text: "All 23 updates logged with timestamp, source (PMAG Auto), and approval status" },
        { text: "P6 baseline version preserved as Rev 14.1 for comparison" },
        { text: "Change notification sent to 4 stakeholders" },
      ]},
    ],
    risksIdentified: [
      { risk: "Completion forecast now 10 days behind baseline — management attention needed", severity: "high", alertTriggered: true, alertSentTo: "Project Director, PMO Head" },
      { risk: "Grid connection date slip may affect PPA penalty clause (Apr 30 deadline)", severity: "critical", alertTriggered: true, alertSentTo: "Legal, CXO, Project Director" },
    ],
    files: [
      { name: "P6_Update_Summary.pdf", type: "pdf", size: "1.4 MB", url: "#" },
      { name: "Schedule_Before_After.xlsx", type: "xlsx", size: "5.2 MB", url: "#" },
      { name: "Critical_Path_Updated.csv", type: "csv", size: "780 KB", url: "#" },
      { name: "Audit_Trail_Mar7.pdf", type: "pdf", size: "420 KB", url: "#" },
    ],
  },
  7: {
    analysisSummary: "Routed 9 alerts to respective stakeholders based on severity and persona-based routing rules. Triggered 3 automated workflows: resource allocation review, procurement escalation, and schedule recovery planning. Updated PMO dashboard with latest risk metrics and action items.",
    dataSourcesAnalyzed: [
      { name: "Alert_Rules_Engine.json", records: 47, type: "Routing Rules" },
      { name: "Stakeholder_Matrix.xlsx", records: 28, type: "Stakeholders" },
      { name: "Workflow_Templates.json", records: 12, type: "Workflow Defs" },
      { name: "Notification_Log.csv", records: 156, type: "Past Notifications" },
    ],
    detailedFindings: [
      { category: "Alerts Dispatched", items: [
        { text: "2 Critical alerts sent to CXO + Project Director (Slack, Email, SMS)" },
        { text: "4 High alerts sent to functional leads (Slack, Email)" },
        { text: "3 Medium alerts sent to respective team leads (Slack)" },
        { text: "Total notification touchpoints: 24 messages across 3 channels" },
      ]},
      { category: "Workflows Triggered", items: [
        { text: "WF-001: Resource Allocation Review — scheduled for Mar 9, 10:00 AM" },
        { text: "WF-002: Procurement Escalation — transformer vendor follow-up" },
        { text: "WF-003: Schedule Recovery Planning — CXO review meeting Mar 10" },
      ]},
      { category: "Dashboard Updates", items: [
        { text: "PMO Dashboard: 9 new risk items added, 2 existing items updated" },
        { text: "CXO Dashboard: Executive summary card refreshed with latest metrics" },
        { text: "Project Manager Dashboard: Action items queue updated (5 new items)" },
      ]},
    ],
    risksIdentified: [
      { risk: "2 critical alerts require CXO response within 24 hours", severity: "critical", alertTriggered: true, alertSentTo: "CXO (direct SMS + Email)" },
      { risk: "Resource review meeting needs confirmation from 6 stakeholders", severity: "medium", alertTriggered: true, alertSentTo: "Meeting Participants" },
    ],
    files: [
      { name: "Alert_Summary_Mar7.pdf", type: "pdf", size: "680 KB", url: "#" },
      { name: "Workflow_Status.xlsx", type: "xlsx", size: "340 KB", url: "#" },
      { name: "Stakeholder_Notification_Log.csv", type: "csv", size: "120 KB", url: "#" },
    ],
  },
  8: {
    analysisSummary: "Compiled executive summary and detailed variance reports covering all 8 pipeline steps. Generated persona-differentiated reports: CXO 2-page summary, PMO detailed 12-page analysis, Manager action-item focused brief, and Planner granular activity report. Extracted 5 high-priority action items with owners and deadlines.",
    dataSourcesAnalyzed: [
      { name: "Pipeline_Output_All_Steps.json", records: 8, type: "Step Outputs" },
      { name: "Report_Template_CXO.docx", records: 1, type: "Template" },
      { name: "Report_Template_PMO.docx", records: 1, type: "Template" },
      { name: "Historical_Reports_Archive", records: 52, type: "Past Reports" },
    ],
    detailedFindings: [
      { category: "Reports Generated", items: [
        { text: "CXO Executive Summary: 2 pages — key metrics, risks, decisions needed" },
        { text: "PMO Detailed Report: 12 pages — full variance analysis with root causes" },
        { text: "Manager Brief: 4 pages — action items, resource needs, weekly targets" },
        { text: "Planner Report: 8 pages — activity-level progress, schedule updates" },
      ]},
      { category: "Action Items Extracted", items: [
        { text: "AI-001: Approve crew augmentation (₹6.8 Cr) — Owner: CFO — Due: Mar 10", severity: "critical" },
        { text: "AI-002: Expedite transformer delivery — Owner: Procurement — Due: Mar 9" },
        { text: "AI-003: Schedule crane maintenance for CR-07 — Owner: Site Mgr — Due: Mar 8", severity: "warning" },
        { text: "AI-004: Review civil team staffing plan — Owner: HR — Due: Mar 11" },
        { text: "AI-005: Confirm CXO review meeting — Owner: PMO — Due: Mar 9" },
      ]},
      { category: "Distribution", items: [
        { text: "Reports auto-uploaded to SharePoint: /Reports/Mar2026/" },
        { text: "Email distribution: 12 recipients across 4 persona groups" },
        { text: "Confluence page updated with latest report links" },
      ]},
    ],
    risksIdentified: [
      { risk: "Action item AI-001 (crew augmentation) needs CXO approval within 48 hours to meet mobilization timeline", severity: "critical", alertTriggered: false },
      { risk: "5 action items with tight deadlines — tracking dashboard updated", severity: "medium", alertTriggered: false },
    ],
    files: [
      { name: "CXO_Executive_Summary_Mar7.pdf", type: "pdf", size: "1.2 MB", url: "#" },
      { name: "PMO_Detailed_Report_Mar7.pdf", type: "pdf", size: "8.6 MB", url: "#" },
      { name: "Manager_Brief_Mar7.pdf", type: "pdf", size: "2.1 MB", url: "#" },
      { name: "Planner_Activity_Report.xlsx", type: "xlsx", size: "4.3 MB", url: "#" },
      { name: "Action_Items_Tracker.xlsx", type: "xlsx", size: "560 KB", url: "#" },
    ],
  },
};

/* ─── Portfolio KPIs per persona ─── */
export const PORTFOLIO_KPIS: Record<string, PortfolioKPI[]> = {
  cxo: [
    { label: "Completion",    value: "61%",       icon: PieChartIcon,             trend: 4.2,  trendPeriod: "QoQ", sparkSeed: [42,46,49,51,54,58,61], lastRunInfo: "57% Last Run", hoverType: "completion", hoverData: { actual: 61, expected: 68, lastRun: 57 } },
    { label: "Budget Used",   value: "75%",       altValue: "₹1,842 Cr", icon: AccountBalanceWalletIcon, trend: -3.1, trendPeriod: "QoQ", sparkSeed: [55,60,63,67,70,73,75], lastRunInfo: "71% Last Run", altLastRun: "₹1,744 Cr Last Run", hoverType: "budget", hoverData: { used: 75, remaining: 25, total: 2456 } },
    { label: "Cost Variance", value: "₹89.2 Cr", icon: CurrencyRupeeIcon,        trend: -8,   trendPeriod: "QoQ", sparkSeed: [52,58,65,71,78,84,89], lastRunInfo: "₹82.1 Cr Last Run", hoverType: "variance", hoverData: { planned: 2050, actual: 2139, variance: 89 } },
    { label: "SPI",           value: "0.91",      icon: SpeedIcon,                trend: -6.2, trendPeriod: "MoM", sparkSeed: [97,96,95,94,93,92,91], lastRunInfo: "0.93 Last Run", hoverType: "spi", hoverData: { current: 91, target: 100, previous: 93 } },
    { label: "Active Alerts", value: "9",         icon: NotificationImportantIcon,trend: 12,   trendPeriod: "WoW", sparkSeed: [3,4,5,5,6,7,9], lastRunInfo: "", hoverType: "alerts", hoverData: { critical: 2, high: 4, medium: 3 } },
    { label: "Value at Risk", value: "₹412 Cr",  icon: SecurityIcon,             trend: 8,    trendPeriod: "QoQ", sparkSeed: [280,310,330,350,370,395,412], lastRunInfo: "₹395 Cr Last Run", hoverType: "risk", hoverData: { varValue: 412, totalPortfolio: 4800 } },
  ],
  planner: [
    { label: "Completion",    value: "58%",       icon: PieChartIcon,             trend: 3.5,  trendPeriod: "MoM", sparkSeed: [38,42,45,48,51,55,58], lastRunInfo: "55% Last Run", hoverType: "completion", hoverData: { actual: 58, expected: 64, lastRun: 55 } },
    { label: "Budget Used",   value: "72%",       altValue: "₹1,768 Cr", icon: AccountBalanceWalletIcon, trend: -2.8, trendPeriod: "MoM", sparkSeed: [50,55,58,62,66,69,72], lastRunInfo: "69% Last Run", altLastRun: "₹1,694 Cr Last Run", hoverType: "budget", hoverData: { used: 72, remaining: 28, total: 2456 } },
    { label: "Cost Variance", value: "₹67 Cr",   icon: CurrencyRupeeIcon,        trend: -5,   trendPeriod: "MoM", sparkSeed: [38,42,48,52,57,62,67], lastRunInfo: "₹62 Cr Last Run", hoverType: "variance", hoverData: { planned: 1780, actual: 1847, variance: 67 } },
    { label: "SPI",           value: "0.91",      icon: SpeedIcon,                trend: -6.2, trendPeriod: "MoM", sparkSeed: [97,96,95,94,93,92,91], lastRunInfo: "0.93 Last Run", hoverType: "spi", hoverData: { current: 91, target: 100, previous: 93 } },
    { label: "Active Alerts", value: "7",         icon: NotificationImportantIcon,trend: 8,    trendPeriod: "WoW", sparkSeed: [3,3,4,4,5,6,7], lastRunInfo: "", hoverType: "alerts", hoverData: { critical: 1, high: 3, medium: 3 } },
    { label: "Value at Risk", value: "₹280 Cr",  icon: SecurityIcon,             trend: 5,    trendPeriod: "MoM", sparkSeed: [200,220,235,245,255,268,280], lastRunInfo: "₹268 Cr Last Run", hoverType: "risk", hoverData: { varValue: 280, totalPortfolio: 4800 } },
  ],
  pmo: [
    { label: "Completion",    value: "61%",       icon: PieChartIcon,             trend: 4.2,  trendPeriod: "MoM", sparkSeed: [42,46,49,51,54,58,61], lastRunInfo: "58% Last Run", hoverType: "completion", hoverData: { actual: 61, expected: 68, lastRun: 58 } },
    { label: "Budget Used",   value: "75%",       altValue: "₹1,842 Cr", icon: AccountBalanceWalletIcon, trend: -3.1, trendPeriod: "MoM", sparkSeed: [55,60,63,67,70,73,75], lastRunInfo: "73% Last Run", altLastRun: "₹1,793 Cr Last Run", hoverType: "budget", hoverData: { used: 75, remaining: 25, total: 2456 } },
    { label: "Cost Variance", value: "₹89.2 Cr", icon: CurrencyRupeeIcon,        trend: -8,   trendPeriod: "MoM", sparkSeed: [52,58,65,71,78,84,89], lastRunInfo: "₹84 Cr Last Run", hoverType: "variance", hoverData: { planned: 2050, actual: 2139, variance: 89 } },
    { label: "SPI",           value: "0.91",      icon: SpeedIcon,                trend: -6.2, trendPeriod: "MoM", sparkSeed: [97,96,95,94,93,92,91], lastRunInfo: "0.93 Last Run", hoverType: "spi", hoverData: { current: 91, target: 100, previous: 93 } },
    { label: "Active Alerts", value: "9",         icon: NotificationImportantIcon,trend: 12,   trendPeriod: "WoW", sparkSeed: [3,4,5,5,6,7,9], lastRunInfo: "", hoverType: "alerts", hoverData: { critical: 2, high: 4, medium: 3 } },
    { label: "Value at Risk", value: "₹412 Cr",  icon: SecurityIcon,             trend: 8,    trendPeriod: "MoM", sparkSeed: [280,310,330,350,370,395,412], lastRunInfo: "₹395 Cr Last Run", hoverType: "risk", hoverData: { varValue: 412, totalPortfolio: 4800 } },
  ],
  manager: [
    { label: "Completion",    value: "64%",       icon: PieChartIcon,             trend: 5.1,  trendPeriod: "MoM", sparkSeed: [44,48,51,54,57,61,64], lastRunInfo: "61% Last Run", hoverType: "completion", hoverData: { actual: 64, expected: 70, lastRun: 61 } },
    { label: "Budget Used",   value: "78%",       altValue: "₹1,916 Cr", icon: AccountBalanceWalletIcon, trend: -4,   trendPeriod: "MoM", sparkSeed: [56,60,64,68,72,75,78], lastRunInfo: "75% Last Run", altLastRun: "₹1,842 Cr Last Run", hoverType: "budget", hoverData: { used: 78, remaining: 22, total: 2456 } },
    { label: "Cost Variance", value: "₹89 Cr",   icon: CurrencyRupeeIcon,        trend: -6,   trendPeriod: "MoM", sparkSeed: [50,55,62,68,75,82,89], lastRunInfo: "₹82 Cr Last Run", hoverType: "variance", hoverData: { planned: 2050, actual: 2139, variance: 89 } },
    { label: "SPI",           value: "0.93",      icon: SpeedIcon,                trend: -3.1, trendPeriod: "MoM", sparkSeed: [97,96,96,95,95,94,93], lastRunInfo: "0.94 Last Run", hoverType: "spi", hoverData: { current: 93, target: 100, previous: 94 } },
    { label: "Active Alerts", value: "5",         icon: NotificationImportantIcon,trend: 6,    trendPeriod: "WoW", sparkSeed: [2,2,3,3,4,4,5], lastRunInfo: "", hoverType: "alerts", hoverData: { critical: 1, high: 2, medium: 2 } },
    { label: "Value at Risk", value: "₹195 Cr",  icon: SecurityIcon,             trend: 4,    trendPeriod: "MoM", sparkSeed: [140,152,160,170,178,188,195], lastRunInfo: "₹188 Cr Last Run", hoverType: "risk", hoverData: { varValue: 195, totalPortfolio: 4800 } },
  ],
};

/* ─── Pipeline stats per persona ─── */
export const PIPELINE_STATS: Record<string, PipelineStat[]> = {
  cxo: [
    { value: "847", label: "All-time Runs" },
    { value: "1", label: "Run (MTD)" },
    { value: "143", label: "Alerts Triggered YTD" },
    { value: "92%", label: "Avg Confidence" },
    { value: "99.2%", label: "System Uptime" },
    { value: "3", label: "Projects Monitored" },
    { value: "8/8", label: "Agents Healthy" },
  ],
  planner: [
    { value: "365", label: "Runs (YTD)" },
    { value: "23", label: "Activities Today" },
    { value: "142", label: "Workers Logged" },
    { value: "92%", label: "Avg Confidence" },
    { value: "28", label: "Equipment Tracked" },
    { value: "8/8", label: "Agents Healthy" },
    { value: "2.1s–5.1s", label: "Step Range" },
  ],
  pmo: [
    { value: "365", label: "Runs (YTD)" },
    { value: "143", label: "Alerts Triggered YTD" },
    { value: "92%", label: "Avg Confidence" },
    { value: "847", label: "All-time Runs" },
    { value: "8/8", label: "Agents Healthy" },
    { value: "99.2%", label: "System Uptime" },
    { value: "24.2s", label: "Total Pipeline" },
  ],
  manager: [
    { value: "52", label: "Runs (YTD)" },
    { value: "9", label: "Alerts Active" },
    { value: "92%", label: "Avg Confidence" },
    { value: "3", label: "Projects Monitored" },
    { value: "8/8", label: "Agents Healthy" },
    { value: "12", label: "Reports Generated" },
    { value: "5", label: "Tasks Extracted" },
  ],
};

/* ─── Per-project last-run summary ─── */
export const PROJECT_RUNS: { project: string; alerts: number; status: "ok" | "partial" }[] = [
  { project: "RJ-02", alerts: 1, status: "ok" },
  { project: "GJ-01", alerts: 3, status: "ok" },
  { project: "TN-01", alerts: 5, status: "partial" },
];

/* ─── Step detail dialog action buttons ─── */
export const STEP_ACTIONS = [
  { label: "Export", icon: FileDownloadIcon, color: "rgba(255,255,255,0.65)" },
  { label: "Email", icon: EmailIcon, color: "rgba(255,255,255,0.65)" },
  { label: "Share", icon: ShareIcon, color: "rgba(255,255,255,0.65)" },
  { label: "Print", icon: PrintIcon, color: "rgba(255,255,255,0.65)" },
  { label: "Open in P6", icon: OpenInNewIcon, color: "rgba(255,255,255,0.65)" },
];

export const FILE_ICONS: Record<string, React.ElementType> = {
  xlsx: TableChartIcon,
  csv: TableChartIcon,
  xer: TableChartIcon,
  pdf: PictureAsPdfIcon,
  gdrive: FolderOpenIcon,
  pptx: InsertDriveFileIcon,
};

/* ─── Executive action buttons for overall Auto-PMAG ─── */
export const EXEC_ACTIONS = [
  { label: "Export Report", icon: FileDownloadIcon },
  { label: "Email Summary", icon: EmailIcon },
  { label: "Share Dashboard", icon: ShareIcon },
  { label: "Print", icon: PrintIcon },
];

/* ═══════════════════════════════════════════════════════════════ */
/* Helper functions                                                 */
/* ═══════════════════════════════════════════════════════════════ */

/* ─── Timeline entries per persona frequency ─── */
export function generateTimelines(persona: string): TimelineEntry[] {
  const freq = PERSONA_SCHEDULE[persona]?.frequency || "Daily (EOD)";
  if (freq === "Monthly") {
    return [
      { id: "2025-11", label: "Nov 2025", shortLabel: "Nov '25", isCurrent: false, alerts: 3 },
      { id: "2025-12", label: "Dec 2025", shortLabel: "Dec '25", isCurrent: false, alerts: 5 },
      { id: "2026-01", label: "Jan 2026", shortLabel: "Jan '26", isCurrent: false, alerts: 7 },
      { id: "2026-02", label: "Feb 2026", shortLabel: "Feb '26", isCurrent: false, alerts: 4 },
      { id: "2026-03", label: "Mar 2026", shortLabel: "Mar '26", isCurrent: true, alerts: 9 },
      { id: "2026-04", label: "Apr 2026", shortLabel: "Apr '26", isCurrent: false, alerts: 0, nextRunIn: "24 days" },
    ];
  }
  if (freq === "Weekly") {
    return [
      { id: "w6", label: "Week 6 · Feb 2–8", shortLabel: "W6", isCurrent: false, alerts: 2 },
      { id: "w7", label: "Week 7 · Feb 9–15", shortLabel: "W7", isCurrent: false, alerts: 4 },
      { id: "w8", label: "Week 8 · Feb 16–22", shortLabel: "W8", isCurrent: false, alerts: 3 },
      { id: "w9", label: "Week 9 · Feb 23–Mar 1", shortLabel: "W9", isCurrent: false, alerts: 6 },
      { id: "w10", label: "Week 10 · Mar 2–8", shortLabel: "W10", isCurrent: true, alerts: 5 },
      { id: "w11", label: "Week 11 · Mar 9–15", shortLabel: "W11", isCurrent: false, alerts: 0, nextRunIn: "2 days" },
    ];
  }
  /* Daily */
  return [
    { id: "mar3", label: "Mon, Mar 3", shortLabel: "Mar 3", isCurrent: false, alerts: 2 },
    { id: "mar4", label: "Tue, Mar 4", shortLabel: "Mar 4", isCurrent: false, alerts: 3 },
    { id: "mar5", label: "Wed, Mar 5", shortLabel: "Mar 5", isCurrent: false, alerts: 5 },
    { id: "mar6", label: "Thu, Mar 6", shortLabel: "Mar 6", isCurrent: false, alerts: 4 },
    { id: "mar7", label: "Fri, Mar 7", shortLabel: "Mar 7", isCurrent: false, alerts: 7 },
    { id: "mar8", label: "Sun, Mar 8", shortLabel: "Mar 8", isCurrent: true, alerts: 9 },
    { id: "mar9", label: "Mon, Mar 9", shortLabel: "Mar 9", isCurrent: false, alerts: 0, nextRunIn: "14 hours" },
  ];
}

/* ─── Sparkline semantic color ─── */
export function getSparkColor(trend: number): string {
  if (trend > 2) return "#10B981";
  if (trend > 0) return "#F59E0B";
  if (trend > -2) return "#F59E0B";
  return "#EF4444";
}

/* ─── Timeline-aware data variation ─── */
export function adjustKpiValue(v: string, factor: number): string {
  const num = parseFloat(v.replace(/[₹,%Cr ]/g, ""));
  if (isNaN(num)) return v;
  const adjusted = Math.round(num * factor * 10) / 10;
  if (v.startsWith("₹")) return `₹${adjusted} Cr`;
  if (v.endsWith("%")) return `${adjusted}%`;
  if (v.includes(".")) return adjusted.toFixed(2);
  return String(Math.round(adjusted));
}

export function getTimelineKpis(baseKpis: PortfolioKPI[], selectedIdx: number, currentIdx: number): PortfolioKPI[] {
  const offset = selectedIdx - currentIdx;
  /* Previous run = one step back from selected */
  const prevOffset = offset - 1;
  const prevFactor = 1 + prevOffset * 0.04;

  if (offset === 0) {
    /* Current timeline — lastRunInfo already shows previous run's values */
    return baseKpis;
  }

  const factor = 1 + offset * 0.04;
  return baseKpis.map(kpi => {
    const newValue = adjustKpiValue(kpi.value, factor);
    /* Compute previous-run value for the "Last Run" row */
    const prevValue = adjustKpiValue(kpi.value, prevFactor);
    const prevLastRun = kpi.label === "Active Alerts" ? "" : `${prevValue} Last Run`;
    const prevAltLastRun = kpi.altValue ? `${adjustKpiValue(kpi.altValue, prevFactor)} Last Run` : undefined;

    return {
      ...kpi,
      value: newValue,
      altValue: kpi.altValue ? adjustKpiValue(kpi.altValue, factor) : undefined,
      trend: Math.round((kpi.trend * factor) * 10) / 10,
      lastRunInfo: prevLastRun,
      altLastRun: prevAltLastRun,
      hoverData: kpi.hoverData ? Object.fromEntries(
        Object.entries(kpi.hoverData).map(([k, v]) => [k, Math.round(v * factor * 10) / 10])
      ) : undefined,
    };
  });
}

export function getTimelineSteps(steps: PipelineStep[], selectedIdx: number, currentIdx: number): PipelineStep[] {
  const offset = selectedIdx - currentIdx;
  if (offset === 0) return steps;
  return steps.map(s => ({
    ...s,
    confidence: Math.min(99, Math.max(75, Math.round(s.confidence + offset * 1.2))),
    time: offset < 0 ? `${(parseFloat(s.time) + Math.abs(offset) * 0.2).toFixed(1)}s` : s.time,
  }));
}

/* Compute the "last completed" label for a given timeline entry */
export function getTimelineLastCompleted(timelines: TimelineEntry[], selectedIdx: number, defaultLastRun: string): string {
  const tl = timelines[selectedIdx];
  if (!tl) return defaultLastRun;
  if (tl.isCurrent) return defaultLastRun;
  /* For historical entries, derive a plausible completed time from the label */
  const label = tl.label;
  /* Monthly: "January 2026" → "Jan 31 · 11:30 PM" */
  const monthMatch = label.match(/^(\w+)\s+(\d{4})$/);
  if (monthMatch) {
    const mon = monthMatch[1].slice(0, 3);
    const yr = monthMatch[2];
    const monthIdx = new Date(`${monthMatch[1]} 1, ${yr}`).getMonth();
    const lastDay = new Date(parseInt(yr), monthIdx + 1, 0).getDate();
    return `${mon} ${lastDay} · 11:30 PM`;
  }
  /* Weekly: "Week 10 · Mar 2–8" → "Mar 8 · 06:00 AM" */
  const weekMatch = label.match(/·\s*\w+\s*\d+[–-](\d+)/);
  if (weekMatch) {
    const parts = label.match(/(\w{3})\s*\d+[–-]\d+/);
    if (parts) return `${parts[1]} ${weekMatch[1]} · 06:00 AM`;
  }
  /* Daily: "Fri, Mar 7" → "Mar 7 · 11:30 PM" */
  const dayMatch = label.match(/(\w{3})\s+(\d+)$/);
  if (dayMatch) return `${dayMatch[1]} ${dayMatch[2]} · 11:30 PM`;
  return defaultLastRun;
}

export function getTimelineStats(stats: PipelineStat[], selectedIdx: number, currentIdx: number): PipelineStat[] {
  const offset = selectedIdx - currentIdx;
  if (offset === 0) return stats;
  return stats.map(s => {
    const num = parseInt(s.value);
    if (isNaN(num) || s.value.includes("/") || s.value.includes("s")) return s;
    const adjusted = Math.max(0, Math.round(num * (1 + offset * 0.06)));
    return { ...s, value: String(adjusted) };
  });
}

/* ═══════════════════════════════════════════════════════════════ */
/* Per-project data derivation                                      */
/* ═══════════════════════════════════════════════════════════════ */

const PROJECT_WEIGHTS: Record<string, {
  completionVal: string; budgetUsedPct: string; budgetUsedAbs: string;
  costVariance: string; spi: string; alerts: string; varValue: string;
  trend: number;
}> = {
  "RJ-02": { completionVal: "78%", budgetUsedPct: "74%", budgetUsedAbs: "₹890 Cr", costVariance: "₹12.1 Cr", spi: "1.02", alerts: "1", varValue: "₹45 Cr", trend: 0.6 },
  "GJ-01": { completionVal: "91%", budgetUsedPct: "90%", budgetUsedAbs: "₹1,620 Cr", costVariance: "₹52.0 Cr", spi: "0.89", alerts: "3", varValue: "₹220 Cr", trend: 1.3 },
  "TN-01": { completionVal: "42%", budgetUsedPct: "59%", budgetUsedAbs: "₹560 Cr", costVariance: "₹25.1 Cr", spi: "0.78", alerts: "5", varValue: "₹147 Cr", trend: 1.8 },
};

const KPI_PROJECT_MAP: Record<string, keyof typeof PROJECT_WEIGHTS["RJ-02"]> = {
  "Completion": "completionVal", "Budget Used": "budgetUsedPct",
  "Cost Variance": "costVariance", "SPI": "spi",
  "Active Alerts": "alerts", "Value at Risk": "varValue",
};

const PROJECT_ALT_BUDGET: Record<string, string> = { "RJ-02": "₹890 Cr", "GJ-01": "₹1,620 Cr", "TN-01": "₹560 Cr" };

const PROJECT_HOVER_DATA: Record<string, Record<string, Record<string, number>>> = {
  "RJ-02": { completion: { actual: 78, expected: 76, lastRun: 75 }, budget: { used: 74, remaining: 26, total: 1200 }, variance: { planned: 880, actual: 892, variance: 12 }, spi: { current: 102, target: 100, previous: 101 }, alerts: { critical: 0, high: 1, medium: 0 }, risk: { varValue: 45, totalPortfolio: 1200 } },
  "GJ-01": { completion: { actual: 91, expected: 100, lastRun: 88 }, budget: { used: 90, remaining: 10, total: 1800 }, variance: { planned: 1580, actual: 1632, variance: 52 }, spi: { current: 89, target: 100, previous: 91 }, alerts: { critical: 1, high: 1, medium: 1 }, risk: { varValue: 220, totalPortfolio: 1800 } },
  "TN-01": { completion: { actual: 42, expected: 54, lastRun: 38 }, budget: { used: 59, remaining: 41, total: 950 }, variance: { planned: 510, actual: 535, variance: 25 }, spi: { current: 78, target: 100, previous: 80 }, alerts: { critical: 1, high: 2, medium: 2 }, risk: { varValue: 147, totalPortfolio: 950 } },
};

export function getProjectKpis(baseKpis: PortfolioKPI[], projectId: string): PortfolioKPI[] {
  const weights = PROJECT_WEIGHTS[projectId];
  if (!weights) return baseKpis;
  return baseKpis.map(kpi => {
    const field = KPI_PROJECT_MAP[kpi.label];
    if (!field) return kpi;
    const newValue = weights[field] as string;
    const hoverData = PROJECT_HOVER_DATA[projectId]?.[kpi.hoverType];
    let lastRunInfo = kpi.lastRunInfo;
    if (kpi.label === "Active Alerts") { lastRunInfo = ""; }
    else {
      const num = parseFloat(newValue.replace(/[₹,%Cr ]/g, ""));
      if (!isNaN(num)) {
        const prev = Math.round((num * 0.96) * 10) / 10;
        if (newValue.startsWith("₹")) lastRunInfo = `₹${prev} Cr Last Run`;
        else if (newValue.endsWith("%")) lastRunInfo = `${prev}% Last Run`;
        else lastRunInfo = `${prev} Last Run`;
      }
    }
    return { ...kpi, value: newValue,
      altValue: kpi.altValue && kpi.label === "Budget Used" ? PROJECT_ALT_BUDGET[projectId] : undefined,
      altLastRun: kpi.altValue && kpi.label === "Budget Used" ? `₹${Math.round(parseFloat(PROJECT_ALT_BUDGET[projectId]?.replace(/[₹,Cr ]/g, "") || "0") * 0.96)} Cr Last Run` : undefined,
      trend: Math.round(kpi.trend * weights.trend * 10) / 10,
      lastRunInfo, hoverData: hoverData || kpi.hoverData,
    };
  });
}

const PROJECT_BULLETS: Record<string, StepBullet[][]> = {
  "RJ-02": [
    [{ text: "Processed 23 activities from Bhadla Solar Park Phase IV DPR" }, { text: "Validated manpower: 142 workers logged across 8 work zones" }, { text: "Equipment utilization: 28 units tracked, all operational" }],
    [{ text: "Baseline: Module installation on track — 78% complete vs 76% plan" }, { text: "All critical path activities within 5% variance" }, { text: "No schedule drift detected — minor float consumption noted" }],
    [{ text: "SPI on target: 1.02 (target: 1.0)" }, { text: "CPI analysis: ₹12.1 Cr minor cost variance" }, { text: "Productivity metrics healthy across all work packages" }],
    [{ text: "Low-risk profile: No critical delay patterns detected" }, { text: "Weather impact: 1 day lost to dust storm in last 14 days" }, { text: "Resource utilization: All teams above 90% capacity" }],
    [{ text: "Scenario A: Maintain current pace → on-time completion" }, { text: "Scenario B: Accelerate by 1 crew → 5-day early finish (Cost: ₹2.5 Cr)" }, { text: "Recommended: Maintain current approach, monitor dust storm forecasts" }],
    [{ text: "Updated 23 activity progress records in Primavera P6" }, { text: "Critical path unchanged — healthy float of 8 days" }, { text: "Project completion forecast: On schedule" }],
    [{ text: "Status update sent to PMO: Bhadla on track" }, { text: "No alerts triggered — project healthy" }, { text: "Weekly summary scheduled for next stakeholder review" }],
    [{ text: "Executive summary generated — no escalation items" }, { text: "Progress report: 6 pages with milestone achievements" }, { text: "Action items: 1 low-priority maintenance recommendation" }],
  ],
  "GJ-01": [
    [{ text: "Processed 18 activities from Kutch Solar Park DPR" }, { text: "Validated manpower: 98 workers logged across 5 work zones" }, { text: "Equipment utilization: 15 units tracked, 1 unit idle due to delay" }],
    [{ text: "Module procurement delayed by 3 weeks — customs backlog at Mundra port", isRisk: true }, { text: "Current pace: 91% complete vs 100% target — 9% behind", isRisk: true }, { text: "Grid connection commissioning pushed back by 2 weeks" }],
    [{ text: "SPI below target: 0.89 (target: 1.0)", isRisk: true }, { text: "CPI analysis: ₹52 Cr variance from planned spend" }, { text: "Procurement cost overrun driving 70% of variance" }],
    [{ text: "High-risk: Module supply chain disruption affecting 3 work packages", isRisk: true }, { text: "Customs clearance expected to resolve within 5 business days" }, { text: "Contractor LD clause approaching trigger threshold", isRisk: true }],
    [{ text: "Scenario A: Expedite customs → 10-day recovery (Cost: ₹4.2 Cr)" }, { text: "Scenario B: Alternate modules → 15-day recovery (Risk: Compatibility)" }, { text: "Recommended: Dual approach — expedite + partial alternate sourcing" }],
    [{ text: "Updated 18 activity progress records in Primavera P6" }, { text: "Critical path recalculated: Module installation now rate-limiting" }, { text: "Completion forecast: May 2026 (3-week delay)" }],
    [{ text: "Alert sent to Project Manager: Procurement intervention required" }, { text: "Escalation to CXO: Customs clearance assistance requested" }, { text: "Vendor meeting triggered: Alternate supplier discussion" }],
    [{ text: "Executive summary generated with risk escalation flags" }, { text: "Detailed variance report: 10 pages with procurement root cause" }, { text: "Action items: 3 high-priority procurement tasks" }],
  ],
  "TN-01": [
    [{ text: "Processed 12 activities from Tirunelveli Wind-Solar Hybrid DPR" }, { text: "Validated manpower: 67 workers — significantly below planned 110", isRisk: true }, { text: "Equipment: 8 of 12 units active, 4 idle due to land disputes" }],
    [{ text: "Land acquisition disputes halting work on 2 parcels", isRisk: true }, { text: "42% complete vs 54% plan — 12% behind schedule", isRisk: true }, { text: "Monsoon delays stalled civil works for 6 weeks" }],
    [{ text: "SPI critically low: 0.78 (target: 1.0)", isRisk: true }, { text: "CPI analysis: ₹25.1 Cr variance from planned spend" }, { text: "Idle resource costs consuming ₹1.2 Cr/month", isRisk: true }],
    [{ text: "Critical: Land acquisition dispute resolution timeline unknown", isRisk: true }, { text: "Monsoon season approaching — 8 weeks of potential disruption", isRisk: true }, { text: "Wind turbine foundation 60% complete on available parcels" }],
    [{ text: "Scenario A: Resolve land disputes → 20-day recovery (Legal: ₹3.5 Cr)" }, { text: "Scenario B: Redesign for available land → 45-day delay (Cost: ₹12 Cr)" }, { text: "Scenario C: Partial commissioning solar + defer wind → Revenue Q3", isRisk: true }],
    [{ text: "Updated 12 activity progress records in Primavera P6" }, { text: "4 new activities flagged on critical path — land-dependent" }, { text: "Completion forecast: Sep 2026 (5-month delay)", isRisk: true }],
    [{ text: "Critical alert sent to CXO: Land dispute escalation required" }, { text: "Legal team notified: Court hearing on Mar 22" }, { text: "PMO Dashboard flagged: Project status upgraded to CRITICAL" }],
    [{ text: "Executive escalation report generated with legal brief" }, { text: "Detailed impact analysis: 15 pages with scenario comparison" }, { text: "Action items: 5 critical tasks requiring immediate attention" }],
  ],
};

export function getProjectPipelineSteps(steps: PipelineStep[], projectId: string): PipelineStep[] {
  const bullets = PROJECT_BULLETS[projectId];
  if (!bullets) return steps;
  return steps.map((s, i) => ({
    ...s, bullets: bullets[i] || s.bullets,
    confidence: projectId === "RJ-02" ? Math.min(99, s.confidence + 4) : projectId === "GJ-01" ? Math.max(75, s.confidence - 2) : Math.max(70, s.confidence - 6),
  }));
}

export function getProjectStats(stats: PipelineStat[], projectId: string): PipelineStat[] {
  return stats.map(s => {
    if (s.label === "Projects Monitored") return { ...s, value: "1" };
    if (s.label.includes("Alerts") && !s.label.includes("YTD")) {
      const pa: Record<string, string> = { "RJ-02": "1", "GJ-01": "3", "TN-01": "5" };
      return { ...s, value: pa[projectId] || s.value };
    }
    return s;
  });
}