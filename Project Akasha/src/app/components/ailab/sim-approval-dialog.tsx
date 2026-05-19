import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import GavelIcon from "@mui/icons-material/Gavel";
import CloseIcon from "@mui/icons-material/Close";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import EditIcon from "@mui/icons-material/Edit";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import DescriptionIcon from "@mui/icons-material/Description";
import ImageIcon from "@mui/icons-material/Image";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import SendIcon from "@mui/icons-material/Send";
import type { Strategy, SimScenario, SimResult, ApprovalAttachment } from "./sim-types";

function getAttachmentIcon(type: ApprovalAttachment["type"]) {
  switch (type) {
    case "pdf": return DescriptionIcon;
    case "image": return ImageIcon;
    case "spreadsheet": return InsertDriveFileIcon;
    case "doc": return DescriptionIcon;
    default: return InsertDriveFileIcon;
  }
}
function getAttachmentColor(type: ApprovalAttachment["type"]) {
  switch (type) {
    case "pdf": return "#EF4444";
    case "image": return "#3B82F6";
    case "spreadsheet": return "#10B981";
    case "doc": return "#A78BFA";
    default: return "var(--muted-foreground)";
  }
}

export function ApprovalRequestDialog({
  open, onClose, onSend, strategy, scenario, simResult, approvers,
}: {
  open: boolean; onClose: () => void; onSend: (msg: string, attachments: ApprovalAttachment[]) => void;
  strategy: Strategy; scenario: SimScenario; simResult: SimResult | null; approvers: string[];
}) {
  const defaultMsg = useMemo(() => {
    return `Subject: Approval Request — ${strategy.name} for ${scenario.title}\n\nDear ${approvers.join(", ")},\n\nI am requesting your approval to proceed with the "${strategy.name}" strategy to address the ${scenario.title} issue.\n\nKey Details:\n• Strategy: ${strategy.name}\n• Cost Impact: ${strategy.costDelta}\n• Schedule Impact: ${strategy.timeDelta}\n• Risk Reduction: ${strategy.riskReduction}%\n• AI Confidence: ${strategy.confidence}%\n${simResult ? `• Monte Carlo Iterations: ${simResult.scenarioRuns.toLocaleString()}\n• Projected Completion: ${simResult.newCompletionDate}` : ""}\n\nRationale:\n${strategy.rationale}\n\nTrade-offs:\n${strategy.tradeoffs}\n\nPlease review and approve at your earliest convenience. The simulation results and supporting documents are attached for your reference.\n\nBest regards,\nProject Management Office`;
  }, [strategy, scenario, simResult, approvers]);

  const [message, setMessage] = useState(defaultMsg);
  const [attachments, setAttachments] = useState<ApprovalAttachment[]>([
    { id: "sim-report", name: `Simulation_Report_${scenario.id}.pdf`, type: "pdf", size: "2.4 MB" },
    { id: "risk-matrix", name: "Risk_Assessment_Matrix.xlsx", type: "spreadsheet", size: "845 KB" },
  ]);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMessage(defaultMsg); setIsEditing(false); }, [defaultMsg]);

  if (!open) return null;

  const addAttachment = (files: FileList | null) => {
    if (!files) return;
    const newA: ApprovalAttachment[] = Array.from(files).map(f => {
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      let type: ApprovalAttachment["type"] = "other";
      if (ext === "pdf") type = "pdf";
      else if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) type = "image";
      else if (["xls", "xlsx", "csv"].includes(ext)) type = "spreadsheet";
      else if (["doc", "docx", "txt"].includes(ext)) type = "doc";
      const size = f.size < 1024 ? `${f.size} B` : f.size < 1048576 ? `${(f.size / 1024).toFixed(0)} KB` : `${(f.size / 1048576).toFixed(1)} MB`;
      return { id: `file-${Date.now()}-${Math.random()}`, name: f.name, type, size };
    });
    setAttachments(prev => [...prev, ...newA]);
  };

  const removeAttachment = (id: string) => setAttachments(prev => prev.filter(a => a.id !== id));

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }} />
      {/* Dialog */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        style={{ position: "relative", width: "min(620px, 92vw)", maxHeight: "85vh", overflow: "auto", borderRadius: "14px", background: "var(--card-bg-elevated)", border: "1px solid var(--card-border)", boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}>
        {/* Header */}
        <div className="flex items-center" style={{ padding: "14px 18px", borderBottom: "1px solid var(--card-border)", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #F59E0B18, #F59E0B08)", border: "1px solid #F59E0B30", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GavelIcon style={{ fontSize: 16, color: "#F59E0B" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--foreground)" }}>Request Approval</div>
            <div style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Send to {approvers.length} approver{approvers.length !== 1 ? "s" : ""} for authorization</div>
          </div>
          <button onClick={onClose} style={{ width: "28px", height: "28px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <CloseIcon style={{ fontSize: 14, color: "var(--muted-foreground)" }} />
          </button>
        </div>

        {/* Recipients */}
        <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--divider-line)" }}>
          <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)", marginBottom: "6px" }}>RECIPIENTS</div>
          <div className="flex flex-wrap" style={{ gap: "6px" }}>
            {approvers.map(a => (
              <div key={a} className="flex items-center" style={{ gap: "6px", padding: "4px 10px", borderRadius: "6px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "linear-gradient(135deg, #0B74B0, #75479C)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: "#FFF" }}>{a.slice(0, 2).toUpperCase()}</span>
                </div>
                <span style={{ fontSize: "11px", color: "var(--el-text-secondary)" }}>{a}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Strategy summary chips */}
        <div style={{ padding: "10px 18px", borderBottom: "1px solid var(--divider-line)" }}>
          <div className="flex flex-wrap" style={{ gap: "6px" }}>
            {[
              { label: "STRATEGY", value: strategy.name, color: "#A78BFA" },
              { label: "COST", value: strategy.costDelta, color: strategy.costDelta.startsWith("−") || strategy.costDelta.startsWith("-") ? "#10B981" : "#F59E0B" },
              { label: "TIME", value: strategy.timeDelta, color: strategy.timeDelta.startsWith("−") || strategy.timeDelta.startsWith("-") ? "#10B981" : "#F59E0B" },
              { label: "RISK ↓", value: `${strategy.riskReduction}%`, color: "#10B981" },
              { label: "CONFIDENCE", value: `${strategy.confidence}%`, color: "#3B82F6" },
            ].map(c => (
              <div key={c.label} style={{ padding: "4px 8px", borderRadius: "5px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                <span style={{ fontSize: "10px", color: "var(--muted-foreground)", marginRight: "5px" }}>{c.label}</span>
                <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", fontWeight: 600, color: c.color }}>{c.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Message */}
        <div style={{ padding: "12px 18px" }}>
          <div className="flex items-center justify-between" style={{ marginBottom: "6px" }}>
            <div className="flex items-center" style={{ gap: "6px" }}>
              <SmartToyIcon style={{ fontSize: 12, color: "#A78BFA" }} />
              <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)" }}>AI-DRAFTED MESSAGE</span>
              <span style={{ fontSize: "10px", color: "#A78BFA", fontStyle: "italic" }}>editable</span>
            </div>
            <button onClick={() => setIsEditing(!isEditing)} className="flex items-center" style={{ gap: "4px", padding: "3px 8px", borderRadius: "4px", border: "1px solid var(--card-border)", background: isEditing ? "#A78BFA18" : "transparent", cursor: "pointer" }}>
              <EditIcon style={{ fontSize: 11, color: isEditing ? "#A78BFA" : "var(--muted-foreground)" }} />
              <span style={{ fontSize: "10px", color: isEditing ? "#A78BFA" : "var(--muted-foreground)" }}>{isEditing ? "Editing" : "Edit"}</span>
            </button>
          </div>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            readOnly={!isEditing}
            rows={10}
            style={{
              width: "100%", padding: "10px 12px", borderRadius: "8px", fontSize: "11px", lineHeight: 1.6,
              color: "var(--el-text-secondary)", background: isEditing ? "var(--card-bg)" : "var(--card-bg-sunken)",
              border: isEditing ? "1px solid #A78BFA40" : "1px solid var(--card-border)",
              resize: "vertical", fontFamily: "inherit", outline: "none", transition: "border-color 0.15s, background 0.15s",
            }}
          />
        </div>

        {/* Attachments */}
        <div style={{ padding: "0 18px 12px" }}>
          <div className="flex items-center justify-between" style={{ marginBottom: "6px" }}>
            <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.05em", color: "var(--muted-foreground)" }}>ATTACHMENTS ({attachments.length})</span>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center" style={{ gap: "4px", padding: "3px 8px", borderRadius: "4px", border: "1px solid var(--card-border)", background: "transparent", cursor: "pointer" }}>
              <AttachFileIcon style={{ fontSize: 12, color: "var(--muted-foreground)" }} />
              <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Add File</span>
            </button>
            <input ref={fileInputRef} type="file" multiple style={{ display: "none" }} onChange={e => addAttachment(e.target.files)} />
          </div>
          <div className="flex flex-col" style={{ gap: "4px" }}>
            {attachments.map(a => {
              const AI = getAttachmentIcon(a.type);
              const color = getAttachmentColor(a.type);
              return (
                <div key={a.id} className="flex items-center" style={{ gap: "8px", padding: "6px 10px", borderRadius: "6px", background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
                  <AI style={{ fontSize: 14, color, flexShrink: 0 }} />
                  <span style={{ fontSize: "11px", color: "var(--el-text-secondary)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</span>
                  <span style={{ fontSize: "10px", fontFamily: "var(--font-mono)", color: "var(--muted-foreground)" }}>{a.size}</span>
                  <button onClick={() => removeAttachment(a.id)} style={{ width: "18px", height: "18px", borderRadius: "4px", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <CloseIcon style={{ fontSize: 11, color: "var(--muted-foreground)" }} />
                  </button>
                </div>
              );
            })}
          </div>
          {/* Drop zone hint */}
          <button onClick={() => fileInputRef.current?.click()} style={{ width: "100%", marginTop: "6px", padding: "10px", borderRadius: "6px", border: "1px dashed var(--card-border)", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
            <AttachFileIcon style={{ fontSize: 13, color: "var(--muted-foreground)" }} />
            <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>Attach documents, images, spreadsheets…</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end" style={{ padding: "12px 18px", borderTop: "1px solid var(--card-border)", gap: "8px" }}>
          <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "transparent", color: "var(--el-text-secondary)", fontSize: "11px", fontWeight: 500, cursor: "pointer" }}>Cancel</button>
          <button
            onClick={() => { onSend(message, attachments); }}
            disabled={!message.trim()}
            style={{
              display: "flex", alignItems: "center", gap: "6px", padding: "8px 20px", borderRadius: "6px",
              border: "none", background: !message.trim() ? "var(--card-bg-sunken)" : "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)",
              color: !message.trim() ? "var(--muted-foreground)" : "#FFF", fontSize: "11px", fontWeight: 600,
              cursor: !message.trim() ? "default" : "pointer", opacity: !message.trim() ? 0.5 : 1,
            }}
          >
            <SendIcon style={{ fontSize: 13 }} /> Send Approval Request
          </button>
        </div>
      </motion.div>
    </div>
  );
}
