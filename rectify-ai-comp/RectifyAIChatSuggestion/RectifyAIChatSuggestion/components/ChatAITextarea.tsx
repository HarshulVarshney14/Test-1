import React, { useEffect, useRef, useState } from "react";
import SendIcon from "@mui/icons-material/Send";
import { isMsTeams } from "../../../../src/utils/getCurrentHost";

export const ChatAITextarea = (props: any) => {
  const self = props.self;
  const active: boolean = props.active !== false; // default true
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [inputValue, setInputValue] = useState(""); //LOCAL STATE
  const [isFocused, setIsFocused] = useState(false);
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!active) return; // don't intercept when off-screen
      if (document.activeElement === textarea) {
        if (e.key === "Backspace" || e.key === "Delete") {
          e.stopImmediatePropagation();
        }
        return;
      }
    };

    const handlePopupClick = (e: MouseEvent) => {
      if (!active) return; // don't steal focus when off-screen
      const target = e.target as HTMLElement;
      const popupContainer = textarea.closest("[data-popup-container]");
      if (popupContainer && popupContainer.contains(target)) {
        setTimeout(() => textarea.focus({ preventScroll: true }), 0);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("click", handlePopupClick, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("click", handlePopupClick, true);
    };
  }, [active]);

  const hasInput = Boolean(props.inputText?.length);
  const placeholderText = props.placeholder || "Tell us to...";

  return (
    <div
      data-popup-container
      style={{
        padding: "8px 10px 10px",
        backgroundColor: "var(--rectify-bg-primary, #fff)",
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (props.onSubmit) {
            props.onSubmit();
          } else {
            self.enterBtnClicked(e);
          }
        }}
        style={{
          display: "flex",
          alignItems: "center",
          background: isFocused
            ? "var(--rectify-bg-primary, #fff)"
            : "var(--rectify-bg-secondary, #f4f7fd)",
          border: isFocused
            ? "1.5px solid #4a82e1"
            : "1.5px solid rgba(74,130,225,0.22)",
          borderRadius: "24px",
          padding: "4px 6px 4px 14px",
          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
          boxShadow: isFocused ? "0 0 0 3px rgba(74,130,225,0.10)" : "none",
          gap: "4px",
        }}
      >
        <textarea
          id="suggestion_input_textfield"
          ref={textareaRef}
          placeholder={placeholderText}
          onKeyDown={(e) => {
            // Prevent host app from eating Backspace/Delete at React event level
            if (e.key === "Backspace" || e.key === "Delete") {
              e.stopPropagation();
              (e.nativeEvent as any).stopImmediatePropagation?.();
            }
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (props.onSubmit) {
                props.onSubmit();
              } else {
                self.enterBtnClicked(e);
              }
            } else {
              self.handleKeyDown(e);
            }
          }}
          onKeyUp={self.handleKeyUp}
          value={inputValue || props.inputText} //use local state
          onChange={(e) => {
            const value = e.target.value;
            setInputValue(value); // update local
            props.onInputChange?.(value); // send to parent
          }}
          maxLength={props.maxLength || 100}
          rows={1}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true });
          }}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            resize: "none",
            fontSize: isMsTeams() ? "14px" : "14px",
            color: "var(--rectify-text-primary, #2a2a2a)",
            lineHeight: "1.5",
            paddingTop: "6px",
            paddingBottom: "6px",
            fontFamily: "inherit",
          }}
        />
        <button
          type="submit"
          disabled={!hasInput}
          style={{
            border: "none",
            background: hasInput
              ? "linear-gradient(135deg, #3a6fd8, #5d96f5)"
              : "rgba(74,130,225,0.08)",
            cursor: hasInput ? "pointer" : "default",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            flexShrink: 0,
            transition: "background 0.2s ease, transform 0.15s ease",
            padding: 0,
          }}
          onMouseEnter={(e) => {
            if (hasInput) {
              (e.currentTarget as HTMLElement).style.transform = "scale(1.08)";
            }
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          }}
        >
          <SendIcon
            style={{
              fontSize: isMsTeams() ? "unset" : "1rem",
              color: hasInput ? "#fff" : "rgba(74,130,225,0.35)",
              transition: "color 0.2s ease",
            }}
          />
        </button>
      </form>
    </div>
  );
};
