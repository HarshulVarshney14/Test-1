import React, { useRef } from "react";
import withStyles from "react-jss";
import { Slide } from "@mui/material";
import RectifyAINativeStyle from "./NativeStyle";
import { withGlobalState } from "../../../src/contexts/GlobalStateContext";
import { PlatformHandler } from "@rectify-ai/rectify-ai-utilities";
import { NativeAIProps } from "./types";
import { useNativeAI } from "./hooks/useNativeAI";
import { useZIndexManager } from "./hooks/useAIHelpers";
import { NativeAIHeader } from "./components/NativeAIHeader";
import { AIResponseContainer } from "./components/AIResponseContainer";
import {SUMMARY_PROMPTS,languageConverterPrompt}from "../../../src/utils/constants";
const RectifyAINativeAIPlain: React.FC<NativeAIProps> = (props) => {
  const {
    classes,
    openChatAISummModel,
    desktopView,
    closeAIChatModel,
    globalState,
  } = props;

  // Custom Hooks
  const { state, setters, actions } = useNativeAI(props);
  useZIndexManager(!!openChatAISummModel);
  // Refs
  const textRef = useRef<HTMLParagraphElement | null>(null);

const DEFAULT_SUMMARY_MESSAGE =SUMMARY_PROMPTS.defaultPrompt + languageConverterPrompt;
  // Handlers
  const handleClose = () => {
    if (desktopView && closeAIChatModel) {
      closeAIChatModel("chatSummaryModel");
    }

    // Clear abort state if needed
    if (globalState?.setisUserManuallyAborted) {
      globalState.setisUserManuallyAborted({
        isStreaming: false,
        isAborted: false,
        responseLoadingText: "",
        abortedMessage: "",
      });
    }

    if (window.navigator.userAgent.includes("Electron")) {
      PlatformHandler.adjustSizeOfPlatform();
    }

    // Reset Z-Index for Google Chats
    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    const gChatIcon = document.querySelector(
      ".sYBKHd.ERsD7.AwnI1b",
    ) as HTMLElement | null;
    if (el) el.style.setProperty("z-index", "1", "important");
    if (gChatIcon) gChatIcon.style.setProperty("z-index", "1", "important");

    // Clear selection
    if (globalState?.setSelectedSuggestion) {
      globalState.setSelectedSuggestion(null);
    }
  };

  return (
    <>
      <Slide
        direction="left"
        in={openChatAISummModel}
        mountOnEnter
        unmountOnExit
      >
        <div
          className={classes?.aiModelArchitecture}
          id="AIChat-summary-Model"
          data-testid="chatSumm-Model"
        >
          <NativeAIHeader
            classes={classes || {}}
            desktopView={!!desktopView}
            closeChatSummaryModel={handleClose}
            // For Close button on Desktop
            handleClose={handleClose}
            globalState={globalState}
            appsDisabled={props.appsDisabled}
            endOfResponse={props.endOfResponse}
            handleAbortRequest={actions.handleAbortRequest}
            onRefresh={() => {
              const lastUserMsg = [...state.messageHistory]
                .reverse()
                .find((m) => m.role === "user");

              const promptToUse = lastUserMsg? lastUserMsg.content : DEFAULT_SUMMARY_MESSAGE;
              const labelToUse = lastUserMsg ? lastUserMsg.label : "skip";

              actions.getChatSummary(
                "updateChatSummary",
                promptToUse,
                true,
                true,
                labelToUse,
              );

              if (!lastUserMsg) {
                setters.setSelectedMode("");
              }
            }}
            onClear={actions.clearChat}
          />

          <AIResponseContainer
            classes={classes || {}}
            userQuery={props.userQuery || ""}
            isUserQuery={(props.userQuery || "").length > 2}
            thinkText={props.thinkContent?.[props.openChatId || ""] || ""}
            isThinkDropdownOpen={state.isThinkDropdownOpen}
            toggleThinkDropdown={() =>
              setters.setIsThinkDropdownOpen(!state.isThinkDropdownOpen)
            }
            endOfResponse={props.endOfResponse}
            showFeedbackBox={state.showFeedbackBox}
            setShowFeedbackBox={setters.setShowFeedbackBox}
            finalAiResponse={
              props.summaryResponse?.[props.openChatId || ""] || ""
            }
            globalState={globalState}
            handleFeedbackResponseCall={(feedback) => {
              setters.setShowFeedbackBox(!state.showFeedbackBox);
              const feedbackPrompt = (feedback as any)["feedbackPrompt"] || "";
              actions.getChatSummary(
                "updateChatSummary",
                feedbackPrompt,
                true,
                true,
                feedbackPrompt, // displayLabel — unique per user input so isSameAction works correctly
              );
            }}
            handleFeedback={props.handleFeedback}
            selectedFeedback={props.selectedFeedback}
            feedbackMap={props.feedbackMap || {}}
            appNotConnected={state.appNotConnected}
            currentErrorMess={state.currentErrorMess}
            tooltipEnable={props.tooltipEnable}
            setTooltipEnable={(enable) => {
              // Parent doesn't provide setter for tooltipEnable in props interface cleanly?
              // Original Code: props.tooltipEnable was read, state.tooltipEnable determined UI switch.
              // Actually original code had local state AND local method `handleChatIDSwitchChat`.
              // We kept logic in AIResponseContainer? No, let's pass it if needed or component handles it.
              // AIResponseContainer has the logic now.
            }}
            setCurrentErrorMess={setters.setCurrentErrorMess}
            showTextSkeleton={state.showTextSkeleton}
            errorMessage={state.errorMessage}
            summaryResponseContent={
              props.summaryResponse?.[props.openChatId || ""]
            }
            openChatId={props.openChatId || ""}
            handleChatIDSwitchChat={() => {}} // Handled in component for now? Or should move up?
            // Logic in component AIResponseContainer seems self contained for switch

            openSettingModule={props.openSettingModule}
            openPostToShareSummary={props.openPostToShareSummary}
            customSummary={actions.customSummary}
            selectedMode={state.selectedMode}
            isChatAIExtension={props.isChatAIExtension}
            responseLoadingText={props.responseLoadingText}
            messageHistory={state.messageHistory}
            textRef={textRef}
          />
        </div>
      </Slide>
    </>
  );
};

export default withGlobalState(
  withStyles(RectifyAINativeStyle)(RectifyAINativeAIPlain),
);
