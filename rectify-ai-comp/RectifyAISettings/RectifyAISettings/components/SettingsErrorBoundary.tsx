import React, { Component, ErrorInfo, ReactNode } from "react";
import { Box, Typography, Button } from "@mui/material";

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * Error boundary that catches render errors in child components.
 * Prevents a crash in one tab panel from killing the entire Settings dialog.
 */
export class SettingsErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("SettingsErrorBoundary caught:", error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            p: 3,
            textAlign: "center",
            color: "#888",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.9rem",
              color: "#d32f2f",
              mb: 1,
              fontWeight: 500,
            }}
          >
            {this.props.fallbackMessage ||
              "Something went wrong loading this section."}
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={this.handleRetry}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontSize: "0.8rem",
            }}
          >
            Try Again
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
