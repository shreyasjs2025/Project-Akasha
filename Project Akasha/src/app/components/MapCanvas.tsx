import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import SolarPowerIcon from "@mui/icons-material/SolarPower";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import CancelIcon from "@mui/icons-material/Cancel";
import LayersIcon from "@mui/icons-material/Layers";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import GroupsIcon from "@mui/icons-material/Groups";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CloseIcon from "@mui/icons-material/Close";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { PROJECTS, STATUS_MAP } from "./data";
import type { SimScenario } from "./ailab/SimulationWorkflow";
import { Tip } from "./ui/tip";
import { useIsTablet, useIsMobile } from "./useMediaQuery";

// ─── TOPOJSON DECODER ───
function decodeArcs(topology: any) { const t = topology.transform; if (!t) return topology.arcs; const { scale, translate } = t; return topology.arcs.map((arc: number[][]) => { let x = 0, y = 0; return arc.map(([dx, dy]: number[]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); }); }
function stitchArcs(indices: number[], decoded: number[][][]) { const coords: number[][] = []; for (const idx of indices) { const arc = idx >= 0 ? decoded[idx] : decoded[~idx].slice().reverse(); for (let i = coords.length > 0 ? 1 : 0; i < arc.length; i++) coords.push(arc[i]); } return coords; }
function topoToGeo(topology: any, objKey?: string) { const decoded = decodeArcs(topology); const key = objKey || Object.keys(topology.objects || {})[0]; const obj = topology.objects[key]; if (!obj) return []; return (obj.geometries || []).map((geom: any) => { const props = geom.properties || {}; const id = geom.id; if (geom.type === "Polygon") return { type: "Feature", id, properties: props, geometry: { type: "Polygon", coordinates: geom.arcs.map((ring: number[]) => stitchArcs(ring, decoded)) } }; if (geom.type === "MultiPolygon") return { type: "Feature", id, properties: props, geometry: { type: "MultiPolygon", coordinates: geom.arcs.map((poly: number[][]) => poly.map((ring: number[]) => stitchArcs(ring, decoded))) } }; return null; }).filter(Boolean); }

// ─── MERCATOR ───
const DEG = Math.PI / 180, SCALE = 340, CENTER: [number, number] = [82, 22], SVG_W = 1000, SVG_H = 700;
function mercY(lat: number) { return Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2)); }
const CENTER_MERC_Y = mercY(CENTER[1]);
function project(lon: number, lat: number): [number, number] { const x = SCALE * (lon - CENTER[0]) * DEG + SVG_W / 2; const y = -SCALE * (mercY(Math.max(-85, Math.min(85, lat))) - CENTER_MERC_Y) + SVG_H / 2; return [x, y]; }
function geoToSvgPath(geometry: any): string { if (!geometry) return ""; const coordsToPath = (coords: number[][], close = true): string => { if (!coords.length) return ""; let d = ""; for (let i = 0; i < coords.length; i++) { const [x, y] = project(coords[i][0], coords[i][1]); if (i === 0) d += "M" + x.toFixed(1) + "," + y.toFixed(1); else { const lonDiff = Math.abs(coords[i][0] - coords[i - 1][0]); if (lonDiff > 90) d += " M" + x.toFixed(1) + "," + y.toFixed(1); else d += " L" + x.toFixed(1) + "," + y.toFixed(1); } } if (close) d += "Z"; return d; }; if (geometry.type === "Polygon") return geometry.coordinates.map((r: number[][]) => coordsToPath(r)).join(""); if (geometry.type === "MultiPolygon") return geometry.coordinates.map((p: number[][][]) => p.map((r: number[][]) => coordsToPath(r)).join("")).join(""); return ""; }

// ─── PMAG project locations (lon, lat) — derived from PROJECTS data ───
const PROJECT_COORDS: Record<string, [number, number]> = {};
PROJECTS.forEach(p => { PROJECT_COORDS[p.id] = [p.lng, p.lat]; });

// ─── INDIA-ONLY VIEWBOX BOUNDS (used as max zoom-out limit) ───
const INDIA_BOUNDS = (() => {
  const [minX] = project(65, 37);
  const [, minY] = project(82, 37);
  const [maxX] = project(98, 6);
  const [, maxY] = project(82, 6);
  return { minX, minY, maxX, maxY };
})();

// ─── FIT-TO-PROJECTS viewbox (default view) ───
// Bounding box of all project markers with padding.
// Extra bottom padding keeps southern markers above floating project cards.
const PROJECTS_VB = (() => {
  const coords = Object.values(PROJECT_COORDS);
  if (coords.length === 0) return { x: 0, y: 0, w: 600, h: 500 };
  let sxMin = Infinity, syMin = Infinity, sxMax = -Infinity, syMax = -Infinity;
  for (const [lon, lat] of coords) {
    const [sx, sy] = project(lon, lat);
    if (sx < sxMin) sxMin = sx;
    if (sy < syMin) syMin = sy;
    if (sx > sxMax) sxMax = sx;
    if (sy > syMax) syMax = sy;
  }
  const contentW = sxMax - sxMin;
  const contentH = syMax - syMin;
  const padX = Math.max(80, contentW * 0.25);   // 25% horizontal padding
  const padTop = Math.max(60, contentH * 0.15);  // 15% top padding
  const padBot = Math.max(180, contentH * 0.55); // 55% bottom padding — keeps TN-01 above project cards
  const x = sxMin - padX;
  const y = syMin - padTop;
  const w = contentW + padX * 2;
  const h = contentH + padTop + padBot;
  return { x, y, w, h };
})();

// ─── FIT-INDIA viewbox (default) — fits full India map with padding, avoids card overlap ───
const INDIA_FIT_VB = (() => {
  const indiaW = INDIA_BOUNDS.maxX - INDIA_BOUNDS.minX;
  const indiaH = INDIA_BOUNDS.maxY - INDIA_BOUNDS.minY;
  const padX = 20;
  const padTop = 15;
  const padBot = 15;
  const w = indiaW + padX * 2;
  const h = indiaH + padTop + padBot;
  const x = INDIA_BOUNDS.minX - padX;
  const y = INDIA_BOUNDS.minY - padTop;
  return { x, y, w, h };
})();

const DEFAULT_VB = INDIA_FIT_VB;
const MAX_W = (INDIA_BOUNDS.maxX - INDIA_BOUNDS.minX) + 120;
const MIN_W = 25;
const REF_W = INDIA_FIT_VB.w;

// suppress unused — kept for future zoom-to-projects
void PROJECTS_VB;

// ─── STATE-LEVEL KPI DATA (derived from PROJECTS) ───
interface StateKpi {
  state: string;
  abbr: string;
  lon: number;
  lat: number;
  capacityMW: number;
  generationGWh: number;
  projectCount: number;
  avgCUF: number;
  worstStatus: "ok" | "risk" | "critical";
  region: "west" | "south" | "north" | "east" | "central";
}

// Build STATE_KPIS dynamically from PROJECTS data
const STATE_META: Record<string, { abbr: string; lon: number; lat: number; region: "west" | "south" | "north" | "east" | "central"; cuf: number; gwhPerMW: number }> = {
  "Rajasthan":       { abbr: "RJ", lon: 73.8, lat: 26.5, region: "west",    cuf: 23.4, gwhPerMW: 1.78 },
  "Gujarat":         { abbr: "GJ", lon: 71.2, lat: 22.3, region: "west",    cuf: 21.8, gwhPerMW: 1.65 },
  "Tamil Nadu":      { abbr: "TN", lon: 78.6, lat: 11.1, region: "south",   cuf: 19.2, gwhPerMW: 1.66 },
  "Karnataka":       { abbr: "KA", lon: 76.5, lat: 15.3, region: "south",   cuf: 20.5, gwhPerMW: 1.72 },
  "Andhra Pradesh":  { abbr: "AP", lon: 79.7, lat: 15.9, region: "south",   cuf: 21.0, gwhPerMW: 1.68 },
  "Madhya Pradesh":  { abbr: "MP", lon: 78.5, lat: 23.5, region: "central", cuf: 20.8, gwhPerMW: 1.70 },
  "Maharashtra":     { abbr: "MH", lon: 76.0, lat: 19.7, region: "west",    cuf: 19.5, gwhPerMW: 1.58 },
};

const STATE_KPIS: StateKpi[] = (() => {
  const grouped: Record<string, typeof PROJECTS[number][]> = {};
  PROJECTS.forEach(p => {
    if (!grouped[p.cluster]) grouped[p.cluster] = [];
    grouped[p.cluster].push(p);
  });
  return Object.entries(grouped).map(([state, projs]) => {
    const meta = STATE_META[state];
    if (!meta) return null;
    const capacityMW = projs.reduce((s, p) => s + parseFloat(p.capacity.replace(/[^0-9.]/g, "")), 0);
    const worstStatus: "ok" | "risk" | "critical" =
      projs.some(p => p.status === "critical") ? "critical"
      : projs.some(p => p.status === "risk") ? "risk" : "ok";
    return {
      state, abbr: meta.abbr, lon: meta.lon, lat: meta.lat,
      capacityMW: Math.round(capacityMW),
      generationGWh: Math.round(capacityMW * meta.gwhPerMW),
      projectCount: projs.length, avgCUF: meta.cuf, worstStatus, region: meta.region,
    };
  }).filter(Boolean) as StateKpi[];
})();



// ─── STATE QUICK SIMULATION ACTIONS (mirrors CopilotPanel's MAP_STATE_SUGGESTIONS) ───
interface QuickSimAction {
  id: string;
  label: string;
  color: string;
  icon: React.ElementType;
  prompt: string;
  scenarioId: string;
}

const STATE_QUICK_ACTIONS: Record<string, QuickSimAction[]> = {
  rajasthan: [
    { id: "rj-solar", label: "Solar Irradiance", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Optimize solar panel tilt angles for Bhadla Phase IV based on seasonal irradiance data.", scenarioId: "weather-impact" },
    { id: "rj-accel", label: "Accelerate RJ-02", color: "#10B981", icon: TrendingUpIcon, prompt: "RJ-02 ahead of schedule (SPI 1.02). Simulate accelerating commissioning by 3 weeks.", scenarioId: "schedule-accel" },
    { id: "rj-risk", label: "Risk Analysis", color: "#EF4444", icon: WarningAmberIcon, prompt: "Run comprehensive risk assessment for Rajasthan project portfolio.", scenarioId: "risk-cascade" },
    { id: "rj-cost", label: "Cost Forecast", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Forecast remaining costs for Bhadla Solar Park with current trends.", scenarioId: "budget-realloc" },
  ],
  gujarat: [
    { id: "gj-wind", label: "Wind Efficiency", color: "#06B6D4", icon: TrendingUpIcon, prompt: "Simulate wind farm efficiency optimization for Kutch Solar Park considering seasonal wind patterns.", scenarioId: "schedule-accel" },
    { id: "gj-monsoon", label: "Monsoon Impact", color: "#F59E0B", icon: ThunderstormIcon, prompt: "IMD heavy rainfall alert for Kutch corridor. Model 5-day work stoppage impact on GJ-01 schedule.", scenarioId: "weather-impact" },
    { id: "gj-budget", label: "Budget Analysis", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Analyze GJ-01 Kutch budget utilization and forecast remaining expenditure.", scenarioId: "budget-realloc" },
    { id: "gj-resource", label: "Resource Plan", color: "#10B981", icon: GroupsIcon, prompt: "Optimize labor and equipment allocation for Gujarat project sites.", scenarioId: "resource-opt" },
  ],
  "tamil nadu": [
    { id: "tn-hybrid", label: "Hybrid Optim", color: "#3B82F6", icon: SolarPowerIcon, prompt: "Optimize wind-solar hybrid generation mix for Tirunelveli considering grid demand patterns.", scenarioId: "schedule-accel" },
    { id: "tn-recovery", label: "SPI Recovery", color: "#EF4444", icon: WarningAmberIcon, prompt: "Simulate SPI recovery plan for TN-01 Tirunelveli: fast-track civil work, add 2nd shift for electrical.", scenarioId: "risk-cascade" },
    { id: "tn-budget", label: "Overrun Fix", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Model cost recovery strategies for TN-01's 18% budget overrun.", scenarioId: "budget-realloc" },
    { id: "tn-schedule", label: "Fast Track", color: "#10B981", icon: TrendingUpIcon, prompt: "Simulate fast-track schedule for TN-01 critical path activities.", scenarioId: "schedule-accel" },
  ],
  karnataka: [
    { id: "ka-solar", label: "Solar Capacity", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Analyze solar generation potential and capacity optimization for Pavagada Ultra Mega Solar Park.", scenarioId: "weather-impact" },
    { id: "ka-wind", label: "Wind-Solar Hybrid", color: "#06B6D4", icon: TrendingUpIcon, prompt: "Optimize wind-solar hybrid ratio for Bijapur project based on seasonal patterns.", scenarioId: "schedule-accel" },
    { id: "ka-risk", label: "Risk Assessment", color: "#EF4444", icon: WarningAmberIcon, prompt: "Run risk assessment for Karnataka renewable energy portfolio including KA-01 and KA-02.", scenarioId: "risk-cascade" },
    { id: "ka-cost", label: "Budget Review", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Review budget utilization across Karnataka projects and forecast remaining expenditure.", scenarioId: "budget-realloc" },
  ],
  "andhra pradesh": [
    { id: "ap-grid", label: "Grid Connect", color: "#3B82F6", icon: TrendingUpIcon, prompt: "Simulate grid connectivity timeline for Kurnool Ultra Mega Solar Park with APTRANSCO approval scenarios.", scenarioId: "schedule-accel" },
    { id: "ap-risk", label: "Risk Analysis", color: "#EF4444", icon: WarningAmberIcon, prompt: "Assess schedule risk for AP-01 considering pending grid connectivity approvals.", scenarioId: "risk-cascade" },
    { id: "ap-cost", label: "Cost Forecast", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Forecast remaining costs for Kurnool Solar Park with current procurement trends.", scenarioId: "budget-realloc" },
  ],
  "madhya pradesh": [
    { id: "mp-solar", label: "Solar Output", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Optimize solar generation output for Rewa Solar Park Phase III based on seasonal irradiance.", scenarioId: "weather-impact" },
    { id: "mp-accel", label: "Accelerate MP-01", color: "#10B981", icon: TrendingUpIcon, prompt: "MP-01 ahead of schedule (SPI 1.03). Simulate accelerating commissioning timeline.", scenarioId: "schedule-accel" },
    { id: "mp-cost", label: "Cost Analysis", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Analyze budget utilization and forecast remaining costs for Rewa Solar Park.", scenarioId: "budget-realloc" },
  ],
  maharashtra: [
    { id: "mh-solar", label: "Solar Potential", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Analyze solar generation potential for Sakri Solar Park and optimize panel configuration.", scenarioId: "weather-impact" },
    { id: "mh-accel", label: "Accelerate MH-01", color: "#10B981", icon: TrendingUpIcon, prompt: "MH-01 ahead of schedule (SPI 1.02). Simulate early commissioning scenarios.", scenarioId: "schedule-accel" },
    { id: "mh-cost", label: "Budget Review", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Review budget utilization and forecast remaining expenditure for Sakri Solar Park.", scenarioId: "budget-realloc" },
  ],
};

// State centroid coords for tooltip positioning
const STATE_CENTROIDS: Record<string, [number, number]> = {
  rajasthan: [73.5, 26.5],
  gujarat: [71.6, 22.5],
  "tamil nadu": [78.2, 11.0],
  karnataka: [76.0, 15.3],
  maharashtra: [76.0, 19.7],
  "andhra pradesh": [79.7, 15.9],
  telangana: [79.0, 17.9],
  "madhya pradesh": [78.5, 23.5],
  "uttar pradesh": [80.9, 27.0],
  kerala: [76.3, 10.5],
  odisha: [84.0, 20.5],
  bihar: [85.3, 25.6],
  "west bengal": [87.9, 23.0],
  punjab: [75.8, 31.1],
  haryana: [76.1, 29.0],
  "himachal pradesh": [77.2, 31.8],
  uttarakhand: [79.0, 30.1],
  "jammu and kashmir": [76.0, 34.0],
  ladakh: [77.6, 34.2],
  assam: [92.9, 26.2],
  chhattisgarh: [81.9, 21.3],
  jharkhand: [85.3, 23.6],
  goa: [74.1, 15.3],
};

// Default quick actions for states without specific ones
const DEFAULT_QUICK_ACTIONS: QuickSimAction[] = [
  { id: "gen-solar", label: "Solar Potential", color: "#F59E0B", icon: SolarPowerIcon, prompt: "Analyze solar generation potential and optimal capacity planning for this region.", scenarioId: "weather-impact" },
  { id: "gen-risk", label: "Risk Assessment", color: "#EF4444", icon: WarningAmberIcon, prompt: "Run risk assessment for potential renewable energy projects in this state.", scenarioId: "risk-cascade" },
  { id: "gen-cost", label: "Cost Estimate", color: "#A78BFA", icon: AccountBalanceWalletIcon, prompt: "Estimate project costs for a new renewable energy installation in this state.", scenarioId: "budget-realloc" },
];

// Clamp viewbox to India bounds — generous vertical panning
function clampVb(vb: { x: number; y: number; w: number; h: number }) {
  const w = Math.max(MIN_W, Math.min(MAX_W, vb.w));
  const h = w * (DEFAULT_VB.h / DEFAULT_VB.w);
  // Very generous vertical pad so user can pan when bottom panel opens
  const padX = 60, padY = 120;
  const boundsX = INDIA_BOUNDS.minX - padX;
  const boundsY = INDIA_BOUNDS.minY - padY;
  const boundsW = (INDIA_BOUNDS.maxX - INDIA_BOUNDS.minX) + padX * 2;
  const boundsH = (INDIA_BOUNDS.maxY - INDIA_BOUNDS.minY) + padY * 2;

  let x = vb.x, y = vb.y;
  if (w >= boundsW) {
    x = boundsX + (boundsW - w) / 2;
    y = boundsY + (boundsH - h) / 2;
  } else {
    x = Math.max(boundsX, Math.min(boundsX + boundsW - w, x));
    y = Math.max(boundsY, Math.min(boundsY + boundsH - h, y));
  }
  return { x, y, w, h };
}

function getIconScale(vbW: number): number {
  const ratio = vbW / REF_W;
  return Math.max(0.35, Math.min(2.2, Math.pow(ratio, 0.55)));
}

// ─── MUI Node Icon — pure SVG path, zero clipping at any zoom level ───
// Path from MUI's SolarPowerIcon (24×24 viewBox), rendered natively in SVG.
const SOLAR_POWER_PATH = "M3.33 16H11v-3H4zM13 16h7.67L20 13h-7zm8.11 2H13v4h9zM2 22h9v-4H2.89zm9-14h2v3h-2zm4.7644-.7948 1.4143-1.4142L19.3 7.9123l-1.4142 1.4142zm-11.0596.7076 2.1213-2.1213 1.4143 1.4142L6.119 9.327zM3 2h3v2H3zm15 0h3v2h-3zm-6 5c2.76 0 5-2.24 5-5H7c0 2.76 2.24 5 5 5";

function ProjectNodeIcon({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  // s = markerR (radius in SVG units). Icon side = s * 1.8 to fill the marker area.
  const iconSide = s * 1.8;
  // Scale: MUI icons use a 24×24 viewBox → scale to iconSide SVG units
  const scale = iconSide / 24;
  return (
    <g transform={`translate(${x - iconSide / 2}, ${y - iconSide / 2}) scale(${scale})`}>
      <path d={SOLAR_POWER_PATH} fill={color} />
    </g>
  );
}

// ─── Layer control popover (legend inside) ───
function MapLayerControl() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [statusFilters, setStatusFilters] = useState<Set<string>>(new Set(["ok", "risk", "critical"]));

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggleStatus = (s: string) => {
    setStatusFilters(prev => {
      const next = new Set(prev);
      if (next.has(s)) { if (next.size > 1) next.delete(s); } else next.add(s);
      return next;
    });
  };

  /* Block ALL pointer/mouse/touch events from reaching the SVG map beneath */
  const stopAll = {
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
    onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
    onPointerMove: (e: React.PointerEvent) => e.stopPropagation(),
    onPointerUp: (e: React.PointerEvent) => e.stopPropagation(),
    onMouseDown: (e: React.MouseEvent) => e.stopPropagation(),
    onWheel: (e: React.WheelEvent) => e.stopPropagation(),
    onDoubleClick: (e: React.MouseEvent) => e.stopPropagation(),
    onTouchStart: (e: React.TouchEvent) => e.stopPropagation(),
    onTouchMove: (e: React.TouchEvent) => e.stopPropagation(),
  };

  const activeColor = "var(--foreground)";

  return (
    <div ref={containerRef} className="relative pointer-events-auto"
      {...stopAll}>

      {/* Icon button */}
      <Tip label={open ? "Close Layers" : "Map Layers"} side="left">
      <button
        className="flex items-center justify-center backdrop-blur-xl border transition-colors"
        style={{
          borderRadius: "10px", width: "36px", height: "36px",
          background: open ? "rgba(250,250,250,0.10)" : "var(--surface-overlay)",
          borderColor: open ? "var(--foreground)" : "var(--border)",
          boxShadow: open ? "0 0 12px rgba(250,250,250,0.20)" : "0 2px 8px rgba(0,0,0,0.4)",
        }}
        onClick={() => setOpen(p => !p)}
      >
        <LayersIcon style={{ fontSize: 16, color: open ? "var(--foreground)" : "var(--muted-foreground)" }} />
      </button>
      </Tip>

      {/* Popover — opens upward from bottom-left */}
      <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
          className="backdrop-blur-xl border"
          style={{ position: "absolute", bottom: "44px", left: "0", borderRadius: "10px", padding: "10px 12px", width: "200px", background: "var(--popover)", borderColor: "var(--border)", zIndex: 10 }}>

          {/* Title */}
          <div className="flex items-center justify-between" style={{ marginBottom: "10px" }}>
            <div className="flex items-center" style={{ gap: "5px" }}>
              <LayersIcon style={{ fontSize: 12, color: activeColor }} />
              <span style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>Map Layers</span>
            </div>
            <span style={{ fontSize: "9px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>
              <span style={{ fontWeight: 600, color: "var(--foreground)" }}>{statusFilters.size}</span>/3
            </span>
          </div>

          {/* Divider */}
          <div style={{ height: "1px", background: "var(--border)", margin: "0 -2px 10px" }} />

          {/* Status legend / filters */}
          <div style={{ marginBottom: "8px" }}>
            <div style={{ fontSize: "9px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px", color: "var(--el-text-tertiary)" }}>Project Status</div>
            <div className="flex flex-col" style={{ gap: "3px" }}>
              {(["ok", "risk", "critical"] as const).map(status => {
                const active = statusFilters.has(status);
                const color = STATUS_MAP[status].color;
                const count = PROJECTS.filter(p => p.status === status).length;
                return (
                  <button key={status}
                    className="w-full flex items-center rounded-md transition-colors hover:bg-white/5"
                    style={{ gap: "6px", padding: "4px 6px", opacity: active ? 1 : 0.4 }}
                    onClick={() => toggleStatus(status)}>
                    {status === "ok" && <CheckCircleIcon style={{ fontSize: 11, color }} />}
                    {status === "risk" && <WarningIcon style={{ fontSize: 11, color }} />}
                    {status === "critical" && <CancelIcon style={{ fontSize: 11, color }} />}
                    <span style={{ fontSize: "9px", fontWeight: active ? 600 : 400, color: active ? "var(--foreground)" : "var(--muted-foreground)" }}>
                      {STATUS_MAP[status].label}
                    </span>
                    <span style={{ marginLeft: "auto", fontSize: "9px", fontFamily: "var(--font-mono)", fontWeight: 600, color: active ? color : "var(--el-text-tertiary)" }}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>


        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

// ─── MAIN COMPONENT ───
interface MapCanvasProps {
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  bottomOffset?: number;
  highlightedProjectId?: string | null;
  onSelectMapState?: (stateName: string | null) => void;
  selectedMapState?: string | null;
  onRunSimulation?: (scenario: SimScenario) => void;
  hideStateTooltip?: boolean;
}

export function MapCanvas({ selectedProjectId, onSelectProject, bottomOffset, highlightedProjectId, onSelectMapState, selectedMapState, onRunSimulation, hideStateTooltip }: MapCanvasProps) {
  // ─── Viewport detection for adaptive clustering ───
  const isTabletMap = useIsTablet();
  const isMobileMap = useIsMobile();

  const svgRef = useRef<SVGSVGElement>(null);
  const [geoFeatures, setGeoFeatures] = useState<any[]>([]);
  // Hover tooltips removed per UX — always-visible labels used instead
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [hoveredMarkerId, setHoveredMarkerId] = useState<string | null>(null);
  const [stateTooltipPos, setStateTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [vb, setVb] = useState(DEFAULT_VB);
  const [showStateBoundaries] = useState(true);

  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const vbSnap = useRef(DEFAULT_VB);
  const wasDrag = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const currentVbRef = useRef(DEFAULT_VB);

  // Multi-touch (pinch-to-zoom) tracking for iPad/tablet
  const activeTouches = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDist = useRef<number>(0);
  const pinchStartVb = useRef(DEFAULT_VB);
  const pinchMidpoint = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isPinching = useRef(false);

  // Keep a ref in sync with latest vb for animation reads
  useEffect(() => { currentVbRef.current = vb; }, [vb]);

  /** Smoothly animate viewBox from current to target over duration ms with ease-out cubic */
  const smoothSetVb = useCallback((target: { x: number; y: number; w: number; h: number }, duration = 400) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    const clamped = clampVb(target);
    const start = { ...currentVbRef.current };
    const t0 = performance.now();
    const step = (now: number) => {
      const elapsed = now - t0;
      const raw = Math.min(elapsed / duration, 1);
      const t = 1 - Math.pow(1 - raw, 3);
      const lerp = (a: number, b: number) => a + (b - a) * t;
      const next = { x: lerp(start.x, clamped.x), y: lerp(start.y, clamped.y), w: lerp(start.w, clamped.w), h: lerp(start.h, clamped.h) };
      setVb(next);
      if (raw < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };
    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  // Cleanup animation on unmount
  useEffect(() => () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); }, []);

  // Load TopoJSON — GOI-accurate India map with state outlines only (no districts)
  useEffect(() => {
    // The 36 states/UTs we expect — used to pick the correct TopoJSON object layer
    const STATE_SLUGS = new Set([
      "andaman-and-nicobar-islands","andhra-pradesh","arunachal-pradesh","assam","bihar",
      "chandigarh","chhattisgarh","delhi","dnh-and-dd","goa","gujarat","haryana",
      "himachal-pradesh","jammu-and-kashmir","jharkhand","karnataka","kerala","ladakh",
      "lakshadweep","madhya-pradesh","maharashtra","manipur","meghalaya","mizoram",
      "nagaland","odisha","puducherry","punjab","rajasthan","sikkim","tamil-nadu",
      "telangana","tripura","uttar-pradesh","uttarakhand","west-bengal",
    ]);
    const STATE_NAMES = new Set([
      "Andaman and Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar",
      "Chandigarh","Chhattisgarh","Delhi","Dadra and Nagar Haveli and Daman and Diu","Goa",
      "Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka",
      "Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya",
      "Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu",
      "Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
    ]);

    fetch("https://raw.githubusercontent.com/udit-001/india-maps-data/main/topojson/india.json")
      .then(r => r.json())
      .then(topo => {
        if (!topo || !topo.objects) return;
        const objKeys = Object.keys(topo.objects);

        // Strategy 1: find the object whose geometry count is closest to 36 (states layer, not districts)
        let bestKey = objKeys[0];
        let bestDiff = Infinity;
        for (const k of objKeys) {
          const count = (topo.objects[k].geometries || []).length;
          const diff = Math.abs(count - 36);
          if (diff < bestDiff) { bestDiff = diff; bestKey = k; }
        }

        let features = topoToGeo(topo, bestKey);

        // Strategy 2: if still too many features (districts), filter down to only known state names
        if (features.length > 50) {
          features = features.filter((f: any) => {
            const props = f.properties || {};
            const name = props.name || props.NAME || props.st_nm || props.ST_NM || props.state || "";
            const slug = props.slug || "";
            return STATE_NAMES.has(name) || STATE_SLUGS.has(slug);
          });
        }

        if (features.length > 0) {
          setGeoFeatures(features);
        }
      })
      .catch(() => {});
  }, []);

  const statePaths = useMemo(
    () => geoFeatures.map(f => {
      const p = f.properties || {};
      // Try every known property key; also try the feature id
      const name = p.name || p.NAME || p.st_nm || p.ST_NM || p.state || p.State || p.ST_NAME
        || p.district || p.DISTRICT || p.slug || f.id || Object.values(p).find((v: any) => typeof v === "string" && v.length > 1) || "";
      return {
        id: f.id,
        name: String(name),
        d: geoToSvgPath(f.geometry),

      };
    }),
    [geoFeatures]
  );



  // iconScale removed — using csu (constant screen units) for fixed-size markers

  // State border stroke: sub-linear scaling so strokes thin out when zoomed out
  // but stay the same at max zoom (MIN_W=25). Uses sqrt(vb.w) so screen-pixel
  // thickness decreases as the viewBox widens.
  const stateStrokeWidth = 0.02 * Math.sqrt(vb.w);

  const setVbClamped = useCallback((updater: { x: number; y: number; w: number; h: number } | ((prev: typeof DEFAULT_VB) => typeof DEFAULT_VB)) => {
    setVb(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      return clampVb(next);
    });
  }, []);

  // Pan/Zoom — pointer events for mouse & single-touch pan, plus multi-touch pinch-to-zoom
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    // Track active pointers for multi-touch detection
    activeTouches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // If two fingers are down, enter pinch mode
    if (activeTouches.current.size === 2) {
      isPinching.current = true;
      isDragging.current = false;
      const pts = Array.from(activeTouches.current.values());
      const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y;
      pinchStartDist.current = Math.sqrt(dx * dx + dy * dy);
      pinchMidpoint.current = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      pinchStartVb.current = { ...currentVbRef.current };
      if (animFrameRef.current) { cancelAnimationFrame(animFrameRef.current); animFrameRef.current = null; }
      return;
    }

    // Single finger — normal pan
    if (animFrameRef.current) { cancelAnimationFrame(animFrameRef.current); animFrameRef.current = null; }
    isDragging.current = true; wasDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
    vbSnap.current = { ...vb };
    // Only capture pointer for mouse — on touch devices, capturing prevents
    // the second finger's pointer events from reaching us for pinch-to-zoom
    if (e.pointerType === "mouse") {
      (e.target as Element).setPointerCapture?.(e.pointerId);
    }
  }, [vb]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    // Update tracked pointer position
    if (activeTouches.current.has(e.pointerId)) {
      activeTouches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Pinch-to-zoom with two fingers
    if (isPinching.current && activeTouches.current.size >= 2) {
      const pts = Array.from(activeTouches.current.values());
      const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (pinchStartDist.current === 0) return;
      const scale = pinchStartDist.current / dist; // >1 = zoom out, <1 = zoom in
      const svg = svgRef.current; if (!svg) return;
      const r = svg.getBoundingClientRect();
      const mx = (pinchMidpoint.current.x - r.left) / r.width;
      const my = (pinchMidpoint.current.y - r.top) / r.height;
      const nw = Math.max(MIN_W, Math.min(MAX_W, pinchStartVb.current.w * scale));
      const nh = nw * (pinchStartVb.current.h / pinchStartVb.current.w);
      // Pan based on midpoint movement
      const curMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const panDx = (curMid.x - pinchMidpoint.current.x) / r.width * pinchStartVb.current.w;
      const panDy = (curMid.y - pinchMidpoint.current.y) / r.height * pinchStartVb.current.h;
      wasDrag.current = true;
      setVbClamped({
        x: pinchStartVb.current.x + (pinchStartVb.current.w - nw) * mx - panDx,
        y: pinchStartVb.current.y + (pinchStartVb.current.h - nh) * my - panDy,
        w: nw, h: nh,
      });
      return;
    }

    // Single-finger pan
    if (!isDragging.current) return;
    const dxPan = e.clientX - dragStart.current.x, dyPan = e.clientY - dragStart.current.y;
    if (Math.abs(dxPan) > 3 || Math.abs(dyPan) > 3) wasDrag.current = true;
    const svg = svgRef.current; if (!svg) return;
    const r = svg.getBoundingClientRect();
    setVbClamped({
      x: vbSnap.current.x - (dxPan / r.width) * vbSnap.current.w,
      y: vbSnap.current.y - (dyPan / r.height) * vbSnap.current.h,
      w: vbSnap.current.w, h: vbSnap.current.h,
    });
  }, [setVbClamped]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    activeTouches.current.delete(e.pointerId);
    if (activeTouches.current.size < 2) {
      isPinching.current = false;
    }
    if (activeTouches.current.size === 0) {
      isDragging.current = false;
    }
    // If one finger remains after pinch, restart single-finger pan from current pos
    if (activeTouches.current.size === 1 && !isPinching.current) {
      const remaining = Array.from(activeTouches.current.values())[0];
      isDragging.current = true;
      wasDrag.current = true; // Prevent accidental click after pinch
      dragStart.current = { x: remaining.x, y: remaining.y };
      vbSnap.current = { ...currentVbRef.current };
    }
  }, []);

  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (animFrameRef.current) { cancelAnimationFrame(animFrameRef.current); animFrameRef.current = null; }
    const svg = svgRef.current; if (!svg) return;
    const r = svg.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    setVbClamped(p => {
      const zf = e.deltaY > 0 ? 1.15 : 0.87;
      const nw = Math.max(MIN_W, Math.min(MAX_W, p.w * zf));
      const nh = nw * (p.h / p.w);
      return { x: p.x + (p.w - nw) * mx, y: p.y + (p.h - nh) * my, w: nw, h: nh };
    });
  }, [setVbClamped]);

  // Attach wheel listener as non-passive so preventDefault works
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [onWheel]);

  const onDblClick = useCallback(() => { smoothSetVb(DEFAULT_VB); onSelectProject(null); }, [onSelectProject, smoothSetVb]);
  const onBgClick = useCallback(() => { if (!wasDrag.current) onSelectProject(null); }, [onSelectProject]);

  // Fly to selected project
  useEffect(() => {
    if (selectedProjectId) {
      const coords = PROJECT_COORDS[selectedProjectId];
      if (coords) {
        const [cx, cy] = project(coords[0], coords[1]);
        smoothSetVb({ x: cx - 200, y: cy - 150, w: 400, h: 400 * (DEFAULT_VB.h / DEFAULT_VB.w) });
      }
    }
  }, [selectedProjectId]);

  // Fly to selected state (zoom into state bounds)
  useEffect(() => {
    if (selectedMapState && geoFeatures.length > 0) {
      const feature = geoFeatures.find((f: any) => {
        const p = f.properties || {};
        const name = p.name || p.NAME || p.st_nm || p.ST_NM || p.state || p.State || p.ST_NAME || f.id || "";
        return String(name).toLowerCase() === selectedMapState.toLowerCase();
      });
      if (feature && feature.geometry) {
        let sxMin = Infinity, syMin = Infinity, sxMax = -Infinity, syMax = -Infinity;
        const processCoords = (coords: number[][]) => {
          for (const [lon, lat] of coords) {
            const [sx, sy] = project(lon, lat);
            if (sx < sxMin) sxMin = sx;
            if (sy < syMin) syMin = sy;
            if (sx > sxMax) sxMax = sx;
            if (sy > syMax) syMax = sy;
          }
        };
        if (feature.geometry.type === "Polygon") {
          feature.geometry.coordinates.forEach((ring: number[][]) => processCoords(ring));
        } else if (feature.geometry.type === "MultiPolygon") {
          feature.geometry.coordinates.forEach((poly: number[][][]) =>
            poly.forEach((ring: number[][]) => processCoords(ring))
          );
        }
        if (sxMin < Infinity) {
          const stateW = sxMax - sxMin;
          const stateH = syMax - syMin;
          const pad = 0.2;
          const w = stateW * (1 + pad * 2);
          const h = stateH * (1 + pad * 2);
          const aspect = DEFAULT_VB.h / DEFAULT_VB.w;
          const fitW = Math.max(w, h / aspect) * 1.25; // 25% less zoom for comfortable state view
          const fitH = fitW * aspect;
          const cx = (sxMin + sxMax) / 2;
          const cy = (syMin + syMax) / 2;
          smoothSetVb({ x: cx - fitW / 2, y: cy - fitH / 2, w: fitW, h: fitH });
        }
      }
    } else if (!selectedMapState && geoFeatures.length > 0) {
      smoothSetVb(DEFAULT_VB);
    }
  }, [selectedMapState, geoFeatures, smoothSetVb]);

  const viewBox = `${vb.x} ${vb.y} ${vb.w} ${vb.h}`;

  // ─── SVG-TO-SCREEN coordinate transform (accounts for preserveAspectRatio="xMidYMin meet") ───
  const svgToScreen = useCallback((svgX: number, svgY: number): { left: number; top: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const vbAspect = vb.w / vb.h;
    const containerAspect = rect.width / rect.height;
    let left: number, top: number;
    if (containerAspect > vbAspect) {
      // Container wider — horizontal centering (xMid), top-aligned (YMin)
      const scale = rect.height / vb.h;
      const scaledW = vb.w * scale;
      const offsetX = (rect.width - scaledW) / 2;
      left = offsetX + (svgX - vb.x) * scale;
      top = (svgY - vb.y) * scale;
    } else {
      // Container taller — full width, top-aligned
      const scale = rect.width / vb.w;
      left = (svgX - vb.x) * scale;
      top = (svgY - vb.y) * scale;
    }
    return { left, top };
  }, [vb]);

  // ─── GEOGRAPHIC CLUSTERING (markers stay at real positions) ───
  type MarkerClusterSingle = { type: "single"; proj: typeof PROJECTS[number]; svgX: number; svgY: number };
  type MarkerClusterGroup = { type: "cluster"; projects: typeof PROJECTS[number][]; cx: number; cy: number; worstStatus: "ok" | "risk" | "critical" | "completed" };
  type MarkerItem = MarkerClusterSingle | MarkerClusterGroup;

  const markerItems: MarkerItem[] = useMemo(() => {
    // CLUSTER_DIST proportional to viewBox width — clusters break apart on zoom
    const viewportMul = isMobileMap ? 1.4 : isTabletMap ? 1.2 : 1;
    const CLUSTER_DIST = vb.w * 0.04 * viewportMul;

    const entries = PROJECTS.map(proj => {
      const coords = PROJECT_COORDS[proj.id];
      if (!coords) return null;
      const [sx, sy] = project(coords[0], coords[1]);
      return { proj, sx, sy };
    }).filter(Boolean) as { proj: typeof PROJECTS[number]; sx: number; sy: number }[];

    const used = new Set<number>();
    const items: MarkerItem[] = [];

    for (let i = 0; i < entries.length; i++) {
      if (used.has(i)) continue;
      const group = [i];
      used.add(i);
      for (let g = 0; g < group.length; g++) {
        const gi = group[g];
        for (let j = 0; j < entries.length; j++) {
          if (used.has(j)) continue;
          const dist = Math.hypot(entries[gi].sx - entries[j].sx, entries[gi].sy - entries[j].sy);
          if (dist < CLUSTER_DIST) {
            group.push(j);
            used.add(j);
          }
        }
      }

      if (group.length === 1) {
        items.push({ type: "single", proj: entries[i].proj, svgX: entries[i].sx, svgY: entries[i].sy });
      } else {
        const projs = group.map(idx => entries[idx].proj);
        const cx = group.reduce((s, idx) => s + entries[idx].sx, 0) / group.length;
        const cy = group.reduce((s, idx) => s + entries[idx].sy, 0) / group.length;
        const worstStatus: "ok" | "risk" | "critical" | "completed" =
          projs.some(p => p.status === "critical") ? "critical"
          : projs.some(p => p.status === "risk") ? "risk"
          : projs.some(p => p.status === "ok") ? "ok" : "completed";
        items.push({ type: "cluster", projects: projs, cx, cy, worstStatus });
      }
    }
    return items;
  }, [vb.w, isTabletMap, isMobileMap]);

  // ─── csu: converts target screen-px to SVG units (constant on screen regardless of zoom) ───
  const [containerW, setContainerW] = useState(800);
  useEffect(() => {
    const svg = svgRef.current;
    if (svg) setContainerW(svg.getBoundingClientRect().width || 800);
    const obs = svg ? new ResizeObserver(entries => { for (const e of entries) setContainerW(e.contentRect.width || 800); }) : null;
    if (svg && obs) obs.observe(svg);
    return () => { if (obs) obs.disconnect(); };
  }, []);
  const csu = vb.w / Math.max(1, containerW);

  // ─── fullWidthBoost: 1.5× when map occupies ≥70% of viewport width (no side panels) ───
  const fullWidthBoost = useMemo(() => {
    if (typeof window === "undefined") return 1;
    return containerW >= window.innerWidth * 0.7 ? 1.5 : 1;
  }, [containerW]);

  // ─── zoomScale: 1.0 at default zoom → 1.5 at max zoom (MIN_W), ×fullWidthBoost ───
  const zoomScale = useMemo(() => {
    const range = DEFAULT_VB.w - MIN_W;
    if (range <= 0) return 1 * fullWidthBoost;
    const t = Math.max(0, Math.min(1, 1 - (vb.w - MIN_W) / range));
    return (1 + 0.5 * t) * fullWidthBoost; // (1.0 → 1.5) × fullWidthBoost
  }, [vb.w, fullWidthBoost]);

  // Render project nodes — clusters + individual icon-only markers
  const renderProjectNodes = useMemo(() => {
    return markerItems.map((item) => {
      // ── CLUSTER BUBBLE ──
      if (item.type === "cluster") {
        const { projects: clProjs, cx, cy, worstStatus } = item;
        const clusterColor = STATUS_MAP[worstStatus].color;
        // Cluster circle: 16–24px FIXED on screen, proportional to count
        const targetPx = Math.min(36, Math.max(24, 21 + clProjs.length * 2.25)) * zoomScale;
        const r = targetPx * csu * 0.5;
        const iconSz = r * 0.55;
        const countR = r * 0.38;
        const badgeX = cx + r * 0.7;
        const badgeY = cy - r * 0.7;
        const key = `cluster-${clProjs.map(p => p.id).join("-")}`;
        return (
          <g key={key} className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              if (!wasDrag.current) {
                const pad = 60;
                const coords = clProjs.map(p => { const c = PROJECT_COORDS[p.id]; return c ? project(c[0], c[1]) : [cx, cy] as [number, number]; });
                const minX = Math.min(...coords.map(c => c[0]));
                const maxX = Math.max(...coords.map(c => c[0]));
                const minY = Math.min(...coords.map(c => c[1]));
                const maxY = Math.max(...coords.map(c => c[1]));
                const w = Math.max(80, maxX - minX + pad * 2);
                const aspect = DEFAULT_VB.h / DEFAULT_VB.w;
                const h = w * aspect;
                smoothSetVb(clampVb({ x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h }));
              }
            }}
          >
            {worstStatus === "critical" && (() => {
              const pulseR = r * 1.8;
              return (
                <circle cx={cx} cy={cy} r={pulseR} fill="none" stroke={clusterColor} strokeWidth={1} opacity={0.3} vectorEffect="non-scaling-stroke">
                  <animate attributeName="r" from={r * 1.1} to={pulseR} dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
              );
            })()}
            {/* Main bubble */}
            <circle cx={cx} cy={cy} r={r} fill={`${clusterColor}18`} stroke={clusterColor} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            {/* Icon in center — native SVG path, no clipping */}
            <ProjectNodeIcon x={cx} y={cy} s={iconSz} color={clusterColor} />
            {/* Count badge — top-right */}
            <circle cx={badgeX} cy={badgeY} r={countR} fill={clusterColor} stroke="var(--el-base)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <text x={badgeX} y={badgeY} textAnchor="middle" dominantBaseline="central" fill="var(--el-base)"
              style={{ fontSize: `${countR * 1.3}px`, fontWeight: 700, fontFamily: "var(--font-mono)" }}>
              {clProjs.length}
            </text>
          </g>
        );
      }

      // ── SINGLE MARKER: icon-only, FIXED 14px on screen ──
      const { proj, svgX: px, svgY: py } = item;
      const sel = selectedProjectId === proj.id;
      const isHighlighted = highlightedProjectId === proj.id;
      const isHovered = hoveredMarkerId === proj.id;
      const statusColor = STATUS_MAP[proj.status].color;
      const markerR = 10.5 * csu * zoomScale; // 10.5px radius × zoomScale (1.0→1.5)
      const ringR = markerR * 1.6;

      return (
        <g
          key={proj.id}
          className="cursor-pointer"
          onClick={(e) => { e.stopPropagation(); if (!wasDrag.current) onSelectProject(sel ? null : proj.id); }}
          onMouseEnter={() => setHoveredMarkerId(proj.id)}
          onMouseLeave={() => setHoveredMarkerId(prev => prev === proj.id ? null : prev)}
        >
          {/* Hover glow ring — status-colored soft ring on hover */}
          {isHovered && !sel && !isHighlighted && (
            <>
              {/* Outer dashed orbit */}
              <circle cx={px} cy={py} r={ringR * 1.7} fill="none" stroke={statusColor} strokeWidth={0.6} opacity={0.25} vectorEffect="non-scaling-stroke" strokeDasharray="3 2" />
              {/* Glowing halo fill */}
              <circle cx={px} cy={py} r={ringR * 1.35} fill={`${statusColor}0C`} stroke={statusColor} strokeWidth={1.2} opacity={0.55} vectorEffect="non-scaling-stroke" />
            </>
          )}

          {/* Hover background disc — makes the icon pop on hover */}
          {isHovered && (
            <circle cx={px} cy={py} r={markerR * 1.3} fill={`${statusColor}20`} />
          )}

          {/* Highlight ring from card hover */}
          {isHighlighted && !sel && (
            <>
              <circle cx={px} cy={py} r={ringR * 1.8} fill="none" stroke={statusColor} strokeWidth={1.5} opacity={0.15} vectorEffect="non-scaling-stroke">
                <animate attributeName="r" from={ringR} to={ringR * 2.2} dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.35" to="0" dur="1.5s" repeatCount="indefinite" />
              </circle>
              <circle cx={px} cy={py} r={ringR} fill={`${statusColor}12`} stroke={statusColor} strokeWidth={1} opacity={0.5} vectorEffect="non-scaling-stroke" strokeDasharray="4 3">
                <animate attributeName="stroke-dashoffset" from="0" to="-14" dur="1.5s" repeatCount="indefinite" />
              </circle>
            </>
          )}

          {/* Status pulse rings */}
          {proj.status === "critical" && (
            <circle cx={px} cy={py} r={ringR * 1.5} fill="none" stroke={statusColor} strokeWidth={1} opacity={0.3} vectorEffect="non-scaling-stroke">
              <animate attributeName="r" from={ringR * 0.8} to={ringR * 2} dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
            </circle>
          )}
          {proj.status === "risk" && (
            <circle cx={px} cy={py} r={ringR * 1.3} fill="none" stroke={statusColor} strokeWidth={0.8} opacity={0.2} vectorEffect="non-scaling-stroke">
              <animate attributeName="r" from={ringR * 0.8} to={ringR * 1.8} dur="3s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.3" to="0" dur="3s" repeatCount="indefinite" />
            </circle>
          )}

          {/* Selection ring */}
          {sel && (
            <circle cx={px} cy={py} r={ringR} fill="none" stroke="var(--foreground)" strokeWidth={1.2} opacity={0.5} strokeDasharray="6 4" vectorEffect="non-scaling-stroke">
              <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="2s" repeatCount="indefinite" />
            </circle>
          )}

          {/* The icon itself — no border, no shadow, fixed screen size; scales up slightly on hover */}
          <ProjectNodeIcon x={px} y={py} s={isHovered ? markerR * 1.15 : markerR} color={statusColor} />
          {/* Invisible hit area for hover detection */}
          <circle cx={px} cy={py} r={ringR} fill="transparent" />
        </g>
      );
    });
  }, [csu, zoomScale, selectedProjectId, highlightedProjectId, hoveredMarkerId, onSelectProject, markerItems, smoothSetVb]);

  // ─── Project labels — pure SVG <text> elements: zero lag, zero clipping ───
  // Native SVG text lives in SVG coordinate space — never clipped by foreignObject.
  // Font size: 10 screen-px at default zoom → 15 screen-px at max zoom (zoomScale).
  // Labels that fail collision detection are hidden, but shown on marker hover.
  const renderProjectLabels = useMemo(() => {
    const LABEL_ZOOM_THRESHOLD = REF_W * 0.55;
    if (vb.w > LABEL_ZOOM_THRESHOLD && !hoveredMarkerId) return null;

    const singles = markerItems
      .filter((m): m is MarkerClusterSingle => m.type === "single")
      .map(m => ({ proj: m.proj, sx: m.svgX, sy: m.svgY }));

    // All sizes in SVG units via csu. zoomScale grows labels 1.0→1.5× as you zoom.
    const fontSize = 10 * csu * zoomScale;
    const lineH = fontSize * 1.5;
    const LABEL_W = 130 * csu * zoomScale;
    const LABEL_H = lineH * 3.4;
    const OFFSET_Y = 16 * csu * zoomScale;
    const ICON_HALF = 12 * csu * zoomScale;

    type Rect = { x1: number; y1: number; x2: number; y2: number };
    const rectsOverlap = (a: Rect, b: Rect) =>
      a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;

    const getLabelRect = (s: { sx: number; sy: number }): Rect => {
      const lx1 = s.sx - LABEL_W / 2;
      const ly1 = s.sy + OFFSET_Y;
      return { x1: lx1, y1: ly1, x2: lx1 + LABEL_W, y2: ly1 + LABEL_H };
    };

    // Phase 1: standard collision detection for normally visible labels
    const occupied: Rect[] = [];
    for (const s of singles) {
      occupied.push({ x1: s.sx - ICON_HALF, y1: s.sy - ICON_HALF, x2: s.sx + ICON_HALF, y2: s.sy + ICON_HALF });
    }

    const visibleIds = new Set<string>();
    const visibleRects = new Map<string, Rect>();

    // Only run normal collision pass when zoomed in enough to show labels
    if (vb.w <= LABEL_ZOOM_THRESHOLD) {
      for (const s of singles) {
        const labelRect = getLabelRect(s);
        if (!occupied.some(r => rectsOverlap(labelRect, r))) {
          occupied.push(labelRect);
          visibleIds.add(s.proj.id);
          visibleRects.set(s.proj.id, labelRect);
        }
      }
    }

    // Phase 2: if a marker is hovered and its label is NOT already visible, show it
    // and suppress any normally-visible labels that collide with it.
    const hoveredSingle = hoveredMarkerId ? singles.find(s => s.proj.id === hoveredMarkerId) : null;
    const suppressedIds = new Set<string>();

    if (hoveredSingle && !visibleIds.has(hoveredMarkerId!)) {
      const hoverRect = getLabelRect(hoveredSingle);
      // Find which visible labels collide with the hovered label
      for (const [id, rect] of visibleRects) {
        if (rectsOverlap(hoverRect, rect)) {
          suppressedIds.add(id);
        }
      }
      // Also check collision with icon rects of other markers
      // (hovered label is prioritized, so we don't suppress it)
      visibleIds.add(hoveredMarkerId!);
    }

    // Build final set
    const finalIds = new Set<string>();
    for (const id of visibleIds) {
      if (!suppressedIds.has(id)) finalIds.add(id);
    }

    const isHoverLabel = hoveredSingle && !visibleRects.has(hoveredMarkerId!);

    return singles
      .filter(s => finalIds.has(s.proj.id))
      .map(({ proj, sx, sy }) => {
        const statusColor = STATUS_MAP[proj.status].color;
        const capacityNum = parseFloat(proj.capacity.replace(/[^0-9.]/g, ""));
        const completedCapacity = (capacityNum * proj.completion / 100).toFixed(0);
        const baseY = sy + OFFSET_Y + fontSize;
        const isThisHovered = isHoverLabel && proj.id === hoveredMarkerId;

        return (
          <g key={`label-${proj.id}`} style={{ pointerEvents: "none" }} opacity={isThisHovered ? 1 : undefined}>
            <text x={sx} y={baseY} textAnchor="middle"
              style={{ fontSize: `${fontSize}px`, fontWeight: 600, fontFamily: "var(--font-inter)", fill: "var(--foreground)" }}>
              {proj.name}
            </text>
            <text x={sx} y={baseY + lineH} textAnchor="middle"
              style={{ fontSize: `${fontSize}px`, fontWeight: 500, fontFamily: "var(--font-mono)", fill: "var(--muted-foreground)" }}>
              {completedCapacity}/{capacityNum} MW
            </text>
            <text x={sx} y={baseY + lineH * 2} textAnchor="middle"
              style={{ fontSize: `${fontSize}px`, fontWeight: 700, fontFamily: "var(--font-mono)", fill: statusColor }}>
              SPI {proj.spi.toFixed(2)}
            </text>
          </g>
        );
      });
  }, [vb.w, csu, zoomScale, markerItems, hoveredMarkerId]);

  return (
    <div className="absolute inset-0 select-none overflow-hidden" style={{ background: "var(--card-bg)", cursor: isDragging.current ? "grabbing" : "grab" }} onClick={onBgClick}>
      {/* Main SVG */}
      <svg ref={svgRef} className="absolute inset-0 w-full h-full touch-none" viewBox={viewBox} preserveAspectRatio="xMidYMin meet"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onDoubleClick={onDblClick}>
        {showStateBoundaries && (
        <g>
          {statePaths.map((s, i) => {
            const isHovered = hoveredState === (s.name || `idx-${i}`);
            const isSelected = selectedMapState && s.name && s.name.toLowerCase() === selectedMapState.toLowerCase();
            return (
              <path key={`state-${s.id ?? i}`} d={s.d}
                fill={isSelected ? "#FFFFFF" : isHovered ? "var(--el-map-country-hover)" : "var(--el-map-country-fill)"}
                stroke={isSelected ? "#000000" : "var(--el-map-country-stroke)"}
                strokeWidth={isSelected ? stateStrokeWidth * 2.5 : stateStrokeWidth} strokeLinejoin="round"
                style={{ transition: "fill 0.15s ease, stroke 0.15s ease, stroke-width 0.15s ease", cursor: "pointer" }}
                onMouseEnter={(e) => {
                  const name = s.name || "";
                  if (name) {
                    setHoveredState(name);
                    setStateTooltipPos({ x: e.clientX, y: e.clientY });
                  }
                }}
                onMouseMove={(e) => {
                  setStateTooltipPos({ x: e.clientX, y: e.clientY });
                }}
                onMouseLeave={() => setHoveredState(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!wasDrag.current && onSelectMapState) {
                    // Toggle: deselect if clicking the same state
                    const clickedName = s.name || null;
                    if (selectedMapState && clickedName && clickedName.toLowerCase() === selectedMapState.toLowerCase()) {
                      onSelectMapState(null);
                    } else {
                      onSelectMapState(clickedName);
                    }
                  }
                }}
              />
            );
          })}
        </g>
        )}
        <g>{renderProjectNodes}</g>
        {/* ═══ PROJECT LABELS — native SVG text for zero-lag panning ═══ */}
        {renderProjectLabels}
      </svg>

      {/* ═══ CONTEXTUAL STATE ACTION TOOLTIP — Rich overlay with Quick Simulation buttons ═══ */}
      {selectedMapState && !selectedProjectId && !hideStateTooltip && (() => {
        const stateKey = selectedMapState.toLowerCase();
        const centroid = STATE_CENTROIDS[stateKey];
        if (!centroid) return null;
        const [svgX, svgY] = project(centroid[0], centroid[1]);
        const pos = svgToScreen(svgX, svgY);
        if (!pos) return null;

        const actions = STATE_QUICK_ACTIONS[stateKey] || DEFAULT_QUICK_ACTIONS;
        const stateKpi = STATE_KPIS.find(sk => sk.state.toLowerCase() === stateKey);
        const stateProjects = PROJECTS.filter(p => p.cluster.toLowerCase() === stateKey);
        const statusColor = stateKpi ? STATUS_MAP[stateKpi.worstStatus].color : "#999999";
        const containerW = svgRef.current?.getBoundingClientRect().width || 800;
        const containerH = svgRef.current?.getBoundingClientRect().height || 600;
        const tooltipW = 220;
        const offsetX = 80;
        const goLeft = pos.left + offsetX + tooltipW > containerW - 20;
        const tooltipLeft = goLeft ? pos.left - offsetX - tooltipW : pos.left + offsetX;
        const tooltipTop = Math.min(Math.max(pos.top - 60, 10), containerH - 280);

        return (
          <motion.div
            key={`state-tooltip-${selectedMapState}`}
            initial={{ opacity: 0, scale: 0.95, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="pointer-events-auto"
            style={{
              position: "absolute",
              left: Math.max(10, tooltipLeft),
              top: tooltipTop,
              zIndex: 40,
              width: `${tooltipW}px`,
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            <div style={{
              background: "var(--popover)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: `1px solid ${statusColor}40`,
              borderRadius: "10px",
              boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.03), 0 0 16px ${statusColor}15`,
              overflow: "hidden",
            }}>
              {/* ── Compact Header ── */}
              <div style={{
                padding: "8px 10px 6px",
                background: `linear-gradient(135deg, ${statusColor}12, transparent)`,
                borderBottom: "1px solid var(--border)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: statusColor, boxShadow: `0 0 6px ${statusColor}60` }} />
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--foreground)", fontFamily: "var(--font-inter)", letterSpacing: "-0.01em" }}>
                      {selectedMapState}
                    </span>
                    {stateKpi && (
                      <span style={{
                        fontSize: "9px", fontWeight: 600, fontFamily: "var(--font-mono)",
                        color: statusColor, letterSpacing: "0.06em", textTransform: "uppercase",
                      }}>
                        {STATUS_MAP[stateKpi.worstStatus].label}
                      </span>
                    )}
                  </div>
                  <Tip label="Close" side="top">
                  <button
                    onClick={() => onSelectMapState?.(null)}
                    style={{
                      width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center",
                      borderRadius: "4px", border: "none", background: "transparent", cursor: "pointer",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    <CloseIcon style={{ fontSize: 11 }} />
                  </button>
                  </Tip>
                </div>

                {/* Compact stats row */}
                {stateKpi && (
                  <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: statusColor, fontFamily: "var(--font-mono)" }}>{stateKpi.capacityMW} MW</span>
                    <span style={{ fontSize: "10px", color: "var(--foreground)", fontFamily: "var(--font-mono)" }}>{stateKpi.generationGWh} GWh</span>
                    <span style={{ fontSize: "10px", color: "#999999", fontFamily: "var(--font-mono)" }}>CUF {stateKpi.avgCUF}%</span>
                  </div>
                )}

                {/* Project chips */}
                {stateProjects.length > 0 && (
                  <div style={{ display: "flex", gap: "4px", marginTop: "6px", flexWrap: "wrap" }}>
                    {stateProjects.map(p => (
                      <button
                        key={p.id}
                        onClick={() => onSelectProject(p.id)}
                        style={{
                          display: "flex", alignItems: "center", gap: "3px",
                          padding: "2px 6px", borderRadius: "4px",
                          background: `${STATUS_MAP[p.status].color}15`,
                          border: `1px solid ${STATUS_MAP[p.status].color}30`,
                          cursor: "pointer", fontSize: "9px", fontFamily: "var(--font-mono)",
                          fontWeight: 600, color: STATUS_MAP[p.status].color,
                        }}
                      >
                        <SolarPowerIcon style={{ fontSize: 9 }} />
                        {p.id} · {p.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Quick Simulation Section — compact ── */}
              <div style={{ padding: "6px 10px 4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
                  <PlayArrowIcon style={{ fontSize: 9, color: "#999999" }} />
                  <span style={{ fontSize: "9px", fontWeight: 600, color: "#999999", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "var(--font-mono)" }}>
                    QUICK SIMULATION
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {actions.slice(0, 3).map(action => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.id}
                        onClick={() => {
                          if (onRunSimulation) {
                            onRunSimulation({
                              id: action.scenarioId,
                              title: action.label,
                              desc: action.prompt.slice(0, 60) + "…",
                              icon: action.icon,
                              color: action.color,
                              prompt: action.prompt,
                            });
                          }
                        }}
                        style={{
                          display: "flex", alignItems: "center", gap: "6px",
                          padding: "4px 6px", borderRadius: "5px",
                          background: "transparent",
                          border: "1px solid transparent",
                          cursor: "pointer", transition: "all 0.15s ease",
                          textAlign: "left", width: "100%",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = `${action.color}10`;
                          e.currentTarget.style.borderColor = `${action.color}25`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.borderColor = "transparent";
                        }}
                      >
                        <div style={{
                          width: "18px", height: "18px", borderRadius: "4px",
                          background: `${action.color}15`, display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}>
                          <Icon style={{ fontSize: 10, color: action.color }} />
                        </div>
                        <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--foreground)", fontFamily: "var(--font-inter)" }}>
                          {action.label}
                        </span>
                        <PlayArrowIcon style={{ fontSize: 9, color: action.color, opacity: 0.6, flexShrink: 0, marginLeft: "auto" }} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── Footer ── */}
              <div style={{
                padding: "4px 10px 6px", borderTop: "1px solid var(--border)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
              }}>
                <SmartToyIcon style={{ fontSize: 9, color: "#999999" }} />
                <span style={{ fontSize: "9px", color: "#999999", fontFamily: "var(--font-mono)", letterSpacing: "0.03em" }}>
                  Click to launch in AI Lab
                </span>
              </div>
            </div>
          </motion.div>
        );
      })()}

      {/* State name tooltip (HTML, not SVG) */}
      {hoveredState && !selectedMapState && (
        <div
          className="pointer-events-none animate-in fade-in-0 zoom-in-95"
          style={{
            position: "fixed",
            left: stateTooltipPos.x + 12,
            top: stateTooltipPos.y - 28,
            zIndex: 50,
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: "6px",
            padding: "4px 8px",
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          <span style={{ fontSize: "10px", fontWeight: 500, color: "var(--popover-foreground)", fontFamily: "var(--font-inter)", lineHeight: 1, display: "block" }}>
            {hoveredState}
          </span>
        </div>
      )}

      {/* Bottom-left controls: Recenter + Layers */}
      <div className="absolute z-30 flex flex-col pointer-events-auto"
        style={{ bottom: `${(bottomOffset || 0) + 24}px`, left: "12px", gap: "6px" }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        {/* Recenter button */}
        <Tip label="Recenter Map" side="left">
        <button
          className="flex items-center justify-center backdrop-blur-xl border transition-colors hover:bg-white/5"
          style={{
            borderRadius: "10px", width: "36px", height: "36px",
            background: "var(--surface-overlay)",
            borderColor: "var(--border)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
          }}
          onClick={(e) => { e.stopPropagation(); smoothSetVb(DEFAULT_VB); onSelectProject(null); }}
        >
          <GpsFixedIcon style={{ fontSize: 16, color: "var(--muted-foreground)" }} />
        </button>
        </Tip>

        {/* Layer Control */}
        <MapLayerControl />
      </div>

      {/* Pan Hint */}
      <PanHint />
    </div>
  );
}

// ─── PAN HINT ───
function PanHint() {
  const [visible, setVisible] = useState(true);
  useEffect(() => { const t = setTimeout(() => setVisible(false), 4000); return () => clearTimeout(t); }, []);
  return (
    <AnimatePresence>
      {visible && (
        <div className="absolute pointer-events-none z-20" style={{ bottom: "16px", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.8, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex items-center"
            style={{
              gap: "6px", padding: "5px 10px", borderRadius: "6px",
              background: "var(--popover)", border: "1px solid var(--border)",
            }}
          >
            <span style={{ fontSize: "9px", color: "var(--muted-foreground)" }}>Drag to pan · Scroll to zoom · Double-click to reset</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}