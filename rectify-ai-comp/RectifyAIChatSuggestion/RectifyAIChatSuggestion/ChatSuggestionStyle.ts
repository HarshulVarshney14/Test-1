import { isMsTeams } from "../../../src/utils/getCurrentHost";

const userUrl: string = new URL(window.location.href).hostname;
const pheonixHostName: string = new URL(process.env.REACT_APP_SERVER).hostname;
const {
  REACT_APP_SLACK_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
} = process.env;

function mainModelBottom() {
  if (userUrl === pheonixHostName) {
    return "6rem";
  } else if (userUrl === REACT_APP_SLACK_HOST) {
    return "10rem";
  } else if (userUrl === REACT_APP_ROCKETCHAT_HOST) {
    return "7rem";
  } else if (userUrl === REACT_APP_WHATSAPP_HOST) {
    return "4rem";
  } else if (userUrl === REACT_APP_GCHAT_HOST) {
    return "6rem";
  } else if (userUrl === REACT_APP_MS_TEAMS_HOST) {
    return "11rem";
  }
}

const SuggestionModalStyle = {
  // ── Main container ─────────────────────────────────────────────
  modal: {
    position: `${userUrl !== pheonixHostName ? "fixed" : "absolute"}`,
    bottom: mainModelBottom(),
    width: "25rem",
    ...(userUrl === pheonixHostName && { right: "1rem" }),
    ...(userUrl === REACT_APP_GCHAT_HOST && { marginLeft: "-1.3rem" }),
    borderRadius: "16px",
    maxHeight: userUrl === REACT_APP_MS_TEAMS_HOST ? "33rem" : "30rem",
    zIndex: 999,
    "& .channel_tab_bar__HY3uU": {
      zIndex: 200,
    },
    "@media (max-width:768px)": {
      right: "unset",
    },
    backgroundColor: "var(--rectify-bg-primary, #ffffff)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.14), 0 2px 8px rgba(74,130,225,0.08)",
    marginLeft: userUrl === REACT_APP_GCHAT_HOST ? "-18px" : "0px",
    overflow: "hidden",
    fontFamily: "sans-serif",
  },

  // ── Header ────────────────────────────────────────────────────
  header: {
    padding: "10px 12px",
    display: "flex",
    justifyContent: "space-between",
    background:
      "linear-gradient(135deg, #3a6fd8 0%, #4a82e1 60%, #5d96f5 100%)",
    alignItems: "center",
    borderRadius: "16px 16px 0 0",
    userSelect: "text",
    boxShadow: "0 2px 8px rgba(74,130,225,0.20)",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
  },

  // ── Header icon button base ──────────────────────────────────────
  headerIconBtn: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "5px",
    borderRadius: "50%",
    transition: "background 0.15s ease",
    "& svg": {
      fontSize: isMsTeams() ? "2.2rem" : "1.2rem",
      transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  },

  // ── Per-icon hover animations ────────────────────────────────────

  // Feedback: side-to-side wiggle
  "@keyframes wiggle": {
    "0%": { transform: "rotate(0deg)" },
    "20%": { transform: "rotate(-14deg)" },
    "40%": { transform: "rotate(10deg)" },
    "60%": { transform: "rotate(-8deg)" },
    "80%": { transform: "rotate(5deg)" },
    "100%": { transform: "rotate(0deg)" },
  },
  iconFeedback: {
    "& svg": {
      transformOrigin: "center",
    },
    "&:hover svg": {
      animation: "$wiggle 0.45s ease-in-out",
    },
  },

  // Star: scale-up + spin
  "@keyframes starPop": {
    "0%": { transform: "scale(1) rotate(0deg)" },
    "40%": { transform: "scale(1.35) rotate(20deg)" },
    "70%": { transform: "scale(0.95) rotate(-8deg)" },
    "100%": { transform: "scale(1) rotate(0deg)" },
  },
  iconStar: {
    "&:hover svg": {
      animation: "$starPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  },

  // Mail: nudge right (forward)
  "@keyframes nudgeRight": {
    "0%": { transform: "translateX(0)" },
    "35%": { transform: "translateX(4px)" },
    "65%": { transform: "translateX(-2px)" },
    "100%": { transform: "translateX(0)" },
  },
  iconMail: {
    "&:hover svg": {
      animation: "$nudgeRight 0.38s ease-in-out",
    },
  },

  // Settings: smooth 360° gear rotation
  "@keyframes rotateGear": {
    "0%": { transform: "rotate(0deg)" },
    "100%": { transform: "rotate(360deg)" },
  },
  iconSettings: {
    "&:hover svg": {
      animation: "$rotateGear 0.55s ease-in-out",
    },
  },

  // Close: quarter-turn pivot
  "@keyframes pivot90": {
    "0%": { transform: "rotate(0deg) scale(1)" },
    "50%": { transform: "rotate(90deg) scale(1.15)" },
    "100%": { transform: "rotate(90deg) scale(1)" },
  },
  iconClose: {
    "& svg": {
      transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
    "&:hover svg": {
      animation: "$pivot90 0.28s ease-out forwards",
    },
  },
  alertMessage: {
    position: "absolute",
    top: "2rem",
    right: "2rem",
  },

  // ── Menu styles ──────────────────────────────────────────────
  menuPaper: {
    borderRadius: "12px !important",
    minWidth: "180px !important",
    marginTop: "8px !important",
    boxShadow: "0 10px 40px rgba(0,0,0,0.12) !important",
    border: "1px solid rgba(0,0,0,0.05) !important",
  },
  menuItem: {
    fontSize: "14px !important",
    padding: "10px 16px !important",
    gap: "12px",
    color: "#444 !important",
    transition: "background 0.2s ease !important",
    "&:hover": {
      backgroundColor: "rgba(74,130,225,0.06) !important",
      color: "#3a6fd8 !important",
    },
    "& svg": {
      fontSize: "20px !important",
      color: "#777",
      transition: "color 0.2s ease",
    },
    "&:hover svg": {
      color: "#3a6fd8",
    },
  },

  headerAIIcon: {
    width: "32px",
    marginRight: "auto",
    position: "relative",
    top: "0",
    filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.2))",
  },

  textAreaAIicon: {
    width: "20px",
  },

  closeSuggIcon: {
    float: "right",
    cursor: "pointer",
  },

  // ── Footer (currently unused but preserved) ───────────────────
  footer: {
    padding: "7px",
    minHeight: "3rem",
    borderRadius: "0 0 16px 16px",
    backgroundColor: "var(--rectify-bg-secondary, #f5f6fa)",
    borderTop: "1px solid rgba(0,0,0,0.05)",
  },

  // ── Feature rows (Rewrites list) ─────────────────────────────
  msgSuggestionBody: {
    padding: "7px 10px",
    margin: "0 4px",
    cursor: "pointer",
    fontWeight: 600,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: "10px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontFamily: "Segoe UI, sans-serif",
    fontSize: "14px",
    transition: "background 0.18s ease, transform 0.18s ease",
    "&:hover": {
      backgroundColor: "rgba(74,130,225,0.07)",
      transform: "translateX(2px)",
    },
  },

  msgSuggestionBodyDisabled: {
    padding: "7px 10px",
    borderBottom: "1px solid var(--rectify-border, rgba(74,130,225,0.07))",
    margin: "2px 4px",
    marginBottom: "5px",
    cursor: "pointer",
    fontWeight: 600,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    opacity: 0.4,
    pointerEvents: "none",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontFamily: "Segoe UI, sans-serif",
    fontSize: "14px",
  },

  listname: {
    marginLeft: "10px",
    fontSize: "14px",
    color: "var(--rectify-text-link, rgb(74 130 225 / 85%))",
    letterSpacing: "0.01em",
    fontFamily: "Segoe UI, sans-serif",
  },

  // Language selector pill
  languageSelect: {
    width: isMsTeams() ? "150px" : "9rem",
    borderRadius: "20px",
    height: isMsTeams() ? "30px" : "2rem",
    background: "rgba(74,130,225,0.07)",
    marginLeft: "1.5rem",
    border: "1px solid rgba(74,130,225,0.2)",
    "& .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
    fontSize: isMsTeams() ? "15px !important" : "0.88rem",
  },

  // textarea is now managed inside ChatAITextarea pill wrapper
  suggestionTextField: {
    background: "transparent",
    padding: "0",
    overflow: "hidden",
  },

  formStyle: { display: "flex" },

  suggestionInputField: {
    // Kept for backwards compat but replaced by pill in ChatAITextarea
    border: "none",
    outline: "none",
    background: "transparent",
    resize: "none",
    fontSize: isMsTeams() ? "unset" : "0.88rem",
    color: "#2a2a2a",
    fontFamily: "inherit",
  },

  textSearching: {
    width: "25px",
    marginRight: "8px",
  },

  // send button is now inside the pill, this is a no-op fallback
  sendUserQueryBtn: {
    display: "none",
  },

  ideasAnswerModel: {
    position: "absolute",
    bottom: "0px",
    background: "var(--rectify-bg-primary, #fff)",
    border: "1px solid rgba(74,130,225,0.2)",
    width: "24.9rem",
    left: "0",
    padding: "15px",
    borderRadius: "14px 14px 0 0",
    maxHeight: "23rem",
    boxShadow: "0 -4px 16px rgba(74,130,225,0.08)",
    "@media (max-width:768px)": {
      width: "-webkit-fill-available",
      right: "-22px",
    },
  },

  moreIdeaQueryRes: {
    marginTop: "10px",
    maxHeight: "17rem",
    overflowY: "auto",
    background: "var(--rectify-bg-primary, #fff)",
  },

  // ── Insights tab: main container ──────────────────────────────
  suggMainDiv: {
    margin: "0px",
    color: "var(--rectify-text-link, #4a82e1)",
    background: "var(--rectify-bg-primary, #fff)",
    borderRadius: "0 0 16px 16px",
  },

  // ── Insights items ────────────────────────────────────────────
  appItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "start",
    cursor: "pointer",
    padding: "7px 10px",
    fontWeight: 600,
    borderRadius: "10px",
    margin: "0 4px",
    transition: "background 0.18s ease, transform 0.18s ease",
    "&:hover": {
      backgroundColor: "rgba(74,130,225,0.07)",
      transform: "translateX(2px)",
    },
    "&:active": {
      transform: "translateX(4px) scale(0.98)",
    },
  },

  appItemDisabled: {
    display: "flex",
    alignItems: "center",
    justifyContent: "start",
    pointerEvents: "none",
    padding: "7px 10px",
    fontWeight: 600,
    opacity: 0.35,
  },

  getStarted: {
    fontWeight: 700,
    fontSize: "16px",
    background: "transparent",
    padding: "0 6px",
    color: "#fff",
    letterSpacing: "0.01em",
    textShadow: "0 1px 2px rgba(0,0,0,0.15)",
  },

  suggestionIdeasMainDiv: {
    background: "var(--rectify-bg-secondary, #f8f9fc)",
  },

  mainHeading: {
    fontWeight: 700,
    fontSize: "22px",
    marginLeft: "10px",
    display: "flex",
    alignItems: "center",
  },

  textSearchAndMsg: {
    display: "flex",
    alignItems: "center",
    padding: "4px 10px",
    margin: "4px 0 6px",
    backgroundColor: "rgba(74,130,225,0.06)",
    borderRadius: "8px",
    minWidth: 0,
    overflow: "hidden",
  },

  messageStyle: {
    color: "var(--rectify-text-secondary, #555)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    display: "block",
    textOverflow: "ellipsis",
    fontSize: isMsTeams() ? "unset" : "0.82rem",
    fontStyle: "italic",
    flex: 1,
    minWidth: 0,
  },

  // ── AI response output card ───────────────────────────────
  aiSuggestionres: {
    userSelect: "text",
    lineHeight: 1.65,
    letterSpacing: "0.01em",
    fontSize: "0.85rem",
    color: "var(--rectify-text-primary, #1a1a2e)",
    paddingBottom: "4px",
    padding: "12px 12px",
    background: "var(--rectify-bg-primary, #ffffff)",
    borderRadius: "4px 20px 20px 20px",
    border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.14))",
    borderLeft: "3px solid var(--rectify-text-link, rgba(74, 130, 225, 0.35))",
    boxShadow:
      "var(--rectify-shadow, 0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08))",
    fontFamily: "'Inter', sans-serif",
    width: "92%",
    height: "100%",
    animation: "$fadeSlideUp 0.35s ease-out both",
    transition: "box-shadow 0.3s ease",
  },

  errorMsgOnTodoAdd: {
    position: "absolute",
    top: "3rem",
  },

  moreideaPreTag: {
    whiteSpace: "pre-wrap",
    height: isMsTeams() ? "110px" : "150px",
    background: "rgba(211,227,254,0.5)",
    padding: "10px",
    overflowY: "auto",
    borderRadius: "12px",
    wordWrap: "break-word",
    lineHeight: "1.6",
    margin: "0",
    fontFamily: "inherit",
    // border: "1px solid var(--rectify-border, rgba(74,130,225,0.12))",
    // background: "var(--rectify-bg-secondary, rgba(211,227,254,0.5))",
    "&::-webkit-scrollbar": {
      display: "none",
    },
  },

  moreideaPreTagChild: {
    padding: "5px",
    whiteSpace: "pre-wrap",
    fontSize: isMsTeams() ? "1.5rem" : "1rem",
    boxSizing: "border-box",
    wordWrap: "break-word",
    margin: "0",
    color: "var(--rectify-text-primary, #1a1a2e)",
    fontFamily: "inherit",
    overflowY: "auto",
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    "&::-webkit-scrollbar:horizontal": {
      display: "none",
    },
  },

  moreIdeas: {
    position: "absolute",
    background: "var(--rectify-bg-primary, #fff)",
    bottom: "0",
    border: "1px solid rgba(74,130,225,0.15)",
    padding: "0 15px",
    borderRadius: "14px 14px 0 0",
    width: "24.9rem",
    left: "0",
    overflowY: "auto",
    maxHeight: "285px",
    boxShadow: "0 -4px 16px rgba(74,130,225,0.08)",
    "@media (max-width:768px)": {
      width: "-webkit-fill-available",
      right: "-14px",
      height: "74vh",
    },
  },

  moreIdeasHeaderStyle: {
    display: "flex",
    justifyContent: "space-between",
    position: "fixed",
    width: "23rem",
    background: "var(--rectify-bg-primary, #fff)",
    padding: "8px 0",
    fontSize: "17px",
    fontWeight: 700,
    borderBottom: "1px solid rgba(0,0,0,0.08)",
  },

  suggestionIdeas: {
    lineHeight: "38px",
    cursor: "pointer",
    fontWeight: 500,
    color: "rgb(74 130 225 / 85%)",
    fontSize: isMsTeams() ? "unset" : "0.9rem",
    transition: "color 0.15s ease",
    "&:hover": {
      color: "#3a6fd8",
    },
  },

  exitDivisionStyle: {
    display: "flex",
    gap: "2px",
    color: "#fff",
    flexDirection: "row",
    alignItems: "center",
  },

  moreIdeasFont: {
    fontWeight: 700,
    color: "var(--rectify-text-link, #4a82e1)",
    fontSize: "17px",
  },

  arrowBackIcon: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "4px",
    borderRadius: "50%",
    transition: "background 0.15s ease",
    "&:hover": {
      backgroundColor: "rgba(255,255,255,0.15)",
    },
  },

  aiRespClose: {
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "28px",
    height: "28px",
    background: "linear-gradient(135deg, #3a6fd8, #4a82e1)",
    color: "#fff",
    borderRadius: "50%",
    flexShrink: 0,
    boxShadow: "0 2px 6px rgba(74,130,225,0.3)",
    transition: "transform 0.15s ease",
    "& svg": { fontSize: "1rem" },
    "&:hover": {
      transform: "scale(1.08)",
    },
  },

  // ── Full response container ─────────────────────────────────
  msgResponse: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    minHeight: 0,
    padding: "8px 10px 4px",
    boxSizing: "border-box",
  },

  // ── Rewrite result action status line ───────────────────────
  actionStatusText: {
    fontSize: "0.8rem",
    marginBottom: "4px",
    letterSpacing: "0.01em",
    color: "var(--rectify-text-primary, #1a2b4a)",
  },

  // ── Back + message header row ─────────────────────────────
  responseHeaderRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "4px",
    minWidth: 0,
  },

  // ── Compact action icon button (Insert / Copy / Regenerate in header) ──
  headerActionBtn: {
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    border: "none",
    color: "var(--rectify-text-secondary, #8a9bb5)",
    background: "transparent",
    transition: "background 0.15s ease, color 0.15s ease",
    "&:hover": {
      background: "var(--rectify-hover-bg, rgba(74,130,225,0.10))",
      color: "var(--rectify-text-link, #4a82e1)",
    },
  },

  suggestionList: {
    flexGrow: 1,
    overflowY: "auto",
    maxHeight: "200px",
  },

  suggestionHeader: {
    position: "sticky",
    top: 0,
    background: "var(--rectify-bg-primary, white)",
    zIndex: 10,
    padding: "8px",
    display: "flex",
    alignItems: "center",
  },

  suggestionForTypedMsg: {
    position: "absolute",
    background: "var(--rectify-bg-primary, white)",
    bottom: "0px",
    width: "100%",
    borderRadius: "12px",
    boxShadow: "0 2px 12px rgba(74,130,225,0.12)",
    maxHeight: "207px",
    display: "flex",
    flexDirection: "column",
  },

  showlastMsgReply: {
    cursor: "pointer",
    margin: "12px",
  },

  msgSuggestion: {
    background: "var(--rectify-bg-primary, #fff)",
    borderRadius: "0 0 14px 14px",
  },

  chaticon: {
    width: "30px",
  },

  replyMsgDivider: {
    width: "calc(100% - 8px)",
    margin: "0 4px",
    borderColor: "var(--rectify-border, rgba(74,130,225,0.07))",
    backgroundColor: "transparent",
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderTop: "none",
    borderLeft: "none",
    borderRight: "none",
  },

  moreSuggestionModel: {
    marginLeft: "7px",
    position: "relative",
    cursor: "pointer",
  },

  replyText: {
    fontWeight: 700,
    fontSize: "18px",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },

  copyContentStyle: {
    cursor: "pointer",
  },

  thinkDropdownContent: {
    backgroundColor: "var(--rectify-bg-secondary, #fafbff)",
    borderRadius: "10px",
    padding: "12px",
    margin: "10px 0",
    border: "1px solid var(--rectify-border, rgba(74,130,225,0.15))",
    transition: "all 0.3s ease",
    "& p": {
      margin: "0 0 8px 0",
    },
    marginBottom: "12px",
    fontFamily: "'Inter', sans-serif",
    color: "var(--rectify-text-primary, inherit)",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  thinkToggle: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    color: "var(--rectify-text-secondary, #757575)",
    marginBottom: "8px",
    fontFamily: "'Inter', sans-serif",
  },

  iconMarginRight: {
    marginRight: "4px",
  },

  copyIcon: {
    cursor: "pointer",
    color: "var(--rectify-text-secondary, #757575)",
    transition: "color 0.15s ease",
    "&:hover": {
      color: "var(--rectify-text-link, #4a82e1)",
    },
  },

  refresIconContainer: {
    marginTop: "4px",
    marginLeft: "-4px",
    cursor: "pointer",
    color: "var(--rectify-text-link, #4a82e1)",
    transition: "transform 0.2s ease",
    "&:hover": {
      transform: "rotate(180deg)",
    },
  },

  meetOrTodoList: {
    display: "grid",
    padding: "5px",
  },

  // ── Entry animations ──────────────────────────────────────────
  "@keyframes fadeSlideUp": {
    "0%": { opacity: 0, transform: "translateY(8px)" },
    "100%": { opacity: 1, transform: "translateY(0)" },
  },
};

if (userUrl === REACT_APP_MS_TEAMS_HOST) {
  SuggestionModalStyle.modal.width = "40rem";
  (SuggestionModalStyle.modal as any).marginLeft = "-32px";
  SuggestionModalStyle.modal.bottom = "9rem";
}

export default SuggestionModalStyle;
