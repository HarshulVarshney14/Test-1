import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { NativeAIProps, Message } from "../types";
import { usePersistence } from "./useAIHelpers";
import {
  getFromLocalStorage,
  extractErrorMessage,
} from "../../../../src/utils/common";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import { getTabId } from "../../../RectifyAIRag/RectifyAIRag/RightPaneForApps";
import {
  SUMMARY_PROMPTS,
  languageConverterPrompt,
} from "../../../../src/utils/constants";
import { enqueueSnackbar } from "notistack";
import { AIModelType } from "../../../../src/utils/aiModelsConfig";

const DEFAULT_SUMMARY_MESSAGE =
  SUMMARY_PROMPTS.defaultPrompt + languageConverterPrompt;

export const useNativeAI = (props: NativeAIProps) => {
  // State
  const [inputText, setInputText] = useState("");
  const [showTextSkeleton, setShowTextSkeleton] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [canGetSummary, setCanGetSummary] = useState(true);
  const [appNotConnected, setAppNotConnected] = useState(false);
  const [isThinkDropdownOpen, setIsThinkDropdownOpen] = useState(false);
  const [currentErrorMess, setCurrentErrorMess] = useState("");
  const [selectedMode, setSelectedMode] = useState("");
  const [showFeedbackBox, setShowFeedbackBox] = useState(false);
  const [messageHistory, setMessageHistory] = useState<Message[]>([]);

  // Refs
  const abortControllerRef = useRef<AbortController | null>(null);
  const canGetSummaryRef = useRef(true);
  const initialFetchRef = useRef<{ [key: string]: boolean }>({});
  // Tracks whether the current `summaryResponse` update came from cache restoration
  // so we don't duplicate an assistant message that already exists in loaded history.
  const restoredFromCacheRef = useRef(false);
  const lastUsedAiModelRef = useRef<string | null>(null);

  // Persistence Hook
  const {
    saveResponse,
    loadResponse,
    saveMode,
    loadMode,
    saveAbortedState,
    clearResponse,
    saveHistory,
    loadHistory,
  } = usePersistence(props.openChatId || "");

  // Helpers
  const userToken = () => getFromLocalStorage("phoenixLoginToken");
  const checkIfExtension = () => {
    return window.location.host !== process.env.REACT_APP_DOMAIN;
  };

  const getAiModel = () => {
    return getFromLocalStorage("selected_modelType");
  };

  const getCurrentApp = () => {
    const {
      REACT_APP_ROCKETCHAT_HOST,
      REACT_APP_SLACK_HOST,
      REACT_APP_WHATSAPP_HOST,
      REACT_APP_GCHAT_HOST,
      REACT_APP_MS_TEAMS_HOST,
    } = process.env;

    switch (window.location.host) {
      case REACT_APP_ROCKETCHAT_HOST:
        return "rocketChat";
      case REACT_APP_SLACK_HOST:
        return "slack";
      case REACT_APP_WHATSAPP_HOST:
        return "whatsApp";
      case REACT_APP_GCHAT_HOST:
        return "googleChat";
      case REACT_APP_MS_TEAMS_HOST:
        return "teams";
      default:
        return "";
    }
  };
  useEffect(() => {
    const currentApp = getCurrentApp();

    if (!currentApp) return;

    const isConnected = props.connectedApps?.includes(currentApp);

    setAppNotConnected(!isConnected);
  }, [props.connectedApps]);
  // API Call
  const getChatSummary = useCallback(
    async (
      updateSearch: string,
      userRes: string,
      storeDataInDB: boolean,
      bypassCache: boolean = false,
      displayLabel?: string,
    ) => {
      // Reset global aborted state if possible
      if (
        getCurrentApp() == "whatsApp" &&
        localStorage.getItem("userstate") == "NotEnabled"
      ) {
        return;
      }
      if (props.globalState?.setisUserManuallyAborted) {
        props.globalState.setisUserManuallyAborted({
          isStreaming: true,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      }

      const { conversationDetails, openChatId, setAIModelResp, teamsId } =
        props;

      if (canGetSummaryRef.current) {
        saveAbortedState(false);
        setAIModelResp("", openChatId || "");
        clearResponse();

        setShowTextSkeleton(true);
        canGetSummaryRef.current = false;
        setCanGetSummary(false);
        setAppNotConnected(false);
        setErrorMessage("");
        setShowFeedbackBox(false);

        // Reset feedback
        props.clearFeedback();
        props.clearMessageId();
        props.setMessageId();
        props.setDisabledApps(true);

        const tabId = getTabId();
        const url = `${process.env.REACT_APP_SERVER}/api7/${updateSearch}`;
        let changeModelType =
          props.globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;

        // The persona GGUF adapter is ONLY for the ✏️ PersonalizedPencil feature.
        // All NativeAI panel features (summary, reply, idea, todo, meeting)
        // must use a cloud model even when personalized_AI is selected —
        // the 3B adapter cannot reliably handle these structured tasks.
        const CLOUD_ONLY_TASKS = [
          "getChatSummary",
          "updateChatSummary",
          "generateTodo",
          "createMeeting",
          "lastMessagesReply",
          "generateIdea",
          "meetingSummary",
        ];
        const isCloudOnlyTask = CLOUD_ONLY_TASKS.some((e) =>
          updateSearch.includes(e),
        );

        const activePersonaId =
          getFromLocalStorage("active_persona_id") || undefined;

        if (changeModelType === AIModelType.PERSONALIZED_AI) {
          if (!activePersonaId || isCloudOnlyTask) {
            // Fall back to balanced thinking for cloud-only tasks or missing personas
            changeModelType = AIModelType.BALANCED_THINKING;
          }
        }
              const language = props.globalState?.translateLanguage || "English";

        let shouldBypassCache = bypassCache;
        if (
          lastUsedAiModelRef.current !== null &&
          lastUsedAiModelRef.current !== changeModelType
        ) {
          shouldBypassCache = true;
        }
        lastUsedAiModelRef.current = changeModelType;

        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        try {
          const whatsAppUserId = await getWhatsAppUserId();

          const currentHistory = [...messageHistory];
          // Check if the last user message in history is the same as the current request
          const lastUserMsg = [...currentHistory]
            .reverse()
            .find((m) => m.role === "user");
          const isSameAction =
            lastUserMsg && lastUserMsg.label === displayLabel;
          // If it's a new user interaction, add to history
          if (
            userRes &&
            userRes !== DEFAULT_SUMMARY_MESSAGE &&
            displayLabel !== "skip" &&
            !isSameAction
          ) {
            const userMsg: Message = {
              id: uuidv4(),
              role: "user",
              content: userRes.trim(),
              label: displayLabel,
            };
            currentHistory.push(userMsg);
            setMessageHistory(currentHistory);
          }

          await axios.post(
            url,
            {
              userRes: userRes.trim(),
              chatId: openChatId,
              userId: props.currentUserDetails?.phoenixUserId,
              storeDataInDB,
              isExtension: checkIfExtension(),
              domain: window.location.host,
              platform: conversationDetails ? conversationDetails.platform : "",
              isExternal: true,
              email: getFromLocalStorage("LoginEmail"),
              modelType: changeModelType,
              personaId: getFromLocalStorage("active_persona_id") || undefined,
              // G7: Pass conversation partner name for persona context hint
              conversationPartnerName:
                conversationDetails?.participants?.[0]?.displayName ||
                conversationDetails?.participants?.[0]?.name ||
                undefined,
              whatsAppUserId: whatsAppUserId,
              state: "summaryResponse",
              teamsId: teamsId,
              tabId: tabId,
              bypassCache: shouldBypassCache,
            },
            {
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${userToken()}`,
              },
              method: "GET", // Note: Original code used GET method in axios options despite axios.post wrapped? Wait, original code was axios.post(url, data, { method: 'GET' }). That's weird. axios.post implies POST. The method property in config might override or be ignored. Let's stick to axios.post but remove method: 'GET' if it's confusing, OR keep it exactly as is to be safe. Original: axios.post(..., { method: 'GET' }). This usually sends a POST.
              signal: abortControllerRef.current.signal,
            },
          );
          // Note: The response handling (stream) seems to be done via Socket or side-channel?
          // Original code didn't have a .then() that sets the response.
          // It seems the response comes via `setAIModelResp` which might be driven by socket events in parent?
          // OR - wait, looking at original code:
          /*
                 await axios.post(...)
                 .catch(...)
                 .finally(...)
              */
          // It doesn't use the response data from this call to set the summary. The summary must be coming from the socket subscription in the parent `ChatSuggestionAIModal`.
          // The `NativeAI` component receives `summaryResponse` as a prop.
        } catch (err: any) {
          if (axios.isCancel(err)) return;

          if (props.globalState?.setisUserManuallyAborted) {
            props.globalState.setisUserManuallyAborted((prev: any) => ({
              ...prev,
              isStreaming: false,
            }));
          }

          const response = err?.response;
          const status = response?.status;
          const data = response?.data;

          if (
            status === 403 &&
            data?.uiMessage
              ?.toLowerCase()
              .includes(getCurrentApp().toLowerCase())
          ) {
            setAppNotConnected(true);
          }

          const extractedErrorMsg =
            extractErrorMessage(data) || "Something went wrong";
          setErrorMessage(extractedErrorMsg);
          enqueueSnackbar(extractedErrorMsg, {
            variant: "error",
            autoHideDuration: 1000,
          });
        } finally {
          props.setDisabledApps(false);
          canGetSummaryRef.current = true;
          setCanGetSummary(true);
          setShowTextSkeleton(false);
        }
      } else {
        console.warn("already in call");
      }
    },
    [
      canGetSummary,
      props.globalState,
      props.conversationDetails,
      props.openChatId,
      props.setAIModelResp,
      props.teamsId,
      props.clearFeedback,
      props.clearMessageId,
      props.setMessageId,
      props.setDisabledApps,
      props.currentUserDetails,
      messageHistory,
      clearResponse,
    ],
  );
  const handleAbortRequest = useCallback(() => {
    setShowTextSkeleton(false);
    if (props.globalState?.setisUserManuallyAborted) {
      props.globalState.setisUserManuallyAborted({
        isStreaming: false,
        isAborted: true,
        responseLoadingText: "",
        abortedMessage: "",
      });
      saveAbortedState(true);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    props.setDisabledApps(false);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();
  }, [props]);

  const clearChat = useCallback(() => {
    setMessageHistory([]);
    clearResponse();
    if (props.openChatId) {
      props.setAIModelResp("", props.openChatId);
    }
  }, [clearResponse, props.openChatId, props.setAIModelResp]);

  const customSummary = useCallback(
    (side: string) => {
      if (!showTextSkeleton) {
        const { sentiment, shorter, descriptive, defaultPrompt } =
          SUMMARY_PROMPTS;

        // Telemetry
        if (props.telemetryCall) {
          props.telemetryCall({
            type: "track_event",
            eventName: "button_click",
            category: "User Interaction",
            label: `Requested ${side} summary`,
            email: getFromLocalStorage("LoginEmail"),
          });
        }

        props.setUserAIQuery("");
        props.setAIModelResp("", props.openChatId || "");
        clearResponse();

        let prompt = "";
        let displayLabel = "";
        switch (side) {
          case "sentiment":
            prompt = sentiment;
            displayLabel = "What's the mood?";
            break;
          case "shorter summary":
            prompt = shorter;
            displayLabel = "Make it shorter";
            break;
          case "longer summary":
            prompt = descriptive;
            displayLabel = "Give more detail";
            break;
          default:
            prompt = defaultPrompt;
            displayLabel = side;
            break;
        }
        const promptWithMessage = prompt.trim();
        getChatSummary(
          "updateChatSummary",
          promptWithMessage,
          false,
          true, // bypassCache: always bypass cache on summary update
          displayLabel,
        );

        setSelectedMode(side);
        saveMode(side);
      }
    },
    [showTextSkeleton, props, getChatSummary, clearResponse, saveMode],
  );

  // CLEAR CACHE ON CHAT SWITCH
  // When changing chats, immediately wipe the UI history so old summaries don't bleed into new chats.
  useEffect(() => {
    setMessageHistory([]);
    if (props.openChatId) {
      props.setAIModelResp("", props.openChatId);
    }
    setErrorMessage("");
  }, [props.openChatId]);

  // Effects
  useEffect(() => {
    // Initial Load / Persistence Check
    if (props.openChatAISummModel && props.openChatId) {
      const savedMode = loadMode();
      setSelectedMode(savedMode);

      const savedResponse = loadResponse();
      const currentResponse = props.summaryResponse?.[props.openChatId || ""];

      const savedHistory = loadHistory();
      if (savedHistory.length > 0 && messageHistory.length === 0) {
        // History is being restored from cache — flag it so the
        // response-saving effect doesn't duplicate the last assistant message.
        restoredFromCacheRef.current = true;
        setMessageHistory(savedHistory);
      }

      // Only restore savedResponse if we don't already have history
      // (history already contains the full conversation including assistant messages)
      if (savedResponse && !currentResponse && savedHistory.length === 0) {
        // If we have a saved response but nothing in props and no history, set it
        props.setAIModelResp(savedResponse, props.openChatId);
      } else if (
        !currentResponse &&
        savedHistory.length === 0 &&
        !props.globalState?.isUserManuallyAborted.isStreaming &&
        !initialFetchRef.current[props.openChatId]
      ) {
        // Trigger fetch if nothing there, no history, and we haven't already triggered it
        initialFetchRef.current[props.openChatId] = true;
        getChatSummary("getChatSummary", DEFAULT_SUMMARY_MESSAGE, true, true); // bypassCache: true
      }
    }
  }, [
    props.openChatAISummModel,
    props.openChatId,
    loadMode,
    loadResponse,
    // getChatSummary removed from here to prevent loops,
    // it's enough to trigger it once when the modal opens or chatId changes.
  ]);

  // Save response when it updates (streaming chunks)
  useEffect(() => {
    const currentResponse = props.summaryResponse?.[props.openChatId || ""];
    if (!currentResponse) return;

    // If history was just restored from cache, the assistant message is already
    // present in `messageHistory`. Don't create a duplicate.
    if (restoredFromCacheRef.current) {
      restoredFromCacheRef.current = false;
      return;
    }

    saveResponse(currentResponse);

    // Update (or append) the latest assistant message in history
    setMessageHistory((prev) => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg && lastMsg.role === "assistant") {
        // Update existing assistant message (streaming chunk)
        if (lastMsg.content === currentResponse) return prev; // no-op if identical
        const updatedHistory = [...prev];
        updatedHistory[updatedHistory.length - 1] = {
          ...lastMsg,
          content: currentResponse,
        };
        return updatedHistory;
      } else {
        // Append new assistant message
        return [
          ...prev,
          {
            id: uuidv4(),
            role: "assistant",
            content: currentResponse,
          } as Message,
        ];
      }
    });
  }, [props.summaryResponse, props.openChatId, saveResponse]);

  // Save history whenever it changes
  useEffect(() => {
    if (messageHistory.length > 0) {
      saveHistory(messageHistory);
    }
  }, [messageHistory, saveHistory]);

  return {
    state: {
      inputText,
      showTextSkeleton,
      errorMessage,
      canGetSummary,
      appNotConnected,
      isThinkDropdownOpen,
      currentErrorMess,
      selectedMode,
      showFeedbackBox,
      messageHistory,
    },
    setters: {
      setInputText,
      setShowTextSkeleton,
      setErrorMessage,
      setIsThinkDropdownOpen,
      setCurrentErrorMess,
      setSelectedMode,
      setShowFeedbackBox,
      setMessageHistory,
    },
    actions: {
      getChatSummary,
      handleAbortRequest,
      customSummary,
      clearChat,
    },
  };
};
