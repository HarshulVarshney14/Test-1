import { isMsTeams } from "../../../src/utils/getCurrentHost";

const userUrl: string = new URL(window.location.href).hostname;
const isTeams = userUrl === "teams.cloud.microsoft";

const RectifyAISettingStyle = {
  // ── Dialog Container ──────────────────────────────────────────
  dialogBox: {
    "& .MuiDialog-paperWidthSm": {
      height: isTeams ? "40rem !important" : "25rem !important",
      minWidth: "auto !important",
    },
    "& .MuiDialog-paper": {
      borderRadius: "16px",
      boxShadow:
        "0 24px 48px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08)",
      overflow: "hidden",
    },
    "& button": {
      "& .MuiTab-wrapper": {
        display: "unset",
        textAlign: "left",
      },
    },
  },

  // ── Root Layout ───────────────────────────────────────────────
  root: {
    flexGrow: 1,
    display: "flex",
    height: "100%",
    minHeight: "22rem",
    background: "var(--rectify-bg-primary, #ffffff)",
    position: "relative" as "relative",
  },

  // ── Sidebar Tabs ──────────────────────────────────────────────
  tabs: {
    borderRight: "1px solid var(--rectify-border, rgba(0, 0, 0, 0.06))",
    minWidth: "210px",
    maxWidth: "210px",
    // backgroundColor: "var(--rectify-bg-secondary, #f8f9fb)",
    paddingTop: "12px",
    "& .MuiTabs-indicator": {
      backgroundColor: "transparent",
    },
    "& .MuiTab-root": {
      minHeight: "44px",
      textTransform: "none" as "none",
      transition: "all 0.15s ease",
    },
    display: "flex",
    justifyContent: "flex-start",
  },

  activeTab: {
    backgroundColor: "#4a82e1 !important",
    color: "#fff !important",
    alignItems: "flex-start",
    display: "flex",
    justifyContent: "flex-start",
    borderRadius: "0 8px 8px 0 !important",
    marginRight: "8px !important",
    transition: "all 0.15s ease !important",
  },

  defaultTab: {
    alignItems: "flex-start",
    color: "var(--rectify-text-secondary, #555) !important",
    borderRadius: "0 8px 8px 0 !important",
    marginRight: "8px !important",
    "&:hover": {
      backgroundColor: "var(--rectify-hover-bg, rgba(74, 130, 225, 0.06)) !important",
      color: "var(--rectify-text-primary, #4a82e1) !important",
    },
    transition: "all 0.15s ease !important",
  },

  accountIcon: {
    fontSize: isTeams ? "1.5rem" : "0.85rem",
    fontWeight: "600",
    letterSpacing: "0.02em",
    "& svg": {
      fontSize: `${isTeams ? "2rem !important" : "1.3rem"}`,
      opacity: 0.85,
    },
    display: "flex",
    flexDirection: "row",
    columnGap: "0.6rem",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    whiteSpace: "nowrap" as "nowrap",
  },

  // ── Content Area Headers ──────────────────────────────────────
  themeSetting: {
    fontWeight: 700,
    fontSize: "18px",
    marginTop: "0px",
    color: "var(--rectify-text-primary, #1a1a2e)",
    letterSpacing: "-0.01em",
  },

  divider: {
    margin: "12px 0 16px 0 !important",
    borderColor: "var(--rectify-border, rgba(0, 0, 0, 0.06)) !important",
  },

  // ── Close Button ──────────────────────────────────────────────
  modelCloseButton: {
    position: "absolute" as "absolute",
    top: "14px",
    right: "18px",
    cursor: "pointer",
    zIndex: 10,
    "& .MuiSvgIcon-root": {
      fontSize: `${isTeams ? "2.5rem" : "1.4rem"} !important`,
      transition: "transform 0.15s ease",
      "&:hover": {
        transform: "scale(1.1)",
      },
    },
  },

  // ── Account Tab ───────────────────────────────────────────────
  parentLoggedInUserDetails: {
    "& b": {
      margin: "0 5px 0 0",
    },
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: "100%",
  },

  loggedInUserDetails: {
    margin: "0",
    fontSize: "19px",
    display: "flex",
    padding: "5px 0",
  },

  logoutButtonStyle: {
    position: "absolute" as "absolute",
    bottom: "20px",
    borderRadius: "10px",
    textTransform: "capitalize",
  },

  // ── Password Fields ───────────────────────────────────────────
  currentPassword: {
    "& .MuiInputLabel-outlined": {
      transform: "translate(14px, 11px !important) scale(1)",
    },
  },

  currentPasswordHeight: {
    height: "38px",
    width: "19rem",
    "& .MuiOutlinedInput-input": {
      padding: "0 0 5px 10px",
    },
  },

  changePassword: {
    fontWeight: 700,
    fontSize: "20px",
  },

  textChangePassword: {
    fontSize: "12px",
    opacity: "0.6",
  },

  changeCurrentPassword: {
    marginBottom: "30px",
    marginTop: "30px",
    display: "flex",
  },

  label: {
    width: "100px",
    textAlign: "right" as "right",
    marginRight: "10px",
  },

  inputBox: {
    marginLeft: "10px",
    marginTop: "-5px",
  },

  passwordAlert: {
    width: "fit-content",
    position: "fixed" as "fixed",
    right: "10px",
    top: "10px",
    zIndex: 9999,
    "& .MuiPaper-root": {
      backgroundColor: "black",
      color: "white",
      fontWeight: 700,
      fontSize: "1.1em",
      "& svg": {
        color: "white",
      },
    },
  },

  forgotPasswordLinkStyle: {
    position: "absolute" as "absolute",
    top: isTeams ? "27rem" : "16.5rem",
    right: isTeams ? "22rem" : "10rem",
    color: "var(--rectify-text-link, #4a82e1)",
    cursor: "pointer",
    fontSize: "0.9rem",
    "&:hover": {
      textDecoration: "underline",
    },
  },

  // ── AI Model Picker ───────────────────────────────────────────
  selectAIModel: {
    marginTop: "1rem",
  },

  selectSpan: {
    marginLeft: "10px",
  },

  optionSelect: {
    padding: "7px",
    borderRadius: "9px",
  },

  languageSelectAiPicker: {
    width: "12rem",
    borderRadius: "0.6rem",
    height: "2.9rem",
    background: "rgba(74, 130, 225, 0.06)",
    marginLeft: "0.5rem",
    border: "1px solid rgba(74, 130, 225, 0.12)",
  },

  // ── App Permissions ───────────────────────────────────────────
  appPermissionMainBox: {
    display: "flex",
    flexDirection: "column",
    gap: "0",
    width: "100%",
    overflow: "hidden",
  },

  settingModalCloseBtn: {
    "& .MuiButton-label": {
      fontSize: isTeams ? "12px" : "0.8125rem",
    },
    "& .MuiTypography-body1": {
      width: "100%",
      fontSize: isTeams ? "1.5rem" : "1rem",
    },
  },

  connectedChipAndCancelIcon: {
    display: "flex",
    alignItems: "center",
  },

  disconnectChatAppsIcon: {
    marginLeft: "10px",
    cursor: "pointer",
    "&.MuiSvgIcon-root": {
      fontSize: `${isTeams ? "2.3rem" : "1.5rem"} !important`,
    },
    zIndex: 9999999,
    pointerEvents: "auto",
    position: "relative",
  },

  disconnectChatAppsIconConnect: {
    cursor: "pointer",
    "&.MuiSvgIcon-root": {
      fontSize: `${isTeams ? "2.5rem" : "2rem"} !important`,
    },
    zIndex: 9999999,
    pointerEvents: "auto",
    position: "relative",
    padding: "6px !important",
    borderLeft: "1px solid lightgray",
    width: "32px",
    height: isMsTeams() ? "24.3px" : "38.3px !important",
    borderRadius: "0px 8px 8px 0px !important",
    background: "rgba(0, 0, 0, 0.08)",
  },

  showConnectedAppChip: {
    "&.MuiChip-root": {
      fontSize: `${isTeams ? "1.3rem" : "1rem"} !important`,
    },
    borderRadius: "8px 0px 0px 8px !important",
    padding: "1.2rem 0.6rem !important",
    fontWeight: "400",
  },

  // ── Buttons ───────────────────────────────────────────────────
  closeButton: {
    position: "absolute" as "absolute",
    bottom: "16px",
    right: isTeams ? "12rem" : "9.5rem",
  },

  saveButton: {
    position: "absolute" as "absolute",
    right: "24px",
    bottom: "16px",
  },

  checkbox: {
    transform: "scale(1.2)",
  },

  // ── Teams-specific Dialogs ────────────────────────────────────
  teamsConnectDialog: {
    "& .MuiDialogTitle-root": {
      padding: isTeams ? "13px" : "16px 24px",
    },
    "& .MuiDialog-paperWidthSm": {
      width: isTeams ? "51rem" : "565px",
    },
    "& .MuiTypography-h6": {
      fontSize: isTeams ? "2.25rem" : "1.25rem",
    },
  },

  teamsConnectTitle: {
    width: "30rem",
    margin: "10px",
    height: "8rem",
    "& .MuiOutlinedInput-input": {
      padding: "11.5px 14px 14px",
      fontSize: isTeams ? "1.8rem" : "inherit",
    },
    "& .MuiOutlinedInput-root": {
      width: isTeams ? "48rem" : "34rem",
      margin: "10px",
    },
  },

  teamsConnectButton: {
    padding: "6px 8px",
    position: "absolute" as "absolute",
    width: "90px",
    "&.MuiButton-containedSizeSmall": {
      margin: isTeams ? "17.2rem 0 11px 40rem" : "10.6rem 0 11px 29rem",
      fontSize: isTeams ? "1rem" : "0.8125rem",
    },
    "& .MuiButton-label": {
      fontSize: "14px",
    },
  },

  cancelTeamsLinkModel: {
    position: "absolute",
    right: "13px",
    top: "13px",
    cursor: "pointer",
    "&.MuiSvgIcon-root": {
      fontSize: `${isTeams ? "2.3rem" : "1.5rem"} !important`,
    },
    zIndex: 9999999,
    pointerEvents: "auto",
  },

  teamsCancelButton: {
    padding: "6px 8px",
    bottom: "10px",
    width: "90px",
    marginLeft: "40.5rem",
    marginTop: "29px",
    "&.MuiButton-containedSizeSmall": {
      margin: isTeams ? "2rem 0 0 30rem" : "-2rem 0 0 23rem",
      fontSize: isTeams ? "1rem" : "0.8125rem",
    },
    "& .MuiButton-label": {
      fontSize: "14px",
    },
  },

  // ── Rocket Chat ───────────────────────────────────────────────
  rocketChatPassword: {
    marginTop: "20px",
    fontSize: `${isTeams ? "1.5rem" : "1rem"} !important`,
  },

  rocketChatloginDialog: {
    "& .MuiDialog-paperWidthSm": {
      width: `${isTeams ? "35em" : "unset"} !important`,
    },
    " & .MuiTypography-h6": {
      fontSize: `${isTeams ? "2.25rem" : "1.25rem"} !important`,
    },
  },

  rocketChatEmail: {
    fontSize: `${isTeams ? "1.5rem" : "1rem"} !important`,
  },

  rocketChatConnectButton: {
    fontSize: `${isTeams ? "1em" : "unset"} !important`,
  },
};

export default RectifyAISettingStyle;
