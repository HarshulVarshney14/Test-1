import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  TextField,
  InputLabel,
  MenuItem,
  Button,
  FormControl,
  Select,
  FormHelperText,
  LinearProgress,
  Avatar,
  AvatarGroup,
  Typography,
  Tooltip,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { ToneStyle, PreferedReply } from "../constants/customRoles";
import * as API from "../../api/customRole";
import { apihandlerForPersonas } from "../../../src/utils/ApiHandler";

import { images } from "../../RectifyAISettings/RectifyAISettings/assets/assets";
import { makeStyles } from "@mui/styles";
import { AIModelType } from "../../../src/utils/aiModelsConfig";
import { useGlobalState } from "../../../src/contexts/GlobalStateContext";
import {getFromLocalStorage} from '../../../src/utils/common'
const _menuProps = {
  disablePortal: true,
  anchorOrigin: {
    vertical: "bottom" as const,
    horizontal: "left" as const,
  },
  transformOrigin: {
    vertical: "top" as const,
    horizontal: "left" as const,
  },
  PaperProps: {
    style: {
      maxHeight: 200,
      overflow: "auto",
      maxWidth: "20%",
      borderRadius: "12px",
      boxShadow: "var(--rectify-shadow, 0 4px 20px rgba(0,0,0,0.08))",
      border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.1))",
      marginTop: "4px",
      backgroundColor: "var(--rectify-bg-primary, #fff)",
      color: "var(--rectify-text-primary, #333)",
    },
  },
};
const useStyles = makeStyles({
  create_btn: {
    borderRadius: "18px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12px",
    padding: "5px 14px",
    background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
    boxShadow: "0 2px 8px rgba(74,130,225,0.25)",
    fontFamily: "'Inter', sans-serif",
  },
  cancel_btn: {
    marginTop: "8px",
    marginBottom: "8px",
    borderRadius: "18px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12px",
    padding: "5px 14px",
    color: "#e53935",
    borderColor: "rgba(229,57,53,0.3)",
    fontFamily: "'Inter', sans-serif",
  },
  get_suggestion_btn: {
    background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
    borderRadius: "18px",
    textTransform: "none",
    fontWeight: 600,
    fontSize: "12px",
    padding: "6px 16px",
    boxShadow: "0 2px 8px rgba(74,130,225,0.25)",
    fontFamily: "'Inter', sans-serif",
  },
  select_filed: {
    textAlign: "left",
    borderRadius: "12px",
    fontFamily: "'Inter', sans-serif",
    fontSize: "13px",
    background: "var(--rectify-bg-primary, #fff)",
    color: "var(--rectify-text-primary, #333)",
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "#4a82e1",
    },
  },
  reply_menuitem: {
    fontSize: "13px",
    fontFamily: "'Inter', sans-serif",
    "&:hover": {
      backgroundColor: "rgba(74, 130, 225, 0.08)",
    },
    borderRadius: "8px",
    margin: "0 6px",
  },
  input_field: {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      fontFamily: "'Inter', sans-serif",
      fontSize: "13px",
      background: "var(--rectify-bg-primary, #fff)",
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#4a82e1",
      },
    },
    "& .MuiInputLabel-root": {
      fontFamily: "'Inter', sans-serif",
      fontSize: "13px",
    },
  },
});
function CustomRolePage(props: {
  fx: () => void;
  editData?: any;
  dataToFetchSuggestions: any;
}) {
  const { selectedAIModel } = useGlobalState();
  const [roleName, setRoleName] = useState("");
  const [toneStyle, setToneStyle] = useState("");
  const [label, setlabel] = useState("");
  const [preferedReply, setPreferedReply] = useState("");
  const [roleType, setRoleType] = useState(false);
  const roleNameInputRef = useRef<HTMLInputElement>(null);
  const [apiLoader, setApiLoader] = useState(false);
  // Validation state
  const classes = useStyles();
  const [errors, setErrors] = useState({
    roleName: "",
    toneStyle: "",
    preferedReply: "",
  });
  const { enqueueSnackbar } = useSnackbar();
  const [toneOptions, setToneOptions] = useState<any>(ToneStyle);
  // Apply the same focus protection pattern from ChatAITextarea
  useEffect(() => {
    const inputElement = roleNameInputRef.current;
    if (!inputElement) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only protect our own input from external interference
      if (document.activeElement === inputElement) {
        // Prevent host app from stealing these keys
        if (e.key === "Backspace" || e.key === "Delete") {
          e.stopImmediatePropagation();
        }
        return;
      }
    };

    // Handle clicks inside the form
    const handleFormClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const formContainer = inputElement.closest("[data-custom-role-form]");
      if (formContainer && formContainer.contains(target)) {
        // Only focus if clicking the input directly
        if (target === inputElement || inputElement.contains(target)) {
          setTimeout(() => inputElement.focus({ preventScroll: true }), 0);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", handleFormClick, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("click", handleFormClick, true);
    };
  }, []);
  const handleGetSuggestions = async () => {
    let changeModelType = selectedAIModel || AIModelType.QUICK_RESPONSES;
    let activePersonaId = getFromLocalStorage("active_persona_id") || undefined;
    if (changeModelType === AIModelType.PERSONALIZED_AI && !activePersonaId) {
      changeModelType = AIModelType.ADVANCED_REASONING;
    }
    const newErrors = { roleName: "", toneStyle: "", preferedReply: "" };
    if (!roleName.trim()) {
      newErrors.roleName = "Role name is required";
      setErrors(newErrors);
      return;
    }

    try {
      setApiLoader(true);
      let response: any = await apihandlerForPersonas("POST", {
        request: "personalAiOptionsTones",
        chatId: [props.dataToFetchSuggestions.chatId],
        userId: props.dataToFetchSuggestions.userId,
        role: roleName,
        tone: true,
        modelType: changeModelType,
        personaId: getFromLocalStorage("active_persona_id") || undefined,
      });
      if (response.data) {
        // Extract text inside square brackets
        const match = response.data.match(/\[(.*?)\]/);
        if (match && match[1]) {
          const tonesArray = match[1]
            .split(",")
            .map((tone: string) => tone.trim());

          const formatedTones = tonesArray.map((tone: string) => ({
            label: tone.charAt(0).toUpperCase() + tone.slice(1),
            value: tone,
          }));

          setToneOptions(formatedTones); // no need to spread previous unless required
        }
      }
    } catch (error) {
      console.error("Error submitting role:", error);
    } finally {
      setApiLoader(false);
    }
  };

  const validate = () => {
    let valid = true;
    const newErrors = { roleName: "", toneStyle: "", preferedReply: "" };

    if (!roleName.trim()) {
      newErrors.roleName = "Role name is required";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  React.useEffect(() => {
    if (props.editData) {
      setRoleName(props.editData.name || "");

      // Add tone to dropdown if not already present
      setToneOptions((prev: any[]) => {
        const exists = prev.some((t) => t.value === props.editData.tone);

        if (exists) return prev;

        return [
          ...prev,
          {
            label:
              props.editData.tone.charAt(0).toUpperCase() +
              props.editData.tone.slice(1),
            value: props.editData.tone,
          },
        ];
      });

      setToneStyle(props.editData.tone || "");
      setPreferedReply(props.editData.prefered_reply || "");
      setlabel(props.editData.label || "");
      setRoleType(true);
    }
  }, [props.editData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const payload = {
      name: roleName,
      tone: toneStyle,
      prefered_reply: preferedReply,
      label: label,
      ...(props.editData?._id && { _id: props.editData._id }),
    };

    try {
      let response;
      if (props.editData && props.editData._id) {
        response = await API.updateCustomRole(payload);
        enqueueSnackbar(`Custom role "${roleName}" updated successfully!`, {
          variant: "success",
          autoHideDuration: 3000,
        });
      } else {
        response = await API.addCustomRole(payload);
        enqueueSnackbar(`Custom role "${roleName}" created successfully!`, {
          variant: "info",
          autoHideDuration: 3000,
        });
      }
      localStorage.setItem("LTR_ROLE_TYPE", roleName);
      // Reset form
      setRoleName("");
      setToneStyle("");
      setPreferedReply("");
      setErrors({ roleName: "", toneStyle: "", preferedReply: "" });

      props.fx?.();
    } catch (error: any) {
      if (error.message && error.message.includes("400")) {
        enqueueSnackbar(
          `Role name "${roleName}" already exists. Please choose a different name.`,
          {
            variant: "error",
            autoHideDuration: 3000,
          },
        );
        return;
      }
      console.error("Error submitting role:", error);
      enqueueSnackbar(`Something went wrong. Please try again later.`, {
        variant: "error",
        autoHideDuration: 3000,
      });
    }
  };
  return (
    <div
      style={{
        backgroundColor: "var(--rectify-bg-secondary, #edf2fb)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px 0",
        color: "var(--rectify-text-primary, inherit)",
      }}
      data-custom-role-form
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          "& > :not(style)": {
            mt: 1.5,
            width:
              process.env.REACT_APP_SLACK_HOST === window.location.host
                ? "32ch"
                : "28ch",
            mx: "auto",
          },
          textAlign: "center",
          marginBottom: "12px",
        }}
        noValidate
        autoComplete="off"
      >
        <FormControl size="small" error={!!errors.roleName}>
          <TextField
            id="role-name-basic"
            inputRef={roleNameInputRef}
            label="Role Name"
            variant="outlined"
            size="small"
            value={roleName}
            onChange={(e) => {
              setRoleName(e.target.value);
              if (errors.roleName) {
                setErrors((prev) => ({ ...prev, roleName: "" }));
              }
            }}
            error={!!errors.roleName}
            helperText={errors.roleName}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true });
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
            }}
            inputProps={{ maxLength: 25 }}
            className={classes.input_field}
          />
        </FormControl>
        <Box style={{ width: "76%" }}>
          <Typography
            style={{
              textAlign: "left",
              fontSize: "12px",
              color: "var(--rectify-text-secondary, #555)",
              fontWeight: 600,
              fontFamily: "'Inter', sans-serif",
              marginBottom: "4px",
            }}
          >
            Select Profile Avatar
          </Typography>

          <Box
            sx={{
              overflowX: "auto",
              overflowY: "hidden",
              whiteSpace: "nowrap",
              "&::-webkit-scrollbar": {
                display: "none",
              },
              msOverflowStyle: "none",
              scrollbarWidth: "none",
              padding: "5px",
            }}
          >
            <AvatarGroup
              sx={{
                display: "inline-flex",
                alignItems: "center",
              }}
              max={images.length}
            >
              {images.map((item, index) => (
                <Avatar
                  key={index}
                  onClick={() => setlabel(item.label)}
                  sx={{
                    width: 25,
                    height: 25,
                    flexShrink: 0,
                    border:
                      label === item.label
                        ? "2px solid var(--rectify-text-link, #4a82e1) !important"
                        : "2px solid var(--rectify-border, transparent) !important",
                    backgroundColor:
                      label === item.label
                        ? "var(--rectify-hover-bg, rgba(74,130,225,0.12)) !important"
                        : "var(--rectify-bg-primary, #f5f5f5) !important",
                    color: "var(--rectify-text-primary, inherit)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    marginLeft: "0 !important",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow:
                        "var(--rectify-shadow, 0 2px 8px rgba(74,130,225,0.2))",
                      border:
                        "2px solid var(--rectify-text-link, #4a82e1) !important",
                      backgroundColor:
                        label === item.label
                          ? "var(--rectify-hover-bg, rgba(74,130,225,0.12)) !important"
                          : "var(--rectify-hover-bg, #eeeeee) !important",
                      zIndex: 1,
                    },
                  }}
                >
                  <item.Icon />
                </Avatar>
              ))}
            </AvatarGroup>
          </Box>
        </Box>

        {/* Tone/Style row with inline ✨ button */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <FormControl size="small" error={!!errors.toneStyle} sx={{ flex: 1, "& .MuiOutlinedInput-root": { borderRadius: "22px" } }}>
            <InputLabel
              id="tone-style-label"
              sx={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                color: "var(--rectify-text-secondary, inherit)",
                "&.Mui-focused": {
                  color: "var(--rectify-text-link, #4a82e1)",
                },
              }}
            >
              Tone/Style
            </InputLabel>
            <Select
              labelId="tone-style-label"
              id="tone-style"
              value={toneStyle}
              label="Tone/Style"
              autoWidth={false}
              onChange={(e) => setToneStyle(e.target.value)}
              inputProps={{
                style: {
                  textAlign: "left",
                },
              }}
              className={classes.select_filed}
              MenuProps={_menuProps}
            >
              {toneOptions.map((v: any) => (
                <MenuItem key={v.label} value={v.value}>
                  {v.label}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText sx={{ color: "var(--rectify-text-error, inherit)" }}>
              {errors.toneStyle}
            </FormHelperText>
          </FormControl>

          {/* ✨ emoji-only Get Suggestions button */}
          <Tooltip title="Get AI tone suggestions" arrow placement="top">
            <span>
              <button
                disabled={apiLoader}
                onClick={(e) => {
                  e.stopPropagation();
                  handleGetSuggestions();
                }}
                style={{
                  flexShrink: 0,
                  marginTop: "2px",
                  width: "36px",
                  height: "36px",
                  borderRadius: "12px",
                  border: "none",
                  background: apiLoader
                    ? "rgba(74,130,225,0.15)"
                    : "linear-gradient(135deg, #3a6fd8, #5d96f5)",
                  cursor: apiLoader ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  boxShadow: apiLoader ? "none" : "0 2px 8px rgba(74,130,225,0.3)",
                  transition: "all 0.2s ease",
                  opacity: apiLoader ? 0.5 : 1,
                  padding: 0,
                }}
              >
                ✨
              </button>
            </span>
          </Tooltip>
        </div>
        {apiLoader && (
          <LinearProgress color="primary" sx={{ borderRadius: "10px", mt: 0.5 }} />
        )}
        <FormControl size="small" error={!!errors.preferedReply} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "22px" } }}>
          <InputLabel
            id="prefered-reply-label"
            sx={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "13px",
              color: "var(--rectify-text-secondary, inherit)",
              "&.Mui-focused": {
                color: "var(--rectify-text-link, #4a82e1)",
              },
            }}
          >
            Preferred Reply
          </InputLabel>
          <Select
            labelId="prefered-reply-label"
            id="prefered-reply"
            value={preferedReply}
            label="Preferred Reply"
            onChange={(e) => setPreferedReply(e.target.value)}
            inputProps={{
              style: {
                textAlign: "left",
              },
            }}
            className={classes.select_filed}
            disabled={PreferedReply.length === 0 || apiLoader}
            MenuProps={_menuProps}
          >
            {PreferedReply.map((v) => (
              <MenuItem key={v.value} value={v.value}>
                {v.label}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText sx={{ color: "var(--rectify-text-error, inherit)" }}>
            {errors.preferedReply}
          </FormHelperText>
        </FormControl>


        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "10px",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <FormControl sx={{ width: "12ch" }} size="small">
            <Button
              onClick={() => {
                props.fx();
              }}
              variant="outlined"
              style={{
                borderRadius: "18px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "12px",
                padding: "5px 14px",
                color: "#e53935",
                borderColor: "rgba(229,57,53,0.35)",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Cancel
            </Button>
          </FormControl>
          <FormControl sx={{ width: "12ch" }} size="small">
            <Button
              type="submit"
              variant="contained"
              style={{
                borderRadius: "18px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "12px",
                padding: "5px 14px",
                background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
                boxShadow: "0 2px 8px rgba(74,130,225,0.25)",
                fontFamily: "'Inter', sans-serif",
                color: "#ffffff",
              }}
            >
              {roleType ? "Update" : "Create"}
            </Button>
          </FormControl>
        </div>
      </Box>
    </div>
  );
}

export default CustomRolePage;
