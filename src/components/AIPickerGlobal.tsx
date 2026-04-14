import React, { useState } from "react";
import { Box, Typography, Menu, MenuItem, Tooltip, IconButton, Fade } from "@mui/material";
import { useGlobalState } from "../contexts/GlobalStateContext";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PsychologyIcon from "@mui/icons-material/Psychology";

import { AI_MODELS as aiModels } from "../utils/aiModelsConfig";

const AIPickerGlobal = () => {
  const { selectedAIModel, setSelectedAIModel } = useGlobalState();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectModel = (modelType: string) => {
    setSelectedAIModel(modelType as any);
    handleClose();
  };

  const currentModel = aiModels.find((m) => m.modelType === selectedAIModel) || aiModels[0];


  return (
    <Box>
      <Tooltip title={`Current Model: ${currentModel.title}`}>
        <IconButton
          id="global-ai-picker-btn"
          onClick={handleClick}
          size="small"
          sx={{
            color: "white",
            background: "rgba(255, 255, 255, 0.1)",
            "&:hover": {
              background: "rgba(255, 255, 255, 0.2)",
            },
            padding: "4px",
            mx: 0.5,
          }}
        >
          <PsychologyIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        TransitionComponent={Fade}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            minWidth: "240px",
            border: "1px solid var(--rectify-border, rgba(0,0,0,0.08))",
            background: "var(--rectify-bg-primary, #ffffff)",
            padding: "4px",
            zIndex: 10001,
          },
        }}
      >
        <Box sx={{ px: 2, py: 1, borderBottom: "1px solid var(--rectify-border, rgba(0,0,0,0.06))", mb: 0.5 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "12px", color: "var(--rectify-text-secondary, #888)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Select AI Model
          </Typography>
        </Box>
        {aiModels.map((model) => {
          const isSelected = selectedAIModel === model.modelType;
            const isDisabled = !!model.disabled;
          return (
            <MenuItem
              key={model.modelType}
                 onClick={() => !isDisabled && handleSelectModel(model.modelType)}
              sx={{
                borderRadius: "8px",
                my: 0.2,
                py: 1,
                px: 1.5,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                opacity: isDisabled ? 0.45 : 1,
                cursor: isDisabled ? "not-allowed" : "pointer",
                pointerEvents: isDisabled ? "none" : "auto",
                background: isSelected ? "rgba(74, 130, 225, 0.10) !important" : "transparent",
                "&:hover": isDisabled ? {} : {
                  background: "var(--rectify-hover-bg, rgba(74, 130, 225, 0.06))",
                },
              }}
            >
              <Box
                sx={{
                  fontSize: "18px",
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--rectify-hover-bg, rgba(0,0,0,0.04))",
                  borderRadius: "8px",
                }}
              >
                {model.emoji}
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 600, fontSize: "13px", color: isSelected ? "#4a82e1" : "var(--rectify-text-primary, #333)" }}>
                  {model.title}
                </Typography>
                <Typography sx={{ fontSize: "11px", color: "var(--rectify-text-secondary, #888)" }}>{model.description}</Typography>
              </Box>
              {isSelected && <CheckCircleRoundedIcon sx={{ fontSize: "18px", color: "#4a82e1" }} />}
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

export default AIPickerGlobal;
