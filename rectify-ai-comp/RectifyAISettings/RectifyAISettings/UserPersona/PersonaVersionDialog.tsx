import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import HistoryIcon from "@mui/icons-material/History";
import RestoreIcon from "@mui/icons-material/Restore";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import dayjs from "dayjs";

import { apihandlerForPersonas } from "../../../../src/utils/ApiHandler";
import TrainingDeltaView, { TrainingDeltaSummary } from "./TrainingDeltaView";
import { TrainingDelta } from "./userPersonaMain";

const MAX_VERSIONS = 3;

type VersionData = {
  version: string;
  is_active: boolean;
  has_adapter: boolean;
  has_gguf?: boolean; // legacy — kept for backward compat
  gguf_size_mb?: number;
  metadata: {
    timestamp?: string;
    created_at?: string;
    training_mode: string;
    epochs: number;
    training_examples: number;
    learning_rate: number;
    data_hash: string;
    previous_version: string | null;
    trainingDelta?: TrainingDelta | null;
  };
};

type Props = {
  open: boolean;
  persona: any;
  onClose: () => void;
  onRollback: (version: string) => void;
  onRetrain: (incremental: boolean) => void;
  userId: string;
  enqueueSnackbar: (msg: string, opts?: any) => void;
  trainings?: any[];
};

export default function PersonaVersionDialog({
  open,
  persona,
  onClose,
  onRollback,
  onRetrain,
  userId,
  enqueueSnackbar,
  trainings = [],
}: Props) {
  const [versions, setVersions] = useState<VersionData[]>([]);
  const [activeVersion, setActiveVersion] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [rollbackConfirm, setRollbackConfirm] = useState<string | null>(null);
  const [rollingBack, setRollingBack] = useState(false);
  const [showRetrainChoice, setShowRetrainChoice] = useState(false);
  const [expandedDelta, setExpandedDelta] = useState<string | null>(null);
  const [editingVersion, setEditingVersion] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  const fetchVersions = useCallback(async () => {
    if (!persona?.personaId) return;
    setLoading(true);
    setError("");
    try {
      const res = await apihandlerForPersonas("GET", {
        request: "getPersonaVersions",
        personaId: persona.personaId,
        userId,
      });
      const data = res.data ?? res;
      // Sort newest first and map metadata.custom_name → top-level customName
      const sorted = [...(data.versions || [])]
        .map((v: any) => ({
          ...v,
          customName:
            v.customName || v.custom_name || v.metadata?.custom_name || "",
        }))
        .sort((a, b) => {
          const aNum = parseInt(a.version.replace("v", ""), 10) || 0;
          const bNum = parseInt(b.version.replace("v", ""), 10) || 0;
          return bNum - aNum;
        });
      setVersions(sorted);
      setActiveVersion(data.active_version || "");
    } catch (err: any) {
      if (err.response?.status === 404 || err.status === 404) {
        setVersions([]);
        setActiveVersion("");
        setError("no_versions");
      } else {
        setError("failed");
      }
    } finally {
      setLoading(false);
    }
  }, [persona?.personaId, userId]);

  useEffect(() => {
    if (open) {
      fetchVersions();
      setRollbackConfirm(null);
      setShowRetrainChoice(false);
    }
  }, [open, fetchVersions]);

  const handleRollback = async (version: string) => {
    // Save old state for rollback on failure
    const oldVersions = versions;
    const oldActive = activeVersion;

    setRollingBack(true);
    // Optimistic update — instantly animate the switch
    setVersions((prev) =>
      prev.map((v) => ({ ...v, is_active: v.version === version })),
    );
    setActiveVersion(version);
    setRollbackConfirm(null);
    try {
      await apihandlerForPersonas("POST", {
        request: "rollbackPersonaVersion",
        personaId: persona.personaId,
        userId,
        version,
      });
      enqueueSnackbar(`✅ Switched to ${version}`, {
        variant: "success",
        autoHideDuration: 3000,
      });
      onRollback(version);
      // No re-fetch — trust the optimistic state
    } catch (err: any) {
      // Revert to saved state
      setVersions(oldVersions);
      setActiveVersion(oldActive);
      enqueueSnackbar(
        `Failed to switch to ${version}. Reverted to ${oldActive}.`,
        { variant: "error", autoHideDuration: 5000 },
      );
    } finally {
      setRollingBack(false);
    }
  };

  const formatDate = (iso: string) => dayjs(iso).format("MMM D, YYYY · h:mm A");

  const modeLabel = (mode: string) => {
    if (mode === "warm_start") return "♻️ Incremental";
    if (mode === "cold_start") return "🔄 Full Train";
    return mode;
  };

  const handleRenameVersion = async (
    versionStr: string,
    customName: string,
  ) => {
    try {
      const email = localStorage.getItem("LoginEmail");
      const token = localStorage.getItem("phoenixLoginToken");
      await fetch(
        `${process.env.REACT_APP_SERVER}/api9/personas/${persona.personaId}/versions/${versionStr}/rename`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email, customName: customName.trim() }),
        },
      );
      // Update local state optimistically — match by version string
      setVersions((prev) =>
        prev.map((v) =>
          v.version === versionStr
            ? ({ ...v, customName: customName.trim() } as any)
            : v,
        ),
      );
      setEditingVersion(null);
    } catch {
      enqueueSnackbar("Failed to rename version", {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };

  const modeColor = (mode: string) =>
    mode === "warm_start"
      ? {
          bg: "var(--rectify-hover-bg, rgba(46,125,50,0.08))",
          color: "var(--rectify-success, #2e7d32)",
        }
      : {
          bg: "var(--rectify-hover-bg, rgba(211,47,47,0.08))",
          color: "var(--rectify-error, #d32f2f)",
        };

  const versionCount = versions.length;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          boxShadow:
            "var(--rectify-shadow-elevated, 0 24px 48px rgba(0,0,0,0.12))",
          backgroundColor: "var(--rectify-bg-primary, #fff)",
          color: "var(--rectify-text-primary, #1a1a2e)",
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 2,
          px: 3,
          borderBottom: "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <HistoryIcon
            sx={{ color: "var(--rectify-text-link, #4a82e1)", fontSize: 22 }}
          />
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.05rem",
              color: "var(--rectify-text-primary, #1a1a2e)",
            }}
          >
            Version History
          </Typography>
          {/* Version count badge */}
          {!loading && versionCount > 0 && (
            <Chip
              label={`${versionCount}/${MAX_VERSIONS}`}
              size="small"
              sx={{
                height: 20,
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor:
                  versionCount >= MAX_VERSIONS
                    ? "var(--rectify-hover-bg, rgba(211,47,47,0.08))"
                    : "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
                color:
                  versionCount >= MAX_VERSIONS
                    ? "var(--rectify-error, #d32f2f)"
                    : "var(--rectify-text-link, #4a82e1)",
              }}
            />
          )}
          {persona?.name && (
            <Chip
              label={persona.name}
              size="small"
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                backgroundColor:
                  "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
                color: "var(--rectify-text-link, #4a82e1)",
              }}
            />
          )}
        </Box>
        <IconButton
          size="small"
          onClick={onClose}
          sx={{
            borderRadius: "8px",
            color: "var(--rectify-text-secondary, #aaa)",
            "&:hover": {
              color: "var(--rectify-error, #d32f2f)",
              backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.06))",
            },
          }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ px: 3, py: 2.5, minHeight: 200 }}>
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              py: 6,
            }}
          >
            <CircularProgress
              size={28}
              sx={{ color: "var(--rectify-text-link, #4a82e1)" }}
            />
            <Typography
              sx={{
                ml: 2,
                color: "var(--rectify-text-secondary, #777)",
                fontSize: "0.9rem",
              }}
            >
              Loading versions...
            </Typography>
          </Box>
        ) : error === "no_versions" ||
          (error === "" && versions.length === 0) ? (
          <Box
            sx={{
              textAlign: "center",
              py: 6,
              color: "var(--rectify-text-secondary, #999)",
            }}
          >
            <HistoryIcon
              sx={{ fontSize: 40, color: "var(--rectify-border, #ddd)", mb: 1 }}
            />
            <Typography
              sx={{
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "var(--rectify-text-secondary, #bbb)",
                mb: 0.5,
              }}
            >
              No versions yet
            </Typography>
            <Typography
              sx={{
                fontSize: "0.82rem",
                color: "var(--rectify-text-secondary, #ccc)",
              }}
            >
              Train your persona to create v1.
            </Typography>
          </Box>
        ) : error === "failed" ? (
          <Box sx={{ textAlign: "center", py: 6, color: "#999" }}>
            <HistoryIcon sx={{ fontSize: 40, color: "#ddd", mb: 1 }} />
            <Typography sx={{ fontSize: "0.9rem" }}>
              Failed to load version history.
            </Typography>
          </Box>
        ) : (
          <Box>
            {(() => {
              const activeIdx = versions.findIndex((v) => v.is_active);
              return versions.map((v, idx) => {
                const mc = modeColor(v.metadata?.training_mode || "");
                const ts = v.metadata?.timestamp || v.metadata?.created_at;
                const lineIsBlue = activeIdx >= 0 && idx >= activeIdx;
                const isLast = idx === versions.length - 1;
                return (
                  <Box
                    key={v.version}
                    sx={{
                      position: "relative",
                      display: "flex",
                      gap: 2,
                      pb: isLast ? 0 : 0,
                    }}
                  >
                    {/* Timeline column: dot + continuous line */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        width: 12,
                        flexShrink: 0,
                        pt: 1.75,
                      }}
                    >
                      <FiberManualRecordIcon
                        sx={{
                          fontSize: 12,
                          transition: "color 0.4s ease",
                          color: v.is_active
                            ? "#2e7d32"
                            : !(v.has_adapter ?? v.has_gguf)
                              ? "#f57c00"
                              : "#ccc",
                          zIndex: 1,
                        }}
                      />
                      {!isLast && (
                        <Box
                          sx={{
                            width: 2,
                            flex: 1,
                            minHeight: 20,
                            transition: "background-color 0.4s ease",
                            backgroundColor: lineIsBlue
                              ? "var(--rectify-text-link, #4a82e1)"
                              : "var(--rectify-border, rgba(0,0,0,0.08))",
                          }}
                        />
                      )}
                    </Box>

                    {/* Version content */}
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        py: 1.5,
                        borderBottom: isLast
                          ? "none"
                          : "1px solid var(--rectify-border, rgba(0,0,0,0.03))",
                      }}
                    >
                      {/* Title row */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 0.5,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.9rem",
                            color: "var(--rectify-text-primary, #1a1a2e)",
                          }}
                        >
                          {v.version}
                        </Typography>
                        {/* Inline editable custom name */}
                        {editingVersion === idx ? (
                          <input
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onBlur={() =>
                              handleRenameVersion(v.version, editingName)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter")
                                handleRenameVersion(v.version, editingName);
                              if (e.key === "Escape") setEditingVersion(null);
                            }}
                            placeholder="Name this version..."
                            style={{
                              border:
                                "1px solid var(--rectify-text-link, #4a82e1)",
                              borderRadius: 4,
                              padding: "2px 6px",
                              fontSize: "0.72rem",
                              outline: "none",
                              width: 120,
                              fontFamily: "inherit",
                              backgroundColor:
                                "var(--rectify-bg-primary, #fff)",
                              color: "var(--rectify-text-primary, #1a1a2e)",
                            }}
                          />
                        ) : (
                          <Tooltip title="Click to rename" placement="top">
                            <Typography
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingVersion(idx);
                                setEditingName((v as any).customName || "");
                              }}
                              sx={{
                                fontSize: "0.72rem",
                                color: (v as any).customName
                                  ? "var(--rectify-text-primary, #666)"
                                  : "var(--rectify-text-secondary, #ccc)",
                                cursor: "pointer",
                                fontStyle: (v as any).customName
                                  ? "normal"
                                  : "italic",
                                "&:hover": {
                                  color: "var(--rectify-text-link, #4a82e1)",
                                },
                              }}
                            >
                              {(v as any).customName || "add name"}
                            </Typography>
                          </Tooltip>
                        )}
                        {v.is_active && (
                          <Chip
                            label="Active"
                            size="small"
                            sx={{
                              height: 20,
                              fontWeight: 700,
                              fontSize: "0.65rem",
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                              backgroundColor: "rgba(46,125,50,0.1)",
                              color: "#2e7d32",
                              transition: "opacity 0.4s ease",
                            }}
                          />
                        )}
                        {!(v.has_adapter ?? v.has_gguf) && (
                          <Chip
                            label="⚠️ Incomplete"
                            size="small"
                            sx={{
                              height: 20,
                              fontWeight: 600,
                              fontSize: "0.65rem",
                              backgroundColor: "rgba(245,124,0,0.08)",
                              color: "#e65100",
                            }}
                          />
                        )}
                        {v.metadata?.training_mode && (
                          <Chip
                            label={modeLabel(v.metadata.training_mode)}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: "0.65rem",
                              fontWeight: 600,
                              backgroundColor: mc.bg,
                              color: mc.color,
                            }}
                          />
                        )}
                      </Box>

                      {/* Metadata line */}
                      {v.metadata ? (
                        <Typography
                          sx={{
                            fontSize: "0.78rem",
                            color: "var(--rectify-text-secondary, #888)",
                            lineHeight: 1.6,
                          }}
                        >
                          {ts && formatDate(ts)}
                          {v.metadata.training_examples != null &&
                            ` · ${v.metadata.training_examples} examples`}
                          {v.metadata.epochs != null &&
                            ` · ${v.metadata.epochs} epochs`}
                        </Typography>
                      ) : !(v.has_adapter ?? v.has_gguf) ? (
                        <Typography
                          sx={{
                            fontSize: "0.78rem",
                            color: "#e65100",
                            fontStyle: "italic",
                          }}
                        >
                          Training failed — no model produced
                        </Typography>
                      ) : null}

                      {/* "Built on vX" for warm starts */}
                      {v.metadata?.previous_version && (
                        <Typography
                          sx={{
                            fontSize: "0.74rem",
                            color: "var(--rectify-text-secondary, #bbb)",
                            mt: 0.25,
                          }}
                        >
                          Built on {v.metadata.previous_version}
                        </Typography>
                      )}

                      {/* Training Delta — expandable */}
                      {(() => {
                        const m = (v.metadata as any) || {};
                        // Always prioritize the full detailed delta from the /train/list API (BullMQ queue items)
                        const matchingJob = trainings.find(
                          (t) =>
                            t.data?.personaId === persona?.personaId &&
                            (t.data?.estimatedTargetVersion === v.version ||
                              t.progress?.targetVersion === v.version),
                        );

                        let delta = matchingJob
                          ? matchingJob.data?.trainingDelta ||
                            matchingJob.data?.training_delta ||
                            matchingJob.data?.metadata?.trainingDelta
                          : null;

                        // Fallback: If the job aged out of the queue, use whatever partial delta is in the version history metadata
                        if (!delta) {
                          delta =
                            (v as any).trainingDelta ||
                            (v as any).training_delta ||
                            (v as any).meta?.trainingDelta ||
                            (v as any).meta?.training_delta ||
                            m.trainingDelta ||
                            m.training_delta;
                        }

                        return (
                          <Box sx={{ mt: 0.75 }}>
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
                                  prev === v.version ? null : v.version,
                                );
                              }}
                            >
                              {delta ? (
                                <>
                                  <TrainingDeltaSummary delta={delta} />
                                  <ExpandMoreIcon
                                    sx={{
                                      fontSize: 16,
                                      color:
                                        "var(--rectify-text-secondary, #bbb)",
                                      transition: "transform 0.2s",
                                      transform:
                                        expandedDelta === v.version
                                          ? "rotate(180deg)"
                                          : "rotate(0deg)",
                                    }}
                                  />
                                </>
                              ) : (
                                <Typography
                                  sx={{
                                    fontSize: "0.72rem",
                                    color:
                                      "var(--rectify-text-secondary, #888)",
                                    display: "inline-flex",
                                  }}
                                >
                                  Used: {m.training_examples || "No"} examples
                                </Typography>
                              )}
                            </Box>
                            {delta && expandedDelta === v.version && (
                              <TrainingDeltaView delta={delta} />
                            )}
                          </Box>
                        );
                      })()}
                      {(v.has_adapter ?? v.has_gguf) &&
                        !v.is_active &&
                        v.version !== "legacy" && (
                          <Box sx={{ mt: 0.75 }}>
                            {rollbackConfirm === v.version ? (
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: "0.78rem",
                                    color: "var(--rectify-error, #d32f2f)",
                                  }}
                                >
                                  Roll back to {v.version}?
                                </Typography>
                                <Button
                                  size="small"
                                  variant="contained"
                                  disabled={rollingBack}
                                  onClick={() => handleRollback(v.version)}
                                  sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    fontSize: "0.72rem",
                                    borderRadius: "6px",
                                    px: 1.5,
                                    py: 0.25,
                                    minHeight: 24,
                                    backgroundColor:
                                      "var(--rectify-error, #d32f2f)",
                                    "&:hover": {
                                      backgroundColor:
                                        "var(--rectify-error, #b71c1c)",
                                      opacity: 0.9,
                                    },
                                  }}
                                >
                                  {rollingBack ? (
                                    <CircularProgress
                                      size={14}
                                      sx={{
                                        color:
                                          "var(--rectify-text-primary, #fff)",
                                      }}
                                    />
                                  ) : (
                                    "Confirm"
                                  )}
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => setRollbackConfirm(null)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "0.72rem",
                                    color:
                                      "var(--rectify-text-secondary, #888)",
                                    minHeight: 24,
                                  }}
                                >
                                  Cancel
                                </Button>
                              </Box>
                            ) : (
                              <Tooltip
                                title={`Revert to ${v.version}`}
                                placement="right"
                              >
                                <Button
                                  size="small"
                                  startIcon={
                                    <RestoreIcon sx={{ fontSize: 14 }} />
                                  }
                                  onClick={() => setRollbackConfirm(v.version)}
                                  sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    fontSize: "0.72rem",
                                    color:
                                      "var(--rectify-text-secondary, #888)",
                                    borderRadius: "6px",
                                    px: 1,
                                    py: 0.25,
                                    minHeight: 24,
                                    "&:hover": {
                                      color:
                                        "var(--rectify-text-link, #4a82e1)",
                                      backgroundColor:
                                        "var(--rectify-hover-bg, rgba(74,130,225,0.06))",
                                    },
                                  }}
                                >
                                  Rollback
                                </Button>
                              </Tooltip>
                            )}
                          </Box>
                        )}
                    </Box>
                  </Box>
                );
              });
            })()}
          </Box>
        )}

        {/* Auto-prune info banner — always visible */}
        {!loading && (
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1,
              mt: 2,
              px: 1.5,
              py: 1.25,
              borderRadius: "8px",
              backgroundColor: "var(--rectify-hover-bg, rgba(0,0,0,0.02))",
              border: "1px solid var(--rectify-border, rgba(0,0,0,0.04))",
            }}
          >
            <InfoOutlinedIcon
              sx={{
                fontSize: 14,
                color: "var(--rectify-text-secondary, #bbb)",
                mt: 0.2,
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                fontSize: "0.74rem",
                color: "var(--rectify-text-secondary, #bbb)",
                lineHeight: 1.5,
              }}
            >
              Only the {MAX_VERSIONS} most recent versions are kept. Older
              versions are automatically removed after each training.
            </Typography>
          </Box>
        )}
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
          justifyContent: "space-between",
        }}
      >
        {showRetrainChoice ? (
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                fontSize: "0.72rem",
                color: "var(--rectify-text-secondary, #999)",
                mb: 1.5,
                lineHeight: 1.5,
              }}
            >
              <b>♻️ Incremental</b> — Faster. Keeps what your persona already
              knows and adds new learning on top. Best for adding new
              conversations.
              <br />
              <b>🔄 Full Train</b> — Slower but thorough. Starts fresh,
              rebuilding your persona from scratch. Use when you want to
              significantly change its style.
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setShowRetrainChoice(false);
                  onRetrain(true);
                  onClose();
                }}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  borderRadius: "8px",
                  borderColor: "var(--rectify-border, rgba(46,125,50,0.3))",
                  color: "var(--rectify-success, #2e7d32)",
                  flex: 1,
                  py: 1,
                  "&:hover": {
                    borderColor: "var(--rectify-success, #2e7d32)",
                    backgroundColor:
                      "var(--rectify-hover-bg, rgba(46,125,50,0.04))",
                  },
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Box sx={{ fontWeight: 700 }}>♻️ Incremental</Box>
                  <Box
                    sx={{
                      fontSize: "0.68rem",
                      fontWeight: 400,
                      color: "var(--rectify-text-secondary, #888)",
                      mt: 0.25,
                    }}
                  >
                    Builds on {activeVersion || "existing"} weights
                  </Box>
                </Box>
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setShowRetrainChoice(false);
                  onRetrain(false);
                  onClose();
                }}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  borderRadius: "8px",
                  borderColor: "var(--rectify-border, rgba(211,47,47,0.25))",
                  color: "var(--rectify-error, #d32f2f)",
                  flex: 1,
                  py: 1,
                  "&:hover": {
                    borderColor: "var(--rectify-error, #d32f2f)",
                    backgroundColor:
                      "var(--rectify-hover-bg, rgba(211,47,47,0.04))",
                  },
                }}
              >
                <Box sx={{ textAlign: "left" }}>
                  <Box sx={{ fontWeight: 700 }}>🔄 Full Train</Box>
                  <Box
                    sx={{
                      fontSize: "0.68rem",
                      fontWeight: 400,
                      color: "var(--rectify-text-secondary, #888)",
                      mt: 0.25,
                    }}
                  >
                    Start from scratch
                  </Box>
                </Box>
              </Button>
              <Button
                size="small"
                onClick={() => setShowRetrainChoice(false)}
                sx={{
                  textTransform: "none",
                  color: "var(--rectify-text-secondary, #aaa)",
                  minWidth: "auto",
                  fontSize: "0.75rem",
                }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        ) : (
          <>
            <Button
              variant="contained"
              size="small"
              onClick={() => setShowRetrainChoice(true)}
              disabled={loading || !persona}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                borderRadius: "8px",
                px: 2.5,
                backgroundColor: "var(--rectify-text-link, #4a82e1)",
                "&:hover": {
                  backgroundColor: "var(--rectify-text-link, #3b6ec2)",
                  opacity: 0.9,
                },
              }}
            >
              Retrain
            </Button>
            <Button
              onClick={onClose}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                borderRadius: "8px",
                color: "var(--rectify-text-secondary, #888)",
              }}
            >
              Close
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
