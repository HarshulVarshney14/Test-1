import React from "react";
import { Box, Typography, Button } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

interface EmptyStateProps {
  icon?: React.ReactNode;
  headline?: string;
  subline?: string;
  buttonLabel?: string;
  onButtonClick?: () => void;
  classes?: any;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  headline = "Nothing to display yet",
  subline = "Chat with AI to start resolving issues and improving your workflow.",
  buttonLabel = "Generate",
  onButtonClick,
  classes,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        padding: "24px",
        textAlign: "center",
        color: "var(--rectify-text-secondary, #5f6368)",
        background: "var(--rectify-bg-primary, #ffffff)",
        borderRadius: "12px",
      }}
      className={classes?.emptyStateContainer}
    >
      <Box
        sx={{
          background: "var(--rectify-hover-bg, rgba(74, 130, 225, 0.08))",
          borderRadius: "50%",
          width: "56px",
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "16px",
          color: "var(--rectify-text-link, #4a82e1)",
        }}
      >
        {icon || <AutoAwesomeIcon sx={{ fontSize: 32 }} />}
      </Box>
      <Typography
        variant="h6"
        sx={{
          color: "var(--rectify-text-primary, #3c4043)",
          fontWeight: 600,
          marginBottom: "8px",
          fontSize: "1rem",
        }}
      >
        {headline}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: "var(--rectify-text-secondary, #5f6368)",
          marginBottom: "24px",
          maxWidth: "240px",
          lineHeight: 1.5,
        }}
      >
        {subline}
      </Typography>
      {onButtonClick && (
        <Button
          variant="contained"
          onClick={onButtonClick}
          sx={{
            background: "var(--rectify-text-link, #4a82e1)",
            color: "#fff",
            borderRadius: "20px",
            textTransform: "none",
            padding: "6px 24px",
            fontWeight: 600,
            boxShadow: "none",
            "&:hover": {
              background: "var(--rectify-text-link-hover, #366bc9)",
              boxShadow: "none",
            },
          }}
        >
          {buttonLabel}
        </Button>
      )}
    </Box>
  );
};
