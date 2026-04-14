// PersonasHeader.tsx
import React from "react";
import { Box, Tabs, Tab, Tooltip, Typography, Button } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { canCreatePersona } from "../config/planLimits";

type PersonasHeaderProps = {
  value: number;
  handleChange: (event: React.SyntheticEvent, newValue: number) => void;
  a11yProps: (index: number) => Record<string, any>;
  errorMess?: string;
  enqueueSnackbar: (msg: string, opts?: any) => void;
  personas: any[];
  handleCreatePersona: () => void;
  handlecreationLimitReached: () => void;
  createPersonaDialog?: React.ReactNode;
  sx?: Record<string, any>;
  handleUpgradePlan: () => void;
  currentUserDetails: any;
};

export default function PersonasHeader({
  value,
  handleChange,
  a11yProps,
  errorMess = "",
  enqueueSnackbar,
  personas,
  handleCreatePersona,
  handlecreationLimitReached,
  createPersonaDialog,
  sx,
  handleUpgradePlan,
  currentUserDetails,
}: PersonasHeaderProps) {
  const hasError = errorMess && errorMess.length > 2;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        mb: "16px",
        ...sx,
      }}
    >
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="persona tabs"
        sx={{
          minHeight: "36px",
          "& .MuiTab-root": {
            textTransform: "capitalize",
            fontWeight: 500,
            fontSize: "0.85rem",
            minHeight: "36px",
            px: "16px",
            color: "var(--rectify-text-secondary, #666)",
            "&.Mui-selected": {
              color: "var(--rectify-text-link, #4a82e1)",
              fontWeight: 600,
            },
          },
          "& .MuiTabs-indicator": {
            backgroundColor: "var(--rectify-text-link, #4a82e1)",
            height: "2.5px",
            borderRadius: "2px",
          },
        }}
      >
        <Tab label="My Personas" {...a11yProps(0)} />
        <Tab label="Training Queue" {...a11yProps(1)} />
      </Tabs>

      <Tooltip
        title={
          hasError ? (
            <Typography
              variant="body2"
              sx={{ whiteSpace: "pre-line", maxWidth: 360 }}
            >
              {errorMess}
            </Typography>
          ) : (
            ""
          )
        }
        placement="top"
        arrow
        disableHoverListener={!hasError}
      >
        <span>
          <Button
            variant="outlined"
            data-testid="create-persona-btn"
            startIcon={<AddRoundedIcon sx={{ fontSize: "18px !important" }} />}
            onClick={(e) => {
              if (hasError) {
                e.preventDefault();
                if (errorMess.includes("App not connected")) {
                  enqueueSnackbar("Please connect the app first.", {
                    variant: "error",
                    autoHideDuration: 3000,
                  });
                } else {
                  enqueueSnackbar(errorMess, {
                    variant: "error",
                    autoHideDuration: 4000,
                  });
                }
                return;
              }
              if (
                canCreatePersona(
                  currentUserDetails?.currentPlan,
                  personas.length,
                  currentUserDetails?.personaLimit,
                )
              ) {
                handleCreatePersona();
              } else {
                handlecreationLimitReached();
              }
            }}
            sx={{
              textTransform: "capitalize",
              fontWeight: 600,
              fontSize: "0.85rem",
              borderRadius: "10px",
              px: "16px",
              py: "6px",
              ...(hasError
                ? {
                    borderColor: "var(--rectify-border, rgba(211,47,47,0.3))",
                    color: "var(--rectify-error, #d32f2f)",
                    "&:hover": {
                      borderColor: "var(--rectify-error, #d32f2f)",
                      backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.04))",
                    },
                  }
                : {
                    borderColor: "var(--rectify-border, rgba(74,130,225,0.3))",
                    color: "var(--rectify-text-link, #4a82e1)",
                    "&:hover": {
                      borderColor: "var(--rectify-text-link, #4a82e1)",
                      backgroundColor: "var(--rectify-hover-bg, rgba(74,130,225,0.04))",
                    },
                  }),
            }}
          >
            Create Persona
          </Button>
        </span>
      </Tooltip>

      {createPersonaDialog}
    </Box>
  );
}
