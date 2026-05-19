import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import SpeedIcon from "@mui/icons-material/Speed";
import SolarPowerIcon from "@mui/icons-material/SolarPower";

export interface SimHistoryEntry {
  id: string;
  scenario: string;
  scenarioType: string;
  icon: React.ElementType;
  color: string;
  project: string;
  timestamp: string;
  date: string;
  duration: string;
  status: "completed" | "failed" | "partial";
  confidence: number;
  keyResult: string;
  parameters: string;
  iterations: number;
}

export const SIM_HISTORY: SimHistoryEntry[] = [
  {
    id: "sim-001", scenario: "Schedule Recovery", scenarioType: "SCHEDULE", icon: TrendingUpIcon, color: "#3B82F6",
    project: "TN-01 Tirunelveli", timestamp: "Today, 10:42 AM", date: "Mar 10, 2026",
    duration: "4m 23s", status: "completed", confidence: 87,
    keyResult: "18-day recovery achievable via crew augmentation (₹6.8 Cr)",
    parameters: "Fast-track + 2nd shift · 10,000 Monte Carlo iterations",
    iterations: 10000,
  },
  {
    id: "sim-002", scenario: "Budget Reallocation", scenarioType: "BUDGET", icon: AccountBalanceWalletIcon, color: "#A78BFA",
    project: "Portfolio-Wide", timestamp: "Today, 09:15 AM", date: "Mar 10, 2026",
    duration: "2m 48s", status: "completed", confidence: 92,
    keyResult: "₹310 Cr surplus from RJ-02 reallocated to TN-01 recovery",
    parameters: "Cross-project cost shift · 3 scenarios evaluated",
    iterations: 5000,
  },
  {
    id: "sim-003", scenario: "Weather Disruption", scenarioType: "WEATHER", icon: ThunderstormIcon, color: "#F59E0B",
    project: "GJ-01 Kutch", timestamp: "Yesterday, 03:22 PM", date: "Mar 9, 2026",
    duration: "3m 12s", status: "completed", confidence: 78,
    keyResult: "5-day work stoppage impact: ₹12 Cr additional cost, 8-day delay",
    parameters: "IMD heavy rainfall alert · Monsoon pattern model",
    iterations: 8000,
  },
  {
    id: "sim-004", scenario: "Risk Cascade", scenarioType: "RISK", icon: WarningAmberIcon, color: "#EF4444",
    project: "Portfolio-Wide", timestamp: "Mar 8, 2026, 11:05 AM", date: "Mar 8, 2026",
    duration: "6m 41s", status: "completed", confidence: 84,
    keyResult: "67% probability of TN-01 delay cascading to GJ-01 commissioning",
    parameters: "Multi-project impact model · Delay pattern matching",
    iterations: 15000,
  },
  {
    id: "sim-005", scenario: "Resource Balancing", scenarioType: "RESOURCE", icon: GroupsIcon, color: "#10B981",
    project: "Portfolio-Wide", timestamp: "Mar 7, 2026, 04:30 PM", date: "Mar 7, 2026",
    duration: "3m 55s", status: "completed", confidence: 91,
    keyResult: "Redeploying 40% RJ-02 idle crews to TN-01 saves 12 days",
    parameters: "Cross-site labor optimization · Equipment sharing protocol",
    iterations: 7500,
  },
  {
    id: "sim-006", scenario: "Schedule Recovery", scenarioType: "SCHEDULE", icon: TrendingUpIcon, color: "#3B82F6",
    project: "GJ-01 Kutch", timestamp: "Mar 6, 2026, 02:15 PM", date: "Mar 6, 2026",
    duration: "2m 18s", status: "partial", confidence: 64,
    keyResult: "Weekend work can recover 5 days at ₹4.2 Cr additional cost",
    parameters: "Minor schedule compression · Overtime model",
    iterations: 5000,
  },
  {
    id: "sim-007", scenario: "MW Commissioning", scenarioType: "CAPACITY", icon: SpeedIcon, color: "#06B6D4",
    project: "Portfolio-Wide", timestamp: "Mar 5, 2026, 10:00 AM", date: "Mar 5, 2026",
    duration: "5m 02s", status: "completed", confidence: 89,
    keyResult: "On track for 2,150 MW by Q4 FY26 with 92% confidence",
    parameters: "Capacity addition timeline · Commissioning sequence",
    iterations: 12000,
  },
  {
    id: "sim-008", scenario: "Budget Reallocation", scenarioType: "BUDGET", icon: AccountBalanceWalletIcon, color: "#A78BFA",
    project: "TN-01 Tirunelveli", timestamp: "Mar 4, 2026, 09:40 AM", date: "Mar 4, 2026",
    duration: "1m 52s", status: "failed", confidence: 0,
    keyResult: "Simulation terminated — insufficient budget data for Q4 projection",
    parameters: "Quarterly CapEx reforecast · Missing vendor invoices",
    iterations: 2000,
  },
  {
    id: "sim-009", scenario: "New Project Plan", scenarioType: "PROACTIVE", icon: SolarPowerIcon, color: "#A78BFA",
    project: "New — Rajasthan 500MW", timestamp: "Mar 3, 2026, 11:30 AM", date: "Mar 3, 2026",
    duration: "7m 15s", status: "completed", confidence: 82,
    keyResult: "Estimated ₹2,400 Cr investment, 28-month build cycle, 14% IRR",
    parameters: "Historical cost data · Land acquisition model · Grid connectivity",
    iterations: 20000,
  },
];
