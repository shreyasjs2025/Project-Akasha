"use client";

// View Transition API type augmentation
declare global {
  interface Document {
    startViewTransition?: (callback: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
      updateCallbackDone: Promise<void>;
    };
  }
}

import { useTheme } from "next-themes";
import { useState, useEffect, useRef, useCallback } from "react";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { Tip } from "./tip";

/**
 * AnimatedThemeToggler — Growing ripple effect from the toggle button.
 * Uses View Transition API when available, otherwise falls back to
 * a manual clip-path ripple overlay.
 */
export function AnimatedThemeToggler({ collapsed = false }: { collapsed?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const isAnimating = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = useCallback(async (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (isAnimating.current) return;
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

    // Get the button element — prefer event.currentTarget (works even when
    // Radix Tooltip overwrites the ref), then fall back to ref.current.
    const btn = e?.currentTarget ?? ref.current;

    // Reduced motion — instant swap
    if (
      !btn ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(nextTheme);
      return;
    }

    // Get the epicenter coordinates (center of the icon button)
    const { top, left, width, height } = btn.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;

    // Calculate the maximum radius needed to cover the entire viewport
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // ── Try View Transition API first ──
    if (document.startViewTransition) {
      try {
        const transition = document.startViewTransition(() => {
          setTheme(nextTheme);
        });
        await transition.ready;
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 500,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          }
        );
        return;
      } catch {
        // View Transition API failed (e.g. sandboxed iframe) — fall through to manual
      }
    }

    // ── Manual ripple overlay fallback ──
    isAnimating.current = true;

    // Determine what the new theme's background color will be
    const rippleColor = nextTheme === "dark" ? "#09090b" : "#ffffff";

    // Create a full-viewport overlay
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 99999;
      pointer-events: none;
      background: ${rippleColor};
      clip-path: circle(0px at ${x}px ${y}px);
    `;
    document.body.appendChild(overlay);

    // Animate the clip-path growing
    const animation = overlay.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` },
      ],
      {
        duration: 500,
        easing: "ease-in-out",
        fill: "forwards",
      }
    );

    // At roughly the midpoint, actually switch the theme so it appears under the ripple
    const midSwitch = setTimeout(() => {
      setTheme(nextTheme);
    }, 200);

    animation.onfinish = () => {
      clearTimeout(midSwitch);
      // Ensure theme is set
      setTheme(nextTheme);
      // Small delay so the theme renders before we remove the overlay
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.remove();
          isAnimating.current = false;
        });
      });
    };

    animation.oncancel = () => {
      clearTimeout(midSwitch);
      overlay.remove();
      setTheme(nextTheme);
      isAnimating.current = false;
    };
  }, [resolvedTheme, setTheme]);

  if (!mounted) {
    return (
      <div
        style={{
          height: collapsed ? "32px" : "30px",
          marginBottom: "2px",
        }}
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <>
      <Tip label={collapsed ? (isDark ? "Light Mode" : "Dark Mode") : ""} side="right">
      <button
        ref={ref}
        className="flex items-center transition-colors hover:bg-white/8 rounded-md w-full"
        style={{
          gap: "8px",
          padding: collapsed ? "8px 0" : "7px 8px",
          justifyContent: collapsed ? "center" : "flex-start",
          marginBottom: "2px",
        }}
        onClick={toggleTheme}
      >
        <div style={{ width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {isDark ? (
            <LightModeIcon style={{ fontSize: 16, color: "var(--el-text-secondary)" }} />
          ) : (
            <DarkModeIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
          )}
        </div>
        {!collapsed && (
          <span className="text-muted-foreground" style={{ fontSize: "11px", fontWeight: 500 }}>
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        )}
      </button>
      </Tip>

      <style>{`
        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation: none;
          mix-blend-mode: normal;
        }
        ::view-transition-old(root) {
          z-index: 1;
        }
        ::view-transition-new(root) {
          z-index: 9999;
        }
      `}</style>
    </>
  );
}