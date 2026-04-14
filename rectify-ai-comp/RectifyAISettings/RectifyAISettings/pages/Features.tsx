import React, { useState } from "react";
import {
  Box,
  MenuItem,
  Switch,
  FormControlLabel,
  Select,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "@mui/material";
import SpellcheckIcon from "@mui/icons-material/Spellcheck";
import TranslateIcon from "@mui/icons-material/Translate";
import PublishedWithChangesIcon from "@mui/icons-material/PublishedWithChanges";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { isGChat } from "../../../../src/utils/getCurrentHost";
import { makeStyles } from "@mui/styles";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import { useThemeMode } from "../../../../src/contexts/ThemeContext";

const useStyles = makeStyles({
  accordian: {
    marginTop: "12px !important",
    borderRadius: "12px !important",
    border: "1px solid rgba(0,0,0,0.06) !important",
    boxShadow: "none !important",
    "&:before": { display: "none" },
    "& .MuiAccordionSummary-root": {
      borderRadius: "12px",
      minHeight: "48px !important",
      "&:hover": { backgroundColor: "rgba(74,130,225,0.03)" },
    },
    "& .MuiAccordionSummary-content": { margin: "10px 0 !important" },
    "& .MuiTypography-root": {
      fontWeight: 500,
      fontSize: "14px",
      fontFamily: "Segoe UI, sans-serif",
      color: "var(--rectify-text-secondary, #333)",
    },
  },
  iconWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  selectField: {
    width: "400px",
    cursor: "pointer",
    marginTop: "12px",
    fontFamily: "Segoe UI, sans-serif",
    fontSize: "14px",
    color: "var(--rectify-text-primary, #1a1a2e)",
    "& .MuiOutlinedInput-notchedOutline": {
      borderRadius: "12px",
      borderColor: "var(--rectify-border, rgba(0,0,0,0.12))",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--rectify-text-link, #4a82e1)",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--rectify-text-link, #4a82e1)",
    },
    "& .MuiSelect-select": {
      padding: "8px 14px",
    },
    "& .MuiSvgIcon-root": {
      color: "var(--rectify-text-secondary, #666)",
    },
  },
});

export default function AiPreferences(props: any) {
  const classes = useStyles();
  const { themeMode, setThemeMode } = useThemeMode();

  const handleThemeChange = (event: any) => {
    const newMode = event.target.value as any;
    setThemeMode(newMode);
  };

  const [expandedPanel, setExpandedPanel] = useState<string | false>(false);

  const [isActivePersonaChange, setIsActivePersonaChange] = useState<boolean>(
    () => {
      const storedValue = localStorage.getItem("isActivePersonaChange");
      return storedValue ? JSON.parse(storedValue) : false;
    }
  );

  const [isUserActionTabChangeActive, setIsUserActionTabChangeActive] =
    useState<boolean>(() => {
      const storedValue = localStorage.getItem("isUsertabChangeActive");
      return storedValue !== null ? JSON.parse(storedValue) : true;
    });

  const language =
    localStorage.getItem("translateLanguage") ||
    props.state.translateLanguage ||
    "English";

  const handleChange =
    (panel: string) => (_event: React.SyntheticEvent, newExpanded: boolean) => {
      setExpandedPanel(newExpanded ? panel : false);
    };

  const handleActivePersonaChange = (event: any) => {
    setIsActivePersonaChange(event.target.checked);
    localStorage.setItem(
      "isActivePersonaChange",
      JSON.stringify(event.target.checked)
    );
  };

  const handleActiveTabChange = (event: any) => {
    setIsUserActionTabChangeActive(event.target.checked);
    localStorage.setItem(
      "isUsertabChangeActive",
      JSON.stringify(event.target.checked)
    );
  };

  return (
    <Box
      sx={{
        fontFamily: "Segoe UI, sans-serif",
        fontSize: "14px",
        lineHeight: 1.4,
        boxSizing: "border-box",
      }}
    >
      {/* Language Features Accordion */}
      <Accordion
        className={classes.accordian}
        expanded={expandedPanel === "panel1"}
        onChange={handleChange("panel1")}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography component="span">Language Features</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <MenuItem disableGutters>
            <FormControlLabel
              control={
                <Switch
                  checked={props.state.grammarCheckEnabled}
                  onChange={props.toggleGrammarCheck}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <SpellcheckIcon fontSize="small" />
                  <Box display="flex" flexDirection="column">
                    <span>Grammar Check</span>
                    <span
                      style={{ color: "var(--rectify-text-secondary, rgba(0,0,0,0.6))", fontSize: "12px" }}
                    >
                      Enable real-time grammar checking
                    </span>
                  </Box>
                </Box>
              }
              labelPlacement="start"
              style={{ width: "100%", justifyContent: "space-between" }}
            />
          </MenuItem>

          {/* Translate Messages */}
          <MenuItem disableGutters>
            <Box display="flex" flexDirection="column" width="99%">
              <FormControlLabel
                control={
                  <Switch
                    checked={props.state.translateEnabled}
                    onChange={props.toggleTranslate}
                    color="primary"
                  />
                }
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    <TranslateIcon fontSize="small" />
                    <Box display="flex" flexDirection="column">
                      <span>Translate Messages</span>
                      <span
                        style={{ color: "var(--rectify-text-secondary, rgba(0,0,0,0.6))", fontSize: "12px" }}
                      >
                        Enable automatic translation
                      </span>
                    </Box>
                  </Box>
                }
                labelPlacement="start"
                style={{ width: "100%", justifyContent: "space-between" }}
              />
              {props.state.translateEnabled && (
                <Select
                  value={language}
                  onChange={props.handleLanguageChange}
                  size="small"
                  className={classes.selectField}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        maxHeight: 220,
                        borderRadius: "12px",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                        border: "1px solid rgba(0,0,0,0.06)",
                        "& .MuiMenuItem-root": {
                          fontSize: "14px",
                          borderRadius: "6px",
                          mx: "6px",
                          my: "2px",
                          "&:hover": {
                            backgroundColor: "rgba(74,130,225,0.06)",
                          },
                          "&.Mui-selected": {
                            backgroundColor: "rgba(74,130,225,0.08)",
                            color: "var(--rectify-text-link, #4a82e1)",
                            fontWeight: 600,
                            "&:hover": {
                              backgroundColor: "rgba(74,130,225,0.12)",
                            },
                          },
                        },
                      },
                    },
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  {props.languages.map((lang: string) => (
                    <MenuItem key={lang} value={lang}>
                      {lang}
                    </MenuItem>
                  ))}
                </Select>
              )}
            </Box>
          </MenuItem>
        </AccordionDetails>
      </Accordion>

      {/* AI Features Accordion */}
      {isGChat() && (
        <Accordion
          className={classes.accordian}
          expanded={expandedPanel === "panel2"}
          onChange={handleChange("panel2")}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel2-content"
            id="panel2-header"
          >
            <Typography component="span">AI Features</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <MenuItem disableGutters>
              <FormControlLabel
                control={
                  <Switch
                    checked={isActivePersonaChange}
                    onChange={handleActivePersonaChange}
                    color="primary"
                  />
                }
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    <PublishedWithChangesIcon fontSize="small" />
                    <Box display="flex" flexDirection="column">
                      <span>Switch Personas</span>
                      <span
                        style={{ color: "var(--rectify-text-secondary, rgba(0,0,0,0.6))", fontSize: "12px" }}
                      >
                        Auto-adjust persona according to the chat.
                      </span>
                    </Box>
                  </Box>
                }
                labelPlacement="start"
                style={{ width: "100%", justifyContent: "space-between" }}
              />
            </MenuItem>
          </AccordionDetails>
        </Accordion>
      )}

      {/* Misc Features Accordion */}
      <Accordion
        className={classes.accordian}
        expanded={expandedPanel === "panel3"}
        onChange={handleChange("panel3")}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel3-content"
          id="panel3-header"
        >
          <Typography component="span">Miscellaneous Features</Typography>
        </AccordionSummary>

        <AccordionDetails>
          <MenuItem disableGutters>
            <FormControlLabel
              control={
                <Switch
                  checked={isUserActionTabChangeActive}
                  onChange={handleActiveTabChange}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <PublishedWithChangesIcon fontSize="small" style={{ cursor: "pointer" }} />
                  <Box display="flex" flexDirection="column">
                    <span>  Auto Switch Tabs</span>
                    <span
                      style={{ color: "var(--rectify-text-secondary, rgba(0,0,0,0.6))", fontSize: "12px", whiteSpace: "pre-wrap" }}
                    >
                      Enables automatic switching between Rewrite and Insights based
                      on user action/context.
                    </span>
                  </Box>
                </Box>
              }
              labelPlacement="start"
              style={{ width: "98%", justifyContent: "space-between" }}
            />
          </MenuItem>
        </AccordionDetails>
      </Accordion>

      {/* Appearance Accordion */}
      <Accordion
        className={classes.accordian}
        expanded={expandedPanel === "panelAppearance"}
        onChange={handleChange("panelAppearance")}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panelAppearance-content"
          id="panelAppearance-header"
        >
          <Typography component="span">Appearance</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <MenuItem disableGutters>
            <Box display="flex" flexDirection="column" width="100%">
              {/* Header row with dynamic icon */}
              <Box display="flex" alignItems="center" gap={1} className={classes.iconWrapper}>
                {themeMode === "light" ? (
                  <LightModeIcon fontSize="small" sx={{ color: "#f59e0b" }} />
                ) : themeMode === "dark" ? (
                  <DarkModeIcon fontSize="small" sx={{ color: "#6f9be7" }} />
                ) : (
                  <SettingsBrightnessIcon fontSize="small" sx={{ color: "var(--rectify-text-secondary, #64748b)" }} />
                )}
                <Box display="flex" flexDirection="column">
                  <span style={{ fontWeight: 600, fontSize: "14px" }}>Theme Mode</span>
                  <span
                    style={{ color: "var(--rectify-text-secondary, rgba(0,0,0,0.6))", fontSize: "12px", paddingTop: "2px" }}
                  >
                    Choose your preferred display theme
                  </span>
                </Box>
              </Box>

              {/* Segmented toggle buttons */}
              <ToggleButtonGroup
                value={themeMode}
                exclusive
                onChange={(_e, val) => { if (val) setThemeMode(val); }}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  mt: 1.5,
                  width: "100%",
                  borderRadius: "12px",
                  border: "1px solid var(--rectify-border, rgba(0,0,0,0.1))",
                  backgroundColor: "var(--rectify-bg-secondary, #f4f6f8)",
                  padding: "3px",
                  gap: "2px",
                  "& .MuiToggleButtonGroup-grouped": {
                    border: "none",
                    flex: 1,
                    borderRadius: "9px !important",
                    transition: "all 0.2s ease",
                  },
                  "& .MuiToggleButton-root": {
                    fontFamily: "'Inter', 'Segoe UI', sans-serif",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "var(--rectify-text-secondary, #64748b)",
                    padding: "7px 12px",
                    gap: "6px",
                    textTransform: "none",
                    letterSpacing: "0.01em",
                    "&:hover": {
                      backgroundColor: "var(--rectify-hover-bg, rgba(74,130,225,0.06))",
                      color: "var(--rectify-text-primary, #1e293b)",
                    },
                    "&.Mui-selected": {
                      backgroundColor: "#4a82e1",
                      color: "#ffffff",
                      fontWeight: 700,
                      boxShadow: "0 2px 8px rgba(74,130,225,0.35)",
                      "&:hover": {
                        backgroundColor: "#3b6ec2",
                      },
                    },
                  },
                }}
              >
                <Tooltip title="Light Mode" placement="top">
                  <ToggleButton value="light" id="theme-toggle-light">
                    <LightModeIcon sx={{ fontSize: "16px" }} />
                    Light
                  </ToggleButton>
                </Tooltip>
                <Tooltip title="Dark Mode" placement="top">
                  <ToggleButton value="dark" id="theme-toggle-dark">
                    <DarkModeIcon sx={{ fontSize: "16px" }} />
                    Dark
                  </ToggleButton>
                </Tooltip>
                <Tooltip title="Follow system theme" placement="top">
                  <ToggleButton value="system" id="theme-toggle-system">
                    <SettingsBrightnessIcon sx={{ fontSize: "16px" }} />
                    System
                  </ToggleButton>
                </Tooltip>
              </ToggleButtonGroup>
            </Box>
          </MenuItem>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
