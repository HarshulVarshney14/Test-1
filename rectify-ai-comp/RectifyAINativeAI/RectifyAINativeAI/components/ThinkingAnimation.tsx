import React from "react";
import Lottie from "lottie-react";
import thinkingAnimation from "../assets/loadingAnimation.json";
import { isMsTeams } from "../../../../src/utils/getCurrentHost";
import { GlobalState } from "../types";

interface ThinkingAnimationProps {
  globalState?: GlobalState;
  responseLoadingText: string;
}

export const ThinkingAnimation: React.FC<ThinkingAnimationProps> = ({
  globalState,
  responseLoadingText,
}) => {
  if (globalState?.isUserManuallyAborted?.isAborted) {
    return null;
  }

  const styles = {
    container: {
      display: "flex" as "flex",
      alignItems: "center" as "center",
      gap: "10px",
      padding: "14px 16px",
      background: "var(--rectify-bg-primary, #ffffff)",
      borderRadius: "4px 18px 18px 18px",
      border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.12))",
      borderLeft: "3px solid var(--rectify-text-link, rgba(74, 130, 225, 0.30))",
      boxShadow: "var(--rectify-shadow, 0 2px 12px rgba(0,0,0,0.05), 0 0 8px rgba(74,130,225,0.06))",
      width: "fit-content",
      maxWidth: "85%",
    },
    animation: {
      width: "32px",
      height: "32px",
      flexShrink: 0 as 0,
    },
    text: {
      fontSize: isMsTeams() ? "1rem" : "0.8rem",
      fontWeight: 500,
      color: "var(--rectify-text-secondary, #6b7a90)",
      whiteSpace: "normal" as "normal",
      fontFamily: "'Inter', sans-serif",
      letterSpacing: "0.2px",
    },
  };

  return (
    <div style={styles.container}>
      <Lottie animationData={thinkingAnimation} style={styles.animation} loop />
      <span style={styles.text}>{responseLoadingText}</span>
    </div>
  );
};
