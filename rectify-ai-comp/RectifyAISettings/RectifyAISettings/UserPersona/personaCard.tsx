import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  Tooltip,
  Chip,
  Button,
  IconButton,
  LinearProgress,
} from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ReplayIcon from "@mui/icons-material/Replay";
// @ts-ignore
// import CircularProgress from "@mui/joy/CircularProgress";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { TrainingProgressData } from "./userPersonaMain";
import { AIModelType } from "../../../../src/utils/aiModelsConfig";

type Props = {
  persona: any;
  imageObj?: { Icon?: React.ElementType; label?: string } | null;
  aimodal?: string;
  labelChatCounts: Record<string, number>;
  errorMess: string;
  handleEdit: (id: string) => void;
  handleDeleteClick: (id: string) => void;
  setAbortTargetPersonaId: (id: string) => void;
  setAbortConfirmOpen: (open: boolean) => void;
  handleTrainPersona: (p: any) => void;
  handleCreatePersona: (isPartial: boolean, id: string) => void;
  handlecreationLimitReached: () => void;
  openVersionHistory?: (p: any) => void;
  activeVersionLabel?: string;
  trainingProgress?: TrainingProgressData;
  cooldownHours?: number;
  // Tier 4: simultaneous prep support
  isPreparing?: boolean;
  prepProgress?: number;
  prepStageText?: string;
  prepQualityPercent?: number; // 0–100 quality score emitted by BE during prep
  onResumePrep?: () => void;
};
/** Map socket status → user-friendly stage text */
function stageText(tp: TrainingProgressData): string {
  const pct = tp.percentage ?? 0;
  switch (tp.status) {
    case "started":
      // If we have real progress, show it instead of the generic "Initializing"
      return pct > 0 ? `Training ${pct}%...` : "Initializing training...";
    case "processing_data":
      return tp.message || "Analyzing your conversations...";
    case "processing_injected_data":
      return tp.message || "Generating training examples...";
    case "warm_start":
      return pct > 0
        ? `Building on ${tp.previousVersion || "previous"} — ${pct}%`
        : `Building on previous training${tp.previousVersion ? ` (${tp.previousVersion})` : ""}...`;
    case "cold_start":
      return pct > 0 ? `Full training — ${pct}%` : "Starting fresh training...";
    case "training":
      if (pct > 0)
        return `Training ${pct}%${tp.step ? ` (step ${tp.step})` : ""}`;
      return tp.step
        ? `Training step ${tp.step}...`
        : "Training in progress...";
    case "converting_to_gguf":
      return tp.message || "Converting model... (almost done)";
    case "adapter_saved":
      return tp.message || "Adapter saved, finalising...";
    case "training_completed":
    case "training_done":
      return "Training complete! ✅";
    case "training_skipped":
      return tp.message || "Already up to date ✅";
    case "training_failed":
    case "failed":
      return tp.message || "Training failed.";
    case "training_aborted":
      return "Training cancelled.";
    // ── Persona pool warm-up stages (triggered at activation) ──
    case "merging":
      return "Preparing persona... ⚙️";
    case "loading":
      return "Activating persona... 🧠";
    case "merge_failed":
      return tp.message || "Persona setup failed.";
    // ── Post-training finalization ──
    case "post_training_merge":
      return "Finalizing model... ⚙️";
    default:
      return pct > 0 ? `Training ${pct}%...` : tp.message || "Processing...";
  }
}

/** Format elapsed time from a start timestamp */
function formatElapsed(startedAt: number): string {
  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  if (elapsed < 60) return `${elapsed}s`;
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  return `${m}m ${s}s`;
}

/** Format ETA seconds into human-readable */
function formatETA(seconds: number): string {
  if (seconds < 60) return `~${seconds}s left`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `~${m}m ${s}s left` : `~${m}m left`;
}

function PersonaCardImpl({
  persona,
  imageObj,
  aimodal,
  labelChatCounts,
  errorMess,
  handleEdit,
  handleDeleteClick,
  setAbortTargetPersonaId,
  setAbortConfirmOpen,
  handleCreatePersona,
  handleTrainPersona,
  openVersionHistory,
  activeVersionLabel,
  trainingProgress: rawTp,
  cooldownHours,
  isPreparing,
  prepProgress,
  prepStageText,
  prepQualityPercent,
  onResumePrep,
}: Props) {
  const IconIs = (imageObj?.Icon || "") as React.ElementType;
  const isPartialcreatedpersona =
    persona.description.length <= 0 &&
    persona.tone.length <= 0 &&
    persona.personalityAnswers.length <= 0;
  const isActive = aimodal === AIModelType.PERSONALIZED_AI && persona.isActive;

  const TERMINAL_STATUSES = [
    "training_completed",
    "training_done",
    "training_failed",
    "failed",
    "training_aborted",
    "training_skipped",
    "ready",
    "merge_failed",
  ];

  // Guard against stale tp entries — if persona is no longer training and
  // tp is NOT in a terminal state, the entry is stale (e.g. from personaId mismatch).
  // BUG FIX 4: Add a 2-minute grace period so tp seeded locally during storeMessagesForChats
  // (before the job reaches the DB) is still shown rather than reverting to "Train" button.
  const tp = (() => {
    if (!rawTp) return undefined;
    // Terminal statuses are shown briefly before auto-clear — always show them
    if (TERMINAL_STATUSES.includes(rawTp.status)) return rawTp;
    // post_training_merge: ALWAYS show — merge is happening after training.
    // getAllPersonas() can reset isTraining=false (DB has false), but we must
    // keep the card in training view until merge_complete arrives.
    if (rawTp.status === "post_training_merge") return rawTp;
    // If persona says it's training/queued, trust the tp
    if (persona.isTraining || persona.isQueued) return rawTp;
    // Grace period: if started within the last 4 minutes, show it even if
    // the DB hasn't synced isTraining/isQueued yet (warm-up merge can take 3+ min)
    if (rawTp.startedAt && Date.now() - rawTp.startedAt < 4 * 60 * 1000)
      return rawTp;
    // Persona is NOT training, tp is non-terminal, and grace period elapsed — stale
    return undefined;
  })();

  // ── Crawl animation for warm-up phases ──────────────────────────────────
  // Python sends only 3 events: merging(30%) → loading(70%) → ready(100%).
  // With vLLM these arrive near-instantly, so keep ceiling close to the socket %.
  const WARM_UP_CRAWL: Record<string, { ceiling: number; stepPerSec: number }> =
  {
    merging: { ceiling: 65, stepPerSec: 5 }, // 30→65 quickly
    loading: { ceiling: 95, stepPerSec: 5 }, // 70→95 quickly
    post_training_merge: { ceiling: 99, stepPerSec: 0.5 }, // finalization crawl
  };
  const [simulatedPct, setSimulatedPct] = useState<number | null>(null);
  const crawlRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (crawlRef.current) {
      clearInterval(crawlRef.current);
      crawlRef.current = null;
    }

    const config = tp ? WARM_UP_CRAWL[tp.status] : undefined;
    if (!config) {
      setSimulatedPct(null);
      return;
    }

    // Start from whatever the socket sent (e.g. 5 for merging, 60 for loading)
    const start = Math.max(tp!.percentage ?? 0, config.ceiling > 55 ? 60 : 5);
    setSimulatedPct(start);

    crawlRef.current = setInterval(() => {
      setSimulatedPct((prev) =>
        prev === null || prev >= config.ceiling
          ? config.ceiling
          : parseFloat((prev + config.stepPerSec).toFixed(1)),
      );
    }, 1000);

    return () => {
      if (crawlRef.current) clearInterval(crawlRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tp?.status]); // restart only when status changes

  // Elapsed time ticker for active training
  const [elapsed, setElapsed] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (tp && tp.startedAt && !TERMINAL_STATUSES.includes(tp.status)) {
      setElapsed(formatElapsed(tp.startedAt));
      timerRef.current = setInterval(() => {
        setElapsed(formatElapsed(tp.startedAt));
      }, 1000);
    } else {
      setElapsed("");
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [tp?.startedAt, tp?.status]);

  const isTerminal = tp && TERMINAL_STATUSES.includes(tp.status);
  const isSuccess =
    tp && ["training_completed", "training_done"].includes(tp.status);
  const isFailed = tp && ["training_failed", "failed"].includes(tp.status);

  // Display percentage: use crawl simulation for warm-up phases, otherwise raw tp % or DB %
  const displayPct = tp
    ? simulatedPct !== null
      ? simulatedPct
      : (tp.percentage ?? 0)
    : (persona.percentageTrained ?? 0);

  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: "14px",
        border: "1.5px solid var(--rectify-border, rgba(0,0,0,0.1))",
        background: "var(--rectify-bg-primary, #ffffff)",
        boxShadow: "var(--rectify-shadow, 0 1px 3px rgba(0,0,0,0.04))",
        p: "16px",
        height: 220,
        overflow: "hidden",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        transition: "all 0.2s ease",
        ...(isPreparing && {
          border: "1.5px solid #4a82e1",
          animation: "prepPulse 2s ease-in-out infinite",
          "@keyframes prepPulse": {
            "0%, 100%": { borderColor: "#4a82e1" },
            "50%": { borderColor: "rgba(74,130,225,0.3)" },
          },
          cursor: "pointer",
        }),
        "&:hover": {
          borderColor: "var(--rectify-text-link, rgba(74,130,225,0.4))",
          boxShadow: "var(--rectify-shadow-hover, 0 4px 16px rgba(0,0,0,0.06))",
        },
      }}
      tabIndex={-1}
      onClick={isPreparing && onResumePrep ? onResumePrep : undefined}
    >
      {/* Active badge */}

      {/* Header: Avatar + Name + Actions */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: "10px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg, #4a82e1 0%, #6a9ef5 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "20px",
              flexShrink: 0,
              overflow: "hidden",
            }}
          >
            {imageObj ? (
              <IconIs
                style={{
                  fontSize: 22,
                  color: "#fff",
                }}
              />
            ) : (
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  color: "#fff",
                }}
              >
                {persona.name.charAt(0).toUpperCase()}
              </Typography>
            )}
          </Box>
          <Typography
            noWrap
            sx={{
              fontWeight: 600,
              fontSize: "0.95rem",
              color: "var(--rectify-text-primary, #1a1a2e)",
            }}
          >
            {persona.name.split(" ")[0]}
          </Typography>
          {/* v1 chip and new-messages badge moved to beside the Label chip below */}
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: "2px",
            flexShrink: 0,
            alignItems: "center",
          }}
        >
          {/* Hide edit during preparation */}
          {!isPreparing && (
            <Tooltip
              title={
                isPartialcreatedpersona
                  ? "Complete persona creation"
                  : "Edit persona"
              }
              placement="top"
            >
              <IconButton
                size="small"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  const isPartial =
                    persona.description?.length === 0 &&
                    persona.tone?.length === 0 &&
                    persona.personalityAnswers?.length === 0;
                  if (isPartial) {
                    handleCreatePersona(true, persona.personaId);
                  } else {
                    handleEdit(persona.personaId);
                  }
                }}
                sx={{
                  borderRadius: "8px",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    backgroundColor:
                      "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
                  },
                }}
              >
                {isPartialcreatedpersona ? (
                  <ErrorOutlineIcon sx={{ fontSize: 18, color: "#ed6c02" }} />
                ) : (
                  <EditNoteIcon
                    sx={{
                      fontSize: 18,
                      color: "var(--rectify-text-link, #4a82e1)",
                    }}
                  />
                )}
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Delete persona">
            <IconButton
              size="small"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                handleDeleteClick(persona.personaId);
              }}
              sx={{
                borderRadius: "8px",
                transition: "all 0.15s ease",
                "&:hover": {
                  backgroundColor:
                    "var(--rectify-hover-bg, rgba(211,47,47,0.06))",
                },
              }}
            >
              <DeleteForeverIcon sx={{ fontSize: 18, color: "#aaa" }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Info section */}
      <Box sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            mb: "4px",
            flexWrap: "wrap",
          }}
        >
          <Typography
            sx={{ fontSize: "0.8rem", fontWeight: 500, color: "#888" }}
          >
            Label:
          </Typography>
          <Chip
            label={persona.label.split(" ")[0].toLowerCase()}
            size="small"
            sx={{
              height: 22,
              fontSize: "0.75rem",
              fontWeight: 500,
              backgroundColor: "rgba(74,130,225,0.08)",
              color: "var(--rectify-text-link, #4a82e1)",
              borderRadius: "6px",
            }}
          />
          {/* Version chip — beside label for cleaner hierarchy */}
          {activeVersionLabel && (
            <Chip
              label={activeVersionLabel}
              size="small"
              sx={{
                height: 18,
                fontSize: "0.65rem",
                fontWeight: 700,
                backgroundColor: "rgba(74,130,225,0.1)",
                color: "var(--rectify-text-link, #4a82e1)",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={(e) => {
                e.stopPropagation();
                openVersionHistory?.(persona);
              }}
            />
          )}
          {/* New messages badge — beside label, only when retrain is relevant */}
          {!isPreparing &&
            persona.percentageTrained >= 100 &&
            persona.newMessagesSinceTraining > 50 &&
            !persona.isTraining &&
            !persona.isQueued &&
            (() => {
              const count = persona.newMessagesSinceTraining;
              const badgeColor =
                count > 500 ? "#d32f2f" : count > 100 ? "#e65100" : "#2e7d32";
              const badgeBg =
                count > 500
                  ? "rgba(211,47,47,0.1)"
                  : count > 100
                    ? "rgba(255,152,0,0.12)"
                    : "rgba(46,125,50,0.1)";
              return (
                <Tooltip
                  title={`${count} new chats since last training. Click to retrain.`}
                  placement="top"
                >
                  <Chip
                    label={`🔄 ${count} new`}
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTrainPersona(persona);
                    }}
                    sx={{
                      height: 18,
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      backgroundColor: badgeBg,
                      color: badgeColor,
                      borderRadius: "4px",
                      cursor: "pointer",
                      animation: "pulse 2s ease-in-out infinite",
                      "@keyframes pulse": {
                        "0%, 100%": { opacity: 1 },
                        "50%": { opacity: 0.6 },
                      },
                    }}
                  />
                </Tooltip>
              );
            })()}
        </Box>
        {persona.percentageTrained >= 100 ? (
          <Box
  sx={{
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    mb: "4px",
    padding: "8px",
    margin: "10px 0px",
    border: "1px dotted #2e7d32",
    borderRadius: "8px"
  }}
>
  <CheckCircleRoundedIcon sx={{ fontSize: "14px", color: "#2e7d32" }} />
  <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#2e7d32" }}>
    Trained · Used in {labelChatCounts[persona.personaId] || 0} chats
  </Typography>
</Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: "4px", padding: "8px 8px",margin:"10px 0px", border:"1px dotted #ed6c02", borderRadius:"8px"}}>
            {!isTerminal && displayPct > 0? (<Typography sx={{ fontSize: "0.78rem", fontWeight: 500, color: "#ed6c02" }}>
              {tp?.status === "failed" || tp?.status === "training_failed"
                ? "❌ Training failed"
                : "⏳ Training in progress..."}
            </Typography>) : (

              <Typography
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 500,
                  color: "#ed6c02",
                
                }}
              >
               Not Trained: Included chats {labelChatCounts[persona.personaId] || 0}
              </Typography>)}
            
          </Box>
        )}

        <Typography
          noWrap
          sx={{
            fontSize: "0.78rem",
            color: "#888",
            lineHeight: 1.5,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {persona.description}
        </Typography>

        {/* Quality score badge — from API counts, or from prep task as persistent fallback */}
        {(() => {
          // Prefer the API-backed lastTrainingDataCounts (most accurate)
          if (
            persona.lastTrainingDataCounts &&
            persona.lastTrainingDataCounts.total > 0
          ) {
            const {
              high = 0,
              medium = 0,
              low = 0,
            } = persona.lastTrainingDataCounts;
            // Reject excluded from denominator — carries zero persona signal.
            // high=1.0, medium=0.6, low=0.1 weights match the backend scorer.
            const usableTotal = high + medium + low;
            const qualityRatio =
              usableTotal === 0
                ? 0
                : (high * 1.0 + medium * 0.6 + low * 0.1) / usableTotal;
            const q = Math.round(qualityRatio * 100);
            const scoreColor =
              qualityRatio < 0.4
                ? "#d32f2f"
                : qualityRatio < 0.7
                  ? "#e65100"
                  : "#2e7d32";
            const scoreBg =
              qualityRatio < 0.4
                ? "rgba(211,47,47,0.08)"
                : qualityRatio < 0.7
                  ? "rgba(255,152,0,0.08)"
                  : "rgba(46,125,50,0.08)";
            const scoreIcon =
              qualityRatio < 0.4 ? "🔴" : qualityRatio < 0.7 ? "🟡" : "🟢";
            return (
              <Tooltip
                title={`Data quality: ${q}% (${high} high, ${medium} medium, ${low} low — rejects excluded)`}
                placement="top"
              >
                <Chip
                  label={`${scoreIcon} Quality: ${q}%`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    backgroundColor: scoreBg,
                    color: scoreColor,
                    borderRadius: "4px",
                    mt: "4px",
                  }}
                />
              </Tooltip>
            );
          }
          // Fallback: use prepQualityPercent persisted in the prep task map
          if (prepQualityPercent != null) {
            const q = prepQualityPercent;
            const scoreColor =
              q < 40 ? "#d32f2f" : q < 70 ? "#e65100" : "#2e7d32";
            const scoreBg =
              q < 40
                ? "rgba(211,47,47,0.08)"
                : q < 70
                  ? "rgba(255,152,0,0.08)"
                  : "rgba(46,125,50,0.08)";
            const scoreIcon = q < 40 ? "🔴" : q < 70 ? "🟡" : "🟢";
            return (
              <Tooltip
                title={`Data quality: ${q}% — from last preparation`}
                placement="top"
              >
                <Chip
                  label={`${scoreIcon} Quality: ${q}%`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    fontWeight: 600,
                    backgroundColor: scoreBg,
                    color: scoreColor,
                    borderRadius: "4px",
                    mt: "4px",
                  }}
                />
              </Tooltip>
            );
          }
          return null;
        })()}
      </Box>

      {/* Bottom: Actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          mt: "auto",
          pt: "10px",
          borderTop: "1px solid rgba(0,0,0,0.04)",
          gap: "6px",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        {/* ── ACTIVE TRAINING or TERMINAL STATE ── */}
        {persona.isTraining || tp ? (
          <Box sx={{ flex: 1 }}>
            {/* Stage text — full width, always truncates cleanly */}
            <Typography
              sx={{
                fontSize: "0.72rem",
                fontWeight: 600,
                color: isSuccess ? "#2e7d32" : isFailed ? "#d32f2f" : "#4a82e1",
                mb: 0.3,
              }}
              noWrap
            >
              {tp ? stageText(tp) : "Training..."}
            </Typography>

            {/* Progress bar — only show when real training progress exists */}
            {!isTerminal && displayPct > 0 && (
              <LinearProgress
                variant="determinate"
                value={displayPct}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: "rgba(74,130,225,0.1)",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 2,
                    backgroundColor: "#4a82e1",
                    transition: "transform 0.4s linear",
                  },
                }}
              />
            )}

            {/* Elapsed / ETA + retry icon */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mt: 0.25,
              }}
            >
              {!isTerminal && (
                <Typography sx={{ fontSize: "0.62rem", color: "#aaa" }} noWrap>
                  {tp?.targetVersion && `${tp.targetVersion} · `}
                  {elapsed ? `${elapsed}` : "Starting..."}
                </Typography>
              )}
              {isTerminal && <Box />}

              <Box sx={{ display: "flex", gap: "2px" }}>
                {isFailed && (
                  <Tooltip title="Retry training">
                    <IconButton
                      size="small"
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        handleTrainPersona(persona);
                      }}
                      sx={{
                        borderRadius: "6px",
                        p: "2px",
                        "&:hover": { backgroundColor: "rgba(74,130,225,0.06)" },
                      }}
                    >
                      <ReplayIcon
                        sx={{
                          fontSize: 14,
                          color: "var(--rectify-text-link, #4a82e1)",
                        }}
                      />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          </Box>
        ) : /* ── QUEUED STATE ── */
          persona.isQueued ? (
            <Box
              sx={{ display: "flex", alignItems: "center", gap: "6px", flex: 1 }}
            >
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    mb: 0.25,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: "#f5a623",
                      animation: "pulse 1.5s ease-in-out infinite",
                      "@keyframes pulse": {
                        "0%, 100%": { opacity: 1, transform: "scale(1)" },
                        "50%": { opacity: 0.4, transform: "scale(0.8)" },
                      },
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: "#f5a623",
                    }}
                  >
                    In queue
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: "0.65rem", color: "#aaa" }}>
                  Waiting for training slot...
                </Typography>
              </Box>
            </Box>
          ) : /* ── PREPARING STATE (Q&A prep in progress) ── */
            isPreparing ? (
              <Box sx={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                {(() => {
                  const prepFailed =
                    prepStageText?.toLowerCase().includes("failed") ||
                    prepStageText?.toLowerCase().includes("error");
                  const dotColor = prepFailed ? "#d32f2f" : "#4a82e1";
                  const textColor = prepFailed ? "#d32f2f" : "#4a82e1";
                  return (
                    <>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          mb: 0.5,
                          minWidth: 0,
                        }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: dotColor,
                            flexShrink: 0,
                            ...(!prepFailed && {
                              animation: "pulse 1.5s ease-in-out infinite",
                              "@keyframes pulse": {
                                "0%, 100%": { opacity: 1, transform: "scale(1)" },
                                "50%": { opacity: 0.4, transform: "scale(0.8)" },
                              },
                            }),
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            color: textColor,
                            flex: 1,
                            minWidth: 0,
                          }}
                          noWrap
                        >
                          {prepStageText || "Preparing..."}
                        </Typography>
                        {prepFailed && onResumePrep && (
                          <Typography
                            onClick={(e) => {
                              e.stopPropagation();
                              onResumePrep();
                            }}
                            sx={{
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              color: "var(--rectify-text-link, #4a82e1)",
                              cursor: "pointer",
                              flexShrink: 0,
                              ml: 0.5,
                              "&:hover": { textDecoration: "underline" },
                            }}
                          >
                            Retry
                          </Typography>
                        )}
                      </Box>
                      {!prepFailed && (
                        <Box
                          sx={{
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: "rgba(74,130,225,0.1)",
                            overflow: "hidden",
                          }}
                        >
                          <Box
                            sx={{
                              width: `${Math.max(prepProgress || 0, 5)}%`,
                              height: "100%",
                              borderRadius: 2,
                              backgroundColor: "#4a82e1",
                              transition: "width 0.5s ease",
                            }}
                          />
                        </Box>
                      )}
                    </>
                  );
                })()}
              </Box>
            ) : (
              /* ── IDLE STATE ── */
              <Box
                sx={{
                  display: "flex",
                  gap: "6px",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                {/* Train button — only for untrained personas (no version yet) */}
                {!activeVersionLabel && !isPartialcreatedpersona && (
                  <Button
                    size="small"
                    variant="contained"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      handleTrainPersona(persona);
                    }}
                    sx={{
                      textTransform: "capitalize",
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      borderRadius: "8px",
                      px: "16px",
                      py: "4px",
                      minHeight: "30px",
                      flex: 1,
                      backgroundColor: "#4a82e1",
                      color: "#fff",
                      boxShadow: "none",
                      "&:hover": {
                        backgroundColor: "#3a6fc9",
                        boxShadow: "0 2px 8px rgba(74,130,225,0.25)",
                      },
                    }}
                  >
                    Train
                  </Button>
                )}
              </Box>
            )}
      </Box>
    </Box>
  );
}

export const MemoPersonaCard = React.memo(PersonaCardImpl, (prev, next) => {
  const a = prev.persona;
  const b = next.persona;

  const isSamePersona =
    a.personaId === b.personaId &&
    a.name === b.name &&
    a.label === b.label &&
    a.description === b.description &&
    a.personaImage === b.personaImage &&
    a.isActive === b.isActive &&
    a.isTraining === b.isTraining &&
    a.isQueued === b.isQueued &&
    a.percentageTrained === b.percentageTrained &&
    a.isDefault === b.isDefault;

  const isSameHandlers =
    prev.handleEdit === next.handleEdit &&
    prev.handleDeleteClick === next.handleDeleteClick &&
    prev.handleTrainPersona === next.handleTrainPersona &&
    prev.openVersionHistory === next.openVersionHistory &&
    prev.onResumePrep === next.onResumePrep;

  const isSameAimodal = prev.aimodal === next.aimodal;
  const isSameError = prev.errorMess === next.errorMess;
  const isSameCount =
    (prev.labelChatCounts?.[prev.persona.personaId] ?? 0) ===
    (next.labelChatCounts?.[next.persona.personaId] ?? 0);

  const isSamePrepState =
    prev.isPreparing === next.isPreparing &&
    prev.prepProgress === next.prepProgress &&
    prev.prepStageText === next.prepStageText &&
    prev.prepQualityPercent === next.prepQualityPercent;

  const isSameExtraInfo =
    prev.activeVersionLabel === next.activeVersionLabel &&
    prev.trainingProgress === next.trainingProgress &&
    prev.cooldownHours === next.cooldownHours;

  return (
    isSamePersona &&
    isSameAimodal &&
    isSameError &&
    isSameCount &&
    isSameHandlers &&
    isSamePrepState &&
    isSameExtraInfo
  );
});
