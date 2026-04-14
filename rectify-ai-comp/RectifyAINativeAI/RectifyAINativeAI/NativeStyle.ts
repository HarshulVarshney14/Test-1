import { isMsTeams } from "../../../src/utils/getCurrentHost";

const userUrl: string = new URL(window.location.href).hostname;

const RectifyAINativeStyle = {
  aiModelArchitecture: () => ({
    color: "var(--rectify-text-primary, black)",
    top: `0em`,
    zIndex: 999,
    position: "fixed" as "fixed",
    right: "0",
    width: `${userUrl === "teams.cloud.microsoft" ? "28em" : "23.25em"}`,
    background: "var(--rectify-bg-primary, #ffffff)",
    borderRadius: "7px",
    boxShadow: "var(--rectify-shadow, 0 2px 5px 1px rgb(64 60 67 / 16%))",
    maxHeight: "100%",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  }),
  headerStyles: () => ({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background:
      "linear-gradient(135deg, #3a6fd8 0%, #4a82e1 60%, #5d96f5 100%)",
    padding: "12px 16px",
    borderRadius: "16px 16px 0 0",
    color: "#ffffff",
    boxShadow: "0 2px 8px rgba(74,130,225,0.20)",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
  }),
  botHeading: {
    fontSize: "14px",
    fontWeight: 700,
    marginLeft: "0.8rem",
    color: "#ffffff",
    letterSpacing: "0.01em",
    fontFamily: "'Inter', sans-serif",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  headerActionBtn: {
    padding: "6px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "rgba(255, 255, 255, 0.95) !important",
    transition:
      "background-color 0.2s ease, transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
    "& .MuiSvgIcon-root": {
      color: "rgba(255,255,255,0.95) !important",
    },
    "&:hover": {
      backgroundColor: "rgba(255, 255, 255, 0.18)",
      transform: "scale(1.1)",
      color: "#ffffff !important",
      "& .MuiSvgIcon-root": {
        color: "#ffffff !important",
      },
    },
    "&:active": {
      transform: "scale(0.92)",
    },
  },
  scrollArea: {
    overflowY: "auto",
    padding: "6px 10px",
    display: "flex",
    flexDirection: "column",
    overflowX: "hidden",
    flex: 1,
    minHeight: 0,
    scrollbarWidth: "none",
    msOverflowStyle: "none",

    "&::-webkit-scrollbar": {
      display: "none",
    },
  },
  updateIconDisabled: {
    pointerEvents: "none",
    margin: "auto",
    cursor: "default",
    padding: "6px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "rgba(255, 255, 255, 0.35) !important",
    "& .MuiSvgIcon-root": {
      color: "rgba(255,255,255,0.35) !important",
    },
    opacity: 0.5,
  },
  chatSummaryArea: {
    padding: "0 4px",
  },

  errorMsgNativeAi: {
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
  errorImage: {
    display: "block",
    margin: "auto",
    width: "50%",
  },
  errorRetryBtn: {
    textAlign: "center",
    margin: "auto !important",
    display: "block !important",
  },
  aiIconChatRes: {
    marginRight: "7px",
    width: "25px",
  },
  headeAiIcon: {
    width: "25px",
  },
  updateIcon: {
    margin: "auto",
    cursor: "pointer",
  },

  responseContainerChatTop: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    padding: "0.5rem 0.8rem 0rem 0.5rem",
    boxSizing: "border-box",
  },
  ractify_logo_image: {
    width: "25px",
    height: "25px",
  },
  responseContainerChat: {
    userSelect: "text",
    width: "92%",
    background: "var(--rectify-bg-primary, #ffffff)",
    padding: 0,
    boxSizing: "border-box",
    borderRadius: "4px 20px 20px 20px !important",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
    border: "1px solid rgba(74, 130, 225, 0.14)",
    borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
    wordBreak: "break-word",
    overflowWrap: "break-word",
    fontFamily: "'Inter', sans-serif",
    wordWrap: "break-word",
    animation: "$fadeSlideUp 0.35s ease-out both",
    transition: "box-shadow 0.3s ease",
    margin: `${
      userUrl === "teams.cloud.microsoft"
        ? "0rem 0.6rem 0rem 0rem"
        : "0.4rem 0.6rem 0.3rem 0.6rem"
    }`,
  },
  optionsButton: {
    textTransform: "none",
    padding: "6px 16px",
    fontWeight: 600,
    fontSize: "14px",
    borderRadius: "24px",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    border: "1.5px solid rgba(74, 130, 225, 0.25)",
    color: "var(--rectify-text-link, #4a82e1)",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "rgba(74, 130, 225, 0.05)",
      borderColor: "#4a82e1",
    },
  },
  noMeetingText: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#888",
    fontFamily: "'Inter', sans-serif",
    fontSize: "16px",
    fontWeight: 500,
    textAlign: "center",
    padding: "20px",
    width: "100%",
    boxSizing: "border-box",
  },
  aiMessageresponse: {
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.92rem",
    lineHeight: "1.65",
    letterSpacing: "0.01em",
    color: "var(--rectify-text-primary, #1a1a2e)",
    width: "100%",
    boxSizing: "border-box",
  },
  copyIcon: {
    width: "1rem",
    margin: "0px 10px",
    cursor: "pointer",
    color: "var(--rectify-text-secondary, #757575)",
  },
  updateResponseIcon: {
    width: "19px",
    cursor: "pointer",
    marginRight: "10px",
  },
  updateResponseIconDisabled: {
    pointerEvents: "auto",
    width: "19px",
    cursor: "pointer",
    marginRight: "10px",
  },
  shareSummaryIcon: {
    cursor: "pointer",
  },
  skeleton: {
    height: "1rem",
  },
  chatSkeleton: {
    display: "flex",
    flexDirection: "column",
    rowGap: "1rem",
    padding: "1rem",
    animation: "$fadeSlideUp 0.3s ease-out both",
  },
  closeIcon: {
    cursor: "pointer",
  },
  loadingText: {
    fontWeight: 600,
    margin: "10px",
  },
  userName: {
    width: "2rem",
    height: "2rem",
    borderRadius: "50%",
    backgroundColor: "#4a82e1",
    color: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "1rem",
    fontWeight: "bold",
  },
  userQueryText: {
    display: "flex", // shrink‑to‑fit content
    maxWidth: "100%", // never overflow parent
    padding: "12px 12px", // comfortable hit‑area
    margin: "2px 12px", // a little breathing room
    background: "var(--rectify-user-msg-bg, rgb(111 155 231 / 20%))",
    borderRadius: "20px 4px 20px 20px",
    color: "var(--rectify-text-primary, #333)", // dark text for contrast
    fontFamily: "'Inter', sans-serif", // system font
    fontSize: isMsTeams() ? "unset" : "0.9rem",
    overflowWrap: "break-word", // break long words
    wordBreak: "break-word", // fallback for older browsers
    whiteSpace: "pre-wrap", // preserve user’s spacing/newlines
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)", // subtle depth
    overflow: "auto",
    height: "auto",
    minHeight: "1.5rem",
    userSelect: "text",
    animation: "$fadeSlideUp 0.3s ease-out both",
  },
  userQueryTextmain: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    rowGap: "0.5rem",
    justifyContent: "flex-end",
    userSelect: "text",
  },
  iconGroup: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    width: "100%",
  },
  iconGroupmain: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    width: "auto",
    marginLeft: "10px",
  },
  errorBoldtext: {
    textAlign: "center",
    fontWeight: "800",
    fontSize: "19px",
  },
  connectServerErr: {
    textAlign: "center",
    marginLeft: "1rem",
    marginBottom: "5px",
    color: "var(--rectify-text-primary, black)",
  },
  customDataBtn: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    padding: "0 4px",
    flexWrap: "wrap",
  },
  premiumBtn: {
    background: "linear-gradient(135deg, #3a6fd8, #5d96f5) !important",
    color: "#fff !important",
    borderRadius: "24px !important",
    padding: "8px 12px !important", // Reduced padding
    textTransform: "none !important" as any,
    fontWeight: "700 !important",
    fontSize: isMsTeams() ? "unset" : "0.82rem !important", // Slightly smaller font
    boxShadow: "0 4px 12px rgba(58, 111, 216, 0.22) !important",
    transition:
      "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease !important",
    fontFamily: "'Inter', sans-serif !important",
    whiteSpace: "nowrap !important" as any,
    minWidth: "80px !important", // Reduced min-width
    display: "flex !important",
    alignItems: "center !important",
    justifyContent: "center !important",
    "&:hover": {
      transform: "translateY(-2px) scale(1.02)",
      boxShadow: "0 6px 18px rgba(58, 111, 216, 0.38) !important",
    },
    "&:active": {
      transform: "translateY(1px) scale(0.98)",
    },
    lineHeight: "1.2 !important",
  },
  premiumBtnActive: {
    boxShadow: "0 0 0 3px rgba(74, 130, 225, 0.45), 0 4px 12px rgba(58, 111, 216, 0.38) !important",
    transform: "translateY(-1px) scale(1.02)",
  },
  premiumIconWrapper: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "transparent",
    color: "var(--rectify-text-secondary, #8a9bb5)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "var(--rectify-hover-bg, rgba(74,130,225,0.10))",
      color: "var(--rectify-text-link, #4a82e1)",
    },
    "&:active": {
      transform: "scale(0.9)",
    },
    "& svg": {
      fontSize: isMsTeams() ? "unset" : "0.85rem !important",
    },
  },
  // Animations from Rewrite panel
  "@keyframes wiggle": {
    "0%": { transform: "rotate(0deg)" },
    "20%": { transform: "rotate(-14deg)" },
    "40%": { transform: "rotate(10deg)" },
    "60%": { transform: "rotate(-8deg)" },
    "80%": { transform: "rotate(5deg)" },
    "100%": { transform: "rotate(0deg)" },
  },
  "@keyframes rotateGear": {
    "0%": { transform: "rotate(0deg)" },
    "100%": { transform: "rotate(360deg)" },
  },
  "@keyframes pivot90": {
    "0%": { transform: "rotate(0deg) scale(1)" },
    "50%": { transform: "rotate(90deg) scale(1.15)" },
    "100%": { transform: "rotate(90deg) scale(1)" },
  },
  iconWiggle: {
    "&:hover svg": {
      animation: "$wiggle 0.45s ease-in-out",
    },
  },
  iconRotate: {
    "&:hover svg": {
      animation: "$rotateGear 0.55s ease-in-out",
    },
  },
  iconPivot: {
    "& svg": {
      transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  },
  InputTagAndCustomBtn: {
    // Removed absolute positioning to fix overlap
    width: "100%",
    margin: "5px",
    marginTop: "auto", // Push to bottom if needed
  },
  queryError: {
    color: "red",
    fontSize: "12px",
  },
  suggestionTextField: {
    width: "96%",
    padding: "0 25px 0 10px",
    height: "3rem",
    borderRadius: "10px",
    border: "1px solid rgba(74,130,225,0.5)",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    color: "var(--rectify-text-primary, #3c3c3c)",
    transition: "border-color 0.3s ease, box-shadow 0.3s ease",
    outline: "none",
    "&:focus": {
      borderColor: "#4a82e1",
      boxShadow: "0 0 0 3px rgba(74,130,225,0.12)",
    },
  },
  sendUserQueryBtn: {
    border: "none",
    background: "transparent",
    position: "absolute",
    right: "1.7rem",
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
    },
    marginBottom: "12px",
    fontFamily: "'Inter', sans-serif",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "8px",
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

  // ── Entry animations ──────────────────────────────────
  "@keyframes fadeSlideUp": {
    "0%": { opacity: 0, transform: "translateY(8px)" },
    "100%": { opacity: 1, transform: "translateY(0)" },
  },
  "@keyframes subtleGlow": {
    "0%, 100%": { boxShadow: "0 0 0 3px rgba(74,130,225,0.08)" },
    "50%": { boxShadow: "0 0 0 4px rgba(74,130,225,0.18)" },
  },
};
export default RectifyAINativeStyle;
