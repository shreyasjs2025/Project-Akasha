import { useMemo } from "react";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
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

const STATUS_STYLE: Record<NodeStatus, { label: string; color: string; soft: string; line: string }> = {
  charged: { label: "Charged", color: "#10B981", soft: "rgba(16,185,129,0.16)", line: "#54D98B" },
  delayed: { label: "Delay", color: "#DC2626", soft: "rgba(220,38,38,0.16)", line: "#EF6B73" },
  bidding: { label: "Under Bidding", color: "#F59E0B", soft: "rgba(245,158,11,0.16)", line: "#FACC15" },
  planned: { label: "Planned", color: "#8B5CF6", soft: "rgba(139,92,246,0.16)", line: "#A855F7" },
};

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

function NodeGlyph({ node, focused }: { node: TransmissionNode; focused: boolean }) {
  const style = STATUS_STYLE[node.status];
  const size = focused ? 42 : 34;
  if (node.type === "substation" || node.type === "pooling") {
    const points = `${node.x},${node.y - size} ${node.x - size},${node.y + size * 0.75} ${node.x + size},${node.y + size * 0.75}`;
    const inner = `${node.x},${node.y - size * 0.58} ${node.x - size * 0.58},${node.y + size * 0.48} ${node.x + size * 0.58},${node.y + size * 0.48}`;
    return (
      <>
        <polygon points={points} fill="rgba(255,255,255,0.92)" stroke={style.color} strokeWidth="4" />
        <polygon points={inner} fill={style.color} stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
        <path d={`M ${node.x - 5} ${node.y + 13} L ${node.x + 1} ${node.y - 4} L ${node.x - 10} ${node.y - 1} L ${node.x + 4} ${node.y - 22} L ${node.x - 1} ${node.y - 6} L ${node.x + 10} ${node.y - 9} Z`} fill="none" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }

  return (
    <>
      <circle cx={node.x} cy={node.y} r={size} fill="rgba(255,255,255,0.94)" stroke={style.color} strokeWidth="4" />
      <circle cx={node.x} cy={node.y} r={size - 10} fill={style.color} />
      <path d={`M ${node.x - 8} ${node.y + 10} L ${node.x + 1} ${node.y - 4} L ${node.x - 9} ${node.y - 3} L ${node.x + 4} ${node.y - 18} L ${node.x} ${node.y - 5} L ${node.x + 11} ${node.y - 6} Z`} fill="none" stroke="white" strokeWidth="2.8" strokeLinejoin="round" />
    </>
  );
}

export function TransmissionNetworkGraph({ project }: { project: Project }) {
  const focusedNodeIds = FOCUS_BY_PROJECT[project.id] || [];
  const focusedLineIds = useMemo(() => {
    const focus = new Set(focusedNodeIds);
    return LINES.filter((line) => focus.has(line.from) && focus.has(line.to)).map((line) => line.id);
  }, [focusedNodeIds]);

  return (
    <div
      className="rounded-xl"
      style={{
        height: "100%",
        width: "100%",
        minHeight: 0,
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(180deg, var(--card), var(--el-chrome))",
        border: "1px solid var(--card-border)",
      }}
    >
      <div style={{ position: "absolute", inset: "0", backgroundImage: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.20) 1px, transparent 0)", backgroundSize: "28px 28px", opacity: 0.35 }} />

      <div style={{ position: "absolute", top: "16px", left: "18px", right: "18px", zIndex: 5, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <ElectricBoltIcon style={{ fontSize: 18, color: "#10B981" }} />
            <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 800, color: "var(--foreground)" }}>Transmission Line Readiness</h3>
          </div>
          <div style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>
            {project.name} evacuation dependency map
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "flex-end" }}>
          {Object.entries(STATUS_STYLE).map(([key, value]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px", fontWeight: 700, color: "var(--muted-foreground)", background: "var(--el-inner)", border: "1px solid var(--border)", padding: "5px 8px", borderRadius: "999px" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: value.color, boxShadow: `0 0 12px ${value.color}` }} />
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
        }}
      >
      <svg
        viewBox="0 0 1040 650"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Conceptual transmission network for ${project.name}`}
        style={{
          width: "min(100%, 1040px)",
          maxHeight: "100%",
          aspectRatio: "1040 / 650",
          display: "block",
          flex: "0 1 auto",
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
          const mid = getLineMidpoint(line);
          const marker = line.status === "charged" ? "url(#arrow-green)" : line.status === "delayed" ? "url(#arrow-red)" : line.status === "bidding" ? "url(#arrow-yellow)" : "url(#arrow-purple)";
          const isDashed = line.status === "planned";
          return (
            <g key={line.id}>
              {focused && (
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={style.line} strokeWidth="16" strokeLinecap="round" opacity="0.22" filter="url(#line-glow)" />
              )}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={style.line}
                strokeWidth={focused ? 5 : 3}
                strokeDasharray={isDashed ? "16 12" : undefined}
                strokeLinecap="round"
                markerEnd={marker}
                opacity={focused ? 1 : 0.78}
              />
              <g transform={`translate(${mid.x}, ${mid.y}) rotate(${lineAngle(line)})`}>
                <rect x="-54" y="-13" width="108" height="26" rx="13" fill="var(--card)" stroke={style.color} opacity="0.96" />
                <text x="-16" y="-1" textAnchor="middle" fontSize="9" fontWeight="900" fill={style.color}>{line.status === "bidding" ? "Bidding" : style.label}</text>
                <text x="27" y="9" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--muted-foreground)">{line.readiness}% | {line.label}</text>
              </g>
            </g>
          );
        })}

        {NODES.map((node) => {
          const style = STATUS_STYLE[node.status];
          const focused = focusedNodeIds.includes(node.id);
          return (
            <g
              key={node.id}
              opacity={focused ? 1 : 0.86}
            >
              {focused && <circle cx={node.x} cy={node.y} r="58" fill={style.color} opacity="0.12" filter="url(#line-glow)" />}
              <NodeGlyph node={node} focused={focused} />
              <rect x={node.x - 22} y={node.y - (node.type === "hvdc" ? 53 : 62)} width="44" height="19" rx="4" fill="#7C3AED" />
              <text x={node.x} y={node.y - (node.type === "hvdc" ? 40 : 49)} textAnchor="middle" fontSize="9" fontWeight="900" fill="white">{node.type === "hvdc" ? "HVDC" : "SUB"}</text>
              <text x={node.x} y={node.y + (node.type === "hvdc" ? 58 : 72)} textAnchor="middle" fontSize="13" fontWeight="900" fill="var(--foreground)">{node.shortName}</text>
              <rect x={node.x - 43} y={node.y + (node.type === "hvdc" ? 65 : 79)} width="86" height="21" rx="10" fill="var(--card)" stroke={style.color} opacity="0.96" />
              <text x={node.x} y={node.y + (node.type === "hvdc" ? 79 : 93)} textAnchor="middle" fontSize="9" fontWeight="900" fill={style.color}>{node.readiness}% {node.status === "bidding" ? "Bidding" : style.label}</text>
            </g>
          );
        })}
      </svg>
      </div>
    </div>
  );
}
