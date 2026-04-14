import React from "react";
import { Box, Typography } from "@mui/material";
import { TrainingDelta } from "./userPersonaMain";

/* ── Compact one-liner for card/queue ── */
export function TrainingDeltaSummary({ delta }: { delta: TrainingDelta }) {
  if (!delta) return null;

  const newFormatTotal = delta.examples?.total?.current;
  const newFormatAdded = delta.examples?.total?.added;
  
  const chats = delta.newChatsAdded ?? delta.examples?.conversation?.added ?? delta.totalMessages ?? delta.total_messages;
  const docs = delta.examples?.docs?.added ?? delta.selectedDocs ?? delta.selected_docs;
  const quizzes = delta.examples?.qa?.added ?? delta.quizAnswers ?? delta.quiz_answers;
  const feedback = delta.examples?.feedback?.added ?? delta.positiveFeedbacks ?? delta.positive_feedbacks;

  const parts = [];
  
  if (newFormatTotal != null) {
    let exampleStr = `${newFormatTotal} example${newFormatTotal !== 1 ? "s" : ""}`;
    if (newFormatAdded > 0) exampleStr += ` (+${newFormatAdded})`;
    parts.push(exampleStr);
  } else {
    if (chats != null) parts.push(`${chats} chat${chats !== 1 ? "s" : ""}`);
    if (docs != null && docs > 0) parts.push(`${docs} doc${docs !== 1 ? "s" : ""}`);
    if (quizzes != null && quizzes > 0) parts.push(`${quizzes} quiz answer${quizzes !== 1 ? "s" : ""}`);
    if (feedback != null && feedback > 0) parts.push(`${feedback} positive feedback${feedback !== 1 ? "s" : ""}`);
  }

  if (parts.length === 0) {
    return (
      <Typography sx={{ fontSize: "0.72rem", color: "var(--rectify-text-secondary, #888)" }} className="training-delta-empty" data-delta={JSON.stringify(delta)}>
        Data overview not available
      </Typography>
    );
  }

  return (
    <Typography sx={{ fontSize: "0.72rem", color: "var(--rectify-text-secondary, #888)", display: "inline-flex" }}>
      Included: {parts.join(", ")}
    </Typography>
  );
}

/* ── Full detail view for queue & version history ── */
export default function TrainingDeltaView({ delta }: { delta: TrainingDelta | null | undefined }) {
  if (!delta) return null;

  // New format handling
  if (delta.examples || delta.qualityTiers || (delta.configChanges && delta.configChanges.length > 0)) {
    return (
      <Box
        sx={{
          mt: 1,
          p: 1.5,
          borderRadius: "10px",
          backgroundColor: "var(--rectify-hover-bg, rgba(0,0,0,0.015))",
          border: "1px solid var(--rectify-border, rgba(0,0,0,0.04))",
        }}
      >
        <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)", mb: 1.5 }}>
          📊 Data Overview
        </Typography>

        {/* Examples Section */}
        {delta.examples && (
          <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--rectify-text-secondary, #666)", mb: 0.5, textTransform: "uppercase" }}>
              Examples Included
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "4px 12px" }}>
              <Typography sx={{ fontSize: "0.68rem", color: "var(--rectify-text-secondary, #888)", fontWeight: 600 }}>Type</Typography>
              <Typography sx={{ fontSize: "0.68rem", color: "var(--rectify-text-secondary, #888)", fontWeight: 600, textAlign: "right" }}>Current</Typography>
              <Typography sx={{ fontSize: "0.68rem", color: "var(--rectify-text-secondary, #888)", fontWeight: 600, textAlign: "right" }}>Added</Typography>
              
              {Object.entries(delta.examples).map(([key, stats]: [string, any]) => {
                if (!stats || (stats.current === 0 && stats.added === 0 && key !== "total")) return null;
                const label = key === "qa" ? "Q&A" : key.charAt(0).toUpperCase() + key.slice(1);
                const isTotal = key === "total";
                
                return (
                  <React.Fragment key={key}>
                    <Typography sx={{ fontSize: "0.72rem", color: isTotal ? "var(--rectify-text-primary, #111)" : "var(--rectify-text-secondary, #555)", fontWeight: isTotal ? 600 : 400 }}>
                      {label}
                    </Typography>
                    <Typography sx={{ fontSize: "0.72rem", fontWeight: isTotal ? 700 : 500, color: "var(--rectify-text-primary, #111)", textAlign: "right" }}>
                      {stats.current}
                    </Typography>
                    <Typography sx={{ fontSize: "0.72rem", fontWeight: 600, color: stats.added > 0 ? "#2e7d32" : "var(--rectify-text-secondary, #999)", textAlign: "right" }}>
                      {stats.added > 0 ? `+${stats.added}` : "-"}
                    </Typography>
                  </React.Fragment>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Quality Tiers Section */}
        {delta.qualityTiers && Object.keys(delta.qualityTiers).length > 0 && (
          <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--rectify-text-secondary, #666)", mb: 0.5, textTransform: "uppercase" }}>
              Quality Tiers
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", textAlign: "center" }}>
              {["high", "medium", "low", "reject"].map((tier) => {
                const val = delta.qualityTiers[tier];
                if (val == null) return null;
                const tierColors: any = {
                  high: "var(--rectify-success, #2e7d32)",
                  medium: "var(--rectify-warning, #ed6c02)",
                  low: "var(--rectify-error, #d32f2f)",
                  reject: "var(--rectify-text-secondary, #444)"
                };
                return (
                  <Box key={tier} sx={{ background: "var(--rectify-bg-primary, #fff)", border: "1px solid var(--rectify-border, #eaeaea)", borderRadius: "6px", p: 0.5 }}>
                    <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: tierColors[tier] || "var(--rectify-text-secondary, #555)" }}>
                      {val}
                    </Typography>
                    <Typography sx={{ fontSize: "0.6rem", textTransform: "capitalize", color: "var(--rectify-text-secondary, #888)" }}>
                      {tier}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Config Changes Section */}
        {delta.configChanges && delta.configChanges.length > 0 && (
          <Box>
            <Typography sx={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--rectify-text-secondary, #666)", mb: 0.5, textTransform: "uppercase" }}>
              Configuration Changes
            </Typography>
            {delta.configChanges.map((change: any, i: number) => (
              <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                <Typography sx={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--rectify-text-primary, #444)", textTransform: "capitalize" }}>
                  {change.field}:
                </Typography>
                <Typography sx={{ fontSize: "0.7rem", color: "var(--rectify-text-secondary, #888)", textDecoration: "line-through" }}>
                  {Array.isArray(change.previous) ? change.previous.join(", ") : change.previous || "none"}
                </Typography>
                <Typography sx={{ fontSize: "0.7rem", color: "var(--rectify-success, #2e7d32)", fontWeight: 500 }}>
                  ➔ {Array.isArray(change.current) ? change.current.join(", ") : change.current}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    );
  }

  // Fallback old format handling
  const chats = delta.newChatsAdded ?? delta.totalMessages ?? delta.total_messages;
  const docs = delta.selectedDocs ?? delta.selected_docs;
  const quizzes = delta.quizAnswers ?? delta.quiz_answers;
  const feedback = delta.positiveFeedbacks ?? delta.positive_feedbacks;

  const rows = [
    { label: "Chats", value: chats },
    { label: "Documents", value: docs },
    { label: "Quiz Answers", value: quizzes },
    { label: "Positive Feedback", value: feedback },
  ].filter(r => r.value != null);

  if (rows.length === 0) return null;

  return (
    <Box
      sx={{
        mt: 1,
        p: 1.5,
        borderRadius: "10px",
        border: "1px solid var(--rectify-border, rgba(0,0,0,0.1))",
        background: "var(--rectify-bg-primary, #fff)",
      }}
    >
      <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)", mb: 1 }}>
        📊 Data Overview
      </Typography>
      
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 12px" }}>
        {rows.map(({ label, value }) => (
          <React.Fragment key={label}>
            <Typography sx={{ fontSize: "0.72rem", color: "var(--rectify-text-secondary, #555)" }}>
              {label}
            </Typography>
            <Typography sx={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--rectify-success, #2e7d32)", textAlign: "right" }}>
              {value}
            </Typography>
          </React.Fragment>
        ))}
      </Box>
    </Box>
  );
}
