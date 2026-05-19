// ══════════════════════════════════════════════════════════════
// Adani Green Akasha — Canonical Data (1:1 parity with spec)
// ══════════════════════════════════════════════════════════════

export type Persona = "cxo" | "pmag" | "manager" | "techcomm";
export type ProjectStatus = "ok" | "risk" | "critical" | "completed";
export type AlertStatus = "review_required" | "analyzing" | "new" | "resolved" | "dismissed";
export type DPRStatus = "processed" | "processing" | "missing";
export type ModuleId = "dashboard" | "alerts" | "ai-lab" | "projects" | "dpr" | "copilot";

export const STATUS_MAP: Record<ProjectStatus, { color: string; label: string; shape: "circle" | "triangle" | "diamond" }> = {
  ok: { color: "#10B981", label: "On Track", shape: "circle" },
  risk: { color: "#F59E0B", label: "At Risk", shape: "triangle" },
  critical: { color: "#EF4444", label: "Critical", shape: "diamond" },
  completed: { color: "#10B981", label: "Completed", shape: "circle" },
};

export const PERSONAS: { id: Persona; label: string; icon: string }[] = [
  { id: "cxo", label: "CXO", icon: "👔" },
  { id: "pmag", label: "Automation Head", icon: "🤖" },
  { id: "manager", label: "Project Manager", icon: "👷" },
  { id: "techcomm", label: "Techno Commercial", icon: "💼" },
];

export const USER_PROFILES: Record<Persona, { name: string; initials: string; email: string; title: string; department: string; location: string; lastLogin: string }> = {
  cxo: { name: "Rajesh Khanna", initials: "RK", email: "r.khanna@adanigreen.com", title: "Chief Operating Officer", department: "Executive Leadership", location: "Ahmedabad, GJ", lastLogin: "Today, 08:42 AM" },
  pmag: { name: "Meera Patel", initials: "MP", email: "m.patel@adanigreen.com", title: "Automation Head", department: "Project Monitoring & Automation", location: "Mundra, GJ", lastLogin: "Today, 09:15 AM" },
  manager: { name: "Kavitha Raman", initials: "KR", email: "k.raman@adanigreen.com", title: "Project Manager — Solar", department: "Site Operations", location: "Tirunelveli, TN", lastLogin: "Today, 06:55 AM" },
  techcomm: { name: "Arjun Desai", initials: "AD", email: "a.desai@adanigreen.com", title: "Techno Commercial Lead", department: "Techno Commercial", location: "Ahmedabad, GJ", lastLogin: "Today, 07:30 AM" },
};

export const NAV_ITEMS: { icon: string; label: string; id: ModuleId; badge?: number; soon?: boolean }[] = [
  { icon: "home", label: "Home", id: "dashboard" },
  { icon: "projects", label: "Projects", id: "projects" },
  { icon: "alerts", label: "Alerts", id: "alerts", badge: 5 },
  { icon: "ai-lab", label: "AI Lab", id: "ai-lab" },
];

// ─── KPI types ─────────────────────────────────────────────
export interface KpiItem {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: string;
  trend: number | null;
}

export interface MetricItem {
  label: string;
  value: string;
  change: string;
  color: string;
  icon: string;
}

// ─── Dashboard Persona Data ────────────────────────────────
// Akasha Portfolio Dashboard KPIs
export const DASHBOARD_DATA: Record<Persona, { kpis: KpiItem[]; metrics: MetricItem[] }> = {
  cxo: {
    kpis: [
      { label: "Portfolio Status", value: "Healthy", sub: "92% on track", color: "#10B981", icon: "health_and_safety", trend: 5 },
      { label: "Progress vs Plan", value: "87%", sub: "Against baseline", color: "#F59E0B", icon: "event_available", trend: -3 },
      { label: "CAPEX Utilization", value: "₹12,450 Cr", sub: "68% allocated", color: "#3B82F6", icon: "currency_rupee", trend: 12 },
      { label: "Procurement", value: "At Risk", sub: "3 critical POs", color: "#F59E0B", icon: "local_shipping", trend: 0 },
      { label: "Transmission", value: "76%", sub: "12 of 16 ready", color: "#06B6D4", icon: "power", trend: 8 },
    ],
    metrics: [
      { label: "Total MW Capacity", value: "2,100 MW", change: "5 active projects", color: "#3B82F6", icon: "bolt" },
      { label: "Projects On Track", value: "3 of 5", change: "60% portfolio healthy", color: "#10B981", icon: "emoji_events" },
      { label: "Average Progress", value: "87%", change: "5% behind plan", color: "#F59E0B", icon: "speed" },
      { label: "Budget Health", value: "68%", change: "₹12,450 Cr utilized", color: "#10B981", icon: "account_balance_wallet" },
    ],
  },
  pmag: {
    kpis: [
      { label: "Portfolio Status", value: "Healthy", sub: "92% on track", color: "#10B981", icon: "health_and_safety", trend: 5 },
      { label: "Automation Events", value: "8", sub: "Last 24 hours", color: "#06B6D4", icon: "smart_toy", trend: null },
      { label: "System Health", value: "5 of 6", sub: "Systems operational", color: "#10B981", icon: "monitor_heart", trend: null },
      { label: "Alerts Pending", value: "3", sub: "Requires review", color: "#F59E0B", icon: "notification_important", trend: null },
    ],
    metrics: [
      { label: "Active Projects", value: "5", change: "Total 2,100 MW capacity", color: "#3B82F6", icon: "folder_special" },
      { label: "Average Uptime", value: "99.76%", change: "Across all systems", color: "#10B981", icon: "monitor_heart" },
      { label: "Avg Response Time", value: "523ms", change: "System performance", color: "#06B6D4", icon: "timer" },
      { label: "Records/Day", value: "105,953", change: "Data processing", color: "#3B82F6", icon: "description" },
    ],
  },
  manager: {
    kpis: [
      { label: "Portfolio Status", value: "Healthy", sub: "92% on track", color: "#10B981", icon: "health_and_safety", trend: 5 },
      { label: "High Impact Issues", value: "2", sub: "Critical severity", color: "#EF4444", icon: "warning", trend: null },
      { label: "Dependencies", value: "3", sub: "Cross-project links", color: "#06B6D4", icon: "link", trend: null },
      { label: "At Risk Projects", value: "2", sub: "Needs attention", color: "#F59E0B", icon: "folder_special", trend: null },
    ],
    metrics: [
      { label: "Active Projects", value: "5", change: "Total 2,100 MW", color: "#3B82F6", icon: "bolt" },
      { label: "On Track", value: "3", change: "60% portfolio healthy", color: "#10B981", icon: "emoji_events" },
      { label: "Critical Impacts", value: "2", change: "Requires immediate action", color: "#EF4444", icon: "notification_important" },
      { label: "Transmission Ready", value: "76%", change: "12 of 16 bays", color: "#10B981", icon: "power" },
    ],
  },
  techcomm: {
    kpis: [
      { label: "Portfolio Budget", value: "₹12,450 Cr", sub: "68% allocated", color: "#3B82F6", icon: "account_balance_wallet", trend: 12 },
      { label: "Pending Approvals", value: "4", sub: "₹472 Cr total value", color: "#F59E0B", icon: "approval", trend: null },
      { label: "Vendor Issues", value: "3", sub: "2 escalated", color: "#EF4444", icon: "gavel", trend: null },
      { label: "Procurement Status", value: "At Risk", sub: "3 critical POs", color: "#F59E0B", icon: "local_shipping", trend: 0 },
    ],
    metrics: [
      { label: "High-Risk Projects", value: "2", change: "Budget & schedule variance", color: "#EF4444", icon: "warning" },
      { label: "PO Amendments", value: "2", change: "Awaiting CFO approval", color: "#F59E0B", icon: "description" },
      { label: "Budget Variance", value: "+8.2%", change: "Karnataka Solar project", color: "#EF4444", icon: "currency_rupee" },
      { label: "Active Contracts", value: "5", change: "Across portfolio", color: "#3B82F6", icon: "description" },
    ],
  },
};

// ─── Project Page KPI Data (derived from Akasha portfolio) ───
export const PROJECT_PAGE_KPIS: KpiItem[] = [
  { label: "Active Projects", value: "5", sub: "3 On Track • 2 At Risk", color: "#10B981", icon: "folder_special", trend: null },
  { label: "CAPEX Utilization", value: "68%", sub: "₹8,460 Cr / ₹12,450 Cr", color: "#3B82F6", icon: "account_balance_wallet", trend: 12 },
  { label: "Dependencies", value: "3", sub: "Cross-project links", color: "#06B6D4", icon: "link", trend: null },
  { label: "Transmission Ready", value: "76%", sub: "12 of 16 bays", color: "#10B981", icon: "power", trend: 8 },
];

// ─── Project Data ──────────────────────────────────────────
export interface Project {
  id: string;
  name: string;
  cluster: string;
  capacity: string;
  status: ProjectStatus;
  completion: number;
  expectedCompletion: number;
  delayReason: string | null;
  spi: number;
  riskScore: number;
  budget: string;
  spent: string;
  alerts: number;
  lat: number;
  lng: number;
}

// Akasha Portfolio Projects (from Portfolio Dashboard table)
export const PROJECTS: Project[] = [
  { id: "p1", name: "Solar 500MW - Rajasthan", cluster: "Rajasthan", capacity: "500 MW", status: "ok", completion: 92, expectedCompletion: 95, delayReason: null, spi: 0.97, riskScore: 0, budget: "₹4,200 Cr", spent: "₹3,864 Cr", alerts: 0, lat: 27.5, lng: 71.9 },
  { id: "p2", name: "Wind 350MW - Gujarat", cluster: "Gujarat", capacity: "350 MW", status: "risk", completion: 78, expectedCompletion: 85, delayReason: "Foundation delay affecting downstream M&E work", spi: 0.92, riskScore: 52, budget: "₹3,100 Cr", spent: "₹2,418 Cr", alerts: 1, lat: 23.3, lng: 69.8 },
  { id: "p3", name: "Hybrid 400MW - Maharashtra", cluster: "Maharashtra", capacity: "400 MW", status: "ok", completion: 85, expectedCompletion: 88, delayReason: null, spi: 0.97, riskScore: 0, budget: "₹3,600 Cr", spent: "₹3,060 Cr", alerts: 0, lat: 20.9, lng: 74.3 },
  { id: "p4", name: "Solar 600MW - Karnataka", cluster: "Karnataka", capacity: "600 MW", status: "critical", completion: 65, expectedCompletion: 80, delayReason: "Module delivery delay cascading to erection phase; Bay-B equipment delay blocking grid connection; Budget overrun may impact resource allocation", spi: 0.81, riskScore: 85, budget: "₹5,200 Cr", spent: "₹3,640 Cr", alerts: 4, lat: 14.1, lng: 77.3 },
  { id: "p5", name: "Wind 250MW - Tamil Nadu", cluster: "Tamil Nadu", capacity: "250 MW", status: "ok", completion: 88, expectedCompletion: 90, delayReason: null, spi: 0.98, riskScore: 0, budget: "₹2,350 Cr", spent: "₹2,068 Cr", alerts: 0, lat: 8.7, lng: 77.7 },
];

// ─── Alert Data ────────────────────────────────────────────
export interface Alert {
  id: string;
  title: string;
  description: string;
  project: string;
  severity: "critical" | "high" | "medium" | "low";
  status: AlertStatus;
  riskScore: number;
  confidence: number;
  timestamp: string;
  category: string;
  source: string; // primary data source key (maps to DATA_SOURCES in RightPanel)
  sources?: string[]; // multiple sources when applicable
}

// Akasha Pending Alerts (from Automation & Alerts table)
export const ALERTS: Alert[] = [
  { id: "1", title: "Budget Threshold Alert", description: "Project CAPEX utilization for Karnataka Solar has crossed 70%. Consider reviewing allocation.", project: "p4", severity: "medium", status: "review_required", riskScore: 70, confidence: 85, timestamp: "Apr 27, 2026 14:30", category: "Cost", source: "budget", sources: ["budget", "risk"] },
  { id: "2", title: "Vendor Response Delay", description: "SolarTech Industries has not responded to PO-2024-3421 query for 5 days. Recommend manual follow-up.", project: "p2", severity: "low", status: "new", riskScore: 35, confidence: 75, timestamp: "Apr 27, 2026 11:08", category: "Procurement", source: "procurement" },
  { id: "3", title: "Progress Variance Detected", description: "Digital DPR shows 5% variance from P6 baseline for Gujarat Wind project. Advisory notification sent to PMO.", project: "p2", severity: "low", status: "new", riskScore: 42, confidence: 80, timestamp: "Apr 27, 2026 06:15", category: "Schedule", source: "schedule", sources: ["schedule", "p6", "dpr"] },
];

// ─── Persona-specific Alerts (generated by Auto-PMAG agents) ─
// CXO alerts use a separate structure in RightPanel (CXO_ALERTS with risk/reason fields)
// These are the operational alerts per persona generated from the same underlying data set

// Akasha Automation Events (converted to alerts for PMAG persona)
export const PMAG_ALERTS: Alert[] = [
  { id: "PH-001", title: "PO Amendment Delay", description: "PO-2024-4567 pending approval >72hrs. Escalation sent to CFO desk + SMS alert.", project: "p4", severity: "high", status: "review_required", riskScore: 75, confidence: 90, timestamp: "Apr 27, 2026 09:15", category: "Procurement", source: "procurement", sources: ["procurement", "pipeline"] },
  { id: "PH-002", title: "Schedule Slippage Detected", description: "Foundation phase 12% behind baseline. Updated critical path + Notified Project Manager.", project: "p2", severity: "medium", status: "analyzing", riskScore: 60, confidence: 88, timestamp: "Apr 27, 2026 08:42", category: "Schedule", source: "schedule", sources: ["schedule", "risk", "pipeline"] },
  { id: "PH-003", title: "Module Dispatch Delay", description: "Batch-9 dispatch missed by 48hrs. Vendor escalation email + Auto-rescheduling.", project: "p4", severity: "high", status: "review_required", riskScore: 78, confidence: 92, timestamp: "Apr 27, 2026 07:30", category: "Logistics", source: "procurement", sources: ["procurement", "pipeline"] },
  { id: "PH-004", title: "Progress Mismatch", description: "DPR shows 5% variance from P6 baseline. Advisory notification to PMO team.", project: "p2", severity: "low", status: "new", riskScore: 35, confidence: 85, timestamp: "Apr 27, 2026 06:15", category: "Data Quality", source: "dpr", sources: ["dpr", "p6", "quality"] },
  { id: "PH-005", title: "Equipment Readiness Alert", description: "Bay-B equipment ETA changed to May 15. Risk register updated + Schedule impact analysis triggered.", project: "p4", severity: "medium", status: "analyzing", riskScore: 65, confidence: 87, timestamp: "Apr 26, 2026 22:18", category: "Transmission", source: "risk", sources: ["risk", "procurement", "pipeline"] },
  { id: "PH-006", title: "Budget Threshold Breach", description: "Project CAPEX utilization crossed 70%. Finance review meeting scheduled + Dashboard alert.", project: "p4", severity: "medium", status: "new", riskScore: 70, confidence: 90, timestamp: "Apr 26, 2026 18:45", category: "Cost", source: "budget", sources: ["budget", "risk"] },
];

// Akasha Techno-Commercial Alerts (derived from Pending Approvals and vendor issues)
export const TECHCOMM_ALERTS: Alert[] = [
  { id: "TC-001", title: "PO Amendment — Inverter Upgrade", description: "PO-2024-4567 (INR 145 Cr) pending 72 hrs at CFO Desk. High impact on critical path.", project: "p4", severity: "critical", status: "review_required", riskScore: 85, confidence: 92, timestamp: "Apr 27, 2026 14:00", category: "Procurement", source: "procurement", sources: ["procurement", "budget"] },
  { id: "TC-002", title: "Budget Reallocation — Civil Works Extension", description: "Karnataka project requesting INR 85 Cr reallocation. Pending 48 hrs at Finance Committee.", project: "p4", severity: "high", status: "analyzing", riskScore: 72, confidence: 88, timestamp: "Apr 27, 2026 10:00", category: "Cost", source: "budget", sources: ["budget", "procurement"] },
  { id: "TC-003", title: "Contract Amendment — O&M Agreement", description: "O&M Agreement Extension (INR 32 Cr) pending 96 hrs at Legal & Commercial. Low impact.", project: "p3", severity: "medium", status: "new", riskScore: 40, confidence: 80, timestamp: "Apr 26, 2026 16:00", category: "Contract", source: "budget" },
  { id: "TC-004", title: "Vendor Change — Module Supplier Switch", description: "Gujarat project requesting module supplier switch (INR 210 Cr). Pending 24 hrs at Procurement Head. High impact.", project: "p2", severity: "high", status: "review_required", riskScore: 78, confidence: 90, timestamp: "Apr 27, 2026 18:00", category: "Procurement", source: "procurement", sources: ["procurement", "quality"] },
  { id: "TC-005", title: "Module Batch-9 Dispatch Delay", description: "SolarTech Industries — 15 days overdue on Karnataka Solar 600MW. Status: Escalated. High risk level.", project: "p4", severity: "critical", status: "review_required", riskScore: 88, confidence: 95, timestamp: "Apr 27, 2026 08:00", category: "Logistics", source: "procurement", sources: ["procurement", "risk"] },
  { id: "TC-006", title: "Quality Inspection Failed — Nacelle", description: "WindPower Equipment Ltd — 8 days pending on Gujarat Wind 350MW. Status: In-progress. Medium risk level.", project: "p2", severity: "medium", status: "analyzing", riskScore: 55, confidence: 82, timestamp: "Apr 26, 2026 12:00", category: "Quality", source: "quality", sources: ["quality", "procurement"] },
];

// Akasha Manager Alerts (derived from impacts and transmission dependencies)
export const MANAGER_ALERTS: Alert[] = [
  { id: "MGR-001", title: "Foundation Delay — M&E Work Affected", description: "Gujarat Wind foundation delay affecting downstream M&E work. Medium severity impact on schedule.", project: "p2", severity: "medium", status: "review_required", riskScore: 60, confidence: 85, timestamp: "Apr 27, 2026 12:00", category: "Schedule", source: "schedule", sources: ["schedule", "risk"] },
  { id: "MGR-002", title: "Module Delivery Delay — Erection Phase", description: "Karnataka Solar module delivery delay cascading to erection phase. High severity logistics impact.", project: "p4", severity: "critical", status: "review_required", riskScore: 88, confidence: 92, timestamp: "Apr 27, 2026 09:00", category: "Logistics", source: "procurement", sources: ["procurement", "schedule", "risk"] },
  { id: "MGR-003", title: "Bay-B Equipment Delay — Grid Connection", description: "Karnataka Solar Bay-B equipment delay blocking grid connection. High severity transmission impact affecting p4 and p5.", project: "p4", severity: "critical", status: "analyzing", riskScore: 85, confidence: 90, timestamp: "Apr 27, 2026 07:00", category: "Transmission", source: "risk", sources: ["risk", "procurement"] },
  { id: "MGR-004", title: "Budget Overrun — Resource Allocation", description: "Karnataka Solar budget overrun may impact resource allocation for other projects. Medium severity affecting p4 and p5.", project: "p4", severity: "high", status: "new", riskScore: 65, confidence: 82, timestamp: "Apr 26, 2026 18:00", category: "Cost", source: "budget", sources: ["budget", "risk"] },
  { id: "MGR-005", title: "Shared Substation Dependency", description: "Tamil Nadu Wind shared substation dependency with Karnataka project. Low severity transmission impact.", project: "p5", severity: "low", status: "new", riskScore: 35, confidence: 75, timestamp: "Apr 26, 2026 14:00", category: "Transmission", source: "risk" },
  { id: "MGR-006", title: "Inverter PO Amendment In-Progress", description: "Karnataka Solar Inverter PO Amendment in-progress with medium impact. Target: May 05, 2026.", project: "p4", severity: "medium", status: "analyzing", riskScore: 55, confidence: 80, timestamp: "Apr 27, 2026 15:00", category: "Procurement", source: "procurement", sources: ["procurement", "budget"] },
];

export function getPersonaAlerts(persona: Persona): Alert[] {
  switch (persona) {
    case "pmag": return PMAG_ALERTS;
    case "manager": return MANAGER_ALERTS;
    case "techcomm": return TECHCOMM_ALERTS;
    default: return ALERTS; // CXO uses CXO_ALERTS in RightPanel separately
  }
}

// ─── DPR Data (Empty - not in Akasha source) ─────────────
export interface DPRRecord {
  id: string;
  project: string;
  date: string;
  status: DPRStatus;
  activities: number;
  labor: number;
  equipment: number;
  productivity: number;
  weather: string;
  issues: string[];
}

export const DPR_DATA: DPRRecord[] = [];

// ─── Agent Pipeline (Empty - not in Akasha source) ────────
export interface AgentNode {
  id: string;
  label: string;
  description: string;
  status: "completed" | "running" | "pending" | "error";
  duration?: string;
  output?: string;
}

export const AGENT_PIPELINE: AgentNode[] = [];

// ─── Recent Activity (Empty - not in Akasha source) ───────
export const RECENT_ACTIVITY: { id: string; text: string; time: string; type: string }[] = [];

// ─── Helper Functions ──────────────────────────────────────
export function getRiskColor(score: number): string {
  if (score >= 70) return "#EF4444"; // Red
  if (score >= 40) return "#F59E0B"; // Amber
  return "#10B981"; // Green
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 90) return "#10B981";
  if (confidence >= 75) return "#F59E0B";
  return "#EF4444";
}

export function budgetPercent(spent: string, budget: string): number {
  const s = parseFloat(spent.replace(/[₹, Cr]/g, ""));
  const b = parseFloat(budget.replace(/[₹, Cr]/g, ""));
  return b > 0 ? Math.round((s / b) * 100) : 0;
}

// ─── Project-specific KPIs (for focused project view) ──────
export function getProjectKpis(project: Project): KpiItem[] {
  const capacityMW = parseFloat(project.capacity.replace(/[^0-9.]/g, "")) || 0;
  const completedMW = Math.round(capacityMW * project.completion / 100);
  const bPct = budgetPercent(project.spent, project.budget);
  const schedVariance = project.completion - project.expectedCompletion;
  const schedColor = schedVariance >= 0 ? "#10B981" : schedVariance >= -5 ? "#F59E0B" : "#EF4444";
  const spiColor = project.spi >= 1.0 ? "#10B981" : project.spi >= 0.9 ? "#F59E0B" : "#EF4444";
  const riskColor = project.riskScore >= 70 ? "#EF4444" : project.riskScore >= 40 ? "#F59E0B" : "#10B981";
  const budgetColor = bPct >= 95 ? "#EF4444" : bPct >= 85 ? "#F59E0B" : bPct >= 70 ? "#F59E0B" : "#10B981";

  return [
    { label: "Completion", value: `${project.completion}%`, sub: `Target: ${project.expectedCompletion}%`, color: STATUS_MAP[project.status].color, icon: "pie_chart", trend: schedVariance >= 0 ? 2.5 : -3.0 },
    { label: "MW Installed", value: `${completedMW} MW`, sub: `of ${capacityMW} MW capacity`, color: "#3B82F6", icon: "bolt", trend: schedVariance >= 0 ? 4.0 : -1.5 },
    { label: "SPI", value: project.spi.toFixed(2), sub: project.spi >= 1.0 ? "Ahead of schedule" : "Behind schedule", color: spiColor, icon: "speed", trend: project.spi >= 1.0 ? 1.8 : -2.1 },
    { label: "Risk Score", value: `${project.riskScore}/100`, sub: project.riskScore >= 70 ? "High risk" : project.riskScore >= 40 ? "Medium risk" : "Low risk", color: riskColor, icon: "health_and_safety", trend: project.riskScore >= 50 ? 5.0 : -2.0 },
    { label: "Budget Used", value: `${bPct}%`, sub: `${project.spent} of ${project.budget}`, color: budgetColor, icon: "account_balance_wallet", trend: bPct >= 85 ? 3.0 : bPct >= 70 ? 2.0 : 1.2 },
    { label: "Schedule Var.", value: `${schedVariance >= 0 ? "+" : ""}${schedVariance}%`, sub: schedVariance >= 0 ? "Ahead of plan" : "Behind plan", color: schedColor, icon: schedVariance >= 0 ? "event_available" : "event_busy", trend: schedVariance },
    { label: "Active Alerts", value: `${project.alerts}`, sub: project.alerts > 2 ? "Needs attention" : project.alerts === 0 ? "All clear" : "Monitoring", color: project.alerts > 2 ? "#EF4444" : project.alerts > 0 ? "#F59E0B" : "#10B981", icon: "notification_important", trend: null },
    { label: "Resource Deployed", value: `${Math.round(150 + capacityMW * 0.4)}`, sub: "Active workforce", color: "#3B82F6", icon: "groups", trend: 3.2 },
  ];
}

// ─── Project Timeline Events (Empty - not in Akasha source) ───
export interface TimelineDocument {
  name: string;
  type: "pdf" | "dwg" | "xlsx" | "docx" | "csv" | "kmz" | "tiff" | "ortho";
  size: string;
}

export interface ProjectTimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  type: "milestone" | "delay" | "approval" | "delivery" | "inspection" | "completion" | "drone_survey";
  status: "done" | "current" | "upcoming" | "overdue";
  documents?: TimelineDocument[];
  /** For drone_survey type — site coverage & progress snapshot */
  surveyProgress?: number;
  surveyOrthoAvailable?: boolean;
}

const TIMELINE_TEMPLATES: Omit<ProjectTimelineEvent, "id">[] = [
  // Empty - timeline data not available in Akasha source
  /*
  */
  // Commented out - timeline data not available in Akasha source
  /*{ date: "2025-06-15", title: "Land Acquisition Complete", description: "All land parcels acquired and legal clearances obtained", type: "milestone", status: "done",
    documents: [{ name: "Land_Title_Deed.pdf", type: "pdf", size: "2.4 MB" }, { name: "Survey_Map_Parcels.kmz", type: "kmz", size: "1.1 MB" }, { name: "Legal_Clearance_Report.pdf", type: "pdf", size: "890 KB" }] },
  { date: "2025-07-10", title: "Drone Survey — Baseline", description: "Pre-construction baseline aerial survey. Full site coverage with 2cm/px GSD orthomosaic.", type: "drone_survey", status: "done",
    surveyProgress: 0, surveyOrthoAvailable: true,
    documents: [{ name: "Baseline_Orthomosaic.tiff", type: "ortho", size: "1.2 GB" }, { name: "DEM_Elevation_Model.tiff", type: "tiff", size: "340 MB" }, { name: "Survey_Report_Baseline.pdf", type: "pdf", size: "4.5 MB" }] },
  { date: "2025-07-22", title: "Environmental Clearance", description: "MoEF&CC clearance received for project site", type: "approval", status: "done",
    documents: [{ name: "EIA_Report_Final.pdf", type: "pdf", size: "12.3 MB" }, { name: "MoEFCC_Clearance_Letter.pdf", type: "pdf", size: "1.8 MB" }] },
  { date: "2025-08-10", title: "Foundation Work Started", description: "Pile driving and foundation pouring initiated at Block A", type: "milestone", status: "done",
    documents: [{ name: "Foundation_Design_BlockA.dwg", type: "dwg", size: "8.7 MB" }, { name: "Soil_Test_Report.pdf", type: "pdf", size: "3.2 MB" }, { name: "Work_Order_Foundation.pdf", type: "pdf", size: "520 KB" }] },
  { date: "2025-09-20", title: "Drone Survey — Foundation Phase", description: "Progress survey post foundation. 35% site grading complete, pile installation tracked.", type: "drone_survey", status: "done",
    surveyProgress: 18, surveyOrthoAvailable: true,
    documents: [{ name: "Foundation_Orthomosaic.tiff", type: "ortho", size: "1.4 GB" }, { name: "Progress_Comparison_Report.pdf", type: "pdf", size: "6.1 MB" }, { name: "Pile_Location_Variance.xlsx", type: "xlsx", size: "280 KB" }] },
  { date: "2025-10-05", title: "Module Procurement Order", description: "PO issued for solar modules — 45-day delivery window", type: "delivery", status: "done",
    documents: [{ name: "Purchase_Order_Modules.pdf", type: "pdf", size: "1.4 MB" }, { name: "Module_Spec_Sheet.pdf", type: "pdf", size: "2.8 MB" }, { name: "Delivery_Schedule.xlsx", type: "xlsx", size: "145 KB" }] },
  { date: "2025-11-18", title: "First Module Delivery", description: "Initial batch of modules received and QC cleared", type: "delivery", status: "done",
    documents: [{ name: "GRN_Module_Batch1.pdf", type: "pdf", size: "680 KB" }, { name: "QC_Inspection_Report.pdf", type: "pdf", size: "3.1 MB" }] },
  { date: "2025-12-01", title: "Drone Survey — Erection Phase", description: "Mid-construction survey. Mounting structures visible across Block A, module staging areas mapped.", type: "drone_survey", status: "done",
    surveyProgress: 40, surveyOrthoAvailable: true,
    documents: [{ name: "Erection_Orthomosaic.tiff", type: "ortho", size: "1.6 GB" }, { name: "Structure_Alignment_Report.pdf", type: "pdf", size: "5.3 MB" }, { name: "Shadow_Analysis.pdf", type: "pdf", size: "2.1 MB" }] },
  { date: "2025-12-12", title: "Structural Erection 50%", description: "Mounting structures installed across Block A & B", type: "milestone", status: "done",
    documents: [{ name: "Erection_Progress_Report.pdf", type: "pdf", size: "4.2 MB" }, { name: "Structural_QA_Checklist.xlsx", type: "xlsx", size: "320 KB" }] },
  { date: "2026-01-20", title: "Transformer Commissioning", description: "Main power transformer installed and tested", type: "completion", status: "done",
    documents: [{ name: "Transformer_Test_Report.pdf", type: "pdf", size: "5.6 MB" }, { name: "Commissioning_Certificate.pdf", type: "pdf", size: "920 KB" }, { name: "Single_Line_Diagram.dwg", type: "dwg", size: "3.4 MB" }] },
  { date: "2026-02-10", title: "Drone Survey — Module Installation", description: "68% module installation captured. Thermal imaging for early defect detection on Block A.", type: "drone_survey", status: "done",
    surveyProgress: 62, surveyOrthoAvailable: true,
    documents: [{ name: "Module_Install_Orthomosaic.tiff", type: "ortho", size: "1.8 GB" }, { name: "Thermal_Anomaly_Report.pdf", type: "pdf", size: "7.2 MB" }, { name: "Installation_Progress.csv", type: "csv", size: "95 KB" }] },
  { date: "2026-02-14", title: "Grid Connectivity Approval", description: "DISCOM approval for grid synchronization pending", type: "approval", status: "current",
    documents: [{ name: "Grid_Application_Form.pdf", type: "pdf", size: "1.2 MB" }, { name: "Load_Flow_Study.pdf", type: "pdf", size: "4.8 MB" }] },
  { date: "2026-03-08", title: "Module Installation 75%", description: "Solar module mounting at Block C in progress", type: "milestone", status: "current",
    documents: [{ name: "Installation_Progress_Report.pdf", type: "pdf", size: "3.7 MB" }, { name: "Module_Tracker.xlsx", type: "xlsx", size: "520 KB" }] },
  { date: "2026-03-12", title: "Drone Survey — Latest", description: "Latest aerial survey. 75% module coverage, Block C installation in progress. Full plant orthomosaic updated.", type: "drone_survey", status: "current",
    surveyProgress: 75, surveyOrthoAvailable: true,
    documents: [{ name: "Latest_Orthomosaic.tiff", type: "ortho", size: "2.1 GB" }, { name: "Progress_Dashboard_Export.pdf", type: "pdf", size: "8.4 MB" }, { name: "Defect_Heatmap.pdf", type: "pdf", size: "3.6 MB" }, { name: "NDVI_Vegetation_Check.tiff", type: "tiff", size: "450 MB" }] },
  { date: "2026-03-25", title: "Electrical Testing Phase", description: "String testing and inverter commissioning scheduled", type: "inspection", status: "upcoming",
    documents: [{ name: "Test_Protocol_Strings.pdf", type: "pdf", size: "2.1 MB" }, { name: "Inverter_Commissioning_Plan.docx", type: "docx", size: "1.5 MB" }] },
  { date: "2026-04-15", title: "Pre-Commissioning Audit", description: "Third-party safety and compliance audit", type: "inspection", status: "upcoming",
    documents: [{ name: "Audit_Checklist_Template.xlsx", type: "xlsx", size: "280 KB" }, { name: "Safety_Compliance_Plan.pdf", type: "pdf", size: "3.4 MB" }] },
  { date: "2026-04-25", title: "Drone Survey — Pre-COD", description: "Final pre-commissioning survey scheduled. Full as-built orthomosaic for handover documentation.", type: "drone_survey", status: "upcoming",
    surveyProgress: 95, surveyOrthoAvailable: false,
    documents: [{ name: "Survey_Plan_PreCOD.pdf", type: "pdf", size: "1.8 MB" }] },
  { date: "2026-05-01", title: "Grid Synchronization", description: "Plant synchronization with state grid", type: "completion", status: "upcoming",
    documents: [{ name: "Sync_Protocol.pdf", type: "pdf", size: "2.6 MB" }] },
  { date: "2026-05-20", title: "Commercial Operations", description: "COD — Commercial Operation Date target", type: "completion", status: "upcoming",
    documents: [{ name: "COD_Milestone_Plan.pdf", type: "pdf", size: "1.9 MB" }, { name: "PPA_Agreement_Draft.pdf", type: "pdf", size: "5.2 MB" }] },*/
];

export function getProjectTimeline(project: Project): ProjectTimelineEvent[] {
  // Return empty array - timeline data not available in Akasha source
  return [];
}

// ─── Project Pending Reviews (Empty - not in Akasha source) ───
export interface PendingReview {
  id: string;
  title: string;
  type: "approval" | "document" | "inspection" | "variance" | "safety";
  dueDate: string;
  priority: "high" | "medium" | "low";
  assignee: string;
  description: string;
}

const REVIEW_TEMPLATES: Omit<PendingReview, "id">[] = [];

export function getProjectReviews(project: Project): PendingReview[] {
  // Return empty array - review data not available in Akasha source
  return [];
}

// ─── Project-specific alerts (filter from all alert pools) ─
export function getProjectAlerts(projectId: string): Alert[] {
  const project = PROJECTS.find(p => p.id === projectId);
  const targetCount = project?.alerts ?? Number.POSITIVE_INFINITY;
  const all = [...ALERTS, ...PMAG_ALERTS, ...MANAGER_ALERTS, ...TECHCOMM_ALERTS];
  const categoryRank: Record<string, number> = {
    Transmission: 0,
    Logistics: 1,
    Procurement: 2,
    Cost: 3,
    Schedule: 4,
    "Data Quality": 5,
    Quality: 6,
    Contract: 7,
  };

  return all
    .filter(a => a.project === projectId)
    .sort((a, b) => {
      const riskDelta = b.riskScore - a.riskScore;
      if (riskDelta !== 0) return riskDelta;
      return (categoryRank[a.category] ?? 99) - (categoryRank[b.category] ?? 99);
    })
    .slice(0, targetCount);
}

// ══════════════════════════════════════════════════════════════
// AKASHA RISK MANAGEMENT DATA
// ══════════════════════════════════════════════════════════════

export interface RiskConcentration {
  id: string;
  label: string;
  count: number;
  severity: "high" | "medium" | "low";
  color: string;
}

export const RISK_CONCENTRATIONS: RiskConcentration[] = [
  { id: "rc1", label: "Budget Overrun", count: 4, severity: "high", color: "#dc2626" },
  { id: "rc2", label: "Schedule Delays", count: 7, severity: "high", color: "#f59e0b" },
  { id: "rc3", label: "Vendor Issues", count: 3, severity: "medium", color: "#10B981" },
  { id: "rc4", label: "Technical Risks", count: 2, severity: "low", color: "#10B981" },
];

export interface HighRiskProject {
  id: string;
  project: string;
  risks: string;
  capex: number;
  utilized: number;
  completion: number;
  severity: "high" | "medium" | "low";
  riskScore: number;
}

export const HIGH_RISK_PROJECTS: HighRiskProject[] = [
  { id: "p4", project: "Solar 600MW - Karnataka", risks: "Budget +8.2%; Schedule -15%; Logistics Delay", capex: 5200, utilized: 3640, completion: 65, severity: "high", riskScore: 8.5 },
  { id: "p2", project: "Wind 350MW - Gujarat", risks: "Schedule -7%; Foundation Issues", capex: 3100, utilized: 2170, completion: 78, severity: "medium", riskScore: 5.2 },
  { id: "p1", project: "Solar 500MW - Rajasthan", risks: "Transmission Delay", capex: 4200, utilized: 2940, completion: 92, severity: "low", riskScore: 2.1 },
];

export interface PendingApproval {
  id: string;
  type: string;
  item: string;
  value: number;
  pendingHrs: number;
  approver: string;
  impact: "High" | "Medium" | "Low";
}

export const PENDING_APPROVALS: PendingApproval[] = [
  { id: "pa1", type: "PO Amendment", item: "Inverter Upgrade - PO-2024-4567", value: 145, pendingHrs: 72, approver: "CFO Desk", impact: "High" },
  { id: "pa2", type: "Budget Reallocation", item: "Civil Works Extension - Karnataka", value: 85, pendingHrs: 48, approver: "Finance Committee", impact: "Medium" },
  { id: "pa3", type: "Contract Amendment", item: "O&M Agreement Extension", value: 32, pendingHrs: 96, approver: "Legal & Commercial", impact: "Low" },
  { id: "pa4", type: "Vendor Change", item: "Module Supplier Switch - Gujarat", value: 210, pendingHrs: 24, approver: "Procurement Head", impact: "High" },
];

export interface VendorIssue {
  id: string;
  vendor: string;
  issue: string;
  duration: string;
  project: string;
  status: "escalated" | "in-progress" | "resolved";
  riskLevel: "high" | "medium" | "low";
}

export const VENDOR_ISSUES: VendorIssue[] = [
  { id: "vi1", vendor: "SolarTech Industries", issue: "Module Batch-9 Dispatch Delay", duration: "15 days overdue", project: "Karnataka Solar 600MW", status: "escalated", riskLevel: "high" },
  { id: "vi2", vendor: "WindPower Equipment Ltd", issue: "Quality Inspection Failed - Nacelle", duration: "8 days pending", project: "Gujarat Wind 350MW", status: "in-progress", riskLevel: "medium" },
  { id: "vi3", vendor: "GridConnect Systems", issue: "Bay Equipment Delivery Postponed", duration: "12 days delay", project: "Karnataka Solar 600MW", status: "escalated", riskLevel: "high" },
];

export interface RiskScoreData {
  id: string;
  project: string;
  shortName: string;
  budget: number;
  schedule: number;
  logistics: number;
  technical: number;
  overall: number;
}

export const RISK_SCORE_MATRIX: RiskScoreData[] = [
  { id: "hm1", project: "Karnataka Solar", shortName: "KAR", budget: 8.5, schedule: 7.8, logistics: 6.5, technical: 3.2, overall: 8.5 },
  { id: "hm2", project: "Gujarat Wind", shortName: "GUJ", budget: 5.2, schedule: 6.1, logistics: 3.8, technical: 4.5, overall: 5.2 },
  { id: "hm3", project: "Rajasthan Solar", shortName: "RAJ", budget: 2.1, schedule: 1.8, logistics: 2.3, technical: 1.5, overall: 2.1 },
  { id: "hm4", project: "Maharashtra Hybrid", shortName: "MAH", budget: 2.8, schedule: 2.5, logistics: 2.0, technical: 2.2, overall: 2.8 },
  { id: "hm5", project: "Tamil Nadu Wind", shortName: "TN", budget: 1.9, schedule: 2.3, logistics: 1.5, technical: 1.8, overall: 1.9 },
];

// ══════════════════════════════════════════════════════════════
// AKASHA SYSTEM STATUS DATA
// ══════════════════════════════════════════════════════════════

export interface IntegratedSystem {
  id: string;
  system: string;
  endpoint: string;
  status: "healthy" | "delayed" | "error";
  lastSync: string;
  uptime: number;
  avgResponse: number;
  dataValidation: "passed" | "warning" | "failed";
  recordsPerDay: number;
}

export const INTEGRATED_SYSTEMS: IntegratedSystem[] = [
  { id: "sys1", system: "SAP Finance", endpoint: "api.sap.enterprise/finance/v2", status: "healthy", lastSync: "2 min ago", uptime: 99.97, avgResponse: 245, dataValidation: "passed", recordsPerDay: 15247 },
  { id: "sys2", system: "SAP Ariba", endpoint: "ariba.api.sap.com/procurement", status: "healthy", lastSync: "5 min ago", uptime: 99.94, avgResponse: 312, dataValidation: "passed", recordsPerDay: 8934 },
  { id: "sys3", system: "Primavera P6", endpoint: "p6.oracle.cloud/projects/api", status: "delayed", lastSync: "18 min ago", uptime: 98.82, avgResponse: 1842, dataValidation: "warning", recordsPerDay: 23156 },
  { id: "sys4", system: "Digital DPR", endpoint: "dpr.internal.systems/daily-reports", status: "healthy", lastSync: "1 min ago", uptime: 99.99, avgResponse: 89, dataValidation: "passed", recordsPerDay: 42891 },
  { id: "sys5", system: "Transmission Connectivity", endpoint: "grid.transmission.api/connectivity", status: "healthy", lastSync: "8 min ago", uptime: 99.85, avgResponse: 456, dataValidation: "passed", recordsPerDay: 3267 },
  { id: "sys6", system: "Logistics Module Tracker", endpoint: "logistics.tracking.api/modules", status: "healthy", lastSync: "3 min ago", uptime: 99.91, avgResponse: 198, dataValidation: "passed", recordsPerDay: 12458 },
];

// ══════════════════════════════════════════════════════════════
// AKASHA AI VISUALIZATION DATA
// ══════════════════════════════════════════════════════════════

export interface ProjectRoadmap {
  id: string;
  project: string;
  start: number;
  duration: number;
  progress: number;
  status: "green" | "amber" | "red";
  dependencies: string;
}

export const PROJECT_ROADMAP: ProjectRoadmap[] = [
  { id: "p1", project: "Solar 500MW - Rajasthan", start: 0, duration: 12, progress: 92, status: "green", dependencies: "None" },
  { id: "p2", project: "Wind 350MW - Gujarat", start: 2, duration: 10, progress: 78, status: "amber", dependencies: "None" },
  { id: "p3", project: "Hybrid 400MW - Maharashtra", start: 1, duration: 11, progress: 85, status: "green", dependencies: "None" },
  { id: "p4", project: "Solar 600MW - Karnataka", start: 3, duration: 14, progress: 65, status: "red", dependencies: "None" },
  { id: "p5", project: "Wind 250MW - Tamil Nadu", start: 4, duration: 9, progress: 88, status: "green", dependencies: "p4" },
];

export interface ImpactRecord {
  id: string;
  projectId: string;
  project: string;
  type: "schedule" | "logistics" | "transmission" | "budget";
  severity: "high" | "medium" | "low";
  description: string;
  affectedProjects: string[];
}

export const IMPACT_RECORDS: ImpactRecord[] = [
  { id: "imp1", projectId: "p2", project: "Wind 350MW - Gujarat", type: "schedule", severity: "medium", description: "Foundation delay affecting downstream M&E work", affectedProjects: ["p2"] },
  { id: "imp2", projectId: "p4", project: "Solar 600MW - Karnataka", type: "logistics", severity: "high", description: "Module delivery delay cascading to erection phase", affectedProjects: ["p4"] },
  { id: "imp3", projectId: "p4", project: "Solar 600MW - Karnataka", type: "transmission", severity: "high", description: "Bay-B equipment delay blocking grid connection", affectedProjects: ["p4", "p5"] },
  { id: "imp4", projectId: "p4", project: "Solar 600MW - Karnataka", type: "budget", severity: "medium", description: "Budget overrun may impact resource allocation for other projects", affectedProjects: ["p4", "p5"] },
  { id: "imp5", projectId: "p5", project: "Wind 250MW - Tamil Nadu", type: "transmission", severity: "low", description: "Shared substation dependency with Karnataka project", affectedProjects: ["p4", "p5"] },
];

export const AI_RECOMMENDATIONS = [
  "Prioritize Bay-B equipment procurement for Karnataka project to prevent cascading delays to Tamil Nadu Wind project",
  "Consider reallocating foundation resources from Rajasthan (ahead of schedule) to Gujarat (7% behind)",
  "Budget overrun in Karnataka may impact resource allocation - initiate early approval process for contingency funds",
];

// ══════════════════════════════════════════════════════════════
// AKASHA AUTOMATION EVENTS DATA
// ══════════════════════════════════════════════════════════════

export interface AutomationEvent {
  id: number;
  timestamp: string;
  system: string;
  trigger: string;
  condition: string;
  action: string;
  severity: "high" | "medium" | "low" | "info";
  status: "completed" | "in-progress" | "failed";
  mode: "auto" | "advisory";
}

export const AUTOMATION_EVENTS: AutomationEvent[] = [
  { id: 1, timestamp: "2026-04-27 09:15:32", system: "SAP Ariba", trigger: "PO Amendment Delay", condition: "PO-2024-4567 pending approval >72hrs", action: "Escalation sent to CFO desk + SMS alert", severity: "high", status: "completed", mode: "auto" },
  { id: 2, timestamp: "2026-04-27 08:42:18", system: "Primavera P6", trigger: "Schedule Slippage Detected", condition: "Foundation phase 12% behind baseline", action: "Updated critical path + Notified Project Manager", severity: "medium", status: "completed", mode: "auto" },
  { id: 3, timestamp: "2026-04-27 07:30:05", system: "Logistics Tracker", trigger: "Module Dispatch Delay", condition: "Batch-9 dispatch missed by 48hrs", action: "Vendor escalation email + Auto-rescheduling", severity: "high", status: "in-progress", mode: "auto" },
  { id: 4, timestamp: "2026-04-27 06:15:41", system: "Digital DPR", trigger: "Progress Mismatch", condition: "DPR shows 5% variance from P6 baseline", action: "Advisory notification to PMO team", severity: "low", status: "completed", mode: "advisory" },
  { id: 5, timestamp: "2026-04-26 22:18:29", system: "Transmission Connectivity", trigger: "Equipment Readiness Alert", condition: "Bay-B equipment ETA changed to May 15", action: "Risk register updated + Schedule impact analysis triggered", severity: "medium", status: "completed", mode: "auto" },
  { id: 6, timestamp: "2026-04-26 18:45:12", system: "SAP Finance", trigger: "Budget Threshold Breach", condition: "Project CAPEX utilization crossed 70%", action: "Finance review meeting scheduled + Dashboard alert", severity: "medium", status: "completed", mode: "auto" },
  { id: 7, timestamp: "2026-04-26 14:22:56", system: "Logistics Tracker", trigger: "Delivery Confirmation", condition: "Module Batch-8 delivered and verified", action: "Inventory updated + Erection team notified", severity: "info", status: "completed", mode: "auto" },
  { id: 8, timestamp: "2026-04-26 11:08:33", system: "SAP Ariba", trigger: "Vendor Non-Response", condition: "PO-2024-3421 query unanswered >5 days", action: "Advisory to procurement team for manual follow-up", severity: "low", status: "completed", mode: "advisory" },
];

// ══════════════════════════════════════════════════════════════
// AKASHA PROJECT DETAIL DATA (Solar 600MW - Karnataka)
// ══════════════════════════════════════════════════════════════

export interface ProjectDetailKPI {
  metric: string;
  value: string | number;
  detail: string;
}

export const KARNATAKA_PROJECT_KPIS: ProjectDetailKPI[] = [
  { metric: "Schedule Progress", value: "65%", detail: "15% behind planned" },
  { metric: "CAPEX Utilized", value: "INR 3,640 Cr", detail: "70% of INR 5,200 Cr allocation" },
  { metric: "Module Batches Delivered", value: "8 of 12", detail: "1 batch delayed by 15 days" },
  { metric: "Transmission Bays Ready", value: "1 of 2", detail: "Bay-B pending equipment" },
];

export interface SchedulePhaseData {
  phase: string;
  planned: number;
  actual: number;
}

export const KARNATAKA_SCHEDULE_PHASES: SchedulePhaseData[] = [
  { phase: "Site Prep", planned: 100, actual: 100 },
  { phase: "Civil Works", planned: 100, actual: 95 },
  { phase: "Foundation", planned: 85, actual: 78 },
  { phase: "Erection", planned: 60, actual: 52 },
  { phase: "M&E Works", planned: 40, actual: 35 },
  { phase: "Testing", planned: 15, actual: 10 },
];

export interface DPRProgressData {
  date: string;
  cumulative: number;
}

export const KARNATAKA_DPR_PROGRESS: DPRProgressData[] = [
  { date: "Apr 20", cumulative: 45 },
  { date: "Apr 21", cumulative: 48 },
  { date: "Apr 22", cumulative: 52 },
  { date: "Apr 23", cumulative: 54 },
  { date: "Apr 24", cumulative: 58 },
  { date: "Apr 25", cumulative: 62 },
  { date: "Apr 26", cumulative: 65 },
];

export interface FinanceMetric {
  metric: string;
  detail: string;
  value: string | number;
}

export const KARNATAKA_FINANCE_METRICS: FinanceMetric[] = [
  { metric: "Total PO Value", detail: "Released through SAP Ariba", value: "INR 4,890 Cr" },
  { metric: "Pending Amendments", detail: "Awaiting approval workflow", value: "3 POs" },
  { metric: "Budget Variance", detail: "Against approved baseline", value: "+8.2%" },
];

export interface LogisticsStatus {
  status: string;
  detail: string;
  value: string | number;
}

export const KARNATAKA_LOGISTICS_STATUS: LogisticsStatus[] = [
  { status: "Delivered Batches", detail: "On-site and verified", value: "8 Batches" },
  { status: "In Transit", detail: "GPS tracked shipments", value: "2 Batches" },
  { status: "Delayed Dispatch", detail: "Vendor non-response", value: "2 Batches" },
];

export interface TransmissionDependency {
  type: "Transmission" | "Logistics" | "Procurement";
  item: string;
  status: "completed" | "in-progress" | "delayed";
  impact: "None" | "Medium" | "High";
  targetDate: string;
}

export const KARNATAKA_TRANSMISSION_DEPENDENCIES: TransmissionDependency[] = [
  { type: "Transmission", item: "Bay-A Readiness", status: "completed", impact: "None", targetDate: "Apr 15, 2026" },
  { type: "Transmission", item: "Bay-B Equipment", status: "in-progress", impact: "Medium", targetDate: "May 10, 2026" },
  { type: "Logistics", item: "Module Batch-3 Dispatch", status: "delayed", impact: "High", targetDate: "Apr 30, 2026" },
  { type: "Procurement", item: "Inverter PO Amendment", status: "in-progress", impact: "Medium", targetDate: "May 05, 2026" },
  { type: "Transmission", item: "Line Clearance", status: "completed", impact: "None", targetDate: "Mar 28, 2026" },
];

// ══════════════════════════════════════════════════════════════
// AKASHA PORTFOLIO PROGRESS TREND DATA
// ══════════════════════════════════════════════════════════════

export interface PortfolioProgressTrend {
  id: string;
  month: string;
  planned: number;
  actual: number;
}

export const PORTFOLIO_PROGRESS_TREND: PortfolioProgressTrend[] = [
  { id: "t1", month: "Oct", planned: 65, actual: 62 },
  { id: "t2", month: "Nov", planned: 70, actual: 68 },
  { id: "t3", month: "Dec", planned: 75, actual: 71 },
  { id: "t4", month: "Jan", planned: 80, actual: 78 },
  { id: "t5", month: "Feb", planned: 85, actual: 82 },
  { id: "t6", month: "Mar", planned: 90, actual: 87 },
  { id: "t7", month: "Apr", planned: 95, actual: 90 },
];
