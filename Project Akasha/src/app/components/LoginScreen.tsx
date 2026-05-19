import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PERSONAS, USER_PROFILES, type Persona } from "./data";
import { useIsMobile, useIsTablet } from "./useMediaQuery";

interface LoginScreenProps {
  onLogin: (persona: Persona) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [hoveredRole, setHoveredRole] = useState<Persona | null>(null);
  const [selectedRole, setSelectedRole] = useState<Persona | null>(null);
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const handleLogin = (persona: Persona) => {
    setSelectedRole(persona);
    // Brief delay for the selection animation
    setTimeout(() => onLogin(persona), 400);
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background"
      style={{ fontFamily: "var(--font-inter)" }}
    >
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Gradient orbs */}
      <div
        className="absolute"
        style={{
          width: "600px",
          height: "600px",
          top: "10%",
          left: "15%",
          background: "radial-gradient(circle, rgba(11,116,176,0.08) 0%, transparent 70%)",
          filter: "blur(80px)",
          pointerEvents: "none",
        }}
      />
      <div
        className="absolute"
        style={{
          width: "500px",
          height: "500px",
          bottom: "10%",
          right: "15%",
          background: "radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)",
          filter: "blur(80px)",
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative z-10 flex flex-col items-center"
        style={{ maxWidth: isMobile ? "400px" : "520px", width: "100%", padding: isMobile ? "0 20px" : isTablet ? "0 24px" : "0 24px" }}
      >
        {/* Logo + Brand */}
        <div className="flex flex-col items-center" style={{ marginBottom: "20px" }}>
          <img
            src="https://cdn.brandfetch.io/domain/adanigreenenergy.com/w/820/h/567/logo?c=1idzqqDQyPtyolxFbwr"
            alt="Adani Green Energy"
            style={{ width: "96px", height: "96px", objectFit: "contain", borderRadius: "12px" }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>

        {/* Divider */}
        <div className="w-full flex items-center" style={{ gap: "12px", marginBottom: "14px" }}>
          <div className="flex-1 bg-border" style={{ height: "1px" }} />
          <span className="text-muted-foreground" style={{ fontSize: isMobile ? "11px" : "10px", fontWeight: 600, letterSpacing: "0.08em" }}>
            SIGN IN AS
          </span>
          <div className="flex-1 bg-border" style={{ height: "1px" }} />
        </div>

        {/* Role Cards — M3: single column on mobile for larger touch targets, 2-col on tablet */}
        <div className="w-full grid" style={{ gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", gap: isMobile ? "12px" : isTablet ? "12px" : "10px" }}>
          {PERSONAS.map((p, i) => {
            const profile = USER_PROFILES[p.id];
            const isSelected = selectedRole === p.id;
            const isHovered = hoveredRole === p.id;

            return (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: isSelected ? 0.97 : 1,
                }}
                transition={{
                  delay: 0.1 + i * 0.08,
                  duration: 0.4,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className={`relative flex flex-col text-left rounded-xl border transition-all ${
                  isSelected
                    ? "border-[#06B6D4]/60 bg-[#06B6D4]/10"
                    : isHovered
                    ? "border-border bg-accent/40"
                    : "border-border bg-card hover:bg-accent/20"
                }`}
                style={{ padding: isMobile ? "16px 16px 14px" : isTablet ? "16px 16px 14px" : "14px 14px 12px", cursor: isSelected ? "default" : "pointer", minHeight: isMobile || isTablet ? "72px" : undefined }}
                onMouseEnter={() => setHoveredRole(p.id)}
                onMouseLeave={() => setHoveredRole(null)}
                onClick={() => !selectedRole && handleLogin(p.id)}
                disabled={!!selectedRole}
              >
                {/* Selection indicator */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute"
                      style={{ top: "10px", right: "10px" }}
                    >
                      <div
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          background: "#06B6D4",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5L4.5 7.5L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center" style={{ gap: "10px", marginBottom: "8px" }}>
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: isSelected
                        ? "linear-gradient(135deg, #0B74B0 0%, #06B6D4 100%)"
                        : "var(--el-inner)",
                      border: isSelected ? "none" : "1.5px solid var(--el-border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      fontWeight: 700,
                      color: isSelected ? "#fff" : "#06B6D4",
                      transition: "all 0.2s",
                      flexShrink: 0,
                    }}
                  >
                    {profile.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-foreground truncate" style={{ fontSize: isMobile ? "14px" : "12px", fontWeight: 600 }}>
                      {profile.name}
                    </div>
                    <div className="text-muted-foreground truncate" style={{ fontSize: isMobile ? "11px" : "9px" }}>
                      {p.label} {p.icon}
                    </div>
                  </div>
                </div>

                <div className="text-muted-foreground" style={{ fontSize: isMobile ? "12px" : "10px", lineHeight: 1.4 }}>
                  {profile.title}
                </div>
                <div className="text-muted-foreground" style={{ fontSize: isMobile ? "11px" : "9px", marginTop: "2px", opacity: 0.7 }}>
                  {profile.department} — {profile.location}
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}