import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import CloseIcon from "@mui/icons-material/Close";
import ViewCompactIcon from "@mui/icons-material/ViewCompact";
import PaletteIcon from "@mui/icons-material/Palette";
import TranslateIcon from "@mui/icons-material/Translate";
import NotificationsIcon from "@mui/icons-material/Notifications";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PersonIcon from "@mui/icons-material/Person";
import KeyboardIcon from "@mui/icons-material/Keyboard";
import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CodeIcon from "@mui/icons-material/Code";
import MapIcon from "@mui/icons-material/Map";
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar";
import ContrastIcon from "@mui/icons-material/Contrast";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Tip } from "./ui/tip";
import { DEV_SIM_OPTIONS, type DevSimState } from "./EmptyErrorStates";
import BugReportIcon from "@mui/icons-material/BugReport";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import { useIsMobile, useIsTablet } from "./useMediaQuery";

export type Density = "normal" | "dense";
export type ContrastMode = "default" | "wcag-aa" | "wcag-aaa";

type SectionId = "layout" | "appearance" | "language" | "notifications" | "account" | "shortcuts" | "devtools";

interface Section {
  id: SectionId;
  label: string;
  icon: React.ReactNode;
  group: "workspace" | "personal";
}

const SECTIONS: Section[] = [
  { id: "layout", label: "Layout & Density", icon: <ViewCompactIcon style={{ fontSize: 16 }} />, group: "workspace" },
  { id: "appearance", label: "Appearance", icon: <PaletteIcon style={{ fontSize: 16 }} />, group: "workspace" },
  { id: "language", label: "Language & Region", icon: <TranslateIcon style={{ fontSize: 16 }} />, group: "workspace" },
  { id: "shortcuts", label: "Keyboard Shortcuts", icon: <KeyboardIcon style={{ fontSize: 16 }} />, group: "workspace" },
  { id: "devtools", label: "Dev Tools", icon: <CodeIcon style={{ fontSize: 16 }} />, group: "workspace" },
  { id: "notifications", label: "Notifications", icon: <NotificationsIcon style={{ fontSize: 16 }} />, group: "personal" },
  { id: "account", label: "My Account", icon: <PersonIcon style={{ fontSize: 16 }} />, group: "personal" },
];

interface PreferencesModalProps {
  open: boolean;
  onClose: () => void;
  density: Density;
  onDensityChange: (d: Density) => void;
  alertsBellMode: boolean;
  onAlertsBellModeChange: (v: boolean) => void;
  showProjectCards?: boolean;
  onShowProjectCardsChange?: (v: boolean) => void;
  contrastMode?: ContrastMode;
  onContrastModeChange?: (mode: ContrastMode) => void;
  devSimState?: DevSimState;
  onDevSimStateChange?: (s: DevSimState) => void;
  sbsPanelEnabled?: boolean;
  onSbsPanelEnabledChange?: (v: boolean) => void;
  mapTooltipEnabled?: boolean;
  onMapTooltipEnabledChange?: (v: boolean) => void;
}

/* ── Density selector cards ── */
function DensityOption({ id, active, label, description, icon, onClick }: {
  id: string; active: boolean; label: string; description: string; icon: React.ReactNode; onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="flex items-start text-left"
      style={{
        gap: "12px", padding: "14px 16px", borderRadius: "10px",
        border: active ? "1.5px solid var(--foreground)" : "1px solid var(--card-border)",
        background: active ? "var(--accent)" : "var(--el-inner)",
        cursor: "pointer", transition: "border-color 0.2s, background 0.2s",
        width: "100%",
      }}
    >
      <div
        className="shrink-0 flex items-center justify-center rounded-md"
        style={{
          width: "36px", height: "36px",
          background: active ? "var(--accent)" : "var(--el-inner)",
          color: active ? "var(--foreground)" : "var(--muted-foreground)",
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 600 }}>{label}</div>
        <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px", lineHeight: 1.4 }}>{description}</div>
      </div>
      <div
        className="shrink-0 ml-auto"
        style={{
          width: "16px", height: "16px", borderRadius: "50%",
          border: active ? "5px solid var(--foreground)" : "1.5px solid var(--card-border)",
          transition: "border 0.2s",
          marginTop: "2px",
        }}
      />
    </button>
  );
}

/* ── Contrast Mode selector cards ── */
function ContrastOption({ active, label, description, level, onClick }: {
  active: boolean; label: string; description: string; level: string; onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="flex items-center text-left"
      style={{
        gap: "12px", padding: "12px 16px",
        background: active ? "var(--accent)" : "var(--el-inner)",
        cursor: "pointer", transition: "background 0.2s",
        width: "100%",
      }}
    >
      <div
        className="shrink-0 flex items-center justify-center rounded-md"
        style={{
          width: "32px", height: "32px",
          background: active ? "var(--accent)" : "var(--el-inner)",
          color: active ? "var(--foreground)" : "var(--muted-foreground)",
        }}
      >
        <ContrastIcon style={{ fontSize: 16 }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>{label}</div>
        <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px", lineHeight: 1.4 }}>{description}</div>
      </div>
      <div className="shrink-0 flex items-center" style={{ gap: "8px" }}>
        <span style={{ fontSize: "10px", fontWeight: 600, fontFamily: "var(--font-mono)", color: active ? "var(--foreground)" : "var(--muted-foreground)" }}>{level}</span>
        <div
          style={{
            width: "16px", height: "16px", borderRadius: "50%",
            border: active ? "5px solid var(--foreground)" : "1.5px solid var(--card-border)",
            transition: "border 0.2s",
          }}
        />
      </div>
    </button>
  );
}

export function PreferencesModal({ open, onClose, density, onDensityChange, alertsBellMode, onAlertsBellModeChange, showProjectCards, onShowProjectCardsChange, contrastMode, onContrastModeChange, devSimState, onDevSimStateChange, sbsPanelEnabled, onSbsPanelEnabledChange, mapTooltipEnabled, onMapTooltipEnabledChange }: PreferencesModalProps) {
  const [activeSection, setActiveSection] = useState<SectionId>("layout");
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  // Escape key dismisses modal
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const renderSection = () => {
    switch (activeSection) {

      /* ── Layout & Density ── */
      case "layout":
        return (
          <div style={{ display: "contents" }}>
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>DENSITY</span>
            </div>
            <div className="flex flex-col" style={{ gap: "8px", marginBottom: "28px" }}>
              <DensityOption
                id="normal"
                active={density === "normal"}
                label="Normal"
                description="Default spacing and padding. Recommended for standard displays."
                icon={<ViewAgendaIcon style={{ fontSize: 18 }} />}
                onClick={() => onDensityChange("normal")}
              />
              <DensityOption
                id="dense"
                active={density === "dense"}
                label="Dense"
                description="Compact layout with tighter spacing. Ideal for data-heavy views."
                icon={<DashboardIcon style={{ fontSize: 18 }} />}
                onClick={() => onDensityChange("dense")}
              />
            </div>

            {/* Project Cards Toggle */}
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>SIDEBAR</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              <div
                className="flex items-center justify-between"
                style={{ padding: "14px 16px", background: "var(--el-inner)" }}
              >
                <div className="flex items-center" style={{ gap: "10px" }}>
                  <div
                    className="shrink-0 flex items-center justify-center rounded-md"
                    style={{
                      width: "32px", height: "32px",
                      background: showProjectCards ? "rgba(6,182,212,0.12)" : "var(--el-inner)",
                      color: showProjectCards ? "#06B6D4" : "var(--muted-foreground)",
                    }}
                  >
                    <MapIcon style={{ fontSize: 16 }} />
                  </div>
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Project Cards</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px", lineHeight: 1.4 }}>
                      Show project summary cards in the left sidebar below navigation.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onShowProjectCardsChange?.(!showProjectCards); }}
                  style={{
                    width: "34px", height: "18px", borderRadius: "9px", padding: "2px",
                    background: showProjectCards ? "#06B6D4" : "#555",
                    display: "flex", alignItems: "center",
                    justifyContent: showProjectCards ? "flex-end" : "flex-start",
                    transition: "background 0.2s", cursor: "pointer", flexShrink: 0,
                    border: "none",
                  }}
                >
                  <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#fff", transition: "transform 0.2s" }} />
                </button>
              </div>
            </div>

            {/* SBS Panel Toggle */}
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px", marginTop: "28px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>SBS PANEL</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {/* SBS Panel Enable/Disable */}
              <div
                className="flex items-center justify-between"
                style={{ padding: "14px 16px", background: "var(--el-inner)" }}
              >
                <div className="flex items-center" style={{ gap: "10px" }}>
                  <div
                    className="shrink-0 flex items-center justify-center rounded-md"
                    style={{
                      width: "32px", height: "32px",
                      background: (sbsPanelEnabled ?? true) ? "rgba(167,139,250,0.12)" : "var(--el-inner)",
                      color: (sbsPanelEnabled ?? true) ? "#A78BFA" : "var(--muted-foreground)",
                    }}
                  >
                    <ViewSidebarIcon style={{ fontSize: 16 }} />
                  </div>
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Side-by-Side View</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px", lineHeight: 1.4 }}>
                      Open a full SBS detail panel when clicking a state on the map.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const newVal = !(sbsPanelEnabled ?? true);
                    onSbsPanelEnabledChange?.(newVal);
                    // Mutually exclusive: enabling SBS disables tooltip, disabling SBS enables tooltip
                    if (newVal) {
                      onMapTooltipEnabledChange?.(false);
                    } else {
                      onMapTooltipEnabledChange?.(true);
                    }
                  }}
                  style={{
                    width: "34px", height: "18px", borderRadius: "9px", padding: "2px",
                    background: (sbsPanelEnabled ?? true) ? "#A78BFA" : "#555",
                    display: "flex", alignItems: "center",
                    justifyContent: (sbsPanelEnabled ?? true) ? "flex-end" : "flex-start",
                    transition: "background 0.2s", cursor: "pointer", flexShrink: 0,
                    border: "none",
                  }}
                >
                  <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#fff", transition: "transform 0.2s" }} />
                </button>
              </div>

              {/* Map State Tooltip — nested sub-option, only visible when SBS is active */}
              {(sbsPanelEnabled ?? true) && (
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px 12px 58px", background: "var(--el-inner)", borderTop: "1px solid var(--card-border)" }}
                >
                  <div className="flex items-center" style={{ gap: "10px" }}>
                    <div
                      className="shrink-0 flex items-center justify-center rounded-md"
                      style={{
                        width: "28px", height: "28px",
                        background: (mapTooltipEnabled ?? false) ? "rgba(6,182,212,0.12)" : "var(--el-inner)",
                        color: (mapTooltipEnabled ?? false) ? "#06B6D4" : "var(--muted-foreground)",
                      }}
                    >
                      <MapIcon style={{ fontSize: 14 }} />
                    </div>
                    <div>
                      <div className="text-foreground" style={{ fontSize: "11px", fontWeight: 500 }}>Map State Tooltip</div>
                      <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "1px", lineHeight: 1.4 }}>
                        Show the contextual tooltip overlay when clicking a state. Disabled when SBS is active.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const newVal = !(mapTooltipEnabled ?? false);
                      onMapTooltipEnabledChange?.(newVal);
                      // Mutually exclusive: enabling tooltip disables SBS
                      if (newVal) {
                        onSbsPanelEnabledChange?.(false);
                      }
                    }}
                    style={{
                      width: "34px", height: "18px", borderRadius: "9px", padding: "2px",
                      background: (mapTooltipEnabled ?? false) ? "#06B6D4" : "#555",
                      display: "flex", alignItems: "center",
                      justifyContent: (mapTooltipEnabled ?? false) ? "flex-end" : "flex-start",
                      transition: "background 0.2s", cursor: "pointer", flexShrink: 0,
                      border: "none",
                    }}
                  >
                    <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#fff", transition: "transform 0.2s" }} />
                  </button>
                </div>
              )}
            </div>
          </div>
        );

      /* ── Appearance ── */
      case "appearance":
        return (
          <div style={{ display: "contents" }}>
            {/* Contrast Mode */}
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>CONTRAST MODE</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)", marginBottom: "28px" }}>
              <ContrastOption
                active={(contrastMode ?? "default") === "default"}
                label="Default"
                description="Standard contrast ratios. Optimized for dark-mode readability."
                level="—"
                onClick={() => onContrastModeChange?.("default")}
              />
              <ContrastOption
                active={(contrastMode ?? "default") === "wcag-aa"}
                label="WCAG AA"
                description="4.5:1 contrast for normal text, 3:1 for large text. Meets accessibility standards."
                level="AA"
                onClick={() => onContrastModeChange?.("wcag-aa")}
              />
              <ContrastOption
                active={(contrastMode ?? "default") === "wcag-aaa"}
                label="WCAG AAA"
                description="7:1 contrast for normal text, 4.5:1 for large text. Maximum accessibility."
                level="AAA"
                onClick={() => onContrastModeChange?.("wcag-aaa")}
              />
            </div>

            {/* Visual Preferences */}
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>VISUAL</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              <div
                className="flex items-center justify-between"
                style={{ padding: "12px 16px", background: "var(--el-inner)" }}
              >
                <div className="flex items-center" style={{ gap: "10px" }}>
                  <VisibilityIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Animations</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>Smooth transitions and motion effects throughout the app.</div>
                  </div>
                </div>
                <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>ON</span>
              </div>
              <div
                className="flex items-center justify-between"
                style={{ padding: "12px 16px", background: "var(--el-inner)" }}
              >
                <div>
                  <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Theme</div>
                  <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>Dark mode with glass-panel aesthetic.</div>
                </div>
                <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>DARK</span>
              </div>
            </div>
          </div>
        );

      /* ── Language ── */
      case "language":
        return (
          <div style={{ display: "contents" }}>
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>LOCALE</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {[
                { label: "Language", value: "English (US)" },
                { label: "Timezone", value: "IST (UTC+5:30)" },
                { label: "Date Format", value: "DD MMM YYYY" },
                { label: "Number Format", value: "1,00,000.00 (Indian)" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>{item.label}</div>
                  <span style={{ fontSize: "11px", color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* ── Notifications ── */
      case "notifications":
        return (
          <div style={{ display: "contents" }}>
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>ALERT DELIVERY</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              <div
                className="flex items-center justify-between"
                style={{ padding: "14px 16px", background: "var(--el-inner)" }}
              >
                <div className="flex items-center" style={{ gap: "10px" }}>
                  <div
                    className="shrink-0 flex items-center justify-center rounded-md"
                    style={{
                      width: "32px", height: "32px",
                      background: alertsBellMode ? "rgba(234,179,8,0.12)" : "var(--el-inner)",
                      color: alertsBellMode ? "#EAB308" : "var(--muted-foreground)",
                    }}
                  >
                    <NotificationsActiveIcon style={{ fontSize: 16 }} />
                  </div>
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Bell Alerts</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px", lineHeight: 1.4 }}>
                      Show alert notifications via the top-bar bell icon with badge count.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onAlertsBellModeChange(!alertsBellMode); }}
                  style={{
                    width: "34px", height: "18px", borderRadius: "9px", padding: "2px",
                    background: alertsBellMode ? "#EAB308" : "#555",
                    display: "flex", alignItems: "center",
                    justifyContent: alertsBellMode ? "flex-end" : "flex-start",
                    transition: "background 0.2s", cursor: "pointer", flexShrink: 0,
                    border: "none",
                  }}
                >
                  <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#fff", transition: "transform 0.2s" }} />
                </button>
              </div>
            </div>

            <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px", marginTop: "28px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>CHANNELS</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {[
                { label: "Email Digest", sub: "Daily summary of critical alerts", status: "Active" },
                { label: "SMS Alerts", sub: "High-severity alerts via SMS", status: "Disabled" },
                { label: "Slack Integration", sub: "Push alerts to #pmag-alerts channel", status: "Coming soon" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>{item.label}</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>{item.sub}</div>
                  </div>
                  <span style={{
                    fontSize: "10px", fontWeight: 600,
                    color: item.status === "Active" ? "#10B981" : item.status === "Disabled" ? "#EF4444" : "var(--muted-foreground)",
                    fontStyle: item.status === "Coming soon" ? "italic" : "normal",
                  }}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* ── Account ── */
      case "account":
        return (
          <div style={{ display: "contents" }}>
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>PROFILE</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {[
                { label: "Name", value: "Rajesh Sharma" },
                { label: "Role", value: "CXO" },
                { label: "Email", value: "r.sharma@adanigreen.com" },
                { label: "Department", value: "Project Management" },
                { label: "Last Login", value: "10 Mar 2026, 09:42 IST" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div className="text-muted-foreground" style={{ fontSize: "11px", fontWeight: 500 }}>{item.label}</div>
                  <span className="text-foreground" style={{ fontSize: "11px", fontFamily: "var(--font-mono)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        );

      /* ── Keyboard Shortcuts ── */
      case "shortcuts":
        return (
          <div style={{ display: "contents" }}>
            <div className="flex items-center" style={{ gap: "6px", marginBottom: "16px" }}>
              <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>KEYBOARD SHORTCUTS</span>
            </div>
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {[
                { keys: ["Ctrl", "K"], desc: "Open search" },
                { keys: ["Ctrl", "/"], desc: "Open Adani Intelligence" },
                { keys: ["Ctrl", ","], desc: "Open Preferences" },
                { keys: ["Esc"], desc: "Close modal / Go back" },
                { keys: ["Ctrl", "B"], desc: "Toggle sidebar" },
                { keys: ["1"], desc: "Dashboard" },
                { keys: ["2"], desc: "Map View" },
                { keys: ["3"], desc: "AI Lab" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between"
                  style={{ padding: "10px 16px", background: "var(--el-inner)" }}
                >
                  <span className="text-muted-foreground" style={{ fontSize: "11px" }}>{item.desc}</span>
                  <div className="flex items-center" style={{ gap: "4px" }}>
                    {item.keys.map((k, j) => (
                      <kbd
                        key={j}
                        style={{
                          fontSize: "10px", fontFamily: "var(--font-mono)", fontWeight: 600,
                          padding: "2px 6px", borderRadius: "4px",
                          background: "var(--accent)", border: "1px solid var(--card-border)",
                          color: "var(--foreground)",
                        }}
                      >{k}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      /* ── Dev Tools ── */
      case "devtools":
        return (
          <div style={{ display: "contents" }}>
            {/* ── State Simulator ── */}
            <div style={{ marginBottom: "28px" }}>
              <div className="flex items-center justify-between" style={{ gap: "6px", marginBottom: "12px" }}>
                <div className="flex items-center" style={{ gap: "6px" }}>
                  <BugReportIcon style={{ fontSize: 14, color: "#F59E0B" }} />
                  <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>STATE SIMULATOR</span>
                </div>
                {devSimState && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDevSimStateChange?.(null); }}
                    className="flex items-center transition-colors hover:bg-white/10"
                    style={{
                      gap: "4px", padding: "3px 10px", borderRadius: "6px",
                      background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)",
                      cursor: "pointer", color: "#EF4444", fontSize: "10px", fontWeight: 600,
                    }}
                  >
                    <StopIcon style={{ fontSize: 12 }} />
                    STOP SIM
                  </button>
                )}
              </div>
              <div className="text-muted-foreground" style={{ fontSize: "10px", marginBottom: "12px", lineHeight: 1.5 }}>
                Trigger empty states or error screens across the app for testing. Click a state to simulate it — the modal will close and the state will overlay the main content.
              </div>

              {/* Empty States */}
              <div style={{ marginBottom: "12px" }}>
                <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", marginBottom: "6px", display: "block" }}>EMPTY STATES</span>
              </div>
              <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)", marginBottom: "16px" }}>
                {DEV_SIM_OPTIONS.filter(o => o.group === "empty").map(opt => {
                  const isActive = devSimState === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className="flex items-center justify-between text-left transition-colors hover:bg-white/5"
                      style={{ padding: "10px 16px", background: isActive ? "rgba(6,182,212,0.08)" : "var(--el-inner)", cursor: "pointer", border: "none" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDevSimStateChange?.(isActive ? null : opt.value);
                        if (!isActive) onClose();
                      }}
                    >
                      <span className="text-foreground" style={{ fontSize: "11px", fontWeight: isActive ? 600 : 400 }}>{opt.label}</span>
                      {isActive ? (
                        <span className="flex items-center" style={{ gap: "4px", color: "#06B6D4", fontSize: "10px", fontWeight: 600 }}>
                          <PlayArrowIcon style={{ fontSize: 12 }} /> ACTIVE
                        </span>
                      ) : (
                        <span className="text-muted-foreground" style={{ fontSize: "10px" }}>Simulate</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Error States */}
              <div style={{ marginBottom: "12px" }}>
                <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.04em", marginBottom: "6px", display: "block" }}>ERROR STATES</span>
              </div>
              <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
                {DEV_SIM_OPTIONS.filter(o => o.group === "error").map(opt => {
                  const isActive = devSimState === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className="flex items-center justify-between text-left transition-colors hover:bg-white/5"
                      style={{ padding: "10px 16px", background: isActive ? "rgba(239,68,68,0.08)" : "var(--el-inner)", cursor: "pointer", border: "none" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDevSimStateChange?.(isActive ? null : opt.value);
                        if (!isActive) onClose();
                      }}
                    >
                      <span className="text-foreground" style={{ fontSize: "11px", fontWeight: isActive ? 600 : 400 }}>{opt.label}</span>
                      {isActive ? (
                        <span className="flex items-center" style={{ gap: "4px", color: "#EF4444", fontSize: "10px", fontWeight: 600 }}>
                          <PlayArrowIcon style={{ fontSize: 12 }} /> ACTIVE
                        </span>
                      ) : (
                        <span className="text-muted-foreground" style={{ fontSize: "10px" }}>Simulate</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alerts Placement */}
            <div style={{ marginBottom: "28px" }}>
              <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px" }}>
                <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>ALERTS PLACEMENT</span>
              </div>
              <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Homepage Bento Card</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>Alerts are displayed in the center bento grid card.</div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>Active</span>
                </div>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Right Panel Feed</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>Alerts stream in the collapsible right activity panel.</div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>Active</span>
                </div>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Dedicated Alerts Page</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>Full-page chronological alert timeline with filters.</div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>Active</span>
                </div>
              </div>
            </div>

            {/* Typography & Spacing */}
            <div style={{ marginBottom: "28px" }}>
              <div className="flex items-center" style={{ gap: "6px", marginBottom: "12px" }}>
                <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em" }}>TYPOGRAPHY & SPACING</span>
              </div>
              <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Minimum Font Size</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>
                      Globally enforced at 10px. All sub-10px text is automatically clamped.
                    </div>
                  </div>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>10px</span>
                </div>
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>Proportional Spacing</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>
                      Padding, margins, and gaps are proportionally increased to prevent cramping at the 10px minimum.
                    </div>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 600, color: "#10B981", fontFamily: "var(--font-mono)" }}>ON</span>
                </div>
              </div>
            </div>

            {/* Other dev tools placeholder rows */}
            <div className="flex flex-col" style={{ gap: "1px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--card-border)" }}>
              {[
                { label: "Debug Overlay", sub: "Show FPS counter and render boundaries" },
                { label: "Mock Data Mode", sub: "Use synthetic data instead of live API responses" },
                { label: "Feature Flags", sub: "Toggle experimental features on or off" },
                { label: "Event Logger", sub: "Log all UI events to the browser console" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between"
                  style={{ padding: "12px 16px", background: "var(--el-inner)" }}
                >
                  <div>
                    <div className="text-foreground" style={{ fontSize: "12px", fontWeight: 500 }}>{item.label}</div>
                    <div className="text-muted-foreground" style={{ fontSize: "10px", marginTop: "2px" }}>{item.sub}</div>
                  </div>
                  <span style={{ fontSize: "10px", fontStyle: "italic", opacity: 0.7 }}>Coming soon</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="relative flex"
            style={{
              width: isMobile ? "100vw" : isTablet ? "90vw" : "680px", maxWidth: isMobile ? "100vw" : "90vw",
              height: isMobile ? "100vh" : isTablet ? "80vh" : "520px", maxHeight: isMobile ? "100vh" : "85vh",
              borderRadius: isMobile ? "0" : "14px", overflow: "hidden",
              border: isMobile ? "none" : "1px solid var(--card-border)",
              background: "var(--card)",
              boxShadow: isMobile ? "none" : "0 24px 64px rgba(0,0,0,0.5)",
              flexDirection: isMobile || isTablet ? "column" : "row",
            }}
            initial={{ scale: 0.98, y: 4 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: 4 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sidebar — horizontal scrollable tab bar on mobile/tablet */}
            <div
              className={isMobile || isTablet ? "flex shrink-0" : "flex flex-col shrink-0"}
              style={{
                ...(isMobile || isTablet ? {
                  borderBottom: "1px solid var(--card-border)",
                  background: "var(--el-inner)", padding: "8px 0",
                  overflowX: "auto", overflowY: "hidden",
                  flexDirection: "row", alignItems: "center",
                } : {
                  width: "200px", borderRight: "1px solid var(--card-border)",
                  background: "var(--el-inner)", padding: "20px 0",
                }),
              }}
            >
              {isMobile || isTablet ? (
                /* Mobile: horizontal icon tabs */
                <div className="flex items-center" style={{ padding: "0 8px", gap: "2px", minWidth: "max-content" }}>
                  {SECTIONS.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActiveSection(s.id); }}
                      className="flex items-center shrink-0"
                      style={{
                        gap: "5px", padding: "8px 12px", borderRadius: "6px",
                        background: activeSection === s.id ? "var(--accent)" : "transparent",
                        color: activeSection === s.id ? "var(--foreground)" : "var(--muted-foreground)",
                        cursor: "pointer", border: "none", fontSize: "10px", fontWeight: 500,
                        whiteSpace: "nowrap", minHeight: "36px",
                      }}
                    >
                      <span style={{ opacity: activeSection === s.id ? 1 : 0.6 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  ))}
                </div>
              ) : (
                /* Desktop: vertical sidebar */
                <>
                  <div style={{ padding: "0 16px", marginBottom: "20px" }}>
                    <span className="text-foreground" style={{ fontSize: "13px", fontWeight: 700 }}>Preferences</span>
                  </div>

                  {/* Workspace group */}
                  <div style={{ padding: "0 8px", marginBottom: "6px" }}>
                    <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", padding: "0 8px" }}>WORKSPACE</span>
                  </div>
                  {SECTIONS.filter(s => s.group === "workspace").map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActiveSection(s.id); }}
                      className="flex items-center text-left"
                      style={{
                        gap: "8px", padding: "7px 16px", margin: "0 8px", borderRadius: "6px",
                        background: activeSection === s.id ? "var(--accent)" : "transparent",
                        color: activeSection === s.id ? "var(--foreground)" : "var(--muted-foreground)",
                        cursor: "pointer", border: "none", fontSize: "11px", fontWeight: 500,
                        transition: "background 0.15s",
                      }}
                    >
                      <span style={{ opacity: activeSection === s.id ? 1 : 0.6 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  ))}

                  {/* Personal group */}
                  <div style={{ padding: "0 8px", marginBottom: "6px", marginTop: "18px" }}>
                    <span className="text-muted-foreground" style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.06em", padding: "0 8px" }}>PERSONAL</span>
                  </div>
                  {SECTIONS.filter(s => s.group === "personal").map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setActiveSection(s.id); }}
                      className="flex items-center text-left"
                      style={{
                        gap: "8px", padding: "7px 16px", margin: "0 8px", borderRadius: "6px",
                        background: activeSection === s.id ? "var(--accent)" : "transparent",
                        color: activeSection === s.id ? "var(--foreground)" : "var(--muted-foreground)",
                        cursor: "pointer", border: "none", fontSize: "11px", fontWeight: 500,
                        transition: "background 0.15s",
                      }}
                    >
                      <span style={{ opacity: activeSection === s.id ? 1 : 0.6 }}>{s.icon}</span>
                      {s.label}
                    </button>
                  ))}
                </>
              )}
            </div>

            {/* Content area */}
            <div className="flex flex-col" style={{ flex: 1, minWidth: 0 }}>
              {/* Header */}
              <div
                className="flex items-center justify-between shrink-0"
                style={{ padding: "16px 20px", borderBottom: "1px solid var(--card-border)" }}
              >
                <span className="text-foreground" style={{ fontSize: "13px", fontWeight: 600 }}>
                  {SECTIONS.find(s => s.id === activeSection)?.label}
                </span>
                <Tip content="Close" side="left">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onClose(); }}
                    className="flex items-center justify-center"
                    style={{
                      width: "28px", height: "28px", borderRadius: "6px",
                      background: "var(--el-inner)", border: "1px solid var(--card-border)",
                      cursor: "pointer", color: "var(--muted-foreground)",
                      transition: "background 0.15s",
                    }}
                  >
                    <CloseIcon style={{ fontSize: 14 }} />
                  </button>
                </Tip>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto" style={{ padding: "20px" }}>
                {renderSection()}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}