import { motion } from "motion/react";
import InboxIcon from "@mui/icons-material/Inbox";
import FolderOffIcon from "@mui/icons-material/FolderOff";
import NotificationsOffIcon from "@mui/icons-material/NotificationsOff";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import MapIcon from "@mui/icons-material/Map";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import BlockIcon from "@mui/icons-material/Block";
import SyncProblemIcon from "@mui/icons-material/SyncProblem";

/* ──────────────────────────────────────────────────────────
   Shared wrapper — glass-panel card, centered content
   ────────────────────────────────────────────────────────── */
function StateCard({ children, fullPage }: { children: React.ReactNode; fullPage?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
      className="flex items-center justify-center"
      style={{
        width: "100%",
        height: fullPage ? "100%" : "100%",
        minHeight: fullPage ? "100vh" : undefined,
        padding: "40px 20px",
      }}
    >
      <div
        className="flex flex-col items-center text-center"
        style={{ maxWidth: "360px", gap: "16px" }}
      >
        {children}
      </div>
    </motion.div>
  );
}

/* Icon wrapper with subtle gradient ring */
function StateIcon({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div
      className="flex items-center justify-center"
      style={{
        width: "64px",
        height: "64px",
        borderRadius: "16px",
        background: `${color}10`,
        border: `1px solid ${color}25`,
        color,
      }}
    >
      {children}
    </div>
  );
}

function StateTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className="text-foreground"
      style={{ fontSize: "16px", fontWeight: 600, letterSpacing: "-0.01em", margin: 0 }}
    >
      {children}
    </h3>
  );
}

function StateDescription({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-muted-foreground"
      style={{ fontSize: "12px", lineHeight: 1.55, margin: 0, maxWidth: "300px" }}
    >
      {children}
    </p>
  );
}

function StateAction({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      className="transition-colors hover:brightness-110"
      style={{
        fontSize: "11px",
        fontWeight: 600,
        padding: "7px 18px",
        borderRadius: "8px",
        background: "linear-gradient(135deg, #0B74B0, #75479C)",
        color: "#fff",
        border: "none",
        cursor: "pointer",
        letterSpacing: "0.02em",
        marginTop: "4px",
      }}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

/* ──────────────────────────────────────────────────────────
   EMPTY STATES
   ────────────────────────────────────────────────────────── */

export function EmptyDashboard({ onAction }: { onAction?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#06B6D4"><InboxIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Dashboard Data</StateTitle>
      <StateDescription>
        There is no project data to display yet. Once projects are onboarded and agents begin processing, your dashboard will populate with live metrics.
      </StateDescription>
      {onAction && <StateAction label="Onboard a Project" onClick={onAction} />}
    </StateCard>
  );
}

export function EmptyProjects({ onAction }: { onAction?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#8B5CF6"><FolderOffIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Projects Found</StateTitle>
      <StateDescription>
        Your project portfolio is empty. Add your first renewable energy project to start monitoring capacity, schedules, and risk scores.
      </StateDescription>
      {onAction && <StateAction label="Add First Project" onClick={onAction} />}
    </StateCard>
  );
}

export function EmptyAlerts() {
  return (
    <StateCard>
      <StateIcon color="#10B981"><NotificationsOffIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>All Clear</StateTitle>
      <StateDescription>
        No alerts at the moment. The system is running smoothly across all monitored projects. You'll be notified when action is needed.
      </StateDescription>
    </StateCard>
  );
}

export function EmptyAILab({ onAction }: { onAction?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#A78BFA"><SmartToyIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Agent Runs Yet</StateTitle>
      <StateDescription>
        The AI Lab is ready. Run your first agent pipeline to begin analyzing DPRs, detecting anomalies, and generating optimization strategies.
      </StateDescription>
      {onAction && <StateAction label="Start Agent Pipeline" onClick={onAction} />}
    </StateCard>
  );
}

export function EmptyCopilot() {
  return (
    <StateCard>
      <StateIcon color="#06B6D4"><ChatBubbleOutlineIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Conversations</StateTitle>
      <StateDescription>
        Start a conversation with Adani Intelligence to get insights about your projects, risks, and operational metrics.
      </StateDescription>
    </StateCard>
  );
}

export function EmptyMap() {
  return (
    <StateCard>
      <StateIcon color="#F59E0B"><MapIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Map Data Available</StateTitle>
      <StateDescription>
        Geographic data for project locations has not been loaded. Verify that project coordinates are configured correctly.
      </StateDescription>
    </StateCard>
  );
}

export function EmptySearch() {
  return (
    <StateCard>
      <StateIcon color="#999"><SearchOffIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>No Results Found</StateTitle>
      <StateDescription>
        We couldn't find anything matching your search. Try broadening your query or checking for typos.
      </StateDescription>
    </StateCard>
  );
}

/* ──────────────────────────────────────────────────────────
   ERROR STATES
   ────────────────────────────────────────────────────────── */

export function Error404({ onGoHome }: { onGoHome?: () => void }) {
  return (
    <StateCard fullPage>
      <StateIcon color="#EF4444"><BlockIcon style={{ fontSize: 28 }} /></StateIcon>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", justifyContent: "center" }}>
        <span
          style={{
            fontSize: "48px",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            background: "linear-gradient(135deg, #0B74B0 0%, #75479C 50%, #BD3861 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1,
          }}
        >
          404
        </span>
      </div>
      <StateTitle>Page Not Found</StateTitle>
      <StateDescription>
        The page you're looking for doesn't exist or has been moved. Check the URL or navigate back to the dashboard.
      </StateDescription>
      {onGoHome && <StateAction label="Back to Dashboard" onClick={onGoHome} />}
    </StateCard>
  );
}

export function ErrorGeneral({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#EF4444"><ErrorOutlineIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>Something Went Wrong</StateTitle>
      <StateDescription>
        An unexpected error occurred while loading this section. Please try again or contact support if the issue persists.
      </StateDescription>
      {onRetry && <StateAction label="Try Again" onClick={onRetry} />}
    </StateCard>
  );
}

export function ErrorNetwork({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#F59E0B"><WifiOffIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>Connection Lost</StateTitle>
      <StateDescription>
        Unable to reach the server. Check your internet connection and try again. Data will sync automatically once reconnected.
      </StateDescription>
      {onRetry && <StateAction label="Retry Connection" onClick={onRetry} />}
    </StateCard>
  );
}

export function ErrorTimeout({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#F97316"><SyncProblemIcon style={{ fontSize: 28 }} /></StateIcon>
      <StateTitle>Request Timed Out</StateTitle>
      <StateDescription>
        The server took too long to respond. This can happen during peak load. Please wait a moment and try again.
      </StateDescription>
      {onRetry && <StateAction label="Retry" onClick={onRetry} />}
    </StateCard>
  );
}

export function ErrorForbidden({ onGoHome }: { onGoHome?: () => void }) {
  return (
    <StateCard>
      <StateIcon color="#EF4444"><BlockIcon style={{ fontSize: 28 }} /></StateIcon>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", justifyContent: "center" }}>
        <span
          style={{
            fontSize: "36px",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            background: "linear-gradient(135deg, #EF4444 0%, #F97316 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1,
          }}
        >
          403
        </span>
      </div>
      <StateTitle>Access Denied</StateTitle>
      <StateDescription>
        You don't have permission to view this resource. Contact your administrator if you believe this is an error.
      </StateDescription>
      {onGoHome && <StateAction label="Back to Dashboard" onClick={onGoHome} />}
    </StateCard>
  );
}

/* ──────────────────────────────────────────────────────────
   Dev Simulation Type
   ────────────────────────────────────────────────────────── */
export type DevSimState =
  | null
  | "empty-dashboard"
  | "empty-projects"
  | "empty-alerts"
  | "empty-ailab"
  | "empty-copilot"
  | "empty-map"
  | "empty-search"
  | "error-404"
  | "error-general"
  | "error-network"
  | "error-timeout"
  | "error-403";

export const DEV_SIM_OPTIONS: { value: DevSimState; label: string; group: "empty" | "error" }[] = [
  { value: "empty-dashboard", label: "Empty Dashboard", group: "empty" },
  { value: "empty-projects", label: "Empty Projects", group: "empty" },
  { value: "empty-alerts", label: "Empty Alerts", group: "empty" },
  { value: "empty-ailab", label: "Empty AI Lab", group: "empty" },
  { value: "empty-copilot", label: "Empty Copilot", group: "empty" },
  { value: "empty-map", label: "Empty Map", group: "empty" },
  { value: "empty-search", label: "Empty Search", group: "empty" },
  { value: "error-404", label: "404 Not Found", group: "error" },
  { value: "error-general", label: "General Error", group: "error" },
  { value: "error-network", label: "Network Error", group: "error" },
  { value: "error-timeout", label: "Timeout Error", group: "error" },
  { value: "error-403", label: "403 Forbidden", group: "error" },
];

/** Renders the appropriate state overlay given a DevSimState */
export function DevSimOverlay({ state, onGoHome, onRetry }: { state: DevSimState; onGoHome?: () => void; onRetry?: () => void }) {
  switch (state) {
    case "empty-dashboard": return <EmptyDashboard />;
    case "empty-projects": return <EmptyProjects />;
    case "empty-alerts": return <EmptyAlerts />;
    case "empty-ailab": return <EmptyAILab />;
    case "empty-copilot": return <EmptyCopilot />;
    case "empty-map": return <EmptyMap />;
    case "empty-search": return <EmptySearch />;
    case "error-404": return <Error404 onGoHome={onGoHome} />;
    case "error-general": return <ErrorGeneral onRetry={onRetry} />;
    case "error-network": return <ErrorNetwork onRetry={onRetry} />;
    case "error-timeout": return <ErrorTimeout onRetry={onRetry} />;
    case "error-403": return <ErrorForbidden onGoHome={onGoHome} />;
    default: return null;
  }
}
