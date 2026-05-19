import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import RateReviewIcon from "@mui/icons-material/RateReview";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FlagIcon from "@mui/icons-material/Flag";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import VerifiedIcon from "@mui/icons-material/Verified";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import CloseIcon from "@mui/icons-material/Close";
import AssignmentIcon from "@mui/icons-material/Assignment";
import DescriptionIcon from "@mui/icons-material/Description";
import GavelIcon from "@mui/icons-material/Gavel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PersonIcon from "@mui/icons-material/Person";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import MapIcon from "@mui/icons-material/Map";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import ImageIcon from "@mui/icons-material/Image";
import TableChartIcon from "@mui/icons-material/TableChart";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { Tip } from "./ui/tip";
import {
  STATUS_MAP, getProjectTimeline, getProjectAlerts, getProjectReviews,
  getRiskColor,
  type Project, type ProjectTimelineEvent, type TimelineDocument, type Alert, type PendingReview,
} from "./data";
import {
  REVIEW_GROUP_ORDER, ACTION_ICON_MAP,
} from "./RightPanel";
import { RiskGauge } from "./RiskGauge";

/* ─── Animation ─── */
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.03, delayChildren: 0.05 } } };
const fadeUp = { hidden: { opacity: 0, y: 5 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] } } };

/* ─── Tab definition ─── */
type Tab = "timeline" | "alerts" | "reviews";

const TABS: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: "alerts", label: "Alerts", Icon: NotificationsActiveIcon },
  { id: "reviews", label: "Pending", Icon: RateReviewIcon },
  { id: "timeline", label: "Timeline", Icon: AccessTimeIcon },
];

/* ─── Timeline Event type icons ─── */
const TIMELINE_TYPE_ICON: Record<ProjectTimelineEvent["type"], React.ElementType> = {
  milestone: FlagIcon,
  delay: ErrorOutlineIcon,
  approval: VerifiedIcon,
  delivery: LocalShippingIcon,
  inspection: VisibilityIcon,
  completion: CheckCircleIcon,
  drone_survey: FlightTakeoffIcon,
};

const TIMELINE_STATUS_COLOR: Record<ProjectTimelineEvent["status"], string> = {
  done: "#10B981",
  current: "#3B82F6",
  upcoming: "var(--muted-foreground)",
  overdue: "#EF4444",
};

/* ─── Document file type icons & colors ─── */
const DOC_TYPE_ICON: Record<TimelineDocument["type"], React.ElementType> = {
  pdf: DescriptionIcon,
  dwg: InsertDriveFileIcon,
  xlsx: TableChartIcon,
  docx: DescriptionIcon,
  csv: TableChartIcon,
  kmz: MapIcon,
  tiff: ImageIcon,
  ortho: MapIcon,
};
const DOC_TYPE_COLOR: Record<TimelineDocument["type"], string> = {
  pdf: "#EF4444",
  dwg: "#F59E0B",
  xlsx: "#10B981",
  docx: "#3B82F6",
  csv: "#10B981",
  kmz: "#8B5CF6",
  tiff: "#06B6D4",
  ortho: "#0B74B0",
};

/* ─── Severity config ─── */
const SEVERITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F59E0B",
  medium: "#10B981",
  low: "#10B981",
};
const SEVERITY_ICON: Record<string, React.ElementType> = {
  critical: ErrorOutlineIcon,
  high: WarningAmberIcon,
  medium: NotificationsActiveIcon,
  low: ScheduleIcon,
};

/* ─── Review type icons ─── */
const REVIEW_TYPE_ICON: Record<PendingReview["type"], React.ElementType> = {
  approval: GavelIcon,
  document: DescriptionIcon,
  inspection: VisibilityIcon,
  variance: AssignmentIcon,
  safety: HealthAndSafetyIcon,
};
const PRIORITY_COLORS: Record<string, string> = {
  high: "#EF4444",
  medium: "#F59E0B",
  low: "#10B981",
};

/* ─── Action button configs ─── */
interface ActionConfig {
  label: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
}

const ACTION_CONFIGS: Record<string, ActionConfig> = {
  Escalate: { label: "Escalate", icon: TrendingUpIcon, color: "#fff", bgColor: "#EF4444", borderColor: "rgba(239, 68, 68, 0.3)" },
  Review: { label: "Review", icon: RateReviewOutlinedIcon, color: "#fff", bgColor: "#3B82F6", borderColor: "rgba(59, 130, 246, 0.3)" },
  "Follow Up": { label: "Follow Up", icon: ChevronRightIcon, color: "#fff", bgColor: "#F59E0B", borderColor: "rgba(245, 158, 11, 0.3)" },
  Investigate: { label: "Investigate", icon: SearchIcon, color: "#fff", bgColor: "#8B5CF6", borderColor: "rgba(139, 92, 246, 0.3)" },
  Acknowledge: { label: "Acknowledge", icon: CheckCircleOutlineIcon, color: "var(--foreground)", bgColor: "var(--accent)", borderColor: "var(--border)" },
};

/* ─── Format date ─── */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
}

/* ═══════════════════════════════════════════════════════════ */
/* Main Component                                              */
/* ═══════════════════════════════════════════════════════════ */
interface ProjectFocusPanelProps {
  project: Project;
  onBack: () => void;
  onCollapseRight?: () => void;
  onViewOrtho?: (surveyDate: string) => void;
}

export function ProjectFocusPanel({ project, onBack, onCollapseRight, onViewOrtho }: ProjectFocusPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("timeline");
  const timeline = useMemo(() => getProjectTimeline(project).slice().reverse(), [project.id]);
  const alerts = useMemo(() => getProjectAlerts(project.id), [project.id]);
  const reviews = useMemo(() => getProjectReviews(project), [project.id]);

  return (
    <div className="h-full flex flex-col" style={{ background: "var(--surface-panel)" }}>
      {/* ── Tabs row with back/collapse controls ── */}
      <div className="shrink-0" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex" style={{ borderBottom: "none", margin: "0", padding: "0" }}>
          {/* Back button — inline with tabs */}
          <Tip label="Back to project list" side="bottom">
            <button
              onClick={onBack}
              className="flex items-center justify-center transition-colors shrink-0"
              style={{
                width: "32px", cursor: "pointer",
                color: "var(--muted-foreground)",
                borderRight: "1px solid var(--border)",
                background: "transparent",
              }}
            >
              <ArrowBackIcon style={{ fontSize: 12 }} />
            </button>
          </Tip>

          {TABS.map((tab, i) => {
            const active = activeTab === tab.id;
            const count = tab.id === "timeline" ? timeline.length
              : tab.id === "alerts" ? alerts.length
              : reviews.length;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 flex items-center justify-center transition-colors"
                style={{
                  padding: "8px 0",
                  gap: "4px",
                  cursor: "pointer",
                  background: active ? "var(--accent)" : "transparent",
                  borderBottom: active ? "2px solid var(--foreground)" : "2px solid transparent",
                  borderRight: i < TABS.length - 1 ? "1px solid var(--border)" : "none",
                }}
              >
                <tab.Icon style={{ fontSize: 12, color: active ? "var(--foreground)" : "var(--muted-foreground)" }} />
                <span style={{
                  fontSize: "10px",
                  fontWeight: active ? 600 : 500,
                  color: active ? "var(--foreground)" : "var(--muted-foreground)",
                }}>
                  {tab.label}
                </span>
                <span style={{
                  fontSize: "10px", fontWeight: 600,
                  color: active ? "var(--foreground)" : "var(--muted-foreground)",
                  background: active ? "var(--accent)" : "var(--el-inner)",
                  borderRadius: "4px", padding: "1px 4px",
                  fontFamily: "var(--font-mono)",
                }}>
                  {count}
                </span>
              </button>
            );
          })}

          {/* Collapse button — inline with tabs */}
          {onCollapseRight && (
            <Tip label="Collapse panel" side="left">
              <button
                onClick={onCollapseRight}
                className="flex items-center justify-center transition-colors shrink-0"
                style={{
                  width: "32px", cursor: "pointer",
                  color: "var(--muted-foreground)",
                  borderLeft: "1px solid var(--border)",
                  background: "transparent",
                }}
              >
                <ArrowBackIcon style={{ fontSize: 12, transform: "rotate(180deg)" }} />
              </button>
            </Tip>
          )}
        </div>
      </div>

      {/* ── Tab Content ── */}
      <div className="flex-1 min-h-0 overflow-y-auto" style={{ padding: "0" }}>
        <AnimatePresence mode="wait">
          {activeTab === "timeline" && (
            <motion.div key="timeline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <TimelineTab timeline={timeline} onViewOrtho={onViewOrtho} />
            </motion.div>
          )}
          {activeTab === "alerts" && (
            <motion.div key="alerts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <AlertsTab alerts={alerts} projectId={project.id} />
            </motion.div>
          )}
          {activeTab === "reviews" && (
            <motion.div key="reviews" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <ReviewsTab reviews={reviews} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/* Document Row                                                */
/* ═══════════════════════════════════════════════════════════ */
function DocumentRow({ doc }: { doc: TimelineDocument }) {
  const DocIcon = DOC_TYPE_ICON[doc.type] || AttachFileIcon;
  const docColor = DOC_TYPE_COLOR[doc.type] || "var(--muted-foreground)";
  const isOrtho = doc.type === "ortho";

  return (
    <button
      className="flex items-center w-full rounded transition-colors"
      style={{
        padding: "3px 6px",
        gap: "6px",
        cursor: "pointer",
        background: "transparent",
        border: "none",
        textAlign: "left",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--accent)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
      onClick={(e) => { e.stopPropagation(); /* Download simulation */ }}
      title={`Download ${doc.name}`}
    >
      <DocIcon style={{ fontSize: 11, color: docColor, flexShrink: 0 }} />
      <span className="flex-1 min-w-0 truncate" style={{ fontSize: "10px", color: "var(--foreground)" }}>
        {doc.name}
      </span>
      <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>
        {doc.size}
      </span>
      <FileDownloadIcon style={{ fontSize: 10, color: isOrtho ? "#0B74B0" : "var(--muted-foreground)", flexShrink: 0 }} />
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/* Timeline Tab                                                */
/* ═══════════════════════════════════════════════════════════ */
function TimelineTab({ timeline, onViewOrtho }: { timeline: ProjectTimelineEvent[]; onViewOrtho?: (surveyDate: string) => void }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleToggleDocs = useCallback((eventId: string) => {
    setExpandedId(prev => prev === eventId ? null : eventId);
  }, []);

  return timeline.length === 0 ? (
    <div className="flex flex-col items-center justify-center" style={{ padding: "60px 20px", gap: "16px" }}>
      <FlagIcon style={{ fontSize: 48, color: "var(--muted-foreground)", opacity: 0.2 }} />
      <div className="flex flex-col items-center" style={{ gap: "8px" }}>
        <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--foreground)" }}>No Timeline Data Available</span>
        <span style={{ fontSize: "11px", color: "var(--muted-foreground)", textAlign: "center", maxWidth: "280px" }}>
          Project timeline events will appear here as the project progresses.
        </span>
      </div>
    </div>
  ) : (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ padding: "10px 12px 12px" }}>
      {timeline.map((event, idx) => {
        const Icon = TIMELINE_TYPE_ICON[event.type] || FlagIcon;
        const dotColor = TIMELINE_STATUS_COLOR[event.status];
        const isLast = idx === timeline.length - 1;
        const isCurrent = event.status === "current";
        const isDone = event.status === "done";
        const isOverdue = event.status === "overdue";
        const isDroneSurvey = event.type === "drone_survey";
        const isHovered = hoveredId === event.id;
        const isExpanded = expandedId === event.id;
        const hasDocuments = event.documents && event.documents.length > 0;
        const docCount = event.documents?.length ?? 0;

        return (
          <motion.div
            key={event.id}
            variants={fadeUp}
            className="flex"
            style={{ gap: "10px", position: "relative" }}
          >
            {/* Vertical line + dot */}
            <div className="flex flex-col items-center" style={{ width: "20px", flexShrink: 0, paddingTop: "2px" }}>
              <div className="flex items-center justify-center" style={{
                width: isDroneSurvey ? "20px" : "18px",
                height: isDroneSurvey ? "20px" : "18px",
                borderRadius: isDroneSurvey ? "6px" : "50%",
                border: `2px solid ${isDroneSurvey ? "#0B74B0" : dotColor}`,
                background: isDone
                  ? (isDroneSurvey ? "#0B74B0" : dotColor)
                  : isCurrent
                    ? (isDroneSurvey ? "#0B74B020" : `${dotColor}20`)
                    : "var(--card)",
              }}>
                {isDroneSurvey ? (
                  <FlightTakeoffIcon style={{ fontSize: 10, color: isDone ? "#fff" : "#0B74B0" }} />
                ) : isDone ? (
                  <CheckCircleIcon style={{ fontSize: 10, color: "#fff" }} />
                ) : isCurrent ? (
                  <RadioButtonCheckedIcon style={{ fontSize: 10, color: dotColor }} />
                ) : isOverdue ? (
                  <ErrorOutlineIcon style={{ fontSize: 10, color: dotColor }} />
                ) : (
                  <ScheduleIcon style={{ fontSize: 8, color: "var(--muted-foreground)" }} />
                )}
              </div>
              {!isLast && (
                <div style={{
                  flex: 1, width: "1.5px", minHeight: "10px",
                  background: isDone ? dotColor : "var(--border)",
                  opacity: isDone ? 0.4 : 1,
                }} />
              )}
            </div>

            {/* Event card */}
            <div
              className="rounded-lg border transition-all"
              style={{
                flex: 1,
                padding: "10px 12px",
                marginBottom: "10px",
                background: isDroneSurvey
                  ? (isCurrent ? "var(--accent)" : "var(--el-inner)")
                  : (isCurrent ? "var(--accent)" : "var(--el-inner)"),
                borderColor: isDroneSurvey
                  ? (isCurrent ? "#0B74B0" : isHovered ? "#0B74B060" : "var(--border)")
                  : (isCurrent ? "var(--foreground)" : isOverdue ? "#EF444440" : "var(--border)"),
                cursor: hasDocuments ? "pointer" : "default",
              }}
              onMouseEnter={() => setHoveredId(event.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => hasDocuments && handleToggleDocs(event.id)}
            >
              {/* Top row: Title left, Status right — matches project list card layout */}
              <div className="flex items-start justify-between" style={{ gap: "6px", marginBottom: "6px" }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="flex items-center" style={{ gap: "6px" }}>
                    <Icon style={{ fontSize: 13, color: isDroneSurvey ? "#0B74B0" : dotColor, flexShrink: 0 }} />
                    <span className="flex-1 min-w-0 truncate" style={{
                      fontSize: "11px", fontWeight: isCurrent ? 700 : 600,
                      color: isCurrent || isOverdue ? "var(--foreground)" : isDone ? "var(--muted-foreground)" : "var(--foreground)",
                    }}>
                      {event.title}
                    </span>
                  </div>
                </div>
                <div className="flex items-center shrink-0" style={{ gap: "2px" }}>
                  {/* Status label — matching projects list: Icon 13px + label 10px/700/0.04em/uppercase */}
                  {isDroneSurvey && !event.surveyOrthoAvailable && (
                    <>
                      <ScheduleIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
                      <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" as const, color: "var(--muted-foreground)" }}>
                        SCHEDULED
                      </span>
                    </>
                  )}
                  {isDroneSurvey && event.surveyOrthoAvailable && (() => {
                    const droneStatusIcon = isDone ? CheckCircleIcon : isCurrent ? RadioButtonCheckedIcon : ScheduleIcon;
                    const DroneStatusIcon = droneStatusIcon;
                    const droneStatusLabel = isDone ? "COMPLETE" : isCurrent ? "IN PROGRESS" : "UPCOMING";
                    const droneStatusColor = isDone ? "#10B981" : isCurrent ? "#3B82F6" : "#94A3B8";
                    return (
                      <>
                        <DroneStatusIcon style={{ fontSize: 13, color: droneStatusColor }} />
                        <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" as const, color: droneStatusColor }}>
                          {droneStatusLabel}
                        </span>
                      </>
                    );
                  })()}
                  {!isDroneSurvey && (() => {
                    const StatusIcon = event.status === "done" ? CheckCircleIcon
                      : event.status === "current" ? RadioButtonCheckedIcon
                      : event.status === "overdue" ? ErrorOutlineIcon
                      : ScheduleIcon;
                    const statusLabel = event.status === "done" ? "COMPLETE" : event.status === "current" ? "IN PROGRESS" : event.status === "overdue" ? "OVERDUE" : "UPCOMING";
                    return (
                      <>
                        <StatusIcon style={{ fontSize: 13, color: dotColor }} />
                        <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" as const, color: dotColor }}>
                          {statusLabel}
                        </span>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Description */}
              <p style={{
                fontSize: "10px", color: "var(--muted-foreground)",
                margin: 0, lineHeight: 1.5,
              }}>
                {event.description}
              </p>

              {/* Drone survey progress bar */}
              {isDroneSurvey && event.surveyProgress !== undefined && event.surveyOrthoAvailable && (
                <div style={{ marginTop: "8px" }}>
                  <div className="flex items-center justify-between" style={{ marginBottom: "3px" }}>
                    <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#0B74B0", fontWeight: 600 }}>
                      Site Progress at Survey
                    </span>
                    <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "#0B74B0", fontWeight: 700 }}>
                      {event.surveyProgress}%
                    </span>
                  </div>
                  <div style={{
                    height: "3px", borderRadius: "2px",
                    background: "var(--border)", overflow: "hidden",
                  }}>
                    <div style={{
                      height: "100%", borderRadius: "2px",
                      width: `${event.surveyProgress}%`,
                      background: "linear-gradient(90deg, #0B74B0, #75479C)",
                      transition: "width 0.5s ease",
                    }} />
                  </div>
                </div>
              )}

              {/* Footer: date + ortho button + accordion chevron */}
              <div className="flex items-center justify-between" style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px solid var(--border)", gap: "6px" }}>
                <span style={{
                  fontSize: "10px", fontFamily: "var(--font-mono)",
                  color: isOverdue ? "#EF4444" : "var(--muted-foreground)",
                  fontWeight: 500,
                }}>
                  {formatDate(event.date)}
                </span>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  {/* Open Orthomosaic button for drone surveys */}
                  {isDroneSurvey && event.surveyOrthoAvailable && onViewOrtho && (
                    <button
                      className="flex items-center rounded transition-colors"
                      style={{
                        gap: "3px", padding: "1px 6px",
                        background: "#0B74B015",
                        border: "1px solid #0B74B030",
                        borderRadius: "4px",
                        cursor: "pointer",
                        opacity: isHovered ? 1 : 0.7,
                        transition: "opacity 0.2s, background 0.2s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#0B74B025"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#0B74B015"; }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewOrtho(event.date);
                      }}
                      title="Open plant orthomosaic from this survey date"
                    >
                      <MapIcon style={{ fontSize: 10, color: "#0B74B0" }} />
                      <span style={{ fontSize: "10px", fontWeight: 600, color: "#0B74B0", fontFamily: "var(--font-mono)" }}>
                        ORTHOMOSAIC
                      </span>
                    </button>
                  )}
                  {/* Document indicator + accordion chevron */}
                  {hasDocuments && (
                    <span className="flex items-center" style={{
                      gap: "2px", flexShrink: 0,
                      opacity: isHovered || isExpanded ? 1 : 0.5,
                      transition: "opacity 0.2s",
                    }}>
                      <AttachFileIcon style={{ fontSize: 10, color: "var(--muted-foreground)" }} />
                      <span style={{
                        fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600,
                        color: "var(--muted-foreground)",
                      }}>
                        {docCount}
                      </span>
                      <KeyboardArrowDownIcon style={{
                        fontSize: 14, color: "var(--muted-foreground)",
                        transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }} />
                    </span>
                  )}
                </div>
              </div>

              {/* ── Documents panel (accordion — click only) ── */}
              <AnimatePresence>
                {isExpanded && hasDocuments && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                    style={{ overflow: "hidden" }}
                  >
                    <div style={{
                      marginTop: "5px",
                      paddingTop: "5px",
                      borderTop: "1px solid var(--border)",
                    }}>
                      <div className="flex items-center" style={{ gap: "4px", marginBottom: "3px" }}>
                        <AttachFileIcon style={{ fontSize: 10, color: "var(--muted-foreground)" }} />
                        <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)" }}>
                          Documents
                        </span>
                      </div>
                      <div className="flex flex-col" style={{ gap: "1px" }}>
                        {event.documents!.map((doc, dIdx) => (
                          <DocumentRow key={`${event.id}-doc-${dIdx}`} doc={doc} />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════ */
/* Alerts Tab                                                  */
/* ═══════════════════════════════════════════════════════════ */
function AlertsTab({ alerts, projectId }: { alerts: Alert[]; projectId: string }) {
  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ padding: "32px 16px", gap: "8px" }}>
        <CheckCircleIcon style={{ fontSize: 28, color: "#10B981", opacity: 0.6 }} />
        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>No Active Alerts</span>
        <span style={{ fontSize: "10px", color: "var(--muted-foreground)", textAlign: "center" }}>
          Project {projectId} has no pending alerts.
        </span>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ padding: "4px 0", overflowX: "hidden" }}>
      {alerts.map((alert, idx) => {
        const color = getRiskColor(alert.riskScore);
        const SevIcon = alert.riskScore >= 80 ? ErrorOutlineIcon : alert.riskScore >= 60 ? WarningAmberIcon : InfoOutlinedIcon;
        // Define DATA_SOURCES locally for ProjectFocusPanel
        const DATA_SOURCES: Record<string, { label: string; color: string }> = {
          dpr: { label: "DPR Ingestion Agent", color: "#06B6D4" },
          p6: { label: "Primavera P6 Sync", color: "#3B82F6" },
          risk: { label: "ML Risk Engine", color: "#F59E0B" },
          weather: { label: "IMD Weather API", color: "#A78BFA" },
          quality: { label: "QA Inspection Agent", color: "#10B981" },
          pipeline: { label: "Automation Pipeline", color: "#06B6D4" },
          safety: { label: "HSE Safety Module", color: "#10B981" },
          procurement: { label: "Supply Chain Tracker", color: "#F59E0B" },
          executive: { label: "Executive Summary AI", color: "#A78BFA" },
          budget: { label: "SAP Finance Module", color: "#F59E0B" },
          milestone: { label: "Milestone Tracker", color: "#10B981" },
          schedule: { label: "Primavera Schedule Engine", color: "#3B82F6" },
        };
        const ALERT_SOURCE_MAP: Record<string, string> = {
          Schedule: "schedule",
          Cost: "budget",
          Weather: "weather",
          Resource: "risk",
          Quality: "quality",
          Logistics: "procurement",
          Procurement: "procurement",
          Transmission: "risk",
          Contract: "budget",
          "Data Quality": "dpr",
        };
        const sourceKey = alert.source || ALERT_SOURCE_MAP[alert.category] || "risk";
        const allSources = alert.sources || [sourceKey];
        const primarySourceLabel = DATA_SOURCES[allSources[0]]?.label || allSources[0];
        const sourceName = allSources.length === 1
          ? primarySourceLabel
          : `${primarySourceLabel} + ${allSources.length - 1} more`;

        // Get contextual actions
        const getAlertActionsFromSource = (source: string): { primary: string; secondary: string } => {
          const sourceToCategory: Record<string, string> = {
            budget: "Budget",
            procurement: "Procurement",
            schedule: "Schedule",
            risk: "Schedule",
            dpr: "Data Quality",
            quality: "Quality",
            p6: "Schedule",
            pipeline: "Schedule",
            weather: "Schedule",
            safety: "Quality",
            milestone: "Schedule",
            executive: "Schedule",
          };
          const category = sourceToCategory[source] || "Schedule";
          const categoryActions: Record<string, { primary: string; secondary: string }> = {
            Procurement: { primary: "Escalate", secondary: "Acknowledge" },
            Schedule: { primary: "Review", secondary: "Acknowledge" },
            Logistics: { primary: "Follow Up", secondary: "Acknowledge" },
            Cost: { primary: "Review", secondary: "Acknowledge" },
            Budget: { primary: "Review", secondary: "Acknowledge" },
            Transmission: { primary: "Escalate", secondary: "Acknowledge" },
            "Data Quality": { primary: "Investigate", secondary: "Acknowledge" },
            Quality: { primary: "Investigate", secondary: "Acknowledge" },
            Contract: { primary: "Review", secondary: "Acknowledge" },
          };
          return categoryActions[category] || { primary: "Review", secondary: "Acknowledge" };
        };
        const actions = getAlertActionsFromSource(sourceKey);

        return (
          <motion.div
            key={alert.id}
            variants={fadeUp}
            className="text-left transition-colors hover:bg-accent/30 group cursor-pointer"
            style={{ padding: "10px 14px", overflow: "hidden" }}
          >
            <div className="flex items-center" style={{ gap: "4px", marginBottom: "4px" }}>
              <SevIcon style={{ fontSize: 10, color }} />
              <span style={{ fontSize: "9px", fontWeight: 600, color, letterSpacing: "0.02em" }}>
                {alert.riskScore >= 80 ? "CRITICAL" : alert.riskScore >= 60 ? "WARNING" : "INFO"}
              </span>
            </div>

            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)", lineHeight: 1.45, marginBottom: "4px", wordBreak: "break-word" }}>
              {alert.title}
            </div>

            <div style={{ fontSize: "10px", color: "var(--muted-foreground)", lineHeight: 1.45, marginBottom: "8px", wordBreak: "break-word" }}>
              {alert.description}
            </div>

            <div className="flex items-center" style={{ gap: "6px" }}>
              <div className="flex items-center" style={{ gap: "6px", minWidth: 0 }}>
                <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>via {sourceName}</span>
                <span style={{ fontSize: "9px", color: "var(--el-text-quaternary)" }}>&middot;</span>
                <span style={{ fontSize: "9px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{alert.timestamp}</span>
              </div>
            </div>

            <div className="flex items-center flex-wrap" style={{ gap: "10px", marginTop: "10px" }}>
              <RiskGauge score={alert.riskScore} size={40} />
              <span style={{
                fontSize: "10px",
                fontWeight: 500,
                color: "var(--muted-foreground)",
                background: "var(--accent)",
                border: "1px solid var(--border)",
                borderRadius: "9999px",
                padding: "3px 10px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "100%",
              }}>
                {alert.category}
              </span>
            </div>

            {/* Inline action buttons — appear on hover */}
            <div
              className="flex items-center transition-all duration-200 opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-[40px] group-hover:mt-[10px]"
              style={{ gap: "6px" }}
            >
              {(() => {
                const primaryConfig = ACTION_CONFIGS[actions.primary];
                const secondaryConfig = ACTION_CONFIGS[actions.secondary];
                const PrimaryIcon = primaryConfig.icon;
                const SecondaryIcon = secondaryConfig.icon;
                return (
                  <>
                    <button
                      className="flex items-center rounded-md transition-all hover:opacity-90"
                      style={{
                        gap: "4px", padding: "4px 8px", fontSize: "10px", fontWeight: 600,
                        color: "var(--foreground)", background: "var(--accent)",
                        border: "1px solid var(--border)", cursor: "pointer",
                        whiteSpace: "nowrap", lineHeight: 1,
                      }}
                      onClick={(e) => { e.stopPropagation(); }}
                    >
                      <RateReviewOutlinedIcon style={{ fontSize: 11 }} />
                      <span>Review</span>
                    </button>
                    <button
                      className="flex items-center rounded-md transition-all hover:opacity-90"
                      style={{
                        gap: "4px", padding: "4px 8px", fontSize: "10px", fontWeight: 600,
                        color: primaryConfig.color, background: primaryConfig.bgColor,
                        border: `1px solid ${primaryConfig.borderColor}`, cursor: "pointer",
                        whiteSpace: "nowrap", lineHeight: 1,
                      }}
                      onClick={(e) => { e.stopPropagation(); }}
                    >
                      <PrimaryIcon style={{ fontSize: 11 }} />
                      <span>{primaryConfig.label}</span>
                    </button>
                    <button
                      className="flex items-center rounded-md transition-all hover:opacity-90"
                      style={{
                        gap: "4px", padding: "4px 8px", fontSize: "10px", fontWeight: 600,
                        color: secondaryConfig.color, background: secondaryConfig.bgColor,
                        border: `1px solid ${secondaryConfig.borderColor}`, cursor: "pointer",
                        whiteSpace: "nowrap", lineHeight: 1,
                      }}
                      onClick={(e) => { e.stopPropagation(); }}
                    >
                      <SecondaryIcon style={{ fontSize: 11 }} />
                      <span>{secondaryConfig.label}</span>
                    </button>
                  </>
                );
              })()}
            </div>
            {idx < alerts.length - 1 && (
              <div style={{ height: "1px", background: "var(--divider-line)", marginTop: "14px" }} />
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/* Pending Reviews Tab                                         */
/* ══════════════════════════════���════════════════════════════ */

/* Map PendingReview.type → action group key (matching homepage REVIEW_GROUP_ORDER) */
const REVIEW_TYPE_TO_ACTION: Record<PendingReview["type"], string> = {
  approval: "APPROVE",
  document: "REVIEW",
  inspection: "REVIEW",
  variance: "RESOLVE",
  safety: "SIGN OFF",
};

/* Avatar helpers (mirroring homepage RightPanel) */
const AVATAR_COLORS = ["#06B6D4", "#3B82F6", "#A78BFA", "#F59E0B", "#10B981", "#EC4899"];
function getReviewAvatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = Math.imul(31, h) + name.charCodeAt(i) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}
function getReviewInitials(name: string): string {
  const parts = name.replace(/^Dr\.\s*/i, "").split(/[\s,]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0]?.[0]?.toUpperCase() || "?";
}

function ReviewsTab({ reviews }: { reviews: PendingReview[] }) {
  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ padding: "32px 16px", gap: "8px" }}>
        <CheckCircleIcon style={{ fontSize: 28, color: "#10B981", opacity: 0.6 }} />
        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--foreground)" }}>No Pending Reviews</span>
        <span style={{ fontSize: "10px", color: "var(--muted-foreground)", textAlign: "center" }}>
          All reviews are up to date.
        </span>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" style={{ padding: "6px 0" }}>
      {REVIEW_GROUP_ORDER.map(group => {
        const groupItems = reviews.filter(r => REVIEW_TYPE_TO_ACTION[r.type] === group.key);
        if (groupItems.length === 0) return null;
        const GroupIcon = ACTION_ICON_MAP[group.key] || InfoOutlinedIcon;
        const neutralColor = "var(--muted-foreground)";
        const dividerColor = "var(--border)";
        return (
          <motion.div key={group.key} variants={fadeUp} style={{ marginBottom: "4px" }}>
            {/* Category section header — centered with dividers, neutral tone (matches homepage) */}
            <div className="flex items-center" style={{ padding: "16px 16px 8px", gap: "8px" }}>
              <div style={{ flex: 1, height: "1px", background: dividerColor }} />
              <div className="flex items-center shrink-0" style={{ gap: "5px" }}>
                <GroupIcon style={{ fontSize: 12, color: neutralColor }} />
                <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: neutralColor, whiteSpace: "nowrap" }}>
                  {group.label}
                </span>
                <span style={{ fontSize: "9px", fontWeight: 600, color: "var(--muted-foreground)", background: "var(--accent)", borderRadius: "9999px", padding: "2px 7px" }}>
                  {groupItems.length}
                </span>
              </div>
              <div style={{ flex: 1, height: "1px", background: dividerColor }} />
            </div>
            {/* Items in this group — contained in a subtle card with left accent (matches homepage) */}
            <div style={{
              margin: "0 10px 8px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              borderLeft: "2px solid var(--border)",
              background: "var(--el-inner)",
              overflow: "hidden",
            }}>
              {groupItems.map((review, i) => {
                const prioColor = PRIORITY_COLORS[review.priority] || "var(--muted-foreground)";
                const initials = getReviewInitials(review.assignee);
                const avatarBg = getReviewAvatarColor(review.assignee);
                return (
                  <div key={review.id} style={{ borderBottom: i < groupItems.length - 1 ? "1px solid var(--divider-line)" : "none" }}>
                    <div
                      className="group cursor-pointer hover:bg-accent/30 transition-colors"
                      style={{ padding: "14px 16px", overflow: "hidden" }}
                    >
                      {/* Main text — primary content (matches homepage FeedEntry review mode) */}
                      <p style={{ fontSize: "12px", lineHeight: 1.55, margin: 0, color: "var(--foreground)", wordBreak: "break-word", overflowWrap: "break-word" }}>
                        {review.title}
                      </p>
                      {/* Description */}
                      <p style={{ fontSize: "10px", lineHeight: 1.4, margin: "4px 0 0", color: "var(--muted-foreground)" }}>
                        {review.description}
                      </p>
                      {/* Metadata row — assignee avatar + name · priority · due date (matches homepage) */}
                      <div className="flex items-center flex-wrap" style={{ gap: "8px", marginTop: "10px" }}>
                        {/* Assignee avatar + name */}
                        <div className="flex items-center" style={{ gap: "5px", minWidth: 0 }}>
                          <div style={{
                            width: "18px", height: "18px", borderRadius: "50%",
                            background: `${avatarBg}25`, border: `1px solid ${avatarBg}40`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            flexShrink: 0,
                          }}>
                            <span style={{ fontSize: "9px", fontWeight: 700, color: avatarBg, lineHeight: 1 }}>{initials}</span>
                          </div>
                          <span style={{ fontSize: "10px", color: "var(--foreground)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {review.assignee}
                          </span>
                        </div>
                        <span style={{ fontSize: "10px", color: "var(--el-text-quaternary)" }}>&middot;</span>
                        {/* Priority badge */}
                        <span style={{
                          fontSize: "10px", fontWeight: 600, color: prioColor,
                          textTransform: "uppercase", fontFamily: "var(--font-mono)",
                        }}>
                          {review.priority}
                        </span>
                        <span style={{ fontSize: "10px", color: "var(--el-text-quaternary)" }}>&middot;</span>
                        {/* Due date */}
                        <span style={{ fontSize: "10px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                          Due {review.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
