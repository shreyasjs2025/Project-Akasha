import { motion } from "motion/react";
import HomeIcon from "@mui/icons-material/Home";
import FolderIcon from "@mui/icons-material/Folder";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import type { ModuleId } from "./data";

interface MobileBottomNavProps {
  activeModule: ModuleId;
  onModuleChange: (id: ModuleId) => void;
  alertCount?: number;
}

/* M3 Navigation Bar spec: 80dp height, 24dp icons, 12sp labels, active indicator pill */
const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Home", icon: <HomeIcon style={{ fontSize: 24 }} /> },
  { id: "projects", label: "Projects", icon: <FolderIcon style={{ fontSize: 24 }} /> },
  { id: "alerts", label: "Alerts", icon: <NotificationsIcon style={{ fontSize: 24 }} /> },
  { id: "ai-lab", label: "AI Lab", icon: <AutoAwesomeIcon style={{ fontSize: 24 }} /> },
  { id: "copilot", label: "Copilot", icon: <SmartToyIcon style={{ fontSize: 24 }} /> },
];

export function MobileBottomNav({ activeModule, onModuleChange, alertCount = 0 }: MobileBottomNavProps) {
  // Use activeModule directly for highlight
  const effectiveActive = activeModule;

  return (
    <nav
      className="pmag-mobile-bottom-nav"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9998,
        /* M3 Navigation Bar: 80dp height + safe-area */
        height: "80px",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "space-around",
        background: "var(--card-bg)",
        borderTop: "1px solid var(--border)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        boxShadow: "0 -2px 16px rgba(0,0,0,0.2)",
      }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = effectiveActive === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onModuleChange(item.id)}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              /* M3: 4dp gap between icon container and label */
              gap: "4px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: "8px 4px 12px",
              position: "relative",
              /* M3: minimum 48x48dp touch target */
              minHeight: "48px",
              minWidth: "48px",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {/* M3 Active indicator pill — 64×32dp rounded container behind icon */}
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator-pill"
                  style={{
                    position: "absolute",
                    width: "64px",
                    height: "32px",
                    borderRadius: "16px",
                    background: "linear-gradient(135deg, rgba(11,116,176,0.18), rgba(117,71,156,0.14))",
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <div style={{
                position: "relative",
                color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
                opacity: isActive ? 1 : 0.65,
                transition: "color 0.2s, opacity 0.2s",
                zIndex: 1,
              }}>
                {item.icon}
                {/* Alert badge */}
                {item.id === "alerts" && alertCount > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-4px",
                    right: "-8px",
                    /* M3: badge min 16dp */
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#fff",
                    background: "#EF4444",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1,
                    boxShadow: "0 0 5px rgba(239,68,68,0.4)",
                  }}>
                    {alertCount > 9 ? "9+" : alertCount}
                  </span>
                )}
              </div>
            </div>

            {/* M3 Label Medium: 12sp, weight 500 (active: 600) */}
            <span style={{
              fontSize: "12px",
              fontWeight: isActive ? 600 : 500,
              color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
              opacity: isActive ? 1 : 0.6,
              letterSpacing: "0.02em",
              transition: "color 0.2s, opacity 0.2s",
              lineHeight: 1,
            }}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
