import { INSIDE_APP_DOMAIN } from "@rectify-ai/rectify-ai-utilities";
const userUrl: string = new URL(window.location.href).hostname;
const { REACT_APP_SLACK_HOST, REACT_APP_MS_TEAMS_HOST } = process.env;
const ChatGptStyle = {
  // chat bot style start

  headerStyles: () => ({
    margin: "-2px",
    borderTopLeftRadius: "7px",
    borderTopRightRadius: "7px",
    padding: "7px 9px 5px",
    position: "relative" as "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  }),
  botHeading: {
    fontSize: `${userUrl === "teams.cloud.microsoft" ? "18px" : "18px"}`,
    marginBottom: "0px",
    marginLeft: "6px",
    textalign: "center",
    fontWeight: 700,
    "@media (max-width:768px)": {
      position: "absolute",
      left: "0",
      right: "0",
      marginLeft: "auto",
      marginRight: "auto",
      width: "fit-content",
    },
  },
  ragAI_Icon: {
    width: "27px",
  },
  attachment_icon: {
    width: "35px",
    border: "2px solid #6e9be7",
    padding: "5px",
    borderRadius: "7px",
    marginBottom: `-5px`,
    cursor: "pointer",
  },
  attachmentAndInput: {
    alignItems: "center",
    display: "flex",
  },
  flieUploadStatusAlert: {
    position: "absolute",
  },
  ragProgresbar: {
    margin: "2px -2px 0px",
  },
  chatBotBlock: () => ({
    top: `${INSIDE_APP_DOMAIN ? "0em" : "4em"}`,
    zIndex: 999,
    position: "fixed" as "fixed",
    right: "0.2em",
    height: `${INSIDE_APP_DOMAIN ? "calc(100vh)" : "calc(100vh - 4em)"}`,
    padding: "2px",
    width: `22.25em`,
    background: "var(--rectify-bg-primary, white)",
    borderRadius: "7px",
    border: "1px solid var(--rectify-border, rgba(0, 0, 0, 0.06))",
    boxShadow: "var(--rectify-shadow, 0 2px 5px 1px rgb(64 60 67 / 16%))",
  }),
  msgReplyAsText: {
    color: "var(--rectify-text-primary, #333)",
    padding: "8px 10px 6px 10px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  selectOptionStyle: {
    borderRadius: "12px",
    padding: "0",
    minWidth: `${userUrl === "teams.cloud.microsoft" ? "26rem" : "100%"}`,
    width: "100%",
    background: "var(--rectify-bg-primary, #fff)",
    boxShadow: "0 2px 8px rgba(74,130,225,0.08)",
    fontFamily: "'Inter', sans-serif",
    fontSize: "14px",
    color: "var(--rectify-text-primary, #333)",
    "&.MuiOutlinedInput-root": {
      borderRadius: "12px",
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: "1px solid rgba(74, 130, 225, 0.40)",
      borderRadius: "12px",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      border: "1px solid rgba(74, 130, 225, 0.70)",
      borderRadius: "12px",
    },

    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #4a82e1",
      borderRadius: "12px",
    },
    "& .MuiSelect-select": {
      display: "flex",
      alignItems: "center",
      padding: "12px 16px",
    },
  },
  optionStyle: {
    padding: "1rem",
    marginBottom: "1rem",
    background: "var(--rectify-bg-secondary, #fff)",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  noMeetingTextRightPane: {
    textAlign: "center",
    marginTop: "2rem",
    fontWeight: 500,
    color: "var(--rectify-text-secondary, #8a9bb5)",
    fontSize: "16px",
    padding: "0px 10px",
    fontFamily: "'Inter', sans-serif",
    letterSpacing: "0.01em",
  },

  responseHeading: {
    fontWeight: 600,
    fontSize: "18px",
    marginBottom: "8px",
    color: "var(--rectify-text-primary, black)",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
  },

  responseText: {
    fontSize: "15px",
    marginBottom: "12px",
    color: "var(--rectify-text-primary, #444)",
    userSelect: "text",
  },

  optionsButton: {
    textTransform: "none",
    padding: "6px 16px",
    fontWeight: 500,
    fontSize: "14px",
    borderRadius: "0.8rem",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
  },

  iconGrupRightpan: {
    display: "flex",
    gap: "5px",
    flexDirection: "row",
    margin: "10px 10px",
  },

  feedbackButton: {
    textTransform: "none",
    padding: "10px 10px",
    fontWeight: 500,
    fontSize: "14px",
    borderRadius: "0.8rem",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    border: "1px solid var(--rectify-border, #787878)",
    color: "var(--rectify-text-link, #4a82e1)",
    backgroundColor: "transparent",
    "&:hover": {
      backgroundColor: "var(--rectify-hover-bg, #f0f0f0)",
      border: "1px solid #6e9be7",
      color: "#6e9be7",
    },
  },
  cautionIcon: {
    marginTop: "1rem",
    display: "flex",
    justifyContent: "flex-end",
  },

  AIModalBodyStyle: {
    maxHeight: "33rem",
    overflowY: "auto", // Use "auto" to only show scroll when needed
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between", // Push the button to the bottom
  },

  responseHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between", // pushes first child left, last child right
    gap: "10px",
  },
  responseFeeedbackHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end", // pushes first child left, last child right
    gap: "10px",
  },
  iconGroup: {
    display: "flex",
    justifyContent: "flex-end",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    gap: "8px", // space between copy + thumbs
    marginBottom: "20px",
  },
  iconGrupRightpanel: {
    display: "flex",
    justifyContent: "space-between",
    width: "100%",
    pointerEvents: "none",
  },
  iconwrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  replyMessageBox: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    color: "var(--rectify-text-primary, black)",
    width: "100%",
    marginBottom: "10px",
  },
  replyMessage: { fontSize: "15px", fontWeight: "bold" },
  responseFooter: {
    display: "flex",
    justifyContent: "flex-end",
    borderTop: "1px solid rgba(74,130,225,0.08)",
    paddingTop: "8px",
    marginTop: "4px",
  },
  "@media (max-width:768px)": {
    chatBotBlock: {
      width: "100% !important",
      left: 0,
      right: 0,
      height: "calc(100vh - 3em) !important",
      boxShadow: "none !important",
    },
  },

  miniMizeIcon: {
    position: "absolute" as "absolute",
    right: "7px",
    top: "5.5px",
    cursor: "pointer",
    "@media (max-width:768px)": {
      "& svg": {
        fontSize: "1.2em",
      },
    },
  },
  chatBoxData: {
    height: `${
      INSIDE_APP_DOMAIN ? "calc(100vh - 6em)" : "calc(100vh - 9.7em)"
    }`,
    "@media (max-width:768px)": {
      height: "calc(100vh - 9em) !important",
    },
    overflow: "auto",
  },
  userMessage: (props: any) => ({
    "& pre": {
      whiteSpace: "pre-wrap",
      color: "var(--rectify-text-primary, black)",
      width: "fit-content",
      borderRadius: "5px",
      padding: "3px 13px",
      fontFamily: "calibri",
      fontSize: "16px",
      lineHeight: `${INSIDE_APP_DOMAIN ? "" : "1.5rem"}`,
      "& button": {
        margin: "6px 5px",
        padding: "8px",
        borderRadius: "5px",
        fontSize: "12px",
        fontFamily: "calibri",
      },
      "& div": {
        fontSize: "14px",
        fontFamily: "'Inter'",
      },
    },
  }),
  userMessageToBot: () => ({
    width: "fit-content",
    borderRadius: "12px",
    padding: "3px 15px",
    margin: "6px 0px",
    wordBreak: "break-all",
    fontFamily: "'Inter', sans-serif",
    fontSize: "16px",
    background: "var(--rectify-bg-secondary, rgb(111 155 231 / 20%))",
    animation: "$fadeSlideUp 0.3s ease-out both",
  }),
  BotImage: () => ({
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "self-start",
    "& svg": {
      margin: "6px 5px 0 0",
      width: "22px",
      height: "20px",
    },
  }),
  textField: () => ({
    position: "absolute" as "absolute",
    bottom: 0,
    width: "100%",
    background: "var(--rectify-bg-primary, white)",
  }),
  botMessageField: {
    width: "85%",
    height: "2.6rem",
    margin: "0 5px 5px",
    padding: "0px 30px 0px 6px",
    outline: "none",
    borderRadius: "7px",
    border: "2px solid #6e9be7",
  },
  chatBotSentIcon: {
    position: "absolute",
    bottom: `${INSIDE_APP_DOMAIN ? "15px" : ""}`,
    right: "22px",
    cursor: "pointer",
    top: `${INSIDE_APP_DOMAIN ? "" : "10px"}`,
  },
  serverErrMsg: {
    textAlign: "center",
    fontWeight: "bold",
  },
  errorMsg: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    margin: "0",
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "100%",
    transform: "translate(-50%, -50%)",
    color: "var(--rectify-text-primary, black)",
    padding: "0px 8px",
  },
  errorBoldtext: {
    textAlign: "center",
    fontWeight: "800",
    fontSize: "19px",
  },
  errorRetryBtn: {
    textAlign: "center",
    margin: "auto",
    display: "block",
  },
  cnntServerErr: {
    textAlign: "center",
    marginLeft: "1rem",
  },
  loadingText: {
    fontWeight: 600,
    margin: "10px",
  },
  defaultIcon: {
    display: "block",
    margin: "auto",
    width: "7rem",
  },
  skeleton: {
    height: "15em",
  },
  user_image: {
    display: "flex",
    justifyContent: "end",
    flexDirection: "row-reverse",
    alignItems: "center",
    marginRight: "10px",
    "& img": {
      width: "1.5em",
      height: "1.5em",
      borderRadius: "20px",
    },
  },
  // chat bot style end
  gptChatLoader: () => ({
    "& .MuiCircularProgress-root": {
      width: "1em !important",
      height: "1em !important",
      margin: "1em 0 0 1em",
    },
  }),
  errorMessageChatGPT: {
    position: "absolute",
    top: "3em",
    zIndex: 999,
    right: "1em",
  },
  manageTextFontStyle: {
    fontFamily: "calibri",
    fontSize: "15px",
  },
  errorImage: {
    display: "block",
    margin: "auto",
  },
  connectServerErr: {
    textAlign: "center",
    marginLeft: "1rem",
    marginBottom: "10px",
    color: "var(--rectify-text-primary, black)",
  },
  replyModel: {
    position: "fixed" as "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    display: "flex",
    flexDirection: "column",
    width: "23.5em",
    maxWidth: "100vw",
    height: `${userUrl === REACT_APP_SLACK_HOST ? "99vh" : "95v"}`,
    boxSizing: "border-box",
    background: "var(--rectify-bg-primary, #ffffff)",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
  },

  insertBtn: {
    margin: "10px",
  },

  textAndIcon: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
    padding: "10px 12px",
    borderRadius: "12px 12px 0px 0px",
    color: "#ffffff",
    fontFamily: "'Inter', sans-serif",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
  },
  scrollArea: {
    userSelect: "text",
    padding: "1rem 1rem 3.8rem 1rem",
    backgroundColor: "var(--rectify-bg-secondary, #edf2fb)",
    boxSizing: "border-box",
    borderRadius: "0px 0px 10px 10px",
    display: "flex",
    flexDirection: "column",
    position: "absolute",
    overflowY: "auto",
    flex: 1,
    width: "100%",
  },

  responseContainer: {
    background: "var(--rectify-bg-primary, #fff)",
    padding: "14px 16px",
    borderRadius: "4px 20px 20px 20px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
    border: "1px solid rgba(74, 130, 225, 0.14)",
    borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
    fontFamily: "'Inter', sans-serif",
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "scroll",
    width: "92%",
    animation: "$fadeSlideUp 0.35s ease-out both",
    transition: "box-shadow 0.3s ease",
  },

  // Animation-only class for Card elements that already have layout styles
  cardFadeIn: {
    animation: "$fadeSlideUp 0.35s ease-out both",
  },

  responseBody: {
    fontSize: "15px",
    lineHeight: "1.65",
    letterSpacing: "0.01em",
    color: "var(--rectify-text-primary, #333)",
    overflowWrap: "break-word",
    wordBreak: "break-word",
    marginBottom: "10px",
    overflowY: "auto",
    flex: 1,
    minHeight: 0,
  },

  replyText: {
    fontWeight: 700,
    fontSize: "15px",
    color: "#ffffff",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    fontFamily: "'Inter', sans-serif",
  },
  "@keyframes wiggle": {
    "0%": { transform: "rotate(0deg)" },
    "20%": { transform: "rotate(-14deg)" },
    "40%": { transform: "rotate(10deg)" },
    "60%": { transform: "rotate(-8deg)" },
    "80%": { transform: "rotate(5deg)" },
    "100%": { transform: "rotate(0deg)" },
  },
  actionBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    color: "var(--rectify-text-secondary, #8a9bb5)",
    background: "transparent",
    cursor: "pointer",
    transition: "background 0.15s ease, color 0.15s ease, transform 0.15s ease",
    "& svg": {
      transformOrigin: "center",
    },
    "&:hover": {
      background: "var(--rectify-hover-bg, rgba(74,130,225,0.10))",
      color: "var(--rectify-text-link, #4a82e1)",
    },
    "&:hover svg": {
      animation: "$wiggle 0.45s ease-in-out",
    },
  },
  headerIconBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    color: "rgba(255,255,255,0.85)",
    background: "transparent",
    cursor: "pointer",
    transition: "background 0.15s ease, color 0.15s ease, transform 0.15s ease",
    "& svg": {
      transformOrigin: "center",
      color: "rgba(255,255,255,0.85) !important",
    },
    "&:hover": {
      background: "rgba(255,255,255,0.18)",
      color: "#ffffff !important",
    },
    "&:hover svg": {
      animation: "$wiggle 0.45s ease-in-out",
      color: "#ffffff !important",
    },
  },
  expandIconStyle: {
    cursor: "pointer",
  },
  taskList: {
    paddingLeft: 20, // No need for px in JSX
    marginTop: 10,
  },
  heading: {
    fontWeight: "bold",
    fontSize: "1.1rem",
    marginBottom: 8,
  },
  taskItem: {
    marginBottom: 5,
  },
  addToCalBox: {
    display: "flex",
    width: "100%",
    justifyContent: "start",
    alignItems: "center",
    marginTop: "10px",
    flexDirection: "row",
    whiteSpace: "nowrap",
  },
  copyIcon: {
    lineHeight: "0",
    cursor: "pointer",
  },
  addToCalBtn: {
    borderRadius: "0.8rem",
    textTransform: "capitalize",
    color: "rgb(66, 81, 167)",
    padding: "0.5rem 1rem",
    cursor: "pointer",
  },
  memoryButtonContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    margin: "0 10px 16px 10px",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(74,130,225,0.08)",
    border: "1px solid rgba(74, 130, 225, 0.20)",
  },
  enableMemoryButton: {
    backgroundColor: "transparent",
    border: "1px solid rgb(66, 81, 167)",
    borderRadius: "10px",
    padding: "4px 10px",
    fontSize: "12px",
    fontWeight: 500,
    color: "var(--rectify-text-primary, black)",
    textTransform: "none",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
    marginLeft: "10px",
    width: "fit-content",
    "&:hover": {
      backgroundColor: "transparent",
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.15)",
      transform: "translateY(-1px)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  memoryLabel: {
    color: "var(--rectify-text-primary, #444)",
    fontFamily: "'Inter', sans-serif",
    fontWeight: 500,
    fontSize: `${userUrl === REACT_APP_MS_TEAMS_HOST ? "1.3rem" : "14px"}`,
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  updateResponseIcon: {
    color: "rgb(66, 81, 167)",
    cursor: "pointer",
    marginInlineStart: "60px",
  },
  updateResponseIconDisabled: {
    color: "#c0c0c0",
    cursor: "not-allowed",
    marginInlineStart: "60px",
  },
  switchStyles: {
    "& .MuiSwitch-switchBase.Mui-checked": {
      color: "var(--rectify-text-link, #4a82e1)",
    },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
      backgroundColor: "#4a82e1",
    },
  },
  thinkDropdownContent: {
    backgroundColor: "var(--rectify-bg-secondary, #f5f5f5)",
    borderRadius: "4px",
    padding: "10px",
    margin: "10px 0",
    border: "1px solid var(--rectify-border, #e0e0e0)",
    transition: "all 0.3s ease",
    "& p": {
      margin: "0 0 8px 0",
      fontSize: "14px",
    },
    fontFamily: "'Inter', sans-serif",
  },
  thinkToggle: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    color: "var(--rectify-text-secondary, #757575)",
    marginBottom: "2px",
    fontFamily: "'Inter', sans-serif",
  },
  iconMarginRight: {
    marginRight: "1px",
  },
  customRoleBtn: {
    borderRadius: "7px",
    padding: "5px 2px",
    backgroundColor: "rgb(25, 118, 210) !important",
    color: "white",
    cursor: "pointer",
    margin: "0px 15px 0px 13px",
    display: "flex",
    columnGap: "5px",
    "&:hover": {
      backgroundColor: "rgb(25, 118, 210)", // keep it the same
      color: "white", // keep text color same
    },
    width: userUrl === "teams.cloud.microsoft" ? "85%" : "80%",
  },
  calendarLinkDs: {
    fontSize: "0.8rem",
    fontFamily: "'Inter', sans-serif",
    color: "var(--rectify-text-primary, #333)",
  },

  roleSelectMenu: {
    "& .MuiPaper-root": {
      borderRadius: "12px",
      boxShadow: "0 8px 28px rgba(0,0,0,0.12)",
      border: "1px solid var(--rectify-border, rgba(74,130,225,0.12))",
      background: "var(--rectify-bg-primary, #fff)",
      mt: "4px",
      maxHeight: "280px",
    },
    "& .MuiMenuItem-root": {
      fontFamily: "'Inter', sans-serif",
      fontSize: "13px",
      padding: "8px 14px",
      borderRadius: "8px",
      mx: "4px",
      my: "1px",
      color: "var(--rectify-text-primary, #333)",
      transition: "background 0.15s ease",
      "&:hover": {
        background: "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
      },
      "&.Mui-selected": {
        background: "rgba(74,130,225,0.12)",
        "&:hover": {
          background: "rgba(74,130,225,0.18)",
        },
      },
    },
    "& .MuiInputLabel-root": {
      fontFamily: "'Inter', sans-serif",
      fontSize: "11px",
      color: "var(--rectify-text-secondary, #8a9bb5)",
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      padding: "8px 14px 4px",
    },
  },

  // ── Entry animations ──────────────────────────────────────────
  "@keyframes fadeSlideUp": {
    "0%": { opacity: 0, transform: "translateY(8px)" },
    "100%": { opacity: 1, transform: "translateY(0)" },
  },

  // ── Theme Refined Classes ─────────────────────────────────────
  userBubble: {
    background: "var(--rectify-user-msg-bg, rgb(111 155 231 / 20%))",
    borderRadius: "20px 4px 20px 20px",
    padding: "10px 14px",
    maxWidth: "80%",
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--rectify-text-primary, #333)",
    userSelect: "text",
    fontFamily: "'Inter', sans-serif",
  },
  appCard: {
    borderRadius: "4px 20px 20px 20px",
    border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.14))",
    borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
    marginBottom: "10px",
    width: "92%",
    background: "var(--rectify-bg-primary, #ffffff)",
    animation: "$fadeSlideUp 0.35s ease-out both",
  },
  appCardContent: {
    padding: "14px 16px !important",
  },
  assistantChatBubble: {
    fontSize: "12.5px",
    lineHeight: "1.6",
    color: "var(--rectify-text-primary, #333)",
    userSelect: "text",
    whiteSpace: "pre-wrap",
    padding: "14px 16px",
    background: "var(--rectify-bg-primary, #ffffff)",
    borderRadius: "4px 20px 20px 20px",
    border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.14))",
    borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
    fontFamily: "'Inter', sans-serif",
    animation: "$fadeSlideUp 0.35s ease-out both",
  },
  pillButton: {
    position: "absolute",
    bottom: "-10px",
    left: "2px",
    fontSize: "11px",
    padding: "2px 8px",
    color: "var(--rectify-text-link, #4a82e1)",
    textTransform: "capitalize",
    fontWeight: 600,
    whiteSpace: "nowrap",
    minWidth: "fit-content",
    background: "var(--rectify-bg-secondary, #edf2fb)",
    borderRadius: "10px",
    lineHeight: 1.4,
    fontFamily: "'Inter', sans-serif",
    zIndex: 1,
    "&:hover": {
      background: "var(--rectify-hover-bg, rgba(74,130,225,0.10))",
    },
  },
  chatMainContainer: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    padding: "8px 10px 60px",
    backgroundColor: "var(--rectify-bg-secondary, #edf2fb)",
    minHeight: 0,
  },
} as const;

export default ChatGptStyle;
