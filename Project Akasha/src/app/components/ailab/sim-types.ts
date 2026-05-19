import type React from "react";

export interface SimScenario {
  id: string; title: string; desc: string; icon: React.ElementType; color: string; prompt?: string;
}

export interface Strategy {
  id: string; name: string; description: string; rationale: string;
  costDelta: string; timeDelta: string; riskReduction: number;
  recommended: boolean; confidence: number; tradeoffs: string;
  approvalRequired?: boolean; approvers?: string[];
}

export type Priority = "fastest" | "balanced" | "cheapest" | "custom";
export interface ConstraintValues {
  priority: Priority; budget: number; deadline: number; riskTolerance: number;
  protectCriticalPath: boolean; allowOvertime: boolean;
}
export type Viability = "viable" | "borderline" | "exceeds";

export interface SimResult {
  spiImpact: string; costDelta: string; riskReduction: string;
  completionDelta: string; newCompletionDate: string; summary: string;
  confidence: number; scenarioRuns: number; recommendations: string[];
}

export interface AgentLogEntry { text: string; delayMs: number; }
export interface AgentLogs { seeing: AgentLogEntry[]; thinking: AgentLogEntry[]; doing: AgentLogEntry[]; }

export interface ApprovalAttachment {
  id: string; name: string; type: "pdf" | "image" | "spreadsheet" | "doc" | "other"; size: string;
}

export interface ExecStep {
  id: string; label: string; sub: string; status: "pending" | "running" | "done" | "blocked"; duration?: string; icon: React.ElementType; requiresApproval?: boolean;
}
