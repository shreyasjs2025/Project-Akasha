import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent, ReactNode, WheelEvent } from "react";
import AddIcon from "@mui/icons-material/Add";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import RemoveIcon from "@mui/icons-material/Remove";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import type { Project } from "./data";

type NodeStatus = "charged" | "delayed" | "bidding" | "planned";
type LineStatus = "charged" | "delayed" | "bidding" | "planned";

interface TransmissionNode {
  id: string;
  name: string;
  shortName: string;
  type: "substation" | "hvdc" | "pooling";
  status: NodeStatus;
  readiness: number;
  voltage: string;
  x: number;
  y: number;
  owner: string;
  contractor: string;
  expected: string;
  foundation: string;
  erection: string;
  stringing: string;
  note: string;
}

interface TransmissionLine {
  id: string;
  from: string;
  to: string;
  status: LineStatus;
  readiness: number;
  critical?: boolean;
  voltage: string;
  label: string;
  progress: string;
  impact: string;
  contractor: string;
  expected: string;
  note: string;
}

interface HoverTarget {
  kind: "node" | "line";
  id: string;
}

const STATUS_STYLE: Record<NodeStatus, { label: string; color: string; soft: string; line: string }> = {
  charged: { label: "Charged", color: "#10B981", soft: "rgba(16,185,129,0.16)", line: "#54D98B" },
  delayed: { label: "Delay", color: "#DC2626", soft: "rgba(220,38,38,0.16)", line: "#EF6B73" },
  bidding: { label: "Under Bidding", color: "#F59E0B", soft: "rgba(245,158,11,0.16)", line: "#FACC15" },
  planned: { label: "Planned", color: "#8B5CF6", soft: "rgba(139,92,246,0.16)", line: "#A855F7" },
};

const SVG_WIDTH = 1040;
const SVG_HEIGHT = 650;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.6;
const ZOOM_STEP = 1.18;

interface MapView {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DEFAULT_VIEW: MapView = { x: 0, y: 0, width: SVG_WIDTH, height: SVG_HEIGHT };

const NODES: TransmissionNode[] = [
  {
    id: "fatehpur",
    name: "Fatehpur",
    shortName: "Fatehpur",
    type: "hvdc",
    status: "delayed",
    readiness: 58,
    voltage: "800kV",
    x: 80,
    y: 132,
    owner: "CTUIL",
    contractor: "TBD",
    expected: "Jul-29",
    foundation: "12/16",
    erection: "8/16",
    stringing: "4.2/9.8",
    note: "Terminal package awaiting revised bay clearance.",
  },
  {
    id: "bhadla",
    name: "Bhadla",
    shortName: "Bhadla",
    type: "hvdc",
    status: "delayed",
    readiness: 63,
    voltage: "765kV",
    x: 260,
    y: 356,
    owner: "PGCIL",
    contractor: "TBD",
    expected: "Jul-29",
    foundation: "86/120",
    erection: "52/120",
    stringing: "18.0/42.0",
    note: "North corridor is slipping against procurement handover.",
  },
  {
    id: "bhadla-iii",
    name: "Bhadla-III",
    shortName: "Bhadla-III",
    type: "pooling",
    status: "charged",
    readiness: 100,
    voltage: "765kV",
    x: 455,
    y: 500,
    owner: "PGCIL",
    contractor: "PGCIL (KPTL)",
    expected: "Feb-26",
    foundation: "468/468",
    erection: "468/468",
    stringing: "186.0/186.0",
    note: "Core pooling station is charged and stable.",
  },
  {
    id: "ramgarh",
    name: "Ramgarh",
    shortName: "Ramgarh",
    type: "substation",
    status: "charged",
    readiness: 100,
    voltage: "765kV",
    x: 735,
    y: 376,
    owner: "PGCIL",
    contractor: "PGCIL (KPTL)",
    expected: "Feb-26",
    foundation: "186/186",
    erection: "186/186",
    stringing: "78.0/78.0",
    note: "Connected bay is energized. Downstream HVDC works remain critical.",
  },
  {
    id: "ramgarh-ii",
    name: "Ramgarh-II",
    shortName: "Ramgarh-II",
    type: "hvdc",
    status: "delayed",
    readiness: 42,
    voltage: "765kV",
    x: 610,
    y: 272,
    owner: "PGCIL",
    contractor: "TBD",
    expected: "Mar-30",
    foundation: "28/42",
    erection: "12/42",
    stringing: "0/18.5",
    note: "Inter-bay alignment is under schedule recovery.",
  },
  {
    id: "bhadla-lv",
    name: "Bhadla-LV",
    shortName: "Bhadla-LV",
    type: "hvdc",
    status: "delayed",
    readiness: 38,
    voltage: "400kV",
    x: 595,
    y: 54,
    owner: "State STU",
    contractor: "TBD",
    expected: "Mar-30",
    foundation: "14/22",
    erection: "7/22",
    stringing: "1.0/12.0",
    note: "LV evacuation bay needs material release.",
  },
  {
    id: "hvdc-terminal",
    name: "Hvdc Terminal",
    shortName: "Hvdc Terminal",
    type: "hvdc",
    status: "bidding",
    readiness: 12,
    voltage: "800kV",
    x: 900,
    y: 166,
    owner: "NA",
    contractor: "TBD",
    expected: "Mar-30",
    foundation: "0/0",
    erection: "0/0",
    stringing: "0/0",
    note: "Terminal package is under bidding. Corridor is not yet released.",
  },
  {
    id: "sikar-ii",
    name: "Sikar-II",
    shortName: "Sikar-II",
    type: "substation",
    status: "bidding",
    readiness: 8,
    voltage: "765kV",
    x: 980,
    y: 580,
    owner: "RVPN",
    contractor: "TBD",
    expected: "Nov-30",
    foundation: "0/68",
    erection: "0/68",
    stringing: "0/24.0",
    note: "Future southern evacuation leg under bid evaluation.",
  },
];

const LINES: TransmissionLine[] = [
  {
    id: "fatehpur-bhadla",
    from: "fatehpur",
    to: "bhadla",
    status: "planned",
    readiness: 24,
    voltage: "800kV",
    label: "Jul-29",
    progress: "Design freeze complete",
    impact: "Route not released",
    contractor: "TBD",
    expected: "Jul-29",
    note: "HVDC alignment under final survey with dashed route pending release.",
  },
  {
    id: "bhadla-bhadla-iii",
    from: "bhadla",
    to: "bhadla-iii",
    status: "delayed",
    readiness: 56,
    critical: true,
    voltage: "765kV",
    label: "Jul-29",
    progress: "56% complete",
    impact: "Material handover delay",
    contractor: "TBD",
    expected: "Jul-29",
    note: "Red segment has material and tower handover slippage.",
  },
  {
    id: "bhadla-iii-ramgarh",
    from: "bhadla-iii",
    to: "ramgarh",
    status: "charged",
    readiness: 100,
    voltage: "765kV",
    label: "8 mos.",
    progress: "Charged",
    impact: "Backbone available",
    contractor: "PGCIL (KPTL)",
    expected: "Feb-26",
    note: "Backbone line is energized and feeding Ramgarh pooling station.",
  },
  {
    id: "ramgarh-hvdc-terminal",
    from: "ramgarh",
    to: "hvdc-terminal",
    status: "planned",
    readiness: 18,
    critical: true,
    voltage: "800kV",
    label: "Mar-30",
    progress: "Under bidding",
    impact: "HVDC evacuation blocked",
    contractor: "TBD",
    expected: "Mar-30",
    note: "Critical unbuilt HVDC terminal section from Ramgarh.",
  },
  {
    id: "ramgarh-ramgarh-ii",
    from: "ramgarh",
    to: "ramgarh-ii",
    status: "delayed",
    readiness: 42,
    critical: true,
    voltage: "765kV",
    label: "Mar-30",
    progress: "42% complete",
    impact: "Downstream commissioning risk",
    contractor: "TBD",
    expected: "Mar-30",
    note: "Red tie-line is delaying downstream commissioning.",
  },
  {
    id: "ramgarh-ii-bhadla-lv",
    from: "ramgarh-ii",
    to: "bhadla-lv",
    status: "delayed",
    readiness: 38,
    voltage: "400kV",
    label: "Mar-30",
    progress: "38% complete",
    impact: "Equipment release pending",
    contractor: "TBD",
    expected: "Mar-30",
    note: "Vertical line package needs equipment release.",
  },
  {
    id: "bhadla-iii-sikar-ii",
    from: "bhadla-iii",
    to: "sikar-ii",
    status: "bidding",
    readiness: 16,
    voltage: "765kV",
    label: "11 mos.",
    progress: "Bid evaluation",
    impact: "Southern extension pending",
    contractor: "TBD",
    expected: "Nov-30",
    note: "Future extension to Sikar-II is in amber/bidding state.",
  },
];

const FOCUS_BY_PROJECT: Record<string, string[]> = {
  p1: ["bhadla", "bhadla-iii", "bhadla-lv"],
  p2: ["fatehpur", "bhadla", "bhadla-iii"],
  p3: ["bhadla-iii", "ramgarh", "sikar-ii"],
  p4: ["bhadla-iii", "ramgarh", "hvdc-terminal", "ramgarh-ii"],
  p5: ["ramgarh", "hvdc-terminal", "sikar-ii"],
};

function getNode(id: string) {
  const node = NODES.find((item) => item.id === id);
  if (!node) throw new Error(`Missing transmission node: ${id}`);
  return node;
}

function getLineMidpoint(line: TransmissionLine) {
  const a = getNode(line.from);
  const b = getNode(line.to);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function lineAngle(line: TransmissionLine) {
  const a = getNode(line.from);
  const b = getNode(line.to);
  return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function clampView(view: MapView): MapView {
  const width = clamp(view.width, SVG_WIDTH / MAX_ZOOM, SVG_WIDTH / MIN_ZOOM);
  const height = width * SVG_HEIGHT / SVG_WIDTH;
  const maxX = Math.max(0, SVG_WIDTH - width);
  const maxY = Math.max(0, SVG_HEIGHT - height);

  return {
    x: clamp(view.x, 0, maxX),
    y: clamp(view.y, 0, maxY),
    width,
    height,
  };
}

function zoomView(view: MapView, nextZoom: number, anchor?: { x: number; y: number }) {
  const zoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
  const nextWidth = SVG_WIDTH / zoom;
  const nextHeight = SVG_HEIGHT / zoom;
  const focus = anchor || { x: view.x + view.width / 2, y: view.y + view.height / 2 };
  const ratioX = (focus.x - view.x) / view.width;
  const ratioY = (focus.y - view.y) / view.height;

  return clampView({
    x: focus.x - nextWidth * ratioX,
    y: focus.y - nextHeight * ratioY,
    width: nextWidth,
    height: nextHeight,
  });
}

function NodeGlyph({ node, focused }: { node: TransmissionNode; focused: boolean }) {
  const style = STATUS_STYLE[node.status];
  const size = focused ? 42 : 34;
  if (node.type === "substation" || node.type === "pooling") {
    const points = `${node.x},${node.y - size} ${node.x - size},${node.y + size * 0.75} ${node.x + size},${node.y + size * 0.75}`;
    const inner = `${node.x},${node.y - size * 0.58} ${node.x - size * 0.58},${node.y + size * 0.48} ${node.x + size * 0.58},${node.y + size * 0.48}`;
    return (
      <>
        <polygon points={points} fill="var(--surface-panel)" stroke={style.color} strokeWidth="3.5" />
        <polygon points={inner} fill={style.color} stroke="color-mix(in oklab, var(--surface-panel) 82%, white)" strokeWidth="2" />
        <path d={`M ${node.x - 5} ${node.y + 13} L ${node.x + 1} ${node.y - 4} L ${node.x - 10} ${node.y - 1} L ${node.x + 4} ${node.y - 22} L ${node.x - 1} ${node.y - 6} L ${node.x + 10} ${node.y - 9} Z`} fill="none" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }

  return (
    <>
      <circle cx={node.x} cy={node.y} r={size} fill="var(--surface-panel)" stroke={style.color} strokeWidth="3.5" />
      <circle cx={node.x} cy={node.y} r={size - 10} fill={style.color} />
      <path d={`M ${node.x - 8} ${node.y + 10} L ${node.x + 1} ${node.y - 4} L ${node.x - 9} ${node.y - 3} L ${node.x + 4} ${node.y - 18} L ${node.x} ${node.y - 5} L ${node.x + 11} ${node.y - 6} Z`} fill="none" stroke="white" strokeWidth="2.8" strokeLinejoin="round" />
    </>
  );
}

export function TransmissionNetworkGraph({ project }: { project: Project }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ clientX: number; clientY: number; view: MapView } | null>(null);
  const [view, setView] = useState<MapView>(DEFAULT_VIEW);
  const [isPanning, setIsPanning] = useState(false);
  const [hover, setHover] = useState<HoverTarget | null>(null);
  const focusedNodeIds = FOCUS_BY_PROJECT[project.id] || [];
  const focusedLineIds = useMemo(() => {
    const focus = new Set(focusedNodeIds);
    return LINES.filter((line) => focus.has(line.from) && focus.has(line.to)).map((line) => line.id);
  }, [focusedNodeIds]);
  const zoom = SVG_WIDTH / view.width;
  const canPan = zoom > MIN_ZOOM;
  const hoveredData = hover?.kind === "node"
    ? NODES.find((item) => item.id === hover.id)
    : hover?.kind === "line"
      ? LINES.find((item) => item.id === hover.id)
      : null;

  useEffect(() => {
    setView(DEFAULT_VIEW);
    dragRef.current = null;
    setIsPanning(false);
    setHover(null);
  }, [project.id]);

  const handleWheel = (event: WheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    const direction = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;
    const rect = event.currentTarget.getBoundingClientRect();
    setView((current) => zoomView(current, SVG_WIDTH / current.width * direction, {
      x: current.x + (event.clientX - rect.left) / rect.width * current.width,
      y: current.y + (event.clientY - rect.top) / rect.height * current.height,
    }));
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (!canPan || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { clientX: event.clientX, clientY: event.clientY, view };
    setHover(null);
    setIsPanning(true);
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const dx = (event.clientX - dragRef.current.clientX) / rect.width * dragRef.current.view.width;
    const dy = (event.clientY - dragRef.current.clientY) / rect.height * dragRef.current.view.height;

    setView(clampView({
      ...dragRef.current.view,
      x: dragRef.current.view.x - dx,
      y: dragRef.current.view.y - dy,
    }));
  };

  const stopPanning = () => {
    dragRef.current = null;
    setIsPanning(false);
  };

  const changeZoom = (direction: 1 | -1) => {
    setView((current) => zoomView(current, SVG_WIDTH / current.width * (direction > 0 ? ZOOM_STEP : 1 / ZOOM_STEP)));
  };

  return (
    <div
      className="rounded-xl"
      style={{
        height: "100%",
        width: "100%",
        minHeight: 0,
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, color-mix(in oklab, var(--surface-panel) 94%, var(--background)), var(--el-chrome))",
        border: "1px solid var(--el-border)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04), 0 18px 40px rgba(0,0,0,0.10)",
      }}
    >
      <div style={{ position: "absolute", inset: "0", backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.18) 1px, transparent 0)", backgroundSize: "28px 28px", opacity: 0.22 }} />
      <div style={{ position: "absolute", inset: "0", background: "linear-gradient(135deg, rgba(11,116,176,0.08), transparent 34%, rgba(189,56,97,0.05))" }} />

      <div style={{ position: "absolute", top: "12px", left: "14px", right: "14px", zIndex: 5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ minWidth: 0, padding: "8px 10px", border: "1px solid var(--border)", borderRadius: "8px", background: "color-mix(in oklab, var(--surface-overlay) 82%, transparent)", backdropFilter: "blur(12px)", boxShadow: "0 10px 24px rgba(0,0,0,0.10)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <span style={{ width: "24px", height: "24px", borderRadius: "6px", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "var(--accent)", border: "1px solid var(--border)", flexShrink: 0 }}>
              <ElectricBoltIcon style={{ fontSize: 15, color: "#10B981" }} />
            </span>
            <h3 style={{ margin: 0, fontSize: "13px", fontWeight: 800, color: "var(--foreground)", letterSpacing: 0 }}>Transmission Line Readiness</h3>
          </div>
          <div style={{ fontSize: "10px", color: "var(--muted-foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "360px" }}>
            {project.name} evacuation dependency map
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "flex-end", padding: "6px", border: "1px solid var(--border)", borderRadius: "8px", background: "color-mix(in oklab, var(--surface-overlay) 76%, transparent)", backdropFilter: "blur(12px)", boxShadow: "0 10px 24px rgba(0,0,0,0.08)" }}>
          {Object.entries(STATUS_STYLE).map(([key, value]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px", fontWeight: 700, color: "var(--muted-foreground)", background: "var(--el-inner)", border: "1px solid var(--border)", padding: "4px 7px", borderRadius: "6px" }}>
              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: value.color, boxShadow: `0 0 8px ${value.color}66` }} />
              {value.label}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "64px",
          left: "16px",
          right: "16px",
          bottom: "16px",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderRadius: "10px",
          border: "1px solid var(--border)",
          background: "color-mix(in oklab, var(--el-map) 88%, var(--card))",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.035), inset 0 0 0 1px rgba(255,255,255,0.02)",
        }}
      >
      <svg
        ref={svgRef}
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Conceptual transmission network for ${project.name}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
        onLostPointerCapture={stopPanning}
        onMouseLeave={() => setHover(null)}
        style={{
          width: "min(100%, 1040px)",
          maxHeight: "100%",
          aspectRatio: "1040 / 650",
          display: "block",
          flex: "0 1 auto",
          cursor: canPan ? isPanning ? "grabbing" : "grab" : "default",
          touchAction: "none",
          userSelect: "none",
        }}
      >
        <defs>
          <filter id="line-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker id="arrow-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L8,4 L0,8 Z" fill="#54D98B" />
          </marker>
          <marker id="arrow-red" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L8,4 L0,8 Z" fill="#EF6B73" />
          </marker>
          <marker id="arrow-yellow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L8,4 L0,8 Z" fill="#FACC15" />
          </marker>
          <marker id="arrow-purple" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L8,4 L0,8 Z" fill="#A855F7" />
          </marker>
        </defs>

        {LINES.map((line) => {
          const a = getNode(line.from);
          const b = getNode(line.to);
          const style = STATUS_STYLE[line.status];
          const focused = focusedLineIds.includes(line.id);
          const hovered = hover?.kind === "line" && hover.id === line.id;
          const mid = getLineMidpoint(line);
          const marker = line.status === "charged" ? "url(#arrow-green)" : line.status === "delayed" ? "url(#arrow-red)" : line.status === "bidding" ? "url(#arrow-yellow)" : "url(#arrow-purple)";
          const isDashed = line.status === "planned";
          return (
            <g key={line.id}>
              {focused && (
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={style.line} strokeWidth="14" strokeLinecap="round" opacity="0.16" filter="url(#line-glow)" />
              )}
              {hovered && (
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={style.line} strokeWidth="20" strokeLinecap="round" opacity="0.14" filter="url(#line-glow)" />
              )}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={style.line}
                strokeWidth={hovered ? 6 : focused ? 5 : 3}
                strokeDasharray={isDashed ? "16 12" : undefined}
                strokeLinecap="round"
                markerEnd={marker}
                opacity={hovered || focused ? 1 : 0.78}
              />
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="transparent"
                strokeWidth="24"
                strokeLinecap="round"
                onMouseEnter={() => setHover({ kind: "line", id: line.id })}
                onMouseMove={() => setHover({ kind: "line", id: line.id })}
              />
              <g pointerEvents="none" transform={`translate(${mid.x}, ${mid.y}) rotate(${lineAngle(line)})`}>
                <rect x="-51" y="-12" width="102" height="24" rx="6" fill="var(--surface-panel)" stroke="var(--border)" opacity="0.94" />
                <rect x="-46" y="-7" width="5" height="14" rx="2.5" fill={style.color} />
                <text x="-17" y="3" textAnchor="middle" fontSize="8.5" fontWeight="850" fill="var(--foreground)">{line.status === "bidding" ? "Bidding" : style.label}</text>
                <text x="26" y="3" textAnchor="middle" fontSize="8.5" fontWeight="750" fill="var(--muted-foreground)">{line.readiness}% | {line.label}</text>
              </g>
            </g>
          );
        })}

        {NODES.map((node) => {
          const style = STATUS_STYLE[node.status];
          const focused = focusedNodeIds.includes(node.id);
          const hovered = hover?.kind === "node" && hover.id === node.id;
          return (
            <g
              key={node.id}
              onMouseEnter={() => setHover({ kind: "node", id: node.id })}
              onMouseMove={() => setHover({ kind: "node", id: node.id })}
              opacity={focused || hovered ? 1 : 0.86}
            >
              {(focused || hovered) && <circle cx={node.x} cy={node.y} r={hovered ? "66" : "56"} fill={style.color} opacity={hovered ? "0.14" : "0.09"} filter="url(#line-glow)" />}
              <NodeGlyph node={node} focused={focused} />
              <rect x={node.x - 21} y={node.y - (node.type === "hvdc" ? 52 : 61)} width="42" height="18" rx="6" fill="var(--surface-panel)" stroke="var(--border)" />
              <text x={node.x} y={node.y - (node.type === "hvdc" ? 39.5 : 48.5)} textAnchor="middle" fontSize="8.5" fontWeight="850" fill={style.color}>{node.type === "hvdc" ? "HVDC" : "SUB"}</text>
              <text x={node.x} y={node.y + (node.type === "hvdc" ? 57 : 71)} textAnchor="middle" fontSize="12" fontWeight="850" fill="var(--foreground)">{node.shortName}</text>
              <rect x={node.x - 41} y={node.y + (node.type === "hvdc" ? 64 : 78)} width="82" height="20" rx="6" fill="var(--surface-panel)" stroke="var(--border)" opacity="0.96" />
              <text x={node.x} y={node.y + (node.type === "hvdc" ? 77.5 : 91.5)} textAnchor="middle" fontSize="8.5" fontWeight="850" fill={style.color}>{node.readiness}% {node.status === "bidding" ? "Bidding" : style.label}</text>
            </g>
          );
        })}
      </svg>
      </div>

      {hoveredData && !isPanning && (
        <HoverInspector target={hoveredData} />
      )}

      <div
        onPointerDown={(event) => event.stopPropagation()}
        style={{
          position: "absolute",
          right: "18px",
          bottom: "18px",
          zIndex: 6,
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "5px",
          borderRadius: "8px",
          border: "1px solid var(--border)",
          background: "color-mix(in oklab, var(--surface-overlay) 84%, transparent)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 12px 26px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}
      >
        <MapControlButton label="Zoom out" disabled={zoom <= MIN_ZOOM + 0.01} onClick={() => changeZoom(-1)}>
          <RemoveIcon style={{ fontSize: 15 }} />
        </MapControlButton>
        <div style={{ width: "42px", textAlign: "center", fontSize: "10px", fontWeight: 800, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
          {Math.round(zoom * 100)}%
        </div>
        <MapControlButton label="Zoom in" disabled={zoom >= MAX_ZOOM - 0.01} onClick={() => changeZoom(1)}>
          <AddIcon style={{ fontSize: 15 }} />
        </MapControlButton>
        <MapControlButton label="Reset map" disabled={zoom <= MIN_ZOOM + 0.01 && view.x === 0 && view.y === 0} onClick={() => setView(DEFAULT_VIEW)}>
          <RestartAltIcon style={{ fontSize: 15 }} />
        </MapControlButton>
      </div>
    </div>
  );
}

function MapControlButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: "28px",
        height: "28px",
        borderRadius: "6px",
        border: "1px solid var(--border)",
        background: disabled ? "var(--el-inner)" : "var(--surface-panel)",
        color: disabled ? "color-mix(in oklab, var(--muted-foreground) 45%, transparent)" : "var(--foreground)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "default" : "pointer",
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}

function HoverInspector({ target }: { target: TransmissionNode | TransmissionLine }) {
  const isLine = "from" in target;
  const status = STATUS_STYLE[target.status];
  const title = isLine ? `${getNode(target.from).shortName} -> ${getNode(target.to).shortName}` : target.name;
  const subtitle = isLine ? target.impact : target.note;
  const meta = isLine
    ? [
      { label: "Voltage", value: target.voltage },
      { label: "Progress", value: target.progress },
      { label: "Target", value: target.expected },
    ]
    : [
      { label: "Voltage", value: target.voltage },
      { label: "Owner", value: target.owner },
      { label: "Target", value: target.expected },
    ];

  return (
    <div
      style={{
        position: "absolute",
        left: "18px",
        top: "74px",
        zIndex: 7,
        width: "min(320px, calc(100% - 36px))",
        borderRadius: "8px",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${status.color}`,
        background: "color-mix(in oklab, var(--surface-panel) 92%, transparent)",
        backdropFilter: "blur(12px)",
        boxShadow: "0 18px 36px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.04)",
        padding: "11px",
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
        <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: status.color, boxShadow: `0 0 10px ${status.color}66`, flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0, fontSize: "12px", fontWeight: 900, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        <span style={{ fontSize: "9px", fontWeight: 850, color: status.color, background: status.soft, border: `1px solid ${status.color}33`, borderRadius: "6px", padding: "2px 6px", textTransform: "uppercase", letterSpacing: 0 }}>{target.status === "bidding" ? "Bidding" : status.label}</span>
      </div>
      <div style={{ marginTop: "8px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}>
        {meta.map((item) => (
          <div key={item.label} style={{ minWidth: 0, borderRadius: "7px", background: "var(--el-inner)", border: "1px solid var(--border)", padding: "7px" }}>
            <div style={{ fontSize: "8px", fontWeight: 750, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: 0 }}>{item.label}</div>
            <div style={{ marginTop: "3px", fontSize: "10px", fontWeight: 850, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", fontSize: "9px", color: "var(--muted-foreground)", fontWeight: 800 }}>
          <span>Readiness</span>
          <span style={{ color: status.color }}>{target.readiness}%</span>
        </div>
        <div style={{ height: "6px", borderRadius: "999px", background: "var(--el-inner)", border: "1px solid var(--border)", overflow: "hidden" }}>
          <div style={{ width: `${target.readiness}%`, height: "100%", borderRadius: "999px", background: status.color }} />
        </div>
      </div>
      <div style={{ marginTop: "8px", fontSize: "10px", lineHeight: 1.45, color: "var(--muted-foreground)" }}>
        {subtitle}
      </div>
    </div>
  );
}
