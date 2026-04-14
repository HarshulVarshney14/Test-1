import { Button } from "@mui/material";
import React, { useState, useRef, useEffect } from "react";
import { createUseStyles } from "react-jss";
import { blacklistChars } from "../constants/customRoles";

const useStyles = createUseStyles({
  feedbackContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "flex-start" as const,
    width: "100%",
    marginTop: "10px",
    margin: "0px",
    height: "100%",
  },
  textArea: {
    width: "100%",
    padding: "10px",
    fontSize: "14px",
    borderRadius: "4px",
    border: "1px solid #787878",
    boxSizing: "border-box" as const,
    marginBottom: "10px",
    backgroundColor: "var(--rectify-bg-primary, #ffffff)",
    color: "var(--rectify-text-primary, #000000)",
    resize: "none" as const,
  },
  feedbackButton: {
    textTransform: "capitalize" as const,
  },
  btngroup: {
    display: "flex",
    justifyContent: "space-between" as const,
    width: "100%",
    margin: "10px 0px 10px 0px",
  },
});

interface FeedbackProps {
  aiResponse: string;
  setShowFeedbackBox: React.Dispatch<React.SetStateAction<boolean>>;
  handleFeedbackResponseCall: (userFeedback: object) => void;
}

export const Feedback = ({
  aiResponse,
  setShowFeedbackBox,
  handleFeedbackResponseCall,
}: FeedbackProps) => {
  const classes = useStyles();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only protect our own textarea from external interference
      if (document.activeElement === textarea) {
        // Prevent host app from stealing these keys
        if (e.key === "Backspace" || e.key === "Delete") {
          e.stopImmediatePropagation();
        }
        return;
      }

      // DON'T steal focus when user is typing in host input
      // Let them type naturally in the main input field
    };

    // Handle clicks inside the popup area
    const handlePopupClick = (e: MouseEvent) => {
      // Only focus if user actually clicks inside the popup
      const target = e.target as HTMLElement;
      const popupContainer = textarea.closest("[data-feedback-container]");
      if (popupContainer && popupContainer.contains(target)) {
        // Small delay to ensure click completes
        setTimeout(() => textarea.focus({ preventScroll: true }), 0);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", handlePopupClick, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("click", handlePopupClick, true);
    };
  }, []);

  const gettingUserReqs = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;

    // Check if any blacklisted character exists
    const cleanedValue = [...value]
      .filter((char) => !blacklistChars.includes(char))
      .join("");

    const trimmedInput = cleanedValue.slice(0, 300);

    setText(trimmedInput);

    if (trimmedInput.length < 10) {
      setError("Minimum 10 characters required.");
    } else if (trimmedInput.length > 300) {
      setError("Maximum limit is 300 characters.");
    } else {
      setError("");
    }
  };
  const handleFeedbackCall = () => {
    // Explicit hard block prior to API submission as a defensive guard
    const finalizedText = text.slice(0, 300).trim();

    if (finalizedText.length >= 10 && finalizedText.length <= 300) {
      let userFeedback = {
        feedbackPrompt: finalizedText,
        previousResponse: aiResponse,
      };
      handleFeedbackResponseCall(userFeedback);
      setText("");
    } else {
      setError("Please enter between 10 and 300 characters.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleFeedbackCall();
    }
  };

  return (
    <div
      className={classes.feedbackContainer}
      data-feedback-container
      style={{
        position: "relative",
        zIndex: 9999,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <textarea
        ref={textareaRef}
        id="feedback-textarea"
        placeholder="How do you want to modify the current response?"
        onChange={gettingUserReqs}
        onKeyDown={handleKeyDown}
        value={text}
        maxLength={300}
        minLength={10}
        rows={4}
        className={classes.textArea}
        style={{
          borderRadius: "12px",
          border: "1px solid rgba(74, 130, 225, 0.2)",
          padding: "12px",
          fontFamily: "'Inter', sans-serif",
          outline: "none",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)",
        }}
        onClick={(e) => {
          // Ensure focus when clicked directly
          e.currentTarget.focus({ preventScroll: true });
        }}
      />

      {error && (
        <div
          style={{
            color: "#ea4335",
            fontSize: "12px",
            marginTop: "-8px",
            marginBottom: "8px",
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          fontSize: "12px",
          color: text.length >= 300 ? "#ea4335" : "#999",
          marginTop: "-8px",
          marginBottom: "12px",
          textAlign: "right",
          width: "100%",
        }}
      >
        {text.length}/300 characters
      </div>

      <div className={classes.btngroup} style={{ gap: "8px" }}>
        <Button
          onClick={() => setShowFeedbackBox(false)}
          variant="contained"
          size="small"
          style={{
            background: "linear-gradient(135deg, #ea4335, #c5221f)",
            color: "#ffffff",
            borderRadius: "18px",
            padding: "5px 14px",
            textTransform: "none",
            fontWeight: 600,
            fontSize: "12px",
            whiteSpace: "nowrap",
            minWidth: "60px",
            boxShadow: "0 2px 6px rgba(234, 67, 53, 0.15)",
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={handleFeedbackCall}
          disabled={text.length < 10 || text.length > 300}
          style={{
            background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
            color: "#ffffff",
            borderRadius: "18px",
            padding: "5px 14px",
            textTransform: "none",
            fontWeight: 600,
            fontSize: "12px",
            whiteSpace: "nowrap",
            minWidth: "80px",
            boxShadow: "0 2px 6px rgba(74, 130, 225, 0.15)",
            opacity: text.length < 10 ? 0.6 : 1,
          }}
        >
          Regenerate
        </Button>
      </div>
    </div>
  );
};
