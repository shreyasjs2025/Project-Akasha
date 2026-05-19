/**
 * Tiny sparkline — pure SVG, zero dependencies.
 * Renders a smooth polyline with an optional gradient fill below.
 * Supports width="100%" for responsive full-width rendering.
 * Supports `animated` prop for a clip-reveal animation on hover —
 * both the stroke AND the fill area are progressively revealed
 * from left to right so nothing is visible ahead of the draw point.
 */
import { useId, useRef, useEffect, useState, useCallback } from "react";

export function Sparkline({
  data,
  color,
  width = 48,
  height = 20,
  animated = false,
}: {
  data: number[];
  color: string;
  width?: number | string;
  height?: number;
  animated?: boolean;
}) {
  if (!data || data.length < 2) return null;

  const uid = useId().replace(/:/g, "");
  const innerW = typeof width === "number" ? width : 200;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 1;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * innerW;
    const y = pad + (1 - (v - min) / range) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polyline = points.join(" ");
  const gradId = `sg-${uid}-${color.replace("#", "")}`;
  const clipId = `sc-${uid}`;

  const fillPath = `M0,${height} L${points.map(p => p).join(" L")} L${innerW},${height} Z`;

  const last = points[points.length - 1].split(",");

  // Animation via clipPath rect width
  const rectRef = useRef<SVGRectElement>(null);
  const rafRef = useRef<number>(0);
  const delayRef = useRef<ReturnType<typeof setTimeout>>();
  const [phase, setPhase] = useState<"hidden" | "animating" | "visible">(
    animated ? "visible" : "hidden"
  );

  const DURATION = 600; // ms

  const animate = useCallback(() => {
    const rect = rectRef.current;
    if (!rect) return;
    const start = performance.now();
    rect.setAttribute("width", "0");

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / DURATION, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      rect.setAttribute("width", String(eased * innerW));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setPhase("visible");
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [innerW]);

  useEffect(() => {
    if (animated) {
      setPhase("animating");
      // 100ms delay before the draw animation begins
      delayRef.current = setTimeout(() => {
        requestAnimationFrame(() => animate());
      }, 300);
      return () => {
        clearTimeout(delayRef.current);
        cancelAnimationFrame(rafRef.current);
      };
    } else {
      setPhase("hidden");
    }
  }, [animated, animate]);

  // When not animated and not visible, don't render the sparkline content
  const showContent = phase !== "hidden";

  return (
    <svg
      width={width === "100%" ? "100%" : width}
      height={height}
      viewBox={`0 0 ${innerW} ${height}`}
      preserveAspectRatio="none"
      className="shrink-0"
      style={{ display: "block", width: width === "100%" ? "100%" : undefined }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
        {/* Clip rect that reveals content left-to-right */}
        <clipPath id={clipId}>
          <rect
            ref={rectRef}
            x="0"
            y="0"
            width={phase === "visible" ? innerW : 0}
            height={height}
          />
        </clipPath>
      </defs>

      {showContent && (
        <g clipPath={`url(#${clipId})`}>
          {/* Fill area */}
          <path d={fillPath} fill={`url(#${gradId})`} />
          {/* Stroke */}
          <polyline
            points={polyline}
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* End dot */}
          <circle
            cx={parseFloat(last[0])}
            cy={parseFloat(last[1])}
            r="1.5"
            fill={color}
          />
        </g>
      )}

      {/* Static rendering when not in animated mode */}
      {!animated && phase === "hidden" && (
        <>
          <path d={fillPath} fill={`url(#${gradId})`} />
          <polyline
            points={polyline}
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={parseFloat(last[0])}
            cy={parseFloat(last[1])}
            r="1.5"
            fill={color}
          />
        </>
      )}
    </svg>
  );
}