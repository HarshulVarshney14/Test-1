import React from "react";
import { Typography } from "@mui/material";

export const RectifyAINote = () => {
  return (
    <Typography
      sx={{
        fontSize: "10px",
        color: "#aaa",
        fontStyle: "italic",
        textAlign: "center",
        padding: "4px 8px",
        lineHeight: 1.3,
        flexShrink: 0,
      }}
    >
      Note: AI-generated content may be inaccurate or misleading. Always check
      for accuracy.
    </Typography>
  );
};
