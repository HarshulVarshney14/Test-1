import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  Button,
  Tooltip,
  Switch,
  IconButton,
} from "@mui/material";
import ReactMarkdown, { Components } from "react-markdown";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import { Feedback } from "@rectify-ai/components-rectify-ai-rag/RectifyAIRag/Feedback";
import { Classes } from "jss";
import { GlobalState, Message } from "../types";
import { ThinkingAnimation } from "./ThinkingAnimation";
import {
  handleCopyEvent,
  handleKeyDownCopy,
} from "../../../RectifyAIRag/RectifyAIRag/RightPaneForApps";
import { useSnackbar } from "notistack";
import { handleChatIDEnableWithSwitch } from "../../../RectifyAIRag/RectifyAIRag/RightPaneForApps";
import {
  REACT_APP_WHATSAPP_HOST,
  setBubbleAndTooltip,
} from "../../../../src/index";
import { saveToLocalStorage, isRTLText } from "../../../../src/utils/common";
import {
  userEnabledText,
  userNotenabledText,
} from "../../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/constant";
import { useClipboard } from "../hooks/useAIHelpers";
import { RectifyAINote } from "../../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/components/RectifyAINote";
// @ts-ignore: ignore missing type declarations for image imports
const ractify_logo = require("../../../../src/assets/icon48.png").default;
const userUrl: string = new URL(window.location.href).hostname;

interface AIResponseContainerProps {
  messageHistory: Message[];
  classes: Classes;
  userQuery: string;
  isUserQuery: boolean;
  thinkText: string;
  isThinkDropdownOpen: boolean;
  toggleThinkDropdown: () => void;
  endOfResponse: boolean;
  showFeedbackBox: boolean;
  setShowFeedbackBox: (show: boolean) => void;
  finalAiResponse: string;
  globalState?: GlobalState;
  handleFeedbackResponseCall: (userFeedback: object) => void;
  handleFeedback: (rating: number, messageKey: string) => void;
  selectedFeedback: number | null;
  feedbackMap?: Record<
    string,
    { feedbackId: string | null; rating: number | null }
  >;

  // State from parent
  appNotConnected: boolean;
  currentErrorMess: string;
  tooltipEnable: boolean;
  setTooltipEnable: (enable: boolean) => void;
  setCurrentErrorMess: (msg: string) => void;
  showTextSkeleton: boolean;
  errorMessage: string;
  summaryResponseContent?: string;
  openChatId: string;

  // Actions
  handleChatIDSwitchChat: () => void;
  openSettingModule?: (index: number) => void;
  openPostToShareSummary: (openChatId: string) => void;
  customSummary: (side: string) => void;
  selectedMode: string;
  isChatAIExtension?: boolean;
  responseLoadingText: string;

  // Ref
  textRef: React.RefObject<HTMLParagraphElement | null>;
}

export const AIResponseContainer: React.FC<AIResponseContainerProps> = ({
  classes,
  userQuery,
  isUserQuery,
  thinkText,
  isThinkDropdownOpen,
  toggleThinkDropdown,
  endOfResponse,
  showFeedbackBox,
  setShowFeedbackBox,
  finalAiResponse,
  globalState,
  handleFeedbackResponseCall,
  handleFeedback,
  selectedFeedback,
  feedbackMap = {},
  appNotConnected,
  currentErrorMess,
  tooltipEnable,
  setTooltipEnable,
  setCurrentErrorMess,
  showTextSkeleton,
  errorMessage,
  summaryResponseContent,
  openChatId,
  messageHistory,
  handleChatIDSwitchChat,
  openSettingModule,
  openPostToShareSummary,
  customSummary,
  selectedMode,
  isChatAIExtension,
  responseLoadingText,
  textRef,
}) => {
  const [expandedMessages, setExpandedMessages] = useState<number[]>([]);
  const { copyToClipboard } = useClipboard();
  const [lastCopiedIndex, setLastCopiedIndex] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  /**
   * Stable key for a message at a given index.
   * Using the index as key is fine here because messageHistory is append-only.
   * If the message has an id field use that; otherwise fall back to index.
   */
  const getMessageKey = (index: number): string => {
    const msg = messageHistory[index] as any;
    return msg?.id ? String(msg.id) : `msg-${index}`;
  };

  /** Get the current rating for a given message (from feedbackMap). */
  const getRating = (index: number): number | null => {
    const key = getMessageKey(index);
    if (feedbackMap[key] !== undefined) return feedbackMap[key].rating;
    return null;
  };

  const toggleExpand = (index: number) => {
    setExpandedMessages((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  // Immediately expand a new assistant message as soon as it appears (covers streaming)
  useEffect(() => {
    if (messageHistory.length > 0) {
      const lastIndex = messageHistory.length - 1;
      if (messageHistory[lastIndex].role === "assistant") {
        setExpandedMessages((prev) =>
          prev.includes(lastIndex) ? prev : [...prev, lastIndex],
        );
      }
    }
  }, [messageHistory.length]);

  // When streaming finishes, collapse all OLD messages — keep only latest expanded
  useEffect(() => {
    if (!endOfResponse) return;
    if (messageHistory.length > 0) {
      const lastIndex = messageHistory.length - 1;
      if (messageHistory[lastIndex].role === "assistant") {
        setExpandedMessages([lastIndex]);
      }
    }
  }, [endOfResponse]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollRef = useRef<HTMLDivElement>(null);
  const isAutoScrollEnabled = useRef(true);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    isAutoScrollEnabled.current = scrollHeight - scrollTop - clientHeight < 50;
  };

  // Auto-scroll to bottom when history changes
  useEffect(() => {
    if (scrollRef.current && isAutoScrollEnabled.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messageHistory, showTextSkeleton, thinkText, isThinkDropdownOpen]);

  const shouldShowSkeleton = () => {
    const isStreaming = Boolean(
      globalState?.isUserManuallyAborted?.isStreaming,
    );
    const isAborted = Boolean(globalState?.isUserManuallyAborted?.isAborted);
    if (isAborted) return false;

    // show skeleton only if response is empty
    const isResponseEmpty =
      !summaryResponseContent || summaryResponseContent.length === 0;

    if (showTextSkeleton && isResponseEmpty) return true;
    if (isStreaming && !endOfResponse && isResponseEmpty) return true;

    const lastMsg =
      messageHistory.length > 0
        ? messageHistory[messageHistory.length - 1]
        : null;
    if (lastMsg?.role === "user" && !endOfResponse && isResponseEmpty)
      return true;

    return false;
  };
  const handleSwitch = async () => {
    const newState = !tooltipEnable;
    setTooltipEnable(newState);

    if (newState) {
      setTimeout(() => {
        setCurrentErrorMess("");
      }, 1000);
      saveToLocalStorage("userstate", "Enabled");
    }

    const result = await handleChatIDEnableWithSwitch();

    if (result) {
      enqueueSnackbar(newState ? userEnabledText : userNotenabledText, {
        variant: newState ? "success" : "warning",
        autoHideDuration: 3000,
      });
    } else {
      enqueueSnackbar("Operation failed", {
        variant: "error",
      });
    }

    setBubbleAndTooltip({
      type: newState ? "success" : "warning",
      text: newState ? "All set!" : "Not enabled!",
    });
    window.dispatchEvent(new Event("userstate-changed"));
  };

  useEffect(() => {
    const state = localStorage.getItem("userstate");

    if (userUrl === REACT_APP_WHATSAPP_HOST) {
      setCurrentErrorMess(
        state === "Enabled"
          ? ""
          : "Enable the extension to start processing messages from now",
      );
    }
  }, [openChatId]);
  const mdComponents: Components = {
    h1: ({ children, ...props }: any) => (
      <h1 style={{ fontSize: 18 }} {...props}>
        {children}
      </h1>
    ),
    li: ({ children, ...props }: any) => <li {...props}>{children}</li>,
  };
  return (
    <div className={classes.responseContainerChatTop}>
      {/* Thought Process toggle — above the scrollable area */}
      <div style={{ flexShrink: 0 }}>
        {thinkText && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 10px",
            }}
          >
            <Tooltip
              title="View thought process"
              placement="bottom-start"
              arrow
            >
              <div
                onClick={toggleThinkDropdown}
                className={classes.thinkToggle}
                style={{ marginBottom: 0, opacity: 0.8 }}
              >
                <IconButton
                  size="small"
                  style={{
                    marginRight: 4,
                    color: "var(--rectify-text-link, #4a82e1)",
                  }}
                >
                  <ExpandMoreIcon
                    className={classes.iconPivot}
                    style={{
                      transform: isThinkDropdownOpen
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                      fontSize: "1.2rem",
                    }}
                  />
                </IconButton>
                <span
                  style={{
                    whiteSpace: "nowrap",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  }}
                >
                  Thought Process
                </span>
              </div>
            </Tooltip>
          </div>
        )}
        {thinkText && isThinkDropdownOpen && (
          <div
            className={classes.thinkDropdownContent}
            data-testid="think-dropdown-content"
            style={{
              userSelect: "text",
              whiteSpace: "pre-wrap",
              maxHeight: "30vh",
              overflowY: "auto",
              padding: "12px 14px",
              background: "var(--rectify-bg-secondary, #f9fafb)",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
              fontSize: "0.85rem",
              color: "var(--rectify-text-secondary, #4b5563)",
            }}
            contentEditable={true}
            tabIndex={0}
            onKeyDown={handleKeyDownCopy}
            onCopy={handleCopyEvent}
          >
            <ReactMarkdown>{thinkText}</ReactMarkdown>
          </div>
        )}
      </div>

      {/* ERROR STATE: App not connected */}
      {appNotConnected ? (
        <div className={classes.errorMsgNativeAi}>
          <ErrorOutlineIcon
            style={{
              margin: "auto",
              display: "block",
              color: "var(--rectify-text-link, #4a82e1)",
            }}
            fontSize="large"
          />
          <div className={classes.connectServerErr}>{"App not connected"}</div>
          <Button
            onClick={() => openSettingModule?.(2)}
            variant="contained"
            color="primary"
            size="small"
            className={classes.errorRetryBtn}
            style={{ textTransform: "capitalize" }}
          >
            Connect
          </Button>
        </div>
      ) : (
        <>
          {/* ERROR MESSAGE STATE */}
          {currentErrorMess.length > 2 ? (
            <div className={classes.errorMsgNativeAi}>
              <div className={classes.noMeetingText}>
                {currentErrorMess}
                <Tooltip
                  title={
                    tooltipEnable ? "Feature is enabled" : "Feature is disabled"
                  }
                >
                  <Switch onChange={handleSwitch} />
                </Tooltip>
              </div>
            </div>
          ) : (
            // SCROLLABLE CHAT THREAD — individual cards per message
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              style={{
                overflowY: "auto",
                padding: "6px 10px",
                display: "flex",
                flexDirection: "column",
                overflowX: "hidden",
                flex: 1,
                minHeight: 0,
              }}
              className={classes.scrollArea}
            >
              {messageHistory.map((msg, index) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: isUser ? "flex-end" : "flex-start",
                      marginBottom: "12px",
                    }}
                  >
                    {isUser ? (
                      /* USER MESSAGE — right-aligned bubble, show label not raw prompt */
                      <div
                        className={classes.userQueryTextMain}
                        style={{
                          maxWidth: "85%",
                          userSelect: "text",
                        }}
                      >
                        <span className={classes.userQueryText}>
                          {(msg as any).label || msg.content}
                        </span>
                      </div>
                    ) : (
                      /* AI RESPONSE — individual card + action buttons outside */
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {/* Individual response card */}
                        <div style={{ position: "relative" }}>
                          <Card
                            className={classes.responseContainerChat}
                            data-testid="chatSummaryResponse"
                            elevation={0}
                            style={{
                              flex: "none",
                              marginTop: 0,
                            }}
                            dir={isRTLText(msg.content) ? "rtl" : "ltr"}
                          >
                            <CardContent
                              style={{
                                padding: "16px 18px",
                                paddingBottom: "10px",
                              }}
                            >
                              <div
                                className={classes.aiMessageresponse}
                                style={{
                                  userSelect: "text",
                                  whiteSpace: "pre-wrap",
                                  lineHeight: "1.6",
                                  fontSize: "13px",
                                  background: "transparent",
                                  width: "100%",
                                  maxHeight: expandedMessages.includes(index)
                                    ? "none"
                                    : "120px",
                                  overflow: expandedMessages.includes(index)
                                    ? "visible"
                                    : "hidden",
                                  position: "relative",
                                }}
                                tabIndex={0}
                                onKeyDown={handleKeyDownCopy}
                                onCopy={handleCopyEvent}
                              >
                                <ReactMarkdown components={mdComponents}>
                                  {msg.content}
                                </ReactMarkdown>
                                {!expandedMessages.includes(index) &&
                                  msg.content.length > 250 && (
                                    <div
                                      style={{
                                        position: "absolute",
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: "40px",
                                        background:
                                          "linear-gradient(transparent, var(--rectify-bg-primary, #ffffff))",
                                        pointerEvents: "none",
                                      }}
                                    />
                                  )}
                              </div>
                            </CardContent>
                          </Card>

                          {/* Expand/Collapse — at the bottom-left mouth of the bubble */}
                          {msg.content.length > 250 && (
                            <Button
                              size="small"
                              onClick={() => toggleExpand(index)}
                              startIcon={
                                expandedMessages.includes(index) ? (
                                  <ExpandLessIcon
                                    style={{ fontSize: "14px" }}
                                  />
                                ) : (
                                  <ExpandMoreIcon
                                    style={{ fontSize: "14px" }}
                                  />
                                )
                              }
                              style={{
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
                                background:
                                  "var(--rectify-bg-secondary, #edf2fb)",
                                borderRadius: "10px",
                                lineHeight: 1.4,
                              }}
                            >
                              {expandedMessages.includes(index)
                                ? "Collapse"
                                : "Expand"}
                            </Button>
                          )}
                        </div>

                        {/* Action icons — LEFT aligned, below the card */}
                        <div
                          style={{
                            display: "flex",
                            gap: "4px",
                            alignItems: "center",
                            marginTop: "10px",
                            padding: "0 4px",
                          }}
                        >
                          <Tooltip title="Edit & Regenerate" arrow>
                            <div
                              className={`${classes.premiumIconWrapper} ${classes.iconRotate}`}
                              onClick={() => setEditingIndex(index)}
                            >
                              <EditOutlinedIcon />
                            </div>
                          </Tooltip>

                          {/* No history state: only show when not loading */}
                          {messageHistory.length === 0 &&
                            !showTextSkeleton &&
                            !shouldShowSkeleton() &&
                            !globalState?.isUserManuallyAborted
                              ?.isStreaming && (
                              <div className={classes.noMeetingText}>
                                {errorMessage ||
                                  "No chat history found. Try regenerating the response"}
                              </div>
                            )}
                          <Tooltip title="Good response" arrow>
                            <div
                              className={`${classes.premiumIconWrapper} ${classes.iconWiggle}`}
                              onClick={() =>
                                handleFeedback(1, getMessageKey(index))
                              }
                              style={{
                                background:
                                  getRating(index) === 1
                                    ? "rgba(46,182,125,0.15)"
                                    : undefined,
                                color:
                                  getRating(index) === 1
                                    ? "#2eb67d"
                                    : undefined,
                              }}
                            >
                              {getRating(index) === 1 ? (
                                <ThumbUpIcon />
                              ) : (
                                <ThumbUpOutlinedIcon />
                              )}
                            </div>
                          </Tooltip>

                          <Tooltip title="Bad response" arrow>
                            <div
                              className={`${classes.premiumIconWrapper} ${classes.iconWiggle}`}
                              onClick={() =>
                                handleFeedback(-1, getMessageKey(index))
                              }
                              style={{
                                background:
                                  getRating(index) === -1
                                    ? "rgba(234,67,53,0.15)"
                                    : undefined,
                                color:
                                  getRating(index) === -1
                                    ? "#ea4335"
                                    : undefined,
                              }}
                            >
                              {getRating(index) === -1 ? (
                                <ThumbDownIcon />
                              ) : (
                                <ThumbDownOutlinedIcon />
                              )}
                            </div>
                          </Tooltip>

                          <Tooltip
                            title={
                              lastCopiedIndex === index
                                ? "Copied!"
                                : "Copy response"
                            }
                            arrow
                          >
                            <div
                              className={classes.premiumIconWrapper}
                              onClick={() => {
                                copyToClipboard(msg.content);
                                setLastCopiedIndex(index);
                                setTimeout(
                                  () => setLastCopiedIndex(null),
                                  2000,
                                );
                              }}
                            >
                              {lastCopiedIndex === index ? (
                                <CheckIcon />
                              ) : (
                                <ContentCopyIcon />
                              )}
                            </div>
                          </Tooltip>
                        </div>

                        {/* Feedback/Edit area — also outside the card */}
                        {editingIndex === index && (
                          <div style={{ marginTop: "8px", width: "100%" }}>
                            <Feedback
                              aiResponse={msg.content}
                              setShowFeedbackBox={() => setEditingIndex(null)}
                              handleFeedbackResponseCall={(f) => {
                                handleFeedbackResponseCall(f);
                                setEditingIndex(null);
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Skeleton Loader */}
              {shouldShowSkeleton() && (
                <div className={classes.chatSkeleton}>
                  <ThinkingAnimation
                    globalState={globalState}
                    responseLoadingText={responseLoadingText}
                  />
                </div>
              )}

              {messageHistory.length === 0 &&
                !showTextSkeleton &&
                !shouldShowSkeleton() && (
                  <div className={classes.noMeetingText}>
                    {errorMessage ||
                      "No chat history found. Try regenerating the response"}
                  </div>
                )}
            </div>
          )}
        </>
      )}

      {/* BUTTONS — outside the Card */}
      {!appNotConnected &&
        !(currentErrorMess.length > 2) &&
        !showFeedbackBox &&
        !globalState?.isUserManuallyAborted?.isStreaming && (
          <div
            style={{
              flexShrink: 0,
              padding: "10px 4px 0px",
            }}
          >
            <div className={classes.customDataBtn}>
              <Button
                onClick={() => customSummary("sentiment")}
                variant="contained"
                className={`${classes.premiumBtn} ${
                  selectedMode === "sentiment" ? classes.premiumBtnActive : ""
                }`}
              >
                Mood
              </Button>
              <Button
                onClick={() => customSummary("shorter summary")}
                variant="contained"
                className={`${classes.premiumBtn} ${
                  selectedMode === "shorter summary"
                    ? classes.premiumBtnActive
                    : ""
                }`}
              >
                Shorter
              </Button>
              <Button
                onClick={() => customSummary("longer summary")}
                variant="contained"
                className={`${classes.premiumBtn} ${
                  selectedMode === "longer summary"
                    ? classes.premiumBtnActive
                    : ""
                }`}
              >
                Longer
              </Button>
            </div>
          </div>
        )}

      {/* NOTE — below buttons, separated by divider */}
      <div
        style={{
          flexShrink: 0,
          borderTop: "1px solid rgba(74,130,225,0.08)",
          marginTop: "6px",
        }}
      >
        <RectifyAINote />
      </div>
    </div>
  );
};
