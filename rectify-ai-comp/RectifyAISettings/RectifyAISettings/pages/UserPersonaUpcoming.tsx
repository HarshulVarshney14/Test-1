import React from "react";
import { Box, Typography } from "@mui/material";

export default function UserPersonaUpcoming() {
  return (
    <Box sx={{ width: "100%", maxWidth: 800, mx: "auto", mt: 4, px: 2 }}>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          p: 3,
          borderRadius: "16px",
          background: "rgba(74,130,225,0.05)",
          border: "1px solid rgba(74,130,225,0.15)",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontSize: "18.2px",
            color: "var(--rectify-text-primary, #1a1a2e)",
            mb: 1,
          }}
        >
          🚀 Coming Soon: User Persona for Rectify AI!
        </Typography>
        <Typography
          sx={{
            fontSize: "14.4px",
            color: "var(--rectify-text-secondary, #555)",
            lineHeight: 1.7,
          }}
        >
          Get ready to take personalization to the next level. Our upcoming User
          Persona feature will let you create and customize unique profiles
          tailored to your writing style, tone, and goals.
        </Typography>
        <Typography
          sx={{
            fontSize: "14.4px",
            color: "var(--rectify-text-secondary, #555)",
            lineHeight: 1.7,
            mt: 2,
          }}
        >
          Stay tuned — smarter, more personal AI assistance is just around the
          corner.
        </Typography>
      </Box>
    </Box>
  );
}
