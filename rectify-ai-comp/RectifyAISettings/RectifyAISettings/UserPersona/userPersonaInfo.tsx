import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Stack,
  Avatar,
  Divider,
  Tooltip,
  Chip,
} from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import PersonIcon from "@mui/icons-material/Person";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import React from "react";

function UserPersonaInfo({
  informationTooltip,
  setInformationTooltip,
}: {
  informationTooltip: boolean;
  setInformationTooltip: (value: boolean) => void;
}) {
  return (
    <Dialog
      open={informationTooltip}
      onClose={() => setInformationTooltip(false)}
      PaperProps={{
        sx: {
          borderRadius: "16px",
          maxWidth: 520,
          overflow: "hidden",
        },
      }}
    >
      {/* Header Bar */}
      <Box
        sx={{
          px: "24px",
          py: "18px",
          backgroundColor: "var(--rectify-bg-secondary, #f8faff)",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            sx={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg, #4a82e1 0%, #6a9ef5 100%)",
            }}
          >
            <PersonIcon sx={{ fontSize: "1.2rem" }} />
          </Avatar>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.1rem",
              color: "var(--rectify-text-primary, #1a1a2e)",
            }}
          >
            Understanding Personas
          </Typography>
        </Stack>
        <IconButton
          onClick={() => setInformationTooltip(false)}
          sx={{
            color: "#999",
            p: 0.5,
            transition: "all 0.15s ease",
            "&:hover": { color: "var(--rectify-text-secondary, #555)", backgroundColor: "rgba(0,0,0,0.04)" },
          }}
        >
          <CancelIcon sx={{ fontSize: "1.3rem" }} />
        </IconButton>
      </Box>

      {/* Body Content */}
      <Box sx={{ p: "24px" }}>
        <Typography
          variant="body2"
          sx={{
            color: "var(--rectify-text-secondary, #555)",
            lineHeight: 1.6,
            mb: 3,
            fontSize: "0.92rem",
          }}
        >
          Create unique AI personas that learn to communicate in your specific
          style. By selecting conversations, you can train a persona to imitate
          your tone for different tasks, like summarizing meetings or drafting
          quick replies.
        </Typography>

        <Stack spacing={2.5}>
          {/* Section: How to Train */}
          <Box>
            <Typography
              sx={{
                fontWeight: 750,
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--rectify-text-link, #4a82e1)",
                mb: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <AutoFixHighIcon sx={{ fontSize: "1rem" }} />
              How to Train High-Quality Personas
            </Typography>
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CheckCircleOutlineIcon
                  sx={{ color: "#4caf50", fontSize: "1.1rem", mt: 0.3 }}
                />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)" }}>
                    Select Relevant Conversations
                  </Typography>
                  <Typography variant="body2" sx={{ color: "var(--rectify-text-secondary, #666)" }}>
                    Choose 2–10 representative chats that best capture your
                    interaction style.
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CheckCircleOutlineIcon
                  sx={{ color: "#4caf50", fontSize: "1.1rem", mt: 0.3 }}
                />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)" }}>
                    One Topic per Persona
                  </Typography>
                  <Typography variant="body2" sx={{ color: "var(--rectify-text-secondary, #666)" }}>
                    Keep focus by assigning conversations to specific personas.
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </Box>

          <Divider sx={{ opacity: 0.6 }} />

          {/* Section: Important Guidelines */}
          <Box>
            <Typography
              sx={{
                fontWeight: 750,
                fontSize: "0.8rem",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--rectify-text-secondary, #666)",
                mb: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <WarningAmberIcon sx={{ fontSize: "1rem" }} />
              Important Guidelines
            </Typography>
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)" }}>
                  Refine and Retrain
                </Typography>
                <Typography variant="body2" sx={{ color: "var(--rectify-text-secondary, #666)" }}>
                  You can update conversations and retrain anytime. New training
                  sessions override previous states.
                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "var(--rectify-text-primary, #1a1a2e)" }}>
                  Training Frequency
                </Typography>
                <Typography variant="body2" sx={{ color: "var(--rectify-text-secondary, #666)" }}>
                  Personas can be trained once every 24 hours. Only one persona
                  can be trained at a time.
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Dialog>
  );
}

export default UserPersonaInfo;
