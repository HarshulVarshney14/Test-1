import React, { useEffect, useState } from "react";
import { useGlobalState } from "../../contexts/GlobalStateContext";
import {
  ListItemText,
  Paper,
  Typography,
  Popper,
  ClickAwayListener,
  MenuList,
  MenuItem,
  IconButton,
  Box,
} from "@mui/material";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import GrammarErrorStyle from "./GrammarCheckerStyle";
import { isGrammarCheckEnabled, isTranslateEnabled } from "../../utils/common";
import { makeStyles } from "@mui/styles";
import { isMsTeams } from "../../utils/getCurrentHost";
import ractify_logo from "../../../src/assets/icon48.png";

const useStyles = makeStyles({
  ractify_logo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: "10px",
  },
  ractify_logo_image: {
    width: "16px",
    height: "16px",
  },
});

export const SpellChecker = (props) => {
  const {
    suggestionDropdown,
    SUGGESTION_TYPES,
    applySuggestion,
    replaceAllTextWithCorrections,
  } = props;

  const { isUserManuallyAborted, isSuggestionModalClick } = useGlobalState();
  const isGlobalStreaming =
    isUserManuallyAborted?.isStreaming || isSuggestionModalClick?.isModalStream;

  // Track which suggestion preview is open
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  // Use styles
  const classes = useStyles();
  const [showExpanded, setShowExpanded] = useState(false);
  useEffect(() => {
    setPreviewIndex(null);
    setShowExpanded(false);
  }, [suggestionDropdown]);

  return (
    <Popper
      open={Boolean(suggestionDropdown)}
      anchorEl={suggestionDropdown?.anchorEl}
      placement="bottom-start"
      style={GrammarErrorStyle.grammarSuggestionPopper}
    >
      <Paper
        elevation={8}
        style={{
          ...GrammarErrorStyle.grammarSuggestionPaper,
          overflow: "visible", // ⭐ allow side popup
        }}
      >
        <MenuList dense disablePadding>
          {/* Header */}
          <MenuItem disabled style={GrammarErrorStyle.grammarSuggestionHeader}>
            <Box className={classes.ractify_logo}>
              <img
                src={ractify_logo}
                alt="ractify_logo"
                className={classes.ractify_logo_image}
              />
            </Box>
            <Typography
              variant="caption"
              style={GrammarErrorStyle.grammarSuggestionHeaderText}
              fontSize={isMsTeams() ? "12px !important" : "14px"}
            >
              Option for selected text
            </Typography>
          </MenuItem>

          {/* Suggestions */}
          {suggestionDropdown?.suggestions
            .filter((suggestion) => {
              // Filter based on type & enabled features
              switch (suggestion.type) {
                case SUGGESTION_TYPES.TRANSLATE:
                  return isTranslateEnabled();
                case SUGGESTION_TYPES.IGNORE:
                case SUGGESTION_TYPES.GRAMMAR_CORRECT:
                case SUGGESTION_TYPES.CURATED:
                  return isGrammarCheckEnabled();
                default:
                  return true;
              }
            })
            .map((suggestion, index) => {
              const isLong = suggestion.value.length > 30;

              return (
                <div key={index}>
                  <MenuItem
                    disabled={
                      suggestion.disabled ||
                      (suggestion.type === SUGGESTION_TYPES.SUGGMESSREPLY &&
                        isGlobalStreaming)
                    }
                    onClick={() => {
                      setPreviewIndex(null);
                      setShowExpanded(false);
                      applySuggestion(suggestion.value, suggestion.type);
                    }}
                    sx={{
                      ...GrammarErrorStyle.grammarSuggestionItem,
                      "&:hover": {
                        backgroundColor:
                          "var(--rectify-hover-bg, rgba(0, 0, 0, 0.04))",
                      },
                      padding: "4px 10px",
                      fontSize: isMsTeams() ? "15px " : "14px",
                      minHeight: "auto",
                      backgroundColor: "transparent",
                      columnGap: "5px",
                    }}
                  >
                    <ListItemText
                      primary={
                        <span
                          style={{
                            fontSize: isMsTeams() ? "14px " : "12px",
                            color: "var(--rectify-text-primary, inherit)",
                          }}
                        >
                          {isLong
                            ? suggestion.value.slice(0, 15) + "..."
                            : suggestion.value}
                        </span>
                      }
                      secondary={
                        <span
                          style={{ fontSize: isMsTeams() ? "12px " : "10px" }}
                        >
                          {suggestion.type === SUGGESTION_TYPES.GRAMMAR_CORRECT
                            ? "AI Grammar Check"
                            : suggestion.type === SUGGESTION_TYPES.TRANSLATE
                              ? "AI translated language"
                              : suggestion.type === SUGGESTION_TYPES.CURATED
                                ? "AI suggested correction"
                                : suggestion.type ===
                                    SUGGESTION_TYPES.SUGGMESSREPLY
                                  ? "AI suggested message Reply"
                                  : undefined}
                        </span>
                      }
                      secondaryTypographyProps={{
                        style: {
                          fontSize: "14px",
                          color: "var(--rectify-text-secondary, #888)",
                          fontStyle: "italic",
                        },
                      }}
                    />

                    {/* ONLY show expand icon if text is long */}
                    {isLong && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();

                          if (previewIndex === index) {
                            // toggle the popup
                            setShowExpanded(!showExpanded);
                          } else {
                            setPreviewIndex(index);
                            setShowExpanded(true);
                          }
                        }}
                        sx={{
                          color: "var(--rectify-text-secondary, inherit)",
                          "&:hover": {
                            backgroundColor:
                              "var(--rectify-hover-bg, rgba(0, 0, 0, 0.04))",
                          },
                        }}
                      >
                        <OpenInFullIcon fontSize="small" />
                      </IconButton>
                    )}
                  </MenuItem>

                  {/* SIDE PREVIEW POPUP ONLY when user clicked */}
                  {previewIndex === index && showExpanded && (
                    <Paper
                      elevation={4} // slightly lighter shadow
                      sx={{
                        position: "absolute",
                        top: "-4px",
                        left: "100%",
                        ml: 1, // margin-left shorthand
                        width: "288px",
                        maxHeight: "96px",
                        overflowY: "auto",
                        p: 1, // padding shorthand
                        zIndex: 1600,
                        borderRadius: 1, // softer corners
                        bgcolor: "var(--rectify-bg-primary, background.paper)",
                        boxShadow: 3, // MUI shadow token
                        border: "1px solid var(--rectify-text-link, blue)",
                        cursor: "pointer",
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          cursor: "pointer",
                          fontSize: isMsTeams() ? "15px !important" : "14px",
                          lineHeight: 1.4,
                          color: "var(--rectify-text-primary, text.primary)",
                        }}
                        onClick={() =>
                          replaceAllTextWithCorrections(suggestion.value)
                        }
                      >
                        {suggestion.value}
                      </Typography>
                    </Paper>
                  )}
                </div>
              );
            })}
        </MenuList>
      </Paper>
    </Popper>
  );
};
