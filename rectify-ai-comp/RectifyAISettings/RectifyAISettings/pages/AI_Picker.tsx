import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import { useGlobalState } from "../../../../src/contexts/GlobalStateContext";

import { AI_MODELS as cards, AIModelType } from "../../../../src/utils/aiModelsConfig";

function KingIcon() {
  return (
    <svg
      width="20px"
      height="20px"
      viewBox="0 0 512 512"
      fill="#FFD700"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill="#FFC300"
        d="M188.28 59.47c-19.086 0-34.56 15.468-34.56 34.56 0 16.077 10.983 29.57 25.843 33.44l-35.344 81.936c15.877 2.885 27.905 16.784 27.905 33.5 0 18.806-15.23 34.063-34.03 34.063-18.802 0-34.032-15.258-34.032-34.064 0-13.37 7.703-24.924 18.906-30.5l-50.814-79.22c8.007-5.82 13.22-15.24 13.22-25.905 0-17.693-14.314-32.06-32-32.06-17.688 0-32.032 14.37-32.032 32.06 0 17.693 14.344 32.032 32.03 32.032.734 0 1.468-.014 2.188-.062l41.907 227h316l41.936-227c.72.048 1.455.063 2.188.063 17.686 0 32.03-14.34 32.03-32.032 0-17.693-14.344-32.06-32.03-32.06-17.687 0-32.03 14.37-32.03 32.06-.002 10.723 5.286 20.187 13.373 26l-50.656 79.532c10.778 5.72 18.126 17.04 18.126 30.094 0 18.806-15.23 34.063-34.03 34.063s-34.032-15.258-34.032-34.064c0-17.11 12.602-31.267 29.03-33.687l-34.75-81.532c15.275-3.577 26.657-17.287 26.657-33.657 0-19.094-15.474-34.56-34.56-34.56-19.09 0-34.564 15.468-34.564 34.56 0 14.798 9.308 27.415 22.375 32.345L268 202.345c14.62 4.52 25.25 18.112 25.25 34.218 0 19.796-16.053 35.843-35.844 35.843-19.79 0-35.812-16.047-35.812-35.844 0-15.158 9.403-28.102 22.687-33.343l-44.124-76.72c13.234-4.845 22.688-17.552 22.688-32.47 0-19.094-15.475-34.56-34.563-34.56zM97.438 384.936c-23.978 3.763-22.86 39.844 4.188 39.844h6.656l.064.345h294.28l.063-.344h7.625c26.034 0 27.88-35.928 4.313-39.842H97.437z"
      ></path>
    </svg>
  );
}

export default function AI_PICKER(props: any) {
  const { selectedAIModel, setSelectedAIModel } = useGlobalState();

  const changeAiModel = (model: any) => {
    if (model.disabled) return;
    if (model.subscriptionType !== "Premium") {
      setSelectedAIModel(model.modelType);
    }
    // Notify ChatSuggestion (same-tab class component) to re-sync pencil visibility
    window.dispatchEvent(new Event("persona-changed"));
    props.handleAiModel(model);
  };

  const selectedCard = selectedAIModel;

  return (
    <Box
      sx={{
        width: "100%",
        maxHeight: "30rem",
        overflowY: "auto",
        pt: "4px",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      {selectedCard === AIModelType.BALANCED_THINKING && (
        <Alert
          severity="warning"
          sx={{
            mb: 2,
            borderRadius: "12px",
            border: "1px solid rgba(237,108,2,0.15)",
          }}
        >
          <AlertTitle sx={{ fontWeight: 600 }}>Caution</AlertTitle>
          This is an advanced AI model that consumes more resources. Please use
          it judiciously for complex tasks only.
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(min(200px, 100%), 1fr))",
          gap: "12px",
        }}
      >
        {cards.map((card) => {
          const isSelected = selectedCard === card.modelType;
          const isPremium = card.subscriptionType === "Premium";
          const isDisabled = !!card.disabled;

          return (
            <Box
              key={card.modelType}
              onClick={() => !isDisabled && changeAiModel(card)}
              sx={{
                position: "relative",
                cursor: isDisabled ? "not-allowed" : "pointer",
                borderRadius: "14px",
                padding: "18px 20px",
                border: isSelected
                  ? "1.5px solid #4a82e1"
                  : "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
                background: isSelected
                  ? "linear-gradient(135deg, rgba(74,130,225,0.06) 0%, rgba(74,130,225,0.02) 100%)"
                  : "var(--rectify-bg-primary, #ffffff)",
                boxShadow: isSelected
                  ? "0 4px 16px rgba(74,130,225,0.12)"
                  : "0 1px 3px var(--rectify-shadow, rgba(0,0,0,0.04))",
                opacity: isDisabled ? 0.45 : 1,
                transition: "all 0.2s ease",
                "&:hover": isDisabled ? {} : {
                  borderColor: isSelected ? "#4a82e1" : "rgba(74,130,225,0.3)",
                  boxShadow: "0 4px 16px rgba(74,130,225,0.1)",
                  transform: "translateY(-1px)",
                },
                fontFamily: "Segoe UI, sans-serif",
              }}
            >
              {/* Header row */}
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                mb="6px"
              >
                <Box display="flex" alignItems="center" gap="8px">
                  <Box
                    sx={{
                      fontSize: "1.3rem",
                      lineHeight: 1,
                      width: 36,
                      height: 36,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "10px",
                      background: isSelected
                        ? "rgba(74,130,225,0.15)"
                        : "rgba(0,0,0,0.06)",
                    }}
                  >
                    {card.emoji}
                  </Box>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontSize: "14px",
                      color: isSelected
                        ? "var(--rectify-text-link, #4a82e1)"
                        : "var(--rectify-text-primary, #1a1a2e)",
                    }}
                  >
                    {card.title}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" gap="4px">
                  {isPremium && <KingIcon />}
                  {isSelected && card.modelType !== AIModelType.PERSONALIZED_AI && (
                    <CheckCircleRoundedIcon
                      sx={{
                        fontSize: "18px",
                        color: "var(--rectify-text-link, #4a82e1)",
                      }}
                    />
                  )}
                </Box>
              </Box>

              {/* Description */}
              <Typography
                sx={{
                  fontSize: "12px",
                  color: "var(--rectify-text-secondary, #888)",
                  lineHeight: 1.4,
                  pl: "36px",
                }}
              >
                {card.description}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
