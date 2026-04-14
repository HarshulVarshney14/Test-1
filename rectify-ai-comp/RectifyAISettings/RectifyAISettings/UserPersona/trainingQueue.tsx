import React, { useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Box,
  Typography,
  List,
  ListItemAvatar,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Stack,
} from "@mui/material";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useSnackbar } from "notistack";
import { deleteTrainingFromQueue, ActiveTraining } from "./trainingApi";
import { Persona, TrainingProgressData } from "./userPersonaMain";
import { images } from "../assets/assets";
import TrainingDeltaView, { TrainingDeltaSummary } from "./TrainingDeltaView";

/* ---------- LiquidProgress: animated liquid fill using SVG + CSS ---------- */
function LiquidProgress({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <Box
      sx={{
        position: "relative",
        height: 8,
        borderRadius: 99,
        overflow: "hidden",
        background: "var(--rectify-hover-bg, rgba(0,0,0,0.04))",
      }}
      aria-hidden
    >
      {/* fill background */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          transition: "width 700ms cubic-bezier(.2,.9,.25,1)",
          background: "linear-gradient(90deg, var(--rectify-text-link, #4a82e1), var(--rectify-text-link-hover, #6a9ef5))",
          borderRadius: 99,
        }}
      />

      {/* animated wave overlay */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <svg
          preserveAspectRatio="none"
          viewBox="0 0 120 28"
          style={{
            width: "200%",
            height: "100%",
            transform: "translateX(-25%)",
          }}
        >
          <defs>
            <linearGradient id="liquidGrad" x1="0%" x2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
            </linearGradient>
          </defs>
          <g>
            <path
              fill="url(#liquidGrad)"
              d="M0 18 C 20 28, 40 8, 60 18 C 80 28, 100 8, 120 18 L120 28 L0 28 Z"
            >
              <animateTransform
                attributeName="transform"
                attributeType="XML"
                type="translate"
                from="0 0"
                to="-20 0"
                dur="2.2s"
                repeatCount="indefinite"
              />
            </path>
          </g>
        </svg>
      </Box>
    </Box>
  );
}

const premiumPaper = {
  sx: {
    borderRadius: "16px",
    boxShadow: "var(--rectify-shadow-elevated, 0 24px 48px rgba(0,0,0,0.12))",
    maxWidth: "28rem",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    color: "var(--rectify-text-primary, #1a1a2e)",
  },
};

const _btnBase = {
  textTransform: "capitalize" as const,
  fontWeight: 600,
  fontSize: "0.85rem",
  borderRadius: "10px",
  px: "16px",
  py: "6px",
};

/* ---------- Main component ---------- */
export default function TrainingQueue({
  currentUserDetails,
  setTrainingsFunc,
  checkIfThisPersonaIsTraining,
  trainings,
  personas,
  trainingProgress,
  personaVersionLabels,
}: {
  trainings: ActiveTraining[];
  currentUserDetails?: any;
  personas?: Persona[];
  setTrainingsFunc: (trainings: ActiveTraining[]) => void;
  checkIfThisPersonaIsTraining: (personaId: string) => Promise<boolean>;
  trainingProgress?: Record<string, TrainingProgressData>;
  personaVersionLabels?: Record<string, string>;
}) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState<string | null>(null);
  const [expandedDelta, setExpandedDelta] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  const imageToRenderBox = (t: any, size = 36) => {
    const IconComp = imageToRender(t);
    return (
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: "10px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          background: "linear-gradient(135deg, var(--rectify-text-link, #4a82e1) 0%, var(--rectify-text-link-hover, #6a9ef5) 100%)",
        }}
      >
        {IconComp
          ? React.createElement(IconComp as any, {
              style: { width: "100%", height: "100%", objectFit: "cover" },
            })
          : null}
      </Box>
    );
  };

  const handleRequestDelete = async (id: string, personaId: string) => {
    if (await checkIfThisPersonaIsTraining(personaId)) {
      enqueueSnackbar("Please abort training first.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      return;
    } else {
      setTargetDeleteId(id);
      setConfirmOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetDeleteId) return;
    setDeletingId(targetDeleteId);
    try {
      const ok = await deleteTrainingFromQueue(
        targetDeleteId,
        currentUserDetails?.phoenixUserId,
      );
      if (ok) {
        setTrainingsFunc(
          trainings.filter((t) => t.id !== targetDeleteId) || [],
        );
        enqueueSnackbar("Removed training from queue.", {
          variant: "success",
          autoHideDuration: 3000,
        });
      } else {
        enqueueSnackbar("Failed to remove training", {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    } catch (err) {
      console.error("Error deleting training", err);
      enqueueSnackbar("Error deleting training", {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      setDeletingId(null);
      setTargetDeleteId(null);
      setConfirmOpen(false);
    }
  };

  const imageToRender = (t: any) => {
    return images.find(
      (img) =>
        img.label ===
        personas?.find((p) => p.label === t.data.label)?.personaImage,
    )?.Icon;
  };

  const formatDate = (d?: string | number | Date) =>
    d ? new Date(d).toLocaleString() : "";

  /** Extract percentage from job.progress (handles number | object) */
  const getJobProgress = (t: ActiveTraining): number => {
    if (t.progress == null) return 0;
    if (typeof t.progress === "number") return t.progress;
    return t.progress.percentage ?? 0;
  };

  /** Extract targetVersion from job.progress (handles number | object) */
  const getJobTargetVersion = (t: ActiveTraining): string | null => {
    if (t.progress != null && typeof t.progress === "object") {
      // @ts-ignore - typing might not map snake_case property
      return t.progress.targetVersion || t.progress.target_version || null;
    }
    return null;
  };

  /** Detect display state: Active, Completed, Aborted, Failed, Queued */
  const getDisplayState = (t: ActiveTraining): string => {
    const state = (t.state || "").toLowerCase();
    // Active training
    if (state === "active") return "Active";
    // Queued / waiting
    if (state === "waiting" || state === "queued") return "Queued";
    // Aborted: failed state with TRAINING_ABORTED reason
    if (t.failedReason === "TRAINING_ABORTED") return "Aborted";
    // Check progress object for aborted flag
    if (
      t.progress != null &&
      typeof t.progress === "object" &&
      t.progress.aborted
    )
      return "Aborted";
    // Failed
    if (state === "failed" || t.failedReason) return "Failed";
    // Completed
    if (state === "completed" || state === "done") return "Completed";
    return "Unknown";
  };

  /** Get the live training progress for a specific queue entry */
  const getLiveProgress = (t: ActiveTraining) => {
    const personaId = t.data.personaId || "";
    const tp = trainingProgress?.[personaId];
    // If we have live progress for this persona, and this job is active/queued, they correspond.
    const state = (t.state || "").toLowerCase();
    if (
      tp &&
      (state === "active" || state === "queued" || state === "waiting")
    ) {
      return tp;
    }
    return null;
  };

  const getPercentage = (t: ActiveTraining) => {
    // 1. Live progress (jobId-matched)
    const tp = getLiveProgress(t);
    if (tp?.percentage != null && tp.percentage > 0) return tp.percentage;
    // 2. Stored job progress (from completed/failed/aborted jobs)
    const jobPct = getJobProgress(t);
    if (jobPct > 0) return jobPct;
    // 3. State-based defaults
    const displayState = getDisplayState(t);
    if (displayState === "Completed") return 100;
    // For active/queued, fall back to persona
    if (displayState === "Active" || displayState === "Queued") {
      return Math.min(
        100,
        Number(
          personas?.find((p) => p.label === t.data.label)?.percentageTrained ??
            0,
        ) || 0,
      );
    }
    return 0;
  };

  const getTrainingMode = (t: ActiveTraining): string | null => {
    const tp = getLiveProgress(t);
    if (tp?.trainingMode) return tp.trainingMode;

    if (t.progress != null && typeof t.progress === "object") {
      // @ts-ignore
      const progMode = t.progress.trainingMode || t.progress.training_mode;
      if (progMode) return progMode;
    }

    if (t.data) {
      // @ts-ignore
      const dataMode = t.data.trainingMode || t.data.training_mode;
      if (dataMode) return dataMode;
      // @ts-ignore
      if (t.data.incremental !== undefined) {
        // @ts-ignore
        return t.data.incremental ? "warm_start" : "cold_start";
      }
    }

    return null;
  };

  const getTargetVersion = (t: ActiveTraining): string | null => {
    const personaId = t.data.personaId || "";
    // 1. Live socket progress (jobId-matched)
    const tp = getLiveProgress(t);
    if (tp?.targetVersion) {
      return tp.targetVersion;
    }
    // 2. Stored job progress (for completed/failed/aborted jobs)
    const jobVer = getJobTargetVersion(t);
    if (jobVer) {
      return jobVer;
    }
    // 3. Fallback: persona's current active version label
    if (personaVersionLabels?.[personaId]) {
      return personaVersionLabels[personaId];
    }
    return null;
  };

  const stateColor = (t: ActiveTraining): string => {
    const displayState = getDisplayState(t);
    switch (displayState) {
      case "Active":
        return "var(--rectify-text-link, #4a82e1)";
      case "Queued":
        return "var(--rectify-text-secondary, #888)";
      case "Completed":
        return "var(--rectify-success, #2e7d32)";
      case "Aborted":
        return "var(--rectify-warning, #ed6c02)";
      case "Failed":
        return "var(--rectify-error, #d32f2f)";
      default:
        return "var(--rectify-text-secondary, #888)";
    }
  };

  const getLabelName = (t: ActiveTraining) => getDisplayState(t);

  const modeLabel = (mode: string | null) => {
    if (mode === "warm_start") return "♻️ Incremental";
    if (mode === "cold_start") return "🔄 Full Train";
    return null;
  };

  const modeColor = (mode: string | null) =>
    mode === "warm_start"
      ? { bg: "var(--rectify-hover-bg, rgba(46,125,50,0.08))", text: "var(--rectify-success, #2e7d32)" }
      : { bg: "var(--rectify-hover-bg, rgba(211,47,47,0.08))", text: "var(--rectify-error, #d32f2f)" };

  return (
    <Box
      sx={{
        width: "100%",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
      }}
    >
      {trainings.length === 0 ? (
        <Box
          sx={{
            p: "32px",
            textAlign: "center",
            borderRadius: "14px",
            border: "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
            background: "var(--rectify-bg-primary, #fff)",
          }}
        >
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: "0.95rem",
              color: "var(--rectify-text-primary, #1a1a2e)",
              mb: "4px",
            }}
          >
            No active trainings
          </Typography>
          <Typography sx={{ fontSize: "0.85rem", color: "var(--rectify-text-secondary, #888)" }}>
            Run a training to see it here.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flex: 1, overflowY: "auto", pr: "4px" }}>
          <List sx={{ display: "grid", gap: "8px", width: "100%" }}>
            {trainings.map((t) => {
              const pct = getPercentage(t);
              const isRunning =
                (t.state || "").toLowerCase() === "active" || !!t.processedOn;
              const color = stateColor(t);
              const mode = getTrainingMode(t);
              const version = getTargetVersion(t);
              const subtitle = `${
                t.processedOn
                  ? `${pct}% · started ${formatDate(t.processedOn)}`
                  : t.data.queuedAt
                    ? `queued ${formatDate(t.data.queuedAt)}`
                    : ""
              }`;

              return (
                <Box
                  key={t.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    px: "16px",
                    py: "12px",
                    borderRadius: "14px",
                    border: isRunning
                      ? "1.5px solid var(--rectify-border, rgba(74,130,225,0.2))"
                      : "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
                    background: isRunning
                      ? "linear-gradient(135deg, var(--rectify-hover-bg, rgba(74,130,225,0.03)) 0%, var(--rectify-hover-bg, rgba(74,130,225,0.01)) 100%)"
                      : "var(--rectify-bg-primary, #fff)",
                    boxShadow: "var(--rectify-shadow, 0 1px 3px rgba(0,0,0,0.04))",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      boxShadow: "var(--rectify-shadow-elevated, 0 4px 16px rgba(0,0,0,0.06))",
                    },
                  }}
                >
                  {/* Avatar */}
                  <ListItemAvatar sx={{ minWidth: 0 }}>
                    {imageToRenderBox(t, 36) || (
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          background:
                            "linear-gradient(135deg, #4a82e1 0%, #6a9ef5 100%)",
                          fontSize: "0.9rem",
                          fontWeight: 700,
                        }}
                      >
                        {String(
                          (t.data.personaName || t.data.label || "?")[0] || "?",
                        )}
                      </Avatar>
                    )}
                  </ListItemAvatar>

                  {/* Text column */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      flexWrap="wrap"
                    >
                      <Typography
                        noWrap
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.9rem",
                          color: "var(--rectify-text-primary, #1a1a2e)",
                        }}
                      >
                        {t.data.personaName || t.data.label || "(unknown)"}
                      </Typography>

                      <Chip
                        label={getLabelName(t)}
                        size="small"
                        sx={{
                          textTransform: "capitalize",
                          height: 22,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          borderRadius: "6px",
                          backgroundColor: `${color}14`,
                          color: color,
                          border: `1px solid ${color}30`,
                        }}
                      />

                      {/* Version badge */}
                      {version && (
                        <Chip
                          label={version}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            backgroundColor: "rgba(74,130,225,0.08)",
                            color: "var(--rectify-text-link, #4a82e1)",
                          }}
                        />
                      )}

                      {/* Training mode badge */}
                      {mode && modeLabel(mode) && (
                        <Chip
                          label={modeLabel(mode)}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: "0.63rem",
                            fontWeight: 600,
                            backgroundColor: modeColor(mode).bg,
                            color: modeColor(mode).text,
                          }}
                        />
                      )}
                    </Stack>

                    <Typography
                      noWrap
                      sx={{ mt: "2px", fontSize: "0.8rem", color: "var(--rectify-text-secondary, #888)" }}
                    >
                      {subtitle}
                    </Typography>

                    {/* Progress bar + step label */}
                    {t.processedOn && (() => {
                      const tp = getLiveProgress(t);
                      // Human-readable fallback map for statuses without step_label
                      const STATUS_LABELS: Record<string, string> = {
                        started:                   "⚙️ Initializing...",
                        processing_injected_data:  "📦 Processing data...",
                        processing_data:           "📦 Loading training data...",
                        data_quality_report:       "📊 Analysing data quality...",
                        cold_start:                "🔄 Full training run...",
                        warm_start:                "♻️ Incremental training...",
                        loading_model:             "🧠 Loading base model...",
                        training:                  "🏋️ Training adapter...",
                        adapter_saved:             "💾 Adapter trained & saved",
                        merging:                   "⚙️ Preparing adapter...",
                        converting:                "⚙️ Finalizing adapter...",
                        training_completed:        "✅ Complete!",
                        training_completed_no_gguf:"⚠️ Trained (finalization pending)",
                        training_skipped:          "⏭️ Already up to date",
                        training_failed:           "❌ Training failed",
                        failed:                    "❌ Failed",
                        training_aborted:          "🛑 Aborted",
                      };
                      const stepLabel =
                        tp?.step_label ||
                        (tp?.status ? STATUS_LABELS[tp.status] : null) ||
                        null;

                      return (
                        <Box sx={{ mt: "6px", width: "100%" }}>
                          <LiquidProgress value={pct} />
                          {stepLabel && (
                            <Typography
                              sx={{
                                mt: "4px",
                                fontSize: "0.72rem",
                                color: "#6a7b9a",
                                fontWeight: 500,
                                letterSpacing: "0.01em",
                              }}
                            >
                              {stepLabel}
                            </Typography>
                          )}
                        </Box>
                      );
                    })()}

                    {/* Delta details dropdown */}
                    {(() => {
                      const tp = getLiveProgress(t);
                      const delta =
                        t.data?.trainingDelta ||
                        // @ts-ignore
                        t.data?.training_delta ||
                        tp?.trainingDelta;

                      const m = (t.data as any) || {};

                      return (
                        <Box sx={{ mt: 1, width: "100%" }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              cursor: delta ? "pointer" : "default",
                              "&:hover": { opacity: delta ? 0.8 : 1 },
                            }}
                            onClick={() => {
                              if (!delta) return;
                              setExpandedDelta((prev) =>
                                prev === t.id ? null : t.id,
                              );
                            }}
                          >
                            {delta ? (
                              <>
                                <TrainingDeltaSummary delta={delta} />
                                <ExpandMoreIcon
                                  sx={{
                                    fontSize: 16,
                                    color: "var(--rectify-text-secondary, #bbb)",
                                    transition: "transform 0.2s",
                                    transform:
                                      expandedDelta === t.id
                                        ? "rotate(180deg)"
                                        : "rotate(0deg)",
                                  }}
                                />
                              </>
                            ) : m.training_examples ? (
                              <Typography
                                sx={{
                                  fontSize: "0.72rem",
                                  color: "var(--rectify-text-secondary, #888)",
                                  display: "inline-flex",
                                }}
                              >
                                Used: {m.training_examples} examples
                              </Typography>
                            ) : null}
                          </Box>
                          {delta && expandedDelta === t.id && (
                            <TrainingDeltaView delta={delta} />
                          )}
                        </Box>
                      );
                    })()}
                  </Box>

                  {/* Delete action */}
                  <IconButton
                    aria-label="delete"
                    onClick={() =>
                      handleRequestDelete(t.id, t.data.personaId || "")
                    }
                    size="small"
                    disabled={!!deletingId}
                    sx={{
                      borderRadius: "8px",
                      width: 32,
                      height: 32,
                      transition: "all 0.15s ease",
                      "&:hover": { backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.06))" },
                    }}
                  >
                    <DeleteForeverIcon sx={{ fontSize: 18, color: "var(--rectify-text-secondary, #aaa)" }} />
                  </IconButton>
                </Box>
              );
            })}
          </List>
        </Box>
      )}

      {/* Delete confirmation dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        PaperProps={premiumPaper}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            fontSize: "1.05rem",
            color: "var(--rectify-text-primary, #1a1a2e)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <WarningAmberRoundedIcon
            sx={{ color: "var(--rectify-warning, #ed6c02)", fontSize: "1.3rem" }}
          />
          Remove Training
        </DialogTitle>
        <DialogContent>
          <Typography
            sx={{ fontSize: "0.9rem", color: "var(--rectify-text-secondary, #555)", lineHeight: 1.6 }}
          >
            Are you sure you want to remove this training from the queue?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
          <Button
            onClick={() => setConfirmOpen(false)}
            sx={{
              ..._btnBase,
              color: "var(--rectify-text-secondary, #555)",
              "&:hover": { backgroundColor: "var(--rectify-hover-bg, rgba(0,0,0,0.04))" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={!!deletingId}
            sx={{
              ..._btnBase,
              borderColor: "var(--rectify-border, rgba(211,47,47,0.3))",
              color: "var(--rectify-error, #d32f2f)",
              border: "1px solid var(--rectify-border, rgba(211,47,47,0.3))",
              "&:hover": {
                borderColor: "var(--rectify-error, #d32f2f)",
                backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.04))",
              },
            }}
          >
            {deletingId ? "Removing..." : "Remove"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
