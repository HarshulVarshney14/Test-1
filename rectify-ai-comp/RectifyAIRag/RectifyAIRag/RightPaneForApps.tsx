import axios from "axios";
import React, { useEffect, useState, useRef, useMemo } from "react";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Collapse from "@mui/material/Collapse";
import CancelIcon from "@mui/icons-material/Cancel";
import optionForRoles from "./roles.json";
import moreIdeas from "./moreIdeas.json";
import ChatGptStyle from "./RightPaneStyles";
import withStyles from "react-jss";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EventIcon from "@mui/icons-material/Event";
import { icons } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/icons";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CryptoJS from "crypto-js"; // If using modules
import { setBubbleAndTooltip } from "../../../src/index";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import { Feedback } from "./Feedback";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import { images } from "../../RectifyAISettings/RectifyAISettings/assets/assets";
import { RectifyAINote } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/components/RectifyAINote";
import { EmptyState } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/components/EmptyState";
import { dateFormater } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/chatUtils";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Divider,
  MenuItem,
  Select,
  Slide,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import ReactMarkdown from "react-markdown";
import Lottie from "lottie-react";
import thinkingAnimation from "./assets/loadingAnimation.json";
import { GlobalStyles } from "@mui/material";
import { getLastTenMessages } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/chatUtils";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import CheckIcon from "@mui/icons-material/Check";
import InputLabel from "@mui/material/InputLabel";
import CustomRolePage from "../pages/CustomRolePage";
import * as API from "../../api/customRole";
import DialogsContext from "../components/DialogsContext";
import DeleteIcon from "@mui/icons-material/Delete";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import { parseMeetingsFromRegex } from "./utils/meetingUtils";
import { useSnackbar } from "notistack";
import { ClearConversationDialog } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/components/Clearconversationdialog";
import CalendarButton from "./components/CalendarButton";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { withGlobalState } from "../../../src/contexts/GlobalStateContext";
import {
  userEnabledText,
  userNotenabledText,
} from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/constant";
import AIPickerGlobal from "../../../src/components/AIPickerGlobal";
import {
  saveToLocalStorage,
  getFromLocalStorage,
  removeFromLocalStorage,
  extractErrorMessage,
  saveToLocalStorageEncrypted,
  getFromLocalStorageEncrypted,
  isRTLText,
} from "../../../src/utils/common";
import { isMsTeams } from "../../../src/utils/getCurrentHost";
import { AIModelType } from "../../../src/utils/aiModelsConfig";

const userUrl: string = new URL(window.location.href).hostname;
const DEFAULT_IDEA_OPTION = "choose an idea";
const globalStyles = (
  <GlobalStyles
    styles={{
      "::-webkit-selection": {
        backgroundColor: "rgb(66, 81, 167)",
        color: "white",
      },
      "::-moz-selection": {
        backgroundColor: "rgb(66, 81, 167)",
        color: "white",
      },
      "::selection": {
        backgroundColor: "rgb(66, 81, 167)",
        color: "white",
      },
      ".MuiSelect-outlined svg": {
        color: "white",
      },
    }}
  />
);

// utils/clipboardHandlers.ts

export const handleKeyDownCopy = (e: React.KeyboardEvent<HTMLDivElement>) => {
  if (REACT_APP_WHATSAPP_HOST === userUrl) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
      e.preventDefault();
      const selection = window.getSelection();
      const selectedText = selection ? selection.toString().trim() : "";

      if (selectedText) {
        navigator.clipboard.writeText(selectedText);
      }
    }
  }
};
export function getTabId() {
  let tabId = sessionStorage.getItem("AI_TAB_ID");

  if (!tabId) {
    tabId = crypto.randomUUID();
    sessionStorage.setItem("AI_TAB_ID", tabId);
  }

  return tabId;
}

export const handleCopyEvent = (e: React.ClipboardEvent<HTMLDivElement>) => {
  if (REACT_APP_WHATSAPP_HOST === userUrl) {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) {
      e.clipboardData.setData("text/plain", selection.toString());
      e.preventDefault();
    }
  }
};
export function updateUserState(value: string) {
  saveToLocalStorage("userstate", value);
  // Dispatch custom event for same-tab communication
  window.dispatchEvent(new Event("userstate-changed"));
}

export const handleChatIDEnableWithSwitch = async () => {
  let updatedList: any = [];
  let oldpreferences: any = [];

  try {
    // Fetch preferences
    const res = await fetch(
      `${process.env.REACT_APP_SERVER}/api9/whatsapp/getpreferences`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getFromLocalStorage("phoenixLoginToken")}`,
        },
        body: JSON.stringify({
          userId: await getWhatsAppUserId(),
        }),
      },
    );

    const response = await res.json();
    oldpreferences = response.preferences;

    let chatKey: string = process.env.REACT_APP_CHATID_ENC_KEY || "lalitech";
    let chatId = getFromLocalStorage("userChatId");

    if (chatId) {
      const storedEncryptedJID = CryptoJS.AES.decrypt(chatId, chatKey);
      const decryptedJID = storedEncryptedJID.toString(CryptoJS.enc.Utf8);

      if (
        oldpreferences &&
        oldpreferences.length > 0 &&
        oldpreferences.includes(decryptedJID)
      ) {
        updatedList = oldpreferences.filter(
          (id: string) => id !== decryptedJID,
        );
      } else {
        updatedList = [...oldpreferences, decryptedJID];
      }
      if (decryptedJID) {
        // Sync preferences with updated list
        const response = await fetch(
          `${process.env.REACT_APP_SERVER}/api9/whatsapp/syncpreferences`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${getFromLocalStorage(
                "phoenixLoginToken",
              )}`,
            },
            body: JSON.stringify({
              userId: await getWhatsAppUserId(),
              preferences: updatedList,
            }),
          },
        );
        const result = await response.json();
        if (result.status === 200) {
          return true;
        }
      }
    }
  } catch (err) {
    console.error("Error during the process:", err);
    return false;
  }
};
export const handlerReplySelectedMess = (message: string) => {
  const event = new CustomEvent("reply-message", {
    detail: { message },
  });
  window.dispatchEvent(event);
};

interface RightPaneForAppsProps {
  openChatId: any;
  toggleApps: (app: string) => void;
  openSettingModule: (index: number) => void;
  connectedApps: string[];
  currentUserDetails: any;
  appsAIResponse: any;
  setAppsAIResponse: (newResp: any, openChatId: string) => void;
  appsState: any;
  skeletonLoader: boolean;
  setSkeletonLoader: (value: boolean) => void;
  setDisabledApps: (value: boolean) => void;
  responseLoadingText: string;
  todoOrMeetError: string;
  appsDisabled: boolean;
  setChatBasedRoleState: (chatBasedRoleState: any) => void;
  insertResponseIntoInputField: (response: string) => void;
  chatBasedRoleState: any;
  conversationDetails?: any;
  usersState?: any[];
  thinkContent?: any;
  endOfResponse: boolean;
  selectedFeedback: number | null; // 1 | -1 | null
  feedbackId: string | null;
  messageId: string; // Unique ID for the message
  handleFeedback: (rating: number | null, messageKey?: string) => void;
  clearFeedback: () => void;
  clearMessageId: () => void;
  setMessageId: () => void;
  openChatAISummModel: boolean;
  globalState?: {
    selectedSuggestion: string | null;
    setSelectedSuggestion: (suggestion: string | null) => void;
    isUserManuallyAborted: any;
    setisUserManuallyAborted: any;
    getCleanText: (text: string) => void;
    isSuggestionModalClick: any;
    setIsSuggestionModalClick: any;
    getSelectedLanguage: () => string;
    translateLanguage: string;
    translateEnabled: boolean;
    grammarCheckEnabled: boolean;
    selectedAIModel: AIModelType;
  };
}

const {
  REACT_APP_SLACK_HOST,
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
  REACT_APP_RECTIFY_APP_PRIMIUM_PAGE,
  REACT_APP_AI_MODEL = "",
} = process.env;

// ── Shared chat message type ────────────────────────────────────────────────
interface IdeaMessage {
  id?: string;
  role: "user" | "assistant";
  content: any;
  label?: string; // friendly display label for user bubbles
}
// ─────────────────────────────────────────────────────────────────────────────

function RightPaneForApps(props: RightPaneForAppsProps) {
  const actionIconSize = useMemo(() => (isMsTeams() ? "unset" : "0.85rem"), []);
  const headingIconSize = useMemo(() => (isMsTeams() ? "unset" : "0.9rem"), []);
  const footerIconSize = useMemo(() => (isMsTeams() ? "unset" : "12px"), []);
  const { classes, globalState }: any = props;
  const [appNotConnected, setAppNotConnected] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedIdea, setSelectedIdea] = useState(moreIdeas[0].value);
  const [isThinkDropdownOpen, setIsThinkDropdownOpen] = useState(false);
  const [tooltipEnable, setTooltipEnable] = useState(false);
  const [currentErrorMess, setCurrentErrorMess] = useState("");
  const [replyMessage, setReplyMessage] = useState<string | null>(null);
  const [customRoleToEdit, setCustomRoleToEdit] = useState(null);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [customRole, setCustomRole] = useState(false);
  const [dataToFetchSuggestions, setdataToFetchSuggestions] = useState<any>();
  const lastRequestMessageRef = useRef<string | null>(null);
  const lastRequestAppRef = useRef<string | null>(null);
  const prevUserStateRef = useRef<string | null>(null);
  // selectedRole is per-chat: stored as rectify_ai_role_<chatId>
  // Only uses the saved per-chat role — never bleeds the global LTR_ROLE_TYPE into a new chat
  const [selectedRole, setSelectedRole] = useState(() => {
    const perChatRole = props.openChatId
      ? getFromLocalStorageEncrypted(`rectify_ai_role_${props.openChatId}`)
      : null;
    return (
      perChatRole || localStorage.getItem("LTR_ROLE_TYPE") || "Choose your role"
    );
  });
  const [listCustomRole, setListCustomRole] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  const [confirmMessage, setConfirmMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [copyCard, setCopyCard] = useState<number | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastUsedAiModelRef = useRef<string | null>(null);
  // ── More Ideas chat-thread state ──────────────────────────────────────────
  const [ideaMessageHistory, setIdeaMessageHistory] = useState<IdeaMessage[]>(
    [],
  );
  const [ideaExpandedMessages, setIdeaExpandedMessages] = useState<number[]>(
    [],
  );
  const [ideaEditingIndex, setIdeaEditingIndex] = useState<number | null>(null);
  const ideaScrollRef = useRef<HTMLDivElement>(null);
  const ideaAutoScrollEnabled = useRef(true);
  const handleIdeaScroll = () => {
    if (!ideaScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = ideaScrollRef.current;
    ideaAutoScrollEnabled.current =
      scrollHeight - scrollTop - clientHeight < 50;
  };

  // ── Chat-thread state for Suggested Reply ───────────────────────────────────
  const [replyMessageHistory, setReplyMessageHistory] = useState<IdeaMessage[]>(
    [],
  );
  const [replyExpandedMessages, setReplyExpandedMessages] = useState<number[]>(
    [],
  );
  const [replyEditingIndex, setReplyEditingIndex] = useState<number | null>(
    null,
  );
  const [replyLocalRatings, setReplyLocalRatings] = useState<{
    [k: number]: number;
  }>({});
  const replyScrollRef = useRef<HTMLDivElement>(null);
  const replyAutoScrollEnabled = useRef(true);
  const handleReplyScroll = () => {
    if (!replyScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = replyScrollRef.current;
    replyAutoScrollEnabled.current =
      scrollHeight - scrollTop - clientHeight < 50;
  };
  // ─────────────────────────────────────────────────────────────────────────────

  // ── Chat-thread state for Todo ───────────────────────────────────────────────
  const [todoMessageHistory, setTodoMessageHistory] = useState<IdeaMessage[]>(
    [],
  );
  const [todoExpandedMessages, setTodoExpandedMessages] = useState<number[]>(
    [],
  );
  const [todoEditingIndex, setTodoEditingIndex] = useState<number | null>(null);
  const [todoLocalRatings, setTodoLocalRatings] = useState<{
    [k: number]: number;
  }>({});
  const todoScrollRef = useRef<HTMLDivElement>(null);
  const todoAutoScrollEnabled = useRef(true);
  const handleTodoScroll = () => {
    if (!todoScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = todoScrollRef.current;
    todoAutoScrollEnabled.current =
      scrollHeight - scrollTop - clientHeight < 50;
  };
  // ─────────────────────────────────────────────────────────────────────────────

  // ── Chat-thread state for Meeting ────────────────────────────────────────────
  const [meetingMessageHistory, setMeetingMessageHistory] = useState<
    IdeaMessage[]
  >([]);
  const [meetingExpandedMessages, setMeetingExpandedMessages] = useState<
    number[]
  >([]);
  const [meetingEditingIndex, setMeetingEditingIndex] = useState<number | null>(
    null,
  );
  const [meetingLocalRatings, setMeetingLocalRatings] = useState<{
    [k: number]: number;
  }>({});
  const meetingScrollRef = useRef<HTMLDivElement>(null);
  const meetingAutoScrollEnabled = useRef(true);
  const handleMeetingScroll = () => {
    if (!meetingScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = meetingScrollRef.current;
    meetingAutoScrollEnabled.current =
      scrollHeight - scrollTop - clientHeight < 50;
  };
  // ─────────────────────────────────────────────────────────────────────────────

  // Per-message feedback map for idea responses (works for both memory-enabled and disabled)
  const [ideaFeedbackMap, setIdeaFeedbackMap] = useState<{
    [messageKey: string]: { feedbackId: string | null; rating: number | null };
  }>({});

  const isStreaming = Boolean(
    props.globalState?.isUserManuallyAborted?.isStreaming,
  );
  const [rightPaneCall, setIsrightPaneCall] = useState<boolean | null>(false);
  const isSelectedRoleDisabled =
    props.appsState.name === "reply" &&
    (!selectedRole || selectedRole.toLowerCase().includes("choose"));
  const isRegenerateDisabled =
    props.skeletonLoader ||
    (props.appsState.name === "idea" && selectedIdea === moreIdeas[0].value) ||
    isSelectedRoleDisabled;

  const waitRef = useRef(false);
  // Note: languageIs (translateLanguage) intentionally NOT passed to app features (reply, idea, todo, meeting).
  // Those features always use English. translateLanguage is only for the Language Translator feature.
  // CLEAR CACHE ON CHAT SWITCH:
  // If the user switches chats, immediately clear the UI state for all right pane apps
  // so that the previous chat's data doesn't bleed into the new chat's active pane.
  // Chat switch effect
  useEffect(() => {
    setIdeaMessageHistory([]);
    setReplyMessageHistory([]);
    setTodoMessageHistory([]);
    setMeetingMessageHistory([]);

    // Only set error message if it's currently empty
    if (!currentErrorMess) {
      const userState = getFromLocalStorage("userstate");
      if (userState === "NotEnabled") {
        setCurrentErrorMess(userNotenabledText);
      } else if (userState === "Enabled") {
        setCurrentErrorMess(userEnabledText); // optional
      }
    }
  }, [props.openChatId]);

  // Handle user state changes
  useEffect(() => {
    const handleUserStateChange = () => {
      const currentUserState = getFromLocalStorage("userstate");
      if (currentUserState !== prevUserStateRef.current) {
        prevUserStateRef.current = currentUserState;
        if (currentUserState === "NotEnabled") {
          setCurrentErrorMess(userNotenabledText);
        } else {
          setCurrentErrorMess("");
        }
      }
    };

    window.addEventListener("userstate-changed", handleUserStateChange);
    window.addEventListener("storage", handleUserStateChange);

    handleUserStateChange(); // run once on mount

    return () => {
      window.removeEventListener("userstate-changed", handleUserStateChange);
      window.removeEventListener("storage", handleUserStateChange);
    };
  }, [props.appsState]);

  // Toggle user state
  const handleChatIDSwitchMain = async () => {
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
  };
  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string }>;
      const message = customEvent.detail?.message || "";
      // Use the per-chat role, not the global LTR_ROLE_TYPE, to avoid bleeding
      // a previous chat's role into a new chat that has no role selected yet.
      const role =
        getFromLocalStorageEncrypted(`rectify_ai_role_${props.openChatId}`) ||
        localStorage.getItem("LTR_ROLE_TYPE");
      const userId = props.currentUserDetails?.phoenixUserId;
      const chatId = props.openChatId;

      if (!role || role === "Choose your role" || !userId || !chatId) {
        console.warn(
          "Missing required data or no role selected, skipping auto reply",
          {
            role,
            userId,
            chatId,
          },
        );
        return;
      }

      setReplyMessage(message);
      lastRequestMessageRef.current = message;

      setTimeout(() => {
        lastMsgReplyHandler(
          role.toLowerCase(),
          {},
          message, // ✅ pass message directly
        );
      }, 500);
    };

    window.addEventListener("reply-message", handler);
    return () => window.removeEventListener("reply-message", handler);
  }, [props.openChatId, props.currentUserDetails?.phoenixUserId]);

  useEffect(() => {
    setCopyCard(null);
    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    const el2 = document.querySelector(".WQKmIb .XT3Vq") as HTMLElement | null;
    const gChatIcon = document.querySelector(
      ".sYBKHd.ERsD7.AwnI1b",
    ) as HTMLElement | null;

    if (el && el2 && props.appsState.display) {
      el.style.setProperty(
        "z-index",
        props.appsState.display ? "-1" : "",
        "important",
      );
      el2.style.setProperty(
        "z-index",
        props.appsState.display ? "-1" : "",
        "important",
      );
    }

    if (gChatIcon && props.appsState.display) {
      gChatIcon.style.setProperty(
        "z-index",
        props.appsState.display ? "-1" : "",
        "important",
      );
    }

    if (props.appsState.display && props.appsState.name == "reply") {
      getListCustomRoles();
    }
    return () => {
      if (el) el.style.setProperty("z-index", "1", "important");
      if (el2) el2.style.setProperty("z-index", "1", "important");

      if (gChatIcon) gChatIcon.style.setProperty("z-index", "1", "important");
    };
  }, [props.appsState["name"]]);

  const handleCopy = (message: string, copyIndex: number) => {
    setCopyCard(copyIndex);

    navigator.clipboard.writeText(message);
    // setTooltipText("Copied!"); // Removed unused tooltipText
    setTimeout(() => {
      // setTooltipText("Copy to clipboard"); // Removed unused tooltipText
      setCopyCard(null);
    }, 3000);
  };
  const toggleThinkDropdown = () => {
    setIsThinkDropdownOpen((prev) => !prev);
  };

  async function getListCustomRoles() {
    try {
      const cRoleList = await API.getCustomRoles();
      let roles = cRoleList.data.data;
      setListCustomRole(roles);
      // setAllRoles([...optionForRoles, ...roles]); // Removed unused allRoles
    } catch (err) {
      console.error("Failed to load roles", err);
    }
  }

  useEffect(() => {
    checkForAppConnection();
  }, [props.connectedApps]);

  // useEffect(() => {
  //   setErrorMessage(props.todoOrMeetError);
  // }, [props.todoOrMeetError]);

  useEffect(() => {
    checkForAppConnection();
    if (!props.appsAIResponse[props.openChatId]) return;

    // Set a timeout to call the function after updates stop
    const timeout = setTimeout(() => {
      if (
        typeof props.appsAIResponse[props.openChatId] === "string" &&
        props.appsState["name"] === "reply"
      ) {
        extractHeadingAndContentFromAIRes(
          props.appsAIResponse[props.openChatId],
        );
      }
    }, 1000); // Adjust delay as needed
    return () => clearTimeout(timeout);
  }, [props.appsAIResponse, props.openChatId, props.appsState]);

  useEffect(() => {
    if (props.endOfResponse && !props.skeletonLoader) {
      if (
        typeof props.appsAIResponse[props.openChatId] === "string" &&
        !props.appsAIResponse[props.openChatId]?.trim()
      ) {
        setErrorMessage("Please select a role or regenerate.");
      }
    }
  }, [props.appsAIResponse, props.endOfResponse, props.openChatId]);

  // PERSISTENCE HELPER METHODS
  const saveAppsResponseToStorage = (
    chatId: string,
    appName: string,
    response: any,
  ) => {
    if (!chatId || !appName) return;
    try {
      const valueToSave =
        typeof response === "object" ? JSON.stringify(response) : response;
      saveToLocalStorageEncrypted(
        `rectify_ai_apps_response_${chatId}_${appName}`,
        valueToSave || "",
      );
    } catch (e) {
      console.warn("Failed to save apps response to localStorage", e);
    }
  };

  const loadAppsResponseFromStorage = (
    chatId: string,
    appName: string,
  ): any => {
    if (!chatId || !appName) return null;
    const stored = getFromLocalStorageEncrypted(
      `rectify_ai_apps_response_${chatId}_${appName}`,
    );

    if (!stored) return null;

    // Attempt to parse JSON if it looks like an array/object
    if (stored.trim().startsWith("[") || stored.trim().startsWith("{")) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return stored;
      }
    }
    return stored;
  };

  // PERSISTENCE LOGIC: Save response when it changes
  // NOTE: We exclude props.appsState.name from deps to avoid saving stale data during mode transitions
  useEffect(() => {
    const currentResponse = props.appsAIResponse[props.openChatId];
    // Only save if we have actual content (prevents clearing storage on temporary empty states)
    const isValidResponse =
      currentResponse !== undefined &&
      currentResponse !== "" &&
      (Array.isArray(currentResponse) ? currentResponse.length > 0 : true);

    // CRITICAL: Only save to storage if This specific stream belongs to the currently active app mode.
    const isResponseForCurrentApp =
      lastRequestAppRef.current === props.appsState.name;

    if (isValidResponse && isResponseForCurrentApp) {
      saveAppsResponseToStorage(
        props.openChatId,
        props.appsState.name,
        currentResponse,
      );
    }
  }, [props.appsAIResponse, props.openChatId]);

  // PERSISTENCE LOGIC: Load response on chat change or app mode change
  useEffect(() => {
    if (props.openChatId && props.appsState.name) {
      const savedResponse = loadAppsResponseFromStorage(
        props.openChatId,
        props.appsState.name,
      );

      const responseToSet = savedResponse !== null ? savedResponse : "";

      if (props.appsAIResponse[props.openChatId] !== responseToSet) {
        props.setAppsAIResponse(responseToSet, props.openChatId);
      }

      lastRequestAppRef.current = props.appsState.name;

      if (
        props.appsState.name === "todo" ||
        props.appsState.name === "meeting"
      ) {
        const historyKey =
          props.appsState.name === "todo"
            ? `rectify_ai_todoHistory_${props.openChatId}`
            : `rectify_ai_meetingHistory_${props.openChatId}`;
        const savedHistory = getFromLocalStorageEncrypted(historyKey);
        const hasSavedHistory =
          savedHistory &&
          (() => {
            try {
              const parsed = JSON.parse(savedHistory);
              return Array.isArray(parsed) && parsed.length > 0;
            } catch {
              return false;
            }
          })();

        if (hasSavedHistory) {
          if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
          }
          if (props.globalState?.setisUserManuallyAborted) {
            props.globalState.setisUserManuallyAborted({
              isStreaming: false,
              isAborted: false,
              responseLoadingText: "",
              abortedMessage: "",
            });
          }
          props.setSkeletonLoader(false);
          props.setDisabledApps(false);
          waitRef.current = false;
          return;
        }
      }

      if (props.setSkeletonLoader) {
        props.setSkeletonLoader(false);
        waitRef.current = false;
      }
    }
  }, [props.openChatId, props.appsState.name]);

  // More Ideas: autoscroll
  useEffect(() => {
    if (ideaScrollRef.current && ideaAutoScrollEnabled.current) {
      ideaScrollRef.current.scrollTop = ideaScrollRef.current.scrollHeight;
    }
  }, [ideaMessageHistory, props.skeletonLoader]);

  // Suggested Reply: autoscroll
  useEffect(() => {
    if (replyScrollRef.current && replyAutoScrollEnabled.current) {
      replyScrollRef.current.scrollTop = replyScrollRef.current.scrollHeight;
    }
  }, [replyMessageHistory, props.skeletonLoader]);

  // Todo: autoscroll
  useEffect(() => {
    if (todoScrollRef.current && todoAutoScrollEnabled.current) {
      todoScrollRef.current.scrollTop = todoScrollRef.current.scrollHeight;
    }
  }, [todoMessageHistory, props.skeletonLoader]);

  // Meeting: autoscroll
  useEffect(() => {
    if (meetingScrollRef.current && meetingAutoScrollEnabled.current) {
      meetingScrollRef.current.scrollTop =
        meetingScrollRef.current.scrollHeight;
    }
  }, [meetingMessageHistory, props.skeletonLoader]);

  // Auto-expand latest assistant messages
  useEffect(() => {
    if (ideaMessageHistory.length > 0) {
      const lastIndex = ideaMessageHistory.length - 1;
      if (ideaMessageHistory[lastIndex].role === "assistant") {
        setIdeaExpandedMessages((prev) =>
          prev.includes(lastIndex) ? prev : [...prev, lastIndex],
        );
      }
    }
  }, [ideaMessageHistory]);

  useEffect(() => {
    if (replyMessageHistory.length > 0) {
      const lastIndex = replyMessageHistory.length - 1;
      if (replyMessageHistory[lastIndex].role === "assistant") {
        setReplyExpandedMessages((prev) =>
          prev.includes(lastIndex) ? prev : [...prev, lastIndex],
        );
      }
    }
  }, [replyMessageHistory]);

  useEffect(() => {
    if (todoMessageHistory.length > 0) {
      const lastIndex = todoMessageHistory.length - 1;
      if (todoMessageHistory[lastIndex].role === "assistant") {
        setTodoExpandedMessages((prev) =>
          prev.includes(lastIndex) ? prev : [...prev, lastIndex],
        );
      }
    }
  }, [todoMessageHistory]);

  useEffect(() => {
    if (meetingMessageHistory.length > 0) {
      const lastIndex = meetingMessageHistory.length - 1;
      if (meetingMessageHistory[lastIndex].role === "assistant") {
        setMeetingExpandedMessages((prev) =>
          prev.includes(lastIndex) ? prev : [...prev, lastIndex],
        );
      }
    }
  }, [meetingMessageHistory]);

  // ── Unified Effect to append/update assistant response into histories ───────
  useEffect(() => {
    const currentResponse = props.appsAIResponse[props.openChatId];
    if (!currentResponse) return;

    // CRITICAL: Use the app mode that STARTED the request, not the one currently visible.
    // This prevents "bleeding" into other tabs if the user switches apps during streaming.
    const targetApp = lastRequestAppRef.current || props.appsState.name;

    if (targetApp === "idea") {
      setIdeaMessageHistory((prev) => {
        const last = prev.length > 0 ? prev[prev.length - 1] : null;
        if (last && last.role === "assistant") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, content: currentResponse };
          return updated;
        } else {
          return [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: currentResponse,
            },
          ];
        }
      });
    } else if (targetApp === "reply") {
      setReplyMessageHistory((prev) => {
        const last = prev.length > 0 ? prev[prev.length - 1] : null;
        const contentToStore = currentResponse;

        if (last && last.role === "assistant") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, content: contentToStore };
          return updated;
        } else {
          return [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: contentToStore,
            },
          ];
        }
      });
    } else if (targetApp === "todo") {
      setTodoMessageHistory((prev) => {
        const last = prev.length > 0 ? prev[prev.length - 1] : null;

        if (
          last &&
          last.role === "assistant" &&
          last.content === currentResponse
        ) {
          return prev;
        }

        if (last && last.role === "assistant") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, content: currentResponse };
          return updated;
        } else {
          return [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: currentResponse,
            },
          ];
        }
      });
    } else if (targetApp === "meeting") {
      setMeetingMessageHistory((prev) => {
        const last = prev.length > 0 ? prev[prev.length - 1] : null;

        if (
          last &&
          last.role === "assistant" &&
          last.content === currentResponse
        ) {
          return prev;
        }

        if (last && last.role === "assistant") {
          const updated = [...prev];
          updated[updated.length - 1] = { ...last, content: currentResponse };
          return updated;
        } else {
          return [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: currentResponse,
            },
          ];
        }
      });
    }
  }, [props.appsAIResponse[props.openChatId]]);

  // More Ideas: Persistence
  // We use a ref to capture which chatId the current ideaMessageHistory belongs to.
  // This ref is updated only inside the load effect (when we clear/load history for a
  // new chat). The save effect reads from this ref so it always saves under the chatId
  // that OWNS the current history — not the chatId that is currently open.
  const ideaHistoryOwnerRef = useRef<string>(props.openChatId);
  const ideaHistoryLoadedRef = useRef<boolean>(false);
  useEffect(() => {
    // We remove the length > 0 guard so that an EMPTY history (after clear)
    // is correctly persisted to storage, fixing the "reappearing" bug.
    if (ideaHistoryOwnerRef.current && ideaHistoryLoadedRef.current) {
      saveToLocalStorageEncrypted(
        `rectify_ai_ideaHistory_${ideaHistoryOwnerRef.current}`,
        JSON.stringify(ideaMessageHistory),
      );
    }
  }, [ideaMessageHistory]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Update the owner ref FIRST so the save effect uses the new chatId going forward
    ideaHistoryOwnerRef.current = props.openChatId;
    const loadedHistory = getFromLocalStorageEncrypted(
      `rectify_ai_ideaHistory_${props.openChatId}`,
    );
    if (loadedHistory) {
      try {
        const parsed = JSON.parse(loadedHistory);
        setIdeaMessageHistory(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setIdeaMessageHistory([]);
      }
    } else {
      setIdeaMessageHistory([]);
    }
    ideaHistoryLoadedRef.current = true;
    setIdeaExpandedMessages([]);
    setIdeaEditingIndex(null);
    setIdeaFeedbackMap({});
  }, [props.openChatId]);

  // Suggested Reply: Persistence
  const replyHistoryOwnerRef = useRef<string>(props.openChatId);
  const replyHistoryLoadedRef = useRef<boolean>(false);
  useEffect(() => {
    if (replyHistoryOwnerRef.current && replyHistoryLoadedRef.current) {
      saveToLocalStorageEncrypted(
        `rectify_ai_replyHistory_${replyHistoryOwnerRef.current}`,
        JSON.stringify(replyMessageHistory),
      );
    }
  }, [replyMessageHistory]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Update the owner ref FIRST so the save effect uses the new chatId going forward
    replyHistoryOwnerRef.current = props.openChatId;
    const loadedHistory = getFromLocalStorageEncrypted(
      `rectify_ai_replyHistory_${props.openChatId}`,
    );
    if (loadedHistory) {
      try {
        const parsed = JSON.parse(loadedHistory);
        setReplyMessageHistory(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setReplyMessageHistory([]);
      }
    } else {
      setReplyMessageHistory([]);
    }
    replyHistoryLoadedRef.current = true;
    setReplyExpandedMessages([]);
    setReplyEditingIndex(null);
    setReplyLocalRatings({});
  }, [props.openChatId]);

  // Todo: Persistence
  const todoHistoryOwnerRef = useRef<string>(props.openChatId);
  const todoHistoryLoadedRef = useRef<boolean>(false);
  useEffect(() => {
    if (todoHistoryOwnerRef.current && todoHistoryLoadedRef.current) {
      saveToLocalStorageEncrypted(
        `rectify_ai_todoHistory_${todoHistoryOwnerRef.current}`,
        JSON.stringify(todoMessageHistory),
      );
    }
  }, [todoMessageHistory]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Update the owner ref FIRST so the save effect uses the new chatId going forward
    todoHistoryOwnerRef.current = props.openChatId;
    const loadedHistory = getFromLocalStorageEncrypted(
      `rectify_ai_todoHistory_${props.openChatId}`,
    );
    if (loadedHistory) {
      try {
        const parsed = JSON.parse(loadedHistory);
        setTodoMessageHistory(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setTodoMessageHistory([]);
      }
    } else {
      setTodoMessageHistory([]);
    }
    todoHistoryLoadedRef.current = true;
    setTodoExpandedMessages([]);
    setTodoEditingIndex(null);
    setTodoLocalRatings({});
  }, [props.openChatId]);

  // Meeting: Persistence
  const meetingHistoryOwnerRef = useRef<string>(props.openChatId);
  const meetingHistoryLoadedRef = useRef<boolean>(false);
  useEffect(() => {
    if (meetingHistoryOwnerRef.current && meetingHistoryLoadedRef.current) {
      saveToLocalStorageEncrypted(
        `rectify_ai_meetingHistory_${meetingHistoryOwnerRef.current}`,
        JSON.stringify(meetingMessageHistory),
      );
    }
  }, [meetingMessageHistory]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Update the owner ref FIRST so the save effect uses the new chatId going forward
    meetingHistoryOwnerRef.current = props.openChatId;
    const loadedHistory = getFromLocalStorageEncrypted(
      `rectify_ai_meetingHistory_${props.openChatId}`,
    );
    if (loadedHistory) {
      try {
        const parsed = JSON.parse(loadedHistory);
        setMeetingMessageHistory(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        setMeetingMessageHistory([]);
      }
    } else {
      setMeetingMessageHistory([]);
    }
    meetingHistoryLoadedRef.current = true;
    setMeetingExpandedMessages([]);
    setMeetingEditingIndex(null);
    setMeetingLocalRatings({});
  }, [props.openChatId]);

  const saveSelectedIdeaToStorage = (chatId: string, idea: string) => {
    if (!chatId) return;
    try {
      saveToLocalStorageEncrypted(`rectify_ai_selectedIdea_${chatId}`, idea);
    } catch (e) {
      console.warn("Failed to save selectedIdea to localStorage", e);
    }
  };

  const loadSelectedIdeaFromStorage = (chatId: string): string | null => {
    if (!chatId) return null;
    return getFromLocalStorageEncrypted(`rectify_ai_selectedIdea_${chatId}`);
  };

  useEffect(() => {
    if (props.openChatId && props.appsState.name === "idea") {
      const savedIdea = loadSelectedIdeaFromStorage(props.openChatId);
      if (savedIdea !== null) {
        setSelectedIdea(savedIdea);
      } else {
        setSelectedIdea(moreIdeas[0].value);
      }
    }
  }, [props.openChatId, props.appsState.name]);

  const applyZIndexes = () => {
    const aiChatElement = document.querySelector("#gb") as HTMLElement | null;
    const modalElement = document.querySelector(
      ".AIChat-summary-Model",
    ) as HTMLElement | null;

    if (aiChatElement) {
      aiChatElement.style.setProperty(
        "z-index",
        props.appsState.display ? "0" : "2",
        "important",
      );
    }

    if (modalElement && props.appsState.display) {
      modalElement.style.setProperty("z-index", "10", "important");
    }
  };

  useEffect(() => {
    const header = document.querySelector("#gb");
    if (!header) return;

    observerRef.current = new MutationObserver(() => {
      if (props.appsState.display) {
        const aiChatElement = document.querySelector(
          "#gb",
        ) as HTMLElement | null;
        if (aiChatElement && aiChatElement.style.zIndex !== "0") {
          aiChatElement.style.setProperty("z-index", "0", "important");
        }
      }
    });

    observerRef.current.observe(header, {
      attributes: true,
      attributeFilter: ["style"],
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    applyZIndexes();
  }, [props.appsState.display]);

  const checkForAppConnection = () => {
    if (!props.connectedApps.includes(getCurrentApp())) {
      setAppNotConnected(true);
      setErrorMessage("App not connected");
    } else {
      setAppNotConnected(false);
      setErrorMessage("");
    }
  };

  const lastMsgReplyAsSelectedRole = async (
    e: any,
    userFeedback: Object,
    role: string,
  ) => {
    if (e.preventDefault) {
      e.preventDefault();
    }
    props.setAppsAIResponse("", props.openChatId);
    removeFromLocalStorage(
      `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
    );

    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();
    if (!role.toLowerCase().includes("choose") && isExternal()) {
      await lastMsgReplyHandler(role.toLowerCase(), userFeedback, "");
    }
  };

  const lastMsgReplyHandler = async (
    role: string,
    userFeedback: Object,
    replyToMessage?: string,
    bypassCache: boolean = false,
  ) => {
    if (
      getPlatformName() == "whatsapp" &&
      currentErrorMess == userNotenabledText
    ) {
      return null;
    }
    let finalRole = role;
    if (
      !finalRole ||
      finalRole === "customRole" ||
      finalRole === "customrole" ||
      finalRole === "choose your role"
    ) {
      finalRole = "Project manager";
    }

    if (!waitRef.current) {
      waitRef.current = true;
      setErrorMessage("");
        let changeModelType = globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;
      let activePersonaId =
        getFromLocalStorage("active_persona_id") || undefined;

      if (changeModelType === AIModelType.PERSONALIZED_AI && !activePersonaId) {
        changeModelType = AIModelType.ADVANCED_REASONING;
      }

      let shouldBypassCache = bypassCache;
      if (
        lastUsedAiModelRef.current &&
        lastUsedAiModelRef.current !== changeModelType
      ) {
        shouldBypassCache = true;
      }
      lastUsedAiModelRef.current = changeModelType;

      try {
        if (props.globalState?.setisUserManuallyAborted) {
          props.globalState.setisUserManuallyAborted({
            isStreaming: true,
            isAborted: false,
            responseLoadingText: "",
            abortedMessage: "",
          });
        }
        // Clear immediately
        props.setAppsAIResponse("", props.openChatId);
        removeFromLocalStorage(
          `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
        );

        props.setSkeletonLoader(true);
        props.setDisabledApps(true);
        props.clearFeedback();
        props.clearMessageId();
        props.setMessageId();
        const tabId = getTabId();
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        const url = `${process.env.REACT_APP_SERVER}/api7/lastMessagesReply`;
        const finalMessage = replyToMessage || replyMessage || "";
        lastRequestMessageRef.current = finalMessage;
        setReplyMessageHistory((prev) => {
          const newHistory = [...prev];
          const roleLabel =
            finalRole.charAt(0).toUpperCase() +
            finalRole.slice(1).replaceAll("_", " ");
          newHistory.push({
            id: crypto.randomUUID(),
            role: "user",
            content: finalRole,
            label: `Role: ${roleLabel}`,
          });

          if (finalMessage) {
            newHistory.push({
              id: crypto.randomUUID(),
              role: "user",
              content: finalMessage,
              label: `Message: ${finalMessage.slice(0, 50)}${
                finalMessage.length > 50 ? "..." : ""
              }`,
            });
          }
          return newHistory;
        });

        const body = {
          message: finalMessage || "",
          role: finalRole,
          isExternal: isExternal(),
          domain: window.location.host,
          email: getFromLocalStorage("LoginEmail"),
          modelType: changeModelType,
          chatId: props.openChatId,
          userId: props.currentUserDetails.phoenixUserId,
          state: "appsAIResponse",
          whatsAppUserId: await getWhatsAppUserId(),
          userFeedback: userFeedback ?? {},
          tabId: tabId,
          bypassCache: shouldBypassCache,
        };

        lastRequestAppRef.current = props.appsState.name;

        await axios.post(url, body, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getFromLocalStorage("phoenixLoginToken")}`,
          },
          signal: abortControllerRef.current.signal,
        });
      } catch (error: any) {
        if (axios.isCancel(error)) return;
        if (props.globalState?.setisUserManuallyAborted) {
          props.globalState.setisUserManuallyAborted({
            isStreaming: false,
            isAborted: false,
            responseLoadingText: "",
            abortedMessage: "",
          });
        }
        const { response } = error;
        if (response) {
          const { status, data } = response;
          if (status === 403 && data.message?.toLowerCase().includes("app"))
            setAppNotConnected(true);
          const extractedErrorMsg = extractErrorMessage(data);

          setErrorMessage(extractedErrorMsg);
          enqueueSnackbar(extractedErrorMsg, {
            variant: "error",
            autoHideDuration: 3000,
          });
        } else {
          setErrorMessage("Something went wrong!");
        }
      } finally {
        props.setSkeletonLoader(false);
        props.setDisabledApps(false);
        waitRef.current = false;
        setReplyMessage(null);
      }
    }
  };

  const memoryEnabledRequest = async (
    idea: string,
    userFeedback: Object,
    bypassCache: boolean = false,
  ) => {
    setErrorMessage("");
    let changeModelType = globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;
    let activePersonaId = getFromLocalStorage("active_persona_id") || undefined;

    if (changeModelType === AIModelType.PERSONALIZED_AI && !activePersonaId) {
      changeModelType = AIModelType.ADVANCED_REASONING;
    }

    let shouldBypassCache = bypassCache;
    if (
      lastUsedAiModelRef.current &&
      lastUsedAiModelRef.current !== changeModelType
    ) {
      shouldBypassCache = true;
    }
    lastUsedAiModelRef.current = changeModelType;

    // Clear immediately
    props.setAppsAIResponse("", props.openChatId);
    removeFromLocalStorage(
      `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
    );

    const tabId = getTabId();
    const url = `${process.env.REACT_APP_SERVER}/api7/generateIdea`;
    const lastTenMessages = getLastTenMessages(
      props.conversationDetails?.messages || [],
      props.conversationDetails,
      props.currentUserDetails?.phoenixUserId,
      props.usersState || [],
    );
    const body = {
      message: lastTenMessages,
      selectedIdea: idea,
      isExternal: isExternal(),
      domain: window.location.host,
      chatId: props.openChatId,
      userId: props.currentUserDetails.phoenixUserId,
      email: getFromLocalStorage("LoginEmail"),
      modelType: changeModelType,

      state: "appsAIResponse",
      whatsAppUserId: await getWhatsAppUserId(),
      isMemoryEnabled: true,
      userFeedback: userFeedback ?? {},
      tabId: tabId,
      bypassCache: shouldBypassCache,
    };
    saveHistoryContextToStorage(props.openChatId, lastTenMessages);
    lastRequestAppRef.current = props.appsState.name;
    return { url, body };
  };

  const getPlatformName = () => {
    switch (userUrl) {
      case REACT_APP_SLACK_HOST:
        return "slack";
      case REACT_APP_GCHAT_HOST:
        return "g-chat";
      case REACT_APP_WHATSAPP_HOST:
        return "whatsapp";
      case REACT_APP_MS_TEAMS_HOST:
        return "teams";
      default:
        return userUrl;
    }
  };

  const saveHistoryContextToStorage = (chatId: string, history: string) => {
    if (!chatId) return;
    saveToLocalStorageEncrypted(`rectify_ai_historyContext_${chatId}`, history);
  };

  const handleMoreIdeasFeedback = async (
    rating: number | null,
    messageKey?: string,
  ) => {
    const key = messageKey || `idea-${props.openChatId}-${Date.now()}`;
    const currentEntry = ideaFeedbackMap[key] ?? {
      feedbackId: null,
      rating: null,
    };
    const isSameRating = currentEntry.rating === rating;
    const newRating = isSameRating ? null : rating;

    // Optimistic UI
    setIdeaFeedbackMap((prev) => ({
      ...prev,
      [key]: { ...currentEntry, rating: newRating },
    }));

    try {
      if (newRating === null && currentEntry.feedbackId) {
        await axios.delete(
          `${process.env.REACT_APP_SERVER}/api7/feedback/${currentEntry.feedbackId}`,
        );
        setIdeaFeedbackMap((prev) => ({
          ...prev,
          [key]: { feedbackId: null, rating: null },
        }));
      } else if (newRating !== null && !currentEntry.feedbackId) {
        const { data } = await axios.post(
          `${process.env.REACT_APP_SERVER}/api7/feedback`,
          {
            userId: props.currentUserDetails.phoenixUserId,
            messageId: key,
            rating: newRating,
            contextSnapshot: {
              prompt: selectedIdea,
              history: [
                {
                  role: "assistant",
                  content: props.appsAIResponse[props.openChatId] || "",
                },
              ],
            },
            platformName: getPlatformName(),
            appName: "moreidea",
            modelName: globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES,
            userName:
              props.currentUserDetails?.name ||
              getFromLocalStorage("loginUserName") ||
              "",
          },
        );
        setIdeaFeedbackMap((prev) => ({
          ...prev,
          [key]: { feedbackId: data._id, rating: newRating },
        }));
      } else if (newRating !== null && currentEntry.feedbackId) {
        await axios.put(
          `${process.env.REACT_APP_SERVER}/api7/feedback/${currentEntry.feedbackId}`,
          {
            userId: props.currentUserDetails.phoenixUserId,
            messageId: key,
            rating: newRating,
            contextSnapshot: {
              prompt: selectedIdea,
              history: [
                {
                  role: "assistant",
                  content: props.appsAIResponse[props.openChatId] || "",
                },
              ],
            },
            platformName: getPlatformName(),
            appName: "moreidea",
            modelName: globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES,
            userName:
              props.currentUserDetails?.name ||
              getFromLocalStorage("loginUserName") ||
              "",
          },
        );
        setIdeaFeedbackMap((prev) => ({
          ...prev,
          [key]: { feedbackId: currentEntry.feedbackId, rating: newRating },
        }));
      }
    } catch (err) {
      console.error("More Ideas feedback API error", err);
      // Revert optimistic update
      setIdeaFeedbackMap((prev) => ({
        ...prev,
        [key]: currentEntry,
      }));
    }
  };

  const moreIdeasHandler = async (
    idea: string,
    userFeedback: object,
    bypassCache: boolean = false,
  ) => {
    if (
      getPlatformName() == "whatsapp" &&
      currentErrorMess == userNotenabledText
    ) {
      return null;
    }
    props.setAppsAIResponse("", props.openChatId);
    props.setSkeletonLoader(true);
    props.setDisabledApps(true);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();
    try {
      if (props.globalState?.setisUserManuallyAborted) {
        props.globalState.setisUserManuallyAborted({
          isStreaming: true,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      const { url, body } = await memoryEnabledRequest(
        idea,
        userFeedback,
        bypassCache,
      );

      await axios
        .post(url, body, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getFromLocalStorage("phoenixLoginToken")}`,
          },
          signal: abortControllerRef.current.signal,
        })
        .then((response) => {})
        .catch((error) => {
          if (axios.isCancel(error)) return;
          if (props.globalState?.setisUserManuallyAborted) {
            props.globalState.setisUserManuallyAborted({
              isStreaming: false,
              isAborted: false,
              responseLoadingText: "",
              abortedMessage: "",
            });
          }
          const { response } = error;
          if (response) {
            const { data, status } = response;
            if (
              status === 403 &&
              data.uiMessage?.toLowerCase().includes("app")
            ) {
              setAppNotConnected(true);
            }
            const extractedErrorMsg = extractErrorMessage(data);
            setErrorMessage(extractedErrorMsg);
            enqueueSnackbar(extractedErrorMsg, {
              variant: "error",
              autoHideDuration: 3000,
            });
          } else {
            setErrorMessage("Something went wrong!");
          }
        });
    } catch (error) {
      setErrorMessage("Something went wrong!");
    } finally {
      props.setSkeletonLoader(false);
      props.setDisabledApps(false);
    }
  };

  const selectSeprateStyle = (): any => {
    return {
      PaperProps: {
        sx: {
          background: "var(--rectify-bg-primary, #fff)",
          color: "var(--rectify-text-primary, #333)",
          borderRadius: "12px",
          border: "1px solid var(--rectify-border, rgba(74,130,225,0.12))",
          boxShadow: "0 8px 28px rgba(0,0,0,0.18)",
          ml: "10px",
          width: "16rem",
          maxHeight: "fit-content",
          overflowY: "auto",
          maxWidth: "16rem",
          "& .MuiMenuItem-root": {
            fontFamily: "'Inter', sans-serif",
            fontSize: "13px",
            color: "var(--rectify-text-primary, #333)",
            borderRadius: "8px",
            mx: "4px",
            my: "1px",
            "&:hover": {
              background: "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
            },
            "&.Mui-selected": {
              background: "rgba(74,130,225,0.12)",
            },
          },
        },
      },
    };
  };

  const extractHeadingAndContentFromAIRes = (data: string) => {
    /* This regex create two matches:
    one for heading another is for content under heading
    */
    const regex = /(\d+\.\s)?\*\*"?'?([^*]*)\*\*:?([^*]*)/g;

    // Find all matches
    const matches = [...data.matchAll(regex)];

    // Process matches
    const sections = matches.map((match) => ({
      heading: match[2],
      content: match[3].replace(/['"]/g, ""),
    }));
    props.setAppsAIResponse(sections, props.openChatId);
  };

  const isExternal = () => {
    if (window.location.host !== process.env.REACT_APP_DOMAIN) {
      return true;
    } else {
      return false;
    }
  };

  const getCurrentApp = () => {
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
    if (props.globalState?.isSuggestionModalClick.isModalStream) {
      setIsrightPaneCall(false);
    } else {
      setIsrightPaneCall(true);
    }
  }, [props.skeletonLoader]);

  const handleFormatting = (message: string) => {
    if (message) {
      let cleanedMessage = message.trim();

      if (/^Here\b/i.test(cleanedMessage)) {
        const firstColonIndex = cleanedMessage.indexOf(":");
        if (firstColonIndex !== -1) {
          cleanedMessage = cleanedMessage.substring(firstColonIndex + 1).trim();
        }
      }

      // Step 1: Extract the Subject line
      const subjectMatch = cleanedMessage.match(/Subject:\s*([^\n]+)/i);
      const subjectLine = subjectMatch ? subjectMatch[0].trim() : null;

      // Step 2: Remove subject line from the rest of the message
      const messageWithoutSubject = subjectLine
        ? cleanedMessage.replace(subjectLine, "").trim()
        : cleanedMessage;

      const thinkText = props.thinkContent?.[props.openChatId] || "";
      return (
        <Box
          style={{
            userSelect: "text",
            whiteSpace: "pre-wrap",
          }}
          tabIndex={0}
          onKeyDown={handleKeyDownCopy}
          onCopy={handleCopyEvent}
        >
          {thinkText && (
            <Tooltip title="View thought process" placement="bottom-start">
              <Box
                onClick={toggleThinkDropdown}
                className={classes.thinkToggle}
                data-testid="think-dropdown-toggle"
              >
                <PsychologyIcon className={classes.iconMarginRight} />
                <Typography variant="body2" style={{ whiteSpace: "nowrap" }}>
                  Thought Process
                </Typography>
                {isThinkDropdownOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </Box>
            </Tooltip>
          )}
          {thinkText && isThinkDropdownOpen && (
            <div
              className={classes.thinkDropdownContent}
              data-testid="think-dropdown-content"
              style={{
                userSelect: "text",
                whiteSpace: "pre-wrap",
              }}
              tabIndex={0}
            >
              <ReactMarkdown components={customMarkdownRenderers}>
                {thinkText}
              </ReactMarkdown>
            </div>
          )}
          {subjectLine && (
            <ReactMarkdown components={customMarkdownRenderers}>
              {`**${subjectLine}**`}
            </ReactMarkdown>
          )}

          {/* Render the rest of the message */}
          <ReactMarkdown components={customMarkdownRenderers}>
            {messageWithoutSubject}
          </ReactMarkdown>
        </Box>
      );
    }
  };

  const customMarkdownRenderers: any = {
    p: ({ children }: { children: React.ReactNode }) => (
      <Typography variant="body1">{children}</Typography>
    ),
    h1: ({ children }: { children: React.ReactNode }) => (
      <Typography variant="h6" className={classes.heading}>
        {children}
      </Typography>
    ),
    h2: ({ children }: { children: React.ReactNode }) => (
      <Typography variant="subtitle1" className={classes.heading}>
        {children}
      </Typography>
    ),
    ul: ({ children }: { children: React.ReactNode }) => (
      <ul className={classes.taskList}>{children}</ul>
    ),
    li: ({ children }: { children: React.ReactNode }) => (
      <li className={classes.taskItem}>{children}</li>
    ),
  };
  const coustomMarkdownRendersForTodo: any = {
    p: ({ children }: { children: React.ReactNode }) => (
      <p style={{ margin: "8px 0", lineHeight: "1.6" }}>{children}</p>
    ),
    ul: ({ children }: { children: React.ReactNode }) => (
      <ul
        style={{
          margin: "8px 0 8px 0",
          paddingLeft: "20px",
          listStyleType: "disc",
        }}
      >
        {children}
      </ul>
    ),
    ol: ({ children }: { children: React.ReactNode }) => (
      <ol
        style={{
          margin: "8px 0 8px 0",
          paddingLeft: "20px",
          listStyleType: "decimal",
        }}
      >
        {children}
      </ol>
    ),
    li: ({ children }: { children: React.ReactNode }) => (
      <li
        style={{
          marginBottom: "6px",
          lineHeight: "1.6",
        }}
      >
        {children}
      </li>
    ),
    strong: ({ children }: { children: React.ReactNode }) => (
      <strong style={{ fontWeight: 600 }}>{children}</strong>
    ),
  };
  const coustomMarkdownRendersForMeet: any = {
    p: ({ children }: { children: React.ReactNode }) => (
      <p style={{ margin: "8px 0", lineHeight: "1.6" }}>{children}</p>
    ),
    ul: ({ children }: { children: React.ReactNode }) => (
      <ul
        style={{
          margin: "8px 0 8px 0",
          paddingLeft: "20px",
          listStyleType: "disc",
        }}
      >
        {children}
      </ul>
    ),
    ol: ({ children }: { children: React.ReactNode }) => (
      <ol
        style={{
          margin: "8px 0 8px 0",
          paddingLeft: "20px",
          listStyleType: "decimal",
        }}
      >
        {children}
      </ol>
    ),
    li: ({ children }: { children: React.ReactNode }) => (
      <li
        style={{
          marginBottom: "6px",
          lineHeight: "1.6",
        }}
      >
        {children}
      </li>
    ),
    strong: ({ children }: { children: React.ReactNode }) => (
      <strong style={{ fontWeight: 600 }}>{children}</strong>
    ),
  };

  const ThinkingAnimation = (loadingText: string) => {
    return (
      <div style={styles.container}>
        <Lottie
          animationData={thinkingAnimation}
          style={styles.animation}
          loop
        />
        <span style={styles.text}>{loadingText}</span>
      </div>
    );
  };

  const styles = {
    container: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
      padding: "10px 14px",
      background: "var(--rectify-bg-primary, #ffffff)",
      borderRadius: "4px 20px 20px 20px",
      border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.18))",
      borderLeft:
        "3px solid var(--rectify-text-link, rgba(74, 130, 225, 0.40))",
      boxShadow:
        "var(--rectify-shadow, 0 3px 14px rgba(0,0,0,0.08), 0 1px 6px rgba(74,130,225,0.10))",
      width: "fit-content",
      maxWidth: "85%",
    } as React.CSSProperties,
    animation: {
      width: "32px",
      height: "32px",
    },
    text: {
      fontSize: "12.5px",
      fontWeight: 600,
      color: "var(--rectify-text-link, #4a82e1)",
      fontFamily: "'Inter', sans-serif",
      letterSpacing: "0.01em",
    } as React.CSSProperties,
  };

  const loader = (customText?: string) => {
    const skeletons = Array(3).fill(null);

    return (
      <div>
        {ThinkingAnimation(customText ? customText : props.responseLoadingText)}
        <div style={{ marginTop: "10px", width: "85%" }}>
          {skeletons.map((_, index) => (
            <Skeleton
              key={index}
              animation="wave"
              variant="rounded"
              sx={{
                bgcolor: "var(--rectify-border, rgba(0,0,0,0.11))",
                margin: "8px 0",
                width: index === 2 ? "60%" : "100%",
                height: "12px",
                borderRadius: "6px",
              }}
            />
          ))}
        </div>
      </div>
    );
  };

  const showAbortMessage = (globalState: any, classes: any) => {
    return null;
  };

  /** Stable key for a message – uses msg.id if available, else falls back to index. */
  const getMessageKey = (msg: IdeaMessage, index: number): string =>
    msg?.id ? String(msg.id) : `msg-${index}`;

  const showAITodoResponse = () => {
    const isLoading = props.skeletonLoader || props.appsDisabled;
    const isStreamingNow = Boolean(
      props.globalState?.isUserManuallyAborted?.isStreaming,
    );
    const isAborted = props.globalState?.isUserManuallyAborted?.isAborted;

    const toggleTodoExpand = (index: number) => {
      setTodoExpandedMessages((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index],
      );
    };

    const renderTodoMessage = (msg: IdeaMessage, index: number) => {
      const isUser = msg.role === "user";
      const isExpanded = todoExpandedMessages.includes(index);

      if (isUser) {
        return (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "12px",
            }}
          >
            <div className={classes.userBubble}>
              {msg.label ||
                (typeof msg.content === "string"
                  ? msg.content
                  : JSON.stringify(msg.content))}
            </div>
          </div>
        );
      }

      // Assistant message — parse tasks from raw string content
      const rawContent =
        typeof msg.content === "string"
          ? msg.content
          : JSON.stringify(msg.content);
      const rawTasks = extractTasksIncremental(rawContent.trim());
      // Deduplicate by task name (case-insensitive) — the regex matches every
      // "- Task:" line in the response, so a task listed in BOTH "Tasks for you"
      // and "General Tasks" sections would produce two identical cards without this.
      const seenTaskNames = new Set<string>();
      const tasks = rawTasks.filter((t) => {
        const key = t.task.trim().toLowerCase();
        if (seenTaskNames.has(key)) return false;
        seenTaskNames.add(key);
        return true;
      });

      const fallbackIsLong =
        rawContent.length > 400 || (rawContent.match(/\n/g) || []).length > 8;
      const isLong = tasks.length > 2 || fallbackIsLong;

      return (
        <div key={index} style={{ marginBottom: "16px" }}>
          <div
            style={{
              maxHeight: isExpanded ? "none" : "350px",
              overflow: isExpanded ? "unset" : "hidden",
              position: "relative",
              padding: "5px",
            }}
            dir={isRTLText(rawContent) ? "rtl" : "ltr"}
          >
            {tasks.length > 0 ? (
              tasks.map((task, idx) => {
                const taskDetails = `Title: ${task.task}\nDate: ${
                  task.dueDate
                }\nAssignee: ${task.assignee || "N/A"}`;
                return (
                  <Card
                    key={idx}
                    className={classes.cardFadeIn}
                    style={{
                      borderRadius: "4px 20px 20px 20px",
                      border: "1px solid rgba(74, 130, 225, 0.14)",
                      borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
                      boxShadow:
                        "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
                      marginBottom: "10px",
                      width: "92%",
                    }}
                    dir={isRTLText(task.task) ? "rtl" : "ltr"}
                  >
                    <CardContent sx={{ padding: "14px 16px !important" }}>
                      <Box className={classes.responseHeader}>
                        <Typography
                          variant="h6"
                          className={classes.responseHeading}
                          sx={{
                            fontSize: headingIconSize,
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 700,
                          }}
                        >
                          {task.task}
                        </Typography>
                        <Box>{copyIcon(taskDetails, index * 1000 + idx)}</Box>
                      </Box>
                      <Typography
                        variant="body2"
                        className={classes.responseText}
                        sx={{
                          mt: 1,
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "12.5px",
                          color: "var(--rectify-text-secondary, #555)",
                        }}
                      >
                        <strong>Date:</strong> {dateFormater(task.dueDate)}
                      </Typography>
                      <Typography
                        variant="body2"
                        className={classes.responseText}
                        sx={{
                          mb: 1,
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "12.5px",
                          color: "var(--rectify-text-secondary, #555)",
                        }}
                      >
                        <strong>Assignee:</strong> {task.assignee || "N/A"}
                      </Typography>
                      <Box className={classes.responseFooter}>
                        <Button
                          variant="outlined"
                          startIcon={<EventIcon />}
                          onClick={handleAddPremium}
                          endIcon={<icons.crownIcon />}
                          sx={{
                            borderRadius: "18px",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: "11px",
                            padding: "4px 12px",
                            borderColor:
                              "var(--rectify-border, rgba(74,130,225,0.3))",
                            color: "var(--rectify-text-link, #4a82e1)",
                            fontFamily: "'Inter', sans-serif",
                            "&:hover": {
                              background: "rgba(74,130,225,0.05)",
                              borderColor: "var(--rectify-text-link, #4a82e1)",
                            },
                          }}
                        >
                          Add To Personal Todo List
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              // Fallback for non-English or unstructured responses
              <Card className={classes.appCard}>
                <CardContent className={classes.appCardContent}>
                  <Box className={classes.responseHeader} sx={{ mb: 1 }}>
                    <Typography
                      variant="h6"
                      className={classes.responseHeading}
                      sx={{
                        fontSize: "0.95rem",
                        color: "var(--rectify-text-link, #4a82e1)",
                      }}
                    >
                      Tasks
                    </Typography>
                    <Box>{copyIcon(rawContent, index * 1000)}</Box>
                  </Box>
                  <div
                    style={{
                      fontSize: "14px",
                      color: "var(--rectify-text-primary, #333)",
                      lineHeight: "1.8",
                    }}
                    tabIndex={0}
                    onKeyDown={handleKeyDownCopy}
                    onCopy={handleCopyEvent}
                  >
                    <ReactMarkdown
                      components={{
                        p: ({
                          children,
                          ...props
                        }: React.HTMLAttributes<HTMLParagraphElement>) => (
                          <p
                            {...props}
                            style={{ margin: "8px 0", lineHeight: "1.6" }}
                          >
                            {children}
                          </p>
                        ),

                        ul: ({
                          children,
                          ...props
                        }: React.HTMLAttributes<HTMLUListElement>) => (
                          <ul
                            {...props}
                            style={{
                              margin: "8px 0",
                              paddingLeft: "20px",
                              listStyleType: "disc",
                            }}
                          >
                            {children}
                          </ul>
                        ),

                        ol: ({
                          children,
                          ...props
                        }: React.HTMLAttributes<HTMLOListElement>) => (
                          <ol
                            {...props}
                            style={{
                              margin: "8px 0",
                              paddingLeft: "20px",
                              listStyleType: "decimal",
                            }}
                          >
                            {children}
                          </ol>
                        ),

                        li: ({
                          children,
                          ...props
                        }: React.LiHTMLAttributes<HTMLLIElement>) => (
                          <li
                            {...props}
                            style={{
                              marginBottom: "6px",
                              lineHeight: "1.6",
                            }}
                          >
                            {children}
                          </li>
                        ),

                        strong: ({
                          children,
                          ...props
                        }: React.HTMLAttributes<HTMLElement>) => (
                          <strong {...props} style={{ fontWeight: 600 }}>
                            {children}
                          </strong>
                        ),
                      }}
                    >
                      {rawContent}
                    </ReactMarkdown>
                  </div>
                </CardContent>
              </Card>
            )}
            {!isExpanded && isLong && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "40px",
                  background:
                    "linear-gradient(transparent, var(--rectify-bg-secondary, #edf2fb))",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>

          {/* Actions row — all items left-aligned */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: "4px",
              padding: "0 10px",
              marginTop: "4px",
            }}
          >
            {isLong && (
              <Button
                size="small"
                onClick={() => toggleTodoExpand(index)}
                startIcon={
                  isExpanded ? (
                    <ExpandLessIcon style={{ fontSize: "14px" }} />
                  ) : (
                    <ExpandMoreIcon style={{ fontSize: "14px" }} />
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
                  background: "var(--rectify-bg-secondary, #edf2fb)",
                  borderRadius: "10px",
                  lineHeight: 1.4,
                  fontFamily: "'Inter', sans-serif",
                  zIndex: 1,
                }}
              >
                {isExpanded ? "Collapse" : "Expand"}
              </Button>
            )}
            {(index < todoMessageHistory.length - 1 ||
              props.endOfResponse ||
              props.globalState?.isSuggestionModalClick?.isModalStream) && (
              <>
                {/* Edit & Regenerate */}
                <Tooltip title="Edit & Regenerate" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        todoEditingIndex === index
                          ? "rgba(74,130,225,0.10)"
                          : undefined,
                      color: todoEditingIndex === index ? "#4a82e1" : undefined,
                    }}
                    onClick={() =>
                      setTodoEditingIndex(
                        todoEditingIndex === index ? null : index,
                      )
                    }
                  >
                    <EditOutlinedIcon style={{ fontSize: "0.85rem" }} />
                  </div>
                </Tooltip>
                {/* Thumbs Up */}
                <Tooltip title="Good response" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        todoLocalRatings[index] === 1
                          ? "rgba(46,182,125,0.15)"
                          : undefined,
                      color:
                        todoLocalRatings[index] === 1 ? "#2eb67d" : undefined,
                    }}
                    onClick={() => {
                      const cur = todoLocalRatings[index] === 1;
                      const rating = cur ? 0 : 1;
                      setTodoLocalRatings({
                        ...todoLocalRatings,
                        [index]: rating,
                      });
                      props.handleFeedback(
                        rating === 0 ? null : rating,
                        getMessageKey(msg, index),
                      );
                    }}
                  >
                    {todoLocalRatings[index] === 1 ? (
                      <ThumbUpIcon style={{ fontSize: "0.85rem" }} />
                    ) : (
                      <ThumbUpOutlinedIcon style={{ fontSize: "0.85rem" }} />
                    )}
                  </div>
                </Tooltip>
                {/* Thumbs Down */}
                <Tooltip title="Bad response" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        todoLocalRatings[index] === -1
                          ? "rgba(234,67,53,0.15)"
                          : undefined,
                      color:
                        todoLocalRatings[index] === -1 ? "#ea4335" : undefined,
                    }}
                    onClick={() => {
                      const cur = todoLocalRatings[index] === -1;
                      const rating = cur ? 0 : -1;
                      setTodoLocalRatings({
                        ...todoLocalRatings,
                        [index]: rating,
                      });
                      props.handleFeedback(
                        rating === 0 ? null : rating,
                        getMessageKey(msg, index),
                      );
                    }}
                  >
                    {todoLocalRatings[index] === -1 ? (
                      <ThumbDownIcon style={{ fontSize: "0.85rem" }} />
                    ) : (
                      <ThumbDownOutlinedIcon style={{ fontSize: "0.85rem" }} />
                    )}
                  </div>
                </Tooltip>
              </>
            )}
          </div>

          {/* Inline Feedback / Edit Box */}
          {todoEditingIndex === index && (
            <div style={{ marginTop: "8px", padding: "0 10px" }}>
              <Feedback
                aiResponse={rawContent}
                setShowFeedbackBox={() => setTodoEditingIndex(null)}
                handleFeedbackResponseCall={(feedback) => {
                  handleFeedbackResponseCall(feedback);
                  setTodoEditingIndex(null);
                }}
              />
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "98%",
          minHeight: 0,
        }}
      >
        <Box
          ref={todoScrollRef}
          onScroll={handleTodoScroll}
          className={classes.chatMainContainer}
        >
          {todoMessageHistory.length === 0 &&
            !isLoading &&
            !isAborted &&
            !isStreamingNow && (
              <EmptyState 
                headline="No tasks to display yet" 
                buttonLabel="Generate Tasks"
                onButtonClick={() => handleRegenerate({})}
                classes={classes}
              />
            )}

          {isAborted && todoMessageHistory.length === 0 && (
            <Box sx={{ mb: 1 }}>
              {showAbortMessage(props.globalState, classes)}
            </Box>
          )}

          {todoMessageHistory.map((msg, idx) => renderTodoMessage(msg, idx))}

          {(isLoading ||
            ((!props.endOfResponse || isStreamingNow) &&
              !isAborted &&
              !(
                todoMessageHistory[todoMessageHistory.length - 1]?.role ===
                  "assistant" &&
                todoMessageHistory[todoMessageHistory.length - 1]?.content
              ))) &&
            props.appsAIResponse[props.openChatId] == 0 && (
              <div style={{ padding: "0 10px 10px" }}>{loader()}</div>
            )}

          {isAborted && todoMessageHistory.length > 0 && (
            <Box sx={{ mb: 1 }}>
              {showAbortMessage(props.globalState, classes)}
            </Box>
          )}
        </Box>
      </div>
    );
  };

  const extractMeetings = (message: string) => {
    return parseMeetingsFromRegex(message);
  };

  const copyIcon = (details: string, cardIdIs: number) => (
    <>
      <Tooltip
        title={cardIdIs === copyCard ? "Copied!" : "Copy to Clipboard"}
        placement="bottom-end"
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            handleCopy(details, cardIdIs);
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px",
            borderRadius: "50%",
            cursor: "pointer",
            userSelect: "none",
            pointerEvents: "auto",
            background:
              cardIdIs === copyCard ? "rgba(46,182,125,0.15)" : "transparent",
            color: cardIdIs === copyCard ? "#2eb67d" : "#8a9bb5",
            transition: "all 0.2s ease",
          }}
          tabIndex={-1}
          contentEditable={false}
        >
          {cardIdIs === copyCard ? (
            <CheckIcon
              style={{
                fontSize: actionIconSize,
              }}
            />
          ) : (
            <ContentCopyIcon style={{ fontSize: actionIconSize }} />
          )}
        </div>
      </Tooltip>
    </>
  );

  const showAIMeetResponse = () => {
    const isLoading = props.skeletonLoader || props.appsDisabled;
    const isStreamingNow = Boolean(
      props.globalState?.isUserManuallyAborted?.isStreaming,
    );
    const isAborted = props.globalState?.isUserManuallyAborted?.isAborted;

    const toggleMeetingExpand = (index: number) => {
      setMeetingExpandedMessages((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index],
      );
    };

    const renderMeetingMessage = (msg: IdeaMessage, index: number) => {
      const isUser = msg.role === "user";
      const isExpanded = meetingExpandedMessages.includes(index);

      if (isUser) {
        return (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "12px",
            }}
          >
            <div className={classes.userBubble}>
              {msg.label ||
                (typeof msg.content === "string"
                  ? msg.content
                  : JSON.stringify(msg.content))}
            </div>
          </div>
        );
      }

      // Assistant message — parse meetings from raw string content
      const rawContent =
        typeof msg.content === "string"
          ? msg.content
          : JSON.stringify(msg.content);
      const meetings = extractMeetings(rawContent.trim());

      const fallbackIsLong =
        rawContent.length > 400 || (rawContent.match(/\n/g) || []).length > 8;
      const isLong = meetings.length > 2 || fallbackIsLong;
      const isCorrectResponse = rawContent.includes("No meeting found.")
        ? ""
        : rawContent;
      return (
        <div key={index} style={{ marginBottom: "16px" }}>
          <div
            style={{
              maxHeight: isExpanded ? "none" : "350px",
              overflow: isExpanded ? "visible" : "hidden",
              position: "relative",
              padding: "5px",
            }}
          >
            {meetings.length > 0 ? (
              meetings.map((meeting, idx) => {
                const meetingDetails = `Title: ${meeting.title}\nDate: ${
                  meeting.date
                }\nTime: ${meeting.time || "N/A"}${
                  meeting.description
                    ? `\nDescription: ${meeting.description}`
                    : ""
                }`;
                return (
                  <Card
                    key={idx}
                    elevation={0}
                    className={classes.cardFadeIn}
                    style={{
                      borderRadius: "4px 20px 20px 20px",
                      border: "1px solid rgba(74, 130, 225, 0.14)",
                      borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
                      boxShadow:
                        "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
                      marginBottom: "10px",
                      width: "92%",
                    }}
                    dir={isRTLText(meeting.title) ? "rtl" : "ltr"}
                  >
                    <CardContent sx={{ padding: "14px 16px !important" }}>
                      <Box className={classes.responseHeader}>
                        <Typography
                          variant="h6"
                          className={classes.responseHeading}
                          sx={{
                            fontSize: headingIconSize,
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 700,
                          }}
                        >
                          {meeting.title}
                        </Typography>
                        <Box>
                          {copyIcon(meetingDetails, index * 1000 + idx)}
                        </Box>
                      </Box>
                      <Typography
                        variant="body2"
                        className={classes.responseText}
                        sx={{
                          mt: 1,
                          userSelect: "text",
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "12.5px",
                          color: "var(--rectify-text-secondary, #555)",
                        }}
                      >
                        <strong>Date:</strong> {dateFormater(meeting.date)}
                      </Typography>
                      <Typography
                        variant="body2"
                        className={classes.responseText}
                        sx={{
                          mb: meeting.description ? 0.5 : 1,
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "12.5px",
                          color: "var(--rectify-text-secondary, #555)",
                        }}
                      >
                        <strong>Time:</strong> {meeting.time || "N/A"}
                      </Typography>
                      {meeting.description && (
                        <Typography
                          variant="body2"
                          className={classes.responseText}
                          sx={{
                            mb: 1,
                            fontFamily: "'Inter', sans-serif",
                            fontSize: "12.5px",
                            color: "#555",
                            fontStyle: "italic",
                          }}
                        >
                          <strong>Description:</strong> {meeting.description}
                        </Typography>
                      )}
                      <Box className={classes.responseFooter}>
                        <CalendarButton data={meeting} />
                      </Box>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              // Fallback for non-English or unstructured responses
              <div
                style={{
                  padding: "10px",
                  fontSize: "1rem",
                  whiteSpace: "pre-wrap",
                  color: "#333",
                  textAlign: "center",
                }}
                tabIndex={0}
                onKeyDown={handleKeyDownCopy}
                onCopy={handleCopyEvent}
              >
                {typeof rawContent === "string" && rawContent.trim() !== "" ? (
                  <ReactMarkdown components={coustomMarkdownRendersForMeet}>
                    {isCorrectResponse}
                  </ReactMarkdown>
                ) : null}
              </div>
            )}
            {!isExpanded && isLong && meetings.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "40px",
                  background:
                    "linear-gradient(transparent, var(--rectify-bg-secondary, #edf2fb))",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>

          {/* Expand/Collapse pill aligned LEFT */}
          {isLong && meetings.length > 0 && (
            <div
              style={{
                display: "flex",
                padding: "0 10px",
                marginTop: "4px",
              }}
            >
              <Button
                size="small"
                onClick={() => toggleMeetingExpand(index)}
                startIcon={
                  isExpanded ? (
                    <ExpandLessIcon style={{ fontSize: "14px" }} />
                  ) : (
                    <ExpandMoreIcon style={{ fontSize: "14px" }} />
                  )
                }
                style={{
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
                }}
              >
                {isExpanded ? "Collapse" : "Expand"}
              </Button>
            </div>
          )}

          {/* Action icons row */}
          <div
            style={{
              display: meetings.length > 0 ? "flex" : "none",
              alignItems: "center",
              justifyContent: "flex-start",
              padding: "0 10px",
              marginTop: isLong ? "12px" : "8px",
            }}
          >
            {(index < ideaMessageHistory.length - 1 ||
              props.endOfResponse ||
              props.globalState?.isSuggestionModalClick?.isModalStream) && (
              <div
                style={{ display: "flex", gap: "4px", alignItems: "center" }}
              >
                {/* Edit & Regenerate */}
                <Tooltip title="Edit & Regenerate" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        meetingEditingIndex === index
                          ? "rgba(74,130,225,0.10)"
                          : undefined,
                      color:
                        meetingEditingIndex === index ? "#4a82e1" : undefined,
                    }}
                    onClick={() =>
                      setMeetingEditingIndex(
                        meetingEditingIndex === index ? null : index,
                      )
                    }
                  >
                    <EditOutlinedIcon style={{ fontSize: actionIconSize }} />
                  </div>
                </Tooltip>
                <Tooltip title="Good response" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        meetingLocalRatings[index] === 1
                          ? "rgba(46,182,125,0.15)"
                          : undefined,
                      color:
                        meetingLocalRatings[index] === 1
                          ? "#2eb67d"
                          : undefined,
                    }}
                    onClick={() => {
                      const cur = meetingLocalRatings[index] === 1;
                      const rating = cur ? 0 : 1;
                      setMeetingLocalRatings({
                        ...meetingLocalRatings,
                        [index]: rating,
                      });
                      props.handleFeedback(
                        rating === 0 ? null : rating,
                        getMessageKey(msg, index),
                      );
                    }}
                  >
                    {meetingLocalRatings[index] === 1 ? (
                      <ThumbUpIcon style={{ fontSize: actionIconSize }} />
                    ) : (
                      <ThumbUpOutlinedIcon
                        style={{ fontSize: actionIconSize }}
                      />
                    )}
                  </div>
                </Tooltip>
                <Tooltip title="Bad response" placement="top">
                  <div
                    className={classes.actionBtn}
                    style={{
                      background:
                        meetingLocalRatings[index] === -1
                          ? "rgba(234,67,53,0.15)"
                          : undefined,
                      color:
                        meetingLocalRatings[index] === -1
                          ? "#ea4335"
                          : undefined,
                    }}
                    onClick={() => {
                      const cur = meetingLocalRatings[index] === -1;
                      const rating = cur ? 0 : -1;
                      setMeetingLocalRatings({
                        ...meetingLocalRatings,
                        [index]: rating,
                      });
                      props.handleFeedback(
                        rating === 0 ? null : rating,
                        getMessageKey(msg, index),
                      );
                    }}
                  >
                    {meetingLocalRatings[index] === -1 ? (
                      <ThumbDownIcon style={{ fontSize: actionIconSize }} />
                    ) : (
                      <ThumbDownOutlinedIcon
                        style={{ fontSize: actionIconSize }}
                      />
                    )}
                  </div>
                </Tooltip>
              </div>
            )}
          </div>

          {/* Inline Feedback / Edit Box */}
          {meetings.length > 0 && meetingEditingIndex === index && (
            <div style={{ marginTop: "8px", padding: "0 10px" }}>
              <Feedback
                aiResponse={rawContent}
                setShowFeedbackBox={() => setMeetingEditingIndex(null)}
                handleFeedbackResponseCall={(feedback) => {
                  handleFeedbackResponseCall(feedback);
                  setMeetingEditingIndex(null);
                }}
              />
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "98%",
          minHeight: 0,
        }}
      >
        <Box
          ref={meetingScrollRef}
          onScroll={handleMeetingScroll}
          className={classes.chatMainContainer}
        >
          {meetingMessageHistory.length === 0 &&
            !isLoading &&
            !isAborted &&
            !isStreamingNow && (
              <EmptyState 
                headline="No meetings to display yet" 
                buttonLabel="Generate Meetings"
                onButtonClick={() => handleRegenerate({})}
                classes={classes}
              />
            )}

          {isAborted && meetingMessageHistory.length === 0 && (
            <Box sx={{ mb: 1 }}>
              {showAbortMessage(props.globalState, classes)}
            </Box>
          )}

          {meetingMessageHistory.map((msg, idx) =>
            renderMeetingMessage(msg, idx),
          )}

          {(isLoading ||
            ((!props.endOfResponse || isStreamingNow) &&
              !isAborted &&
              !(
                meetingMessageHistory[meetingMessageHistory.length - 1]
                  ?.role === "assistant" &&
                meetingMessageHistory[meetingMessageHistory.length - 1]?.content
              ))) &&
            props.appsAIResponse[props.openChatId] == 0 && (
              <div style={{ padding: "0 10px 10px" }}>{loader()}</div>
            )}

          {isAborted && meetingMessageHistory.length > 0 && (
            <Box sx={{ mb: 1 }}>
              {showAbortMessage(props.globalState, classes)}
            </Box>
          )}
        </Box>
      </div>
    );
  };

  const clearAbort = () => {
    if (props.globalState?.setisUserManuallyAborted) {
      props.globalState.setisUserManuallyAborted({
        isStreaming: false,
        isAborted: false,
        responseLoadingText: "",
        abortedMessage: "",
      });
    }
  };

  const handleIdeaChange = (event: any) => {
    clearAbort();
    let userFeedback: object = {};
    const newIdea = event.target.value;
    // Prevent regeneration/clearing if the idea hasn't changed
    if (newIdea === selectedIdea) {
      return;
    }

    setCopyCard(null);
    setSelectedIdea(newIdea);
    // Save to localStorage per chat ID
    saveSelectedIdeaToStorage(props.openChatId, newIdea);
    // Clear the cache for this chat when a new idea is selected
    // setCachedMoreIdeasResponse({});
    // setStreamingTodos([]);
    // setStreamingMeetings([]);
    // setStreamingResponses({ [props.openChatId]: [] });
    if (newIdea !== DEFAULT_IDEA_OPTION) {
      // Find the label for this idea value to show a friendly user bubble
      const ideaOption = moreIdeas.find((i) => i.value === newIdea);
      const displayLabel = ideaOption ? `${ideaOption.label}` : newIdea;
      // Push the user selection as a chat bubble
      setIdeaMessageHistory((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "user",
          content: newIdea,
          label: displayLabel,
        },
      ]);
      moreIdeasHandler(newIdea, userFeedback);
    }
  };

  useEffect(() => {
    if (
      globalState?.selectedAIModel === AIModelType.PERSONALIZED_AI &&
      props.appsState["name"] === "reply" &&
      props.endOfResponse &&
      !props.appsAIResponse[props.openChatId]
    ) {
      handleRoleChange("team lead");
    }
  }, [props.appsState["name"]]);

  const handlenewRoles = () => {
    if (props.currentUserDetails.phoenixUserId && props.openChatId) {
      setCustomRole(true);
    }

    setdataToFetchSuggestions({
      userId: props.currentUserDetails.phoenixUserId,
      chatId: props.openChatId,
    });
  };

  // Keep HEAD custom role change handler that uses selectedRole state and localStorage
  const handleRoleChange = (eventOrValue: any) => {
    const selectedValue =
      typeof eventOrValue === "string"
        ? eventOrValue
        : eventOrValue.target.value;

    if (!selectedValue) return;
    setSelectedRole(selectedValue); // KEEP from HEAD — sets local state

    // Save per-chat so each chat ID keeps its own role independently
    if (props.openChatId) {
      saveToLocalStorageEncrypted(
        `rectify_ai_role_${props.openChatId}`,
        selectedValue,
      );
    }
    // Also keep the global key so existing code that reads LTR_ROLE_TYPE still works
    localStorage.setItem("LTR_ROLE_TYPE", selectedValue);
    props.setChatBasedRoleState({
      ...props.chatBasedRoleState,
      [props.openChatId]: selectedValue,
    });

    props.clearFeedback();
    props.clearMessageId();

    if (selectedValue !== "Choose your role") {
      lastMsgReplyAsSelectedRole(eventOrValue, {}, selectedValue);
    }
  };

  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [roleCustomDp, setRoleCustomDp] = useState({});
  const handleDeleteCustomRole = async () => {
    if (isConfirmed == false) return;
    let { e, id, name }: any = roleCustomDp;
    if (isConfirmed) {
      e.target.value = "Choose your role";
      handleRoleChange(e);

      try {
        await API.deleteCustomRole(id);

        enqueueSnackbar(`Custom role "${name}" deleted successfully.`, {
          variant: "info",
          autoHideDuration: 3000,
        });
        setRoleCustomDp({});
        setIsConfirmed(false);
        await getListCustomRoles();
        // setDefaultRoleSelected("Choose your role"); // Removed unused defaultRoleSelected
        saveToLocalStorage("LTR_ROLE_TYPE", "Choose your role");
      } catch (error) {
        enqueueSnackbar(`Something went wrong. Please try again later.`, {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    }
  };

  useEffect(() => {
    handleDeleteCustomRole();
  }, [isConfirmed]);

  const deleteCustomRole = async (e: any, name: string, id: string) => {
    setRoleCustomDp({ e, name, id });
    e.stopPropagation();
    setIsOpen(true);

    setConfirmMessage(
      `Are you sure you want to delete the custom role "${name}"?`,
    );
  };

  const editCustomRole = (e: any, name: string, id: string) => {
    e.stopPropagation();
    const selectedRole = (listCustomRole as any[]).find((r) => r._id === id);
    if (selectedRole) {
      setCustomRoleToEdit(selectedRole);
      setCustomRole(true);
      setRoleDropdownOpen(false);
    }
  };

  // Modified extraction function that works incrementally
  const extractHeadingAndContentFromAIResStreaming = (data: string) => {
    const regex =
      /(?:\d+\.\s)?\*\*([^*]+)\*\*:\s*([^\n]+(?:\n(?!\d+\.\s?\*\*)[^\n]+)*)/g;

    const matches = [...data.matchAll(regex)];

    if (matches.length === 0) {
      // Fallback to old format for backward compatibility
      const oldRegex = /(\d+\.\s)?\*\*"?'?([^*]*)\*\*:?([^*]*)/g;
      const oldMatches = [...data.matchAll(oldRegex)];

      return oldMatches.map((match) => ({
        heading: match[2]?.trim() || "",
        content: match[3]?.replace(/['"]/g, "").trim() || "",
      }));
    }

    const sections = matches.map((match) => ({
      heading: match[1]?.trim() || "",
      content: match[2]?.trim() || "",
    }));

    return sections;
  };

  // Modified useEffect to handle streaming extraction
  useEffect(() => {
    setErrorMessage("");
    checkForAppConnection();

    const currentResponse = props.appsAIResponse[props.openChatId];

    if (!currentResponse || typeof currentResponse !== "string") {
      return;
    }

    if (props.appsState["name"] === "reply") {
      // Streaming effect at line ~859 already appends/updates the
      // assistant message in replyMessageHistory. No additional
      // processing is needed here.
    }
  }, [
    props.appsAIResponse[props.openChatId],
    props.appsState,
    props.openChatId,
    props.endOfResponse,
  ]);

  // Function to extract tasks incrementally from streaming text
  const extractTasksIncremental = (text: string) => {
    // Matches new single-section format:
    //   - Task: X\n  - Assigned to: Y\n  - Due date: Z
    // Also handles legacy two-section format (Assignee:) for backwards compat with cached responses.
    const taskRegex =
      /-\s*Task:\s*(.+?)\n\s*-\s*(?:Assigned to|Assignee):\s*(.+?)\n\s*-\s*Due date:\s*(.+?)(?=\n|$)|-\s*Task:\s*(.+?)\n\s*-\s*Due date:\s*(.+?)(?=\n|$)|-\s*Task:\s*(.+?)(?=\n|$)/g;

    const matches = [];
    let match;

    while ((match = taskRegex.exec(text)) !== null) {
      if (match[1]) {
        // Format 1: Task + Assigned to/Assignee + Due date
        matches.push({
          task: match[1]?.trim(),
          assignee: match[2]?.trim() || "Unassigned",
          dueDate: match[3]?.trim() || "Unspecified",
        });
      } else if (match[4]) {
        // Format 2: Task + Due date only
        matches.push({
          task: match[4]?.trim(),
          assignee: "Unassigned",
          dueDate: match[5]?.trim() || "Unspecified",
        });
      } else if (match[6]) {
        // Format 3: Task only
        matches.push({
          task: match[6]?.trim(),
          assignee: "Unassigned",
          dueDate: "Unspecified",
        });
      }
    }

    return matches;
  };

  // Function to extract meetings incrementally from streaming text
  const extractMeetingsIncremental = (text: string) => {
    return parseMeetingsFromRegex(text);
  };

  // Add this useEffect to process streaming responses
  useEffect(() => {
    const currentResponse = props.appsAIResponse[props.openChatId];

    if (!currentResponse || typeof currentResponse !== "string") {
      return;
    }

    if (props.appsState["name"] === "todo") {
      const tasks = extractTasksIncremental(currentResponse);
      if (tasks.length > 0) {
        // setStreamingTodos(tasks); // Removed unused streamingTodos
      }
    } else if (props.appsState["name"] === "meeting") {
      const meetings = extractMeetingsIncremental(currentResponse);
      if (meetings.length > 0) {
        // setStreamingMeetings(meetings); // Removed unused streamingMeetings
      }
    }

    // Reset streaming data when response is complete
    if (props.endOfResponse) {
      // setStreamingTodos([]); // Removed unused streamingTodos
      // setStreamingMeetings([]); // Removed unused streamingMeetings
    }
  }, [
    props.appsAIResponse[props.openChatId],
    props.appsState["name"],
    props.endOfResponse,
  ]);

  // Reload the per-chat role whenever the open chat changes.
  // If this chat has no saved role, always show "Choose your role" — never bleed
  // the last globally-used role into a fresh/unrelated chat.
  useEffect(() => {
    if (!props.openChatId) return;
    const perChatRole = getFromLocalStorageEncrypted(
      `rectify_ai_role_${props.openChatId}`,
    );
    if (perChatRole) {
      setSelectedRole(perChatRole || "Choose your role");
    } else {
      // No per-chat role yet — fall back to global preference
      const globalRole = getFromLocalStorage("LTR_ROLE_TYPE");
      setSelectedRole(globalRole || "Choose your role");
    }
  }, [props.openChatId]);

  const messageReplyModal = () => {
    const isLoading = props.skeletonLoader || props.appsDisabled;
    const isStreamingNow = Boolean(
      props.globalState?.isUserManuallyAborted?.isStreaming,
    );
    const isAborted = props.globalState?.isUserManuallyAborted?.isAborted;

    const toggleReplyExpand = (index: number) => {
      setReplyExpandedMessages((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index],
      );
    };

    const renderReplyMessage = (
      msg: { role: "user" | "assistant"; content: any; label?: string },
      index: number,
    ) => {
      const isUser = msg.role === "user";
      const isExpanded = replyExpandedMessages.includes(index);

      if (isUser) {
        return (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "12px",
            }}
          >
            <div className={classes.userBubble}>
              {msg.label ||
                (typeof msg.content === "string"
                  ? msg.content
                  : JSON.stringify(msg.content))}
            </div>
          </div>
        );
      }

      // Assistant Reply logic - handle both parsed array and string content
      let sections;
      if (Array.isArray(msg.content)) {
        sections = msg.content;
      } else if (typeof msg.content === "string") {
        sections = extractHeadingAndContentFromAIResStreaming(msg.content);
      } else if (typeof msg.content === "object" && msg.content !== null) {
        sections = [msg.content];
      } else {
        sections = [];
      }

      const contentLength =
        typeof msg.content === "string"
          ? msg.content.length
          : sections.reduce(
              (acc, s) =>
                acc + (s.heading?.length || 0) + (s.content?.length || 0),
              0,
            );
      const isLong = contentLength > 350;

      return (
        <div key={index} style={{ marginBottom: "16px" }}>
          <div style={{ position: "relative" }}>
            <div
              style={{
                maxHeight: isExpanded ? "none" : "250px",
                overflow: isExpanded ? "unset" : "hidden",
                position: "relative",
                width: "92%",
              }}
            >
              {sections.length > 0 ? (
                sections.map((data, idx) => (
                  <Card
                    key={idx}
                    elevation={0}
                    className={classes.cardFadeIn}
                    style={{
                      borderRadius: "4px 20px 20px 20px",
                      border: "1px solid rgba(74, 130, 225, 0.14)",
                      borderLeft: "3px solid rgba(74, 130, 225, 0.35)",
                      boxShadow:
                        "0 4px 16px rgba(0,0,0,0.06), 0 1px 4px rgba(74,130,225,0.08)",
                      marginBottom: "10px",
                      background: "var(--rectify-bg-primary, #ffffff)",
                    }}
                    dir={isRTLText(data.heading) ? "rtl" : "ltr"}
                  >
                    <CardContent sx={{ padding: "14px 16px !important" }}>
                      <Box
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <Typography
                          variant="h6"
                          style={{
                            fontSize: actionIconSize,
                            fontWeight: 700,
                            color: "var(--rectify-text-primary, #1e293b)",
                            fontFamily: "'Inter', sans-serif",
                          }}
                        >
                          {data.heading || "Reply Option"}
                        </Typography>
                        <Box>{copyIcon(data.content, index + idx * 100)}</Box>
                      </Box>
                      <Typography
                        variant="body2"
                        style={{
                          marginTop: "8px",
                          whiteSpace: "pre-wrap",
                          color: "var(--rectify-text-primary, #444)",
                          fontSize: "12.5px",
                          lineHeight: 1.6,
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        {data.content}
                      </Typography>
                      <Box className={classes.responseFooter} sx={{ mt: 1 }}>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() =>
                            props.insertResponseIntoInputField(
                              props.globalState?.getCleanText(data.content) ||
                                "",
                            )
                          }
                          sx={{
                            fontSize: "11px",
                            textTransform: "none",
                            background: "var(--rectify-text-link, #4a82e1)",
                            borderRadius: "16px",
                            padding: "4px 16px",
                            margin: "4px 0",
                            "&:hover": {
                              background: "var(--rectify-text-link, #4a82e1)",
                              opacity: 0.85,
                            },
                          }}
                        >
                          Insert
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div
                  style={{
                    padding: "10px",
                    fontSize: "14px",
                    whiteSpace: "pre-wrap",
                    color: "var(--rectify-text-primary, #333)",
                    // color: "var(--rectify-text-secondary, #333)", // Original
                  }}
                >
                  {typeof msg.content === "string" && msg.content.trim() !== ""
                    ? handleFormatting(msg.content)
                    : null}
                </div>
              )}
            </div>
            {!isExpanded && isLong && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "40px",
                  background:
                    "linear-gradient(transparent, var(--rectify-bg-secondary, #edf2fb))",
                  pointerEvents: "none",
                }}
              />
            )}
            {/* Collapse/Expand — inside relative wrapper, same position as More Ideas */}
            {isLong && (
              <Button
                size="small"
                onClick={() => toggleReplyExpand(index)}
                startIcon={
                  isExpanded ? (
                    <ExpandLessIcon style={{ fontSize: "14px" }} />
                  ) : (
                    <ExpandMoreIcon style={{ fontSize: "14px" }} />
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
                  background: "var(--rectify-bg-secondary, #edf2fb)",
                  borderRadius: "10px",
                  lineHeight: 1.4,
                  fontFamily: "'Inter', sans-serif",
                  zIndex: 1,
                }}
              >
                {isExpanded ? "Collapse" : "Expand"}
              </Button>
            )}
          </div>

          {/* Action icons + Insert — all LEFT aligned */}
          {(index < replyMessageHistory.length - 1 ||
            props.endOfResponse ||
            props.globalState?.isSuggestionModalClick?.isModalStream) && (
            <div
              style={{
                display: "flex",
                gap: "4px",
                alignItems: "center",
                marginTop: "4px",
                padding: "0 4px",
              }}
            >
              <Tooltip title="Edit & Regenerate" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      replyEditingIndex === index
                        ? "rgba(74,130,225,0.10)"
                        : undefined,
                    color: replyEditingIndex === index ? "#4a82e1" : undefined,
                  }}
                  onClick={() =>
                    setReplyEditingIndex(
                      replyEditingIndex === index ? null : index,
                    )
                  }
                >
                  <EditOutlinedIcon style={{ fontSize: actionIconSize }} />
                </div>
              </Tooltip>

              <Tooltip title="Good response" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      replyLocalRatings[index] === 1
                        ? "rgba(46,182,125,0.15)"
                        : undefined,
                    color:
                      replyLocalRatings[index] === 1 ? "#2eb67d" : undefined,
                  }}
                  onClick={() => {
                    const cur = replyLocalRatings[index] === 1;
                    const rating = cur ? 0 : 1;
                    setReplyLocalRatings({
                      ...replyLocalRatings,
                      [index]: rating,
                    });
                    props.handleFeedback(
                      rating === 0 ? null : rating,
                      getMessageKey(msg, index),
                    );
                  }}
                >
                  {replyLocalRatings[index] === 1 ? (
                    <ThumbUpIcon style={{ fontSize: actionIconSize }} />
                  ) : (
                    <ThumbUpOutlinedIcon style={{ fontSize: actionIconSize }} />
                  )}
                </div>
              </Tooltip>

              <Tooltip title="Bad response" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      replyLocalRatings[index] === -1
                        ? "rgba(234,67,53,0.15)"
                        : undefined,
                    color:
                      replyLocalRatings[index] === -1 ? "#ea4335" : undefined,
                  }}
                  onClick={() => {
                    const cur = replyLocalRatings[index] === -1;
                    const rating = cur ? 0 : -1;
                    setReplyLocalRatings({
                      ...replyLocalRatings,
                      [index]: rating,
                    });
                    props.handleFeedback(
                      rating === 0 ? null : rating,
                      getMessageKey(msg, index),
                    );
                  }}
                >
                  {replyLocalRatings[index] === -1 ? (
                    <ThumbDownIcon style={{ fontSize: actionIconSize }} />
                  ) : (
                    <ThumbDownOutlinedIcon
                      style={{ fontSize: actionIconSize }}
                    />
                  )}
                </div>
              </Tooltip>
            </div>
          )}

          {replyEditingIndex === index && (
            <div style={{ marginTop: "8px", padding: "0 10px" }}>
              <Feedback
                aiResponse={
                  typeof msg.content === "string"
                    ? msg.content
                    : JSON.stringify(msg.content)
                }
                setShowFeedbackBox={() => setReplyEditingIndex(null)}
                handleFeedbackResponseCall={(feedback) => {
                  handleFeedbackResponseCall(feedback);
                  setReplyEditingIndex(null);
                }}
              />
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "98%",
          minHeight: 0,
        }}
      >
        {/* Role selector — kept from HEAD (custom role changes) */}
        <Box
          className={classes.msgReplyAsText}
          style={{
            flexShrink: 0,
            padding: "10px",
            display:
              globalState?.selectedAIModel === AIModelType.PERSONALIZED_AI
                ? "none"
                : "flex",
          }}
        >
          <DialogsContext
            setIsOpen={setIsOpen}
            isOpen={isOpen}
            isConfirmed={setIsConfirmed}
            message={confirmMessage}
          />
          <form
            style={{
              backgroundColor: "transparent",
              left: "50%",
              display: customRole ? "none" : "flex",
              alignItems: "center",
              gap: "0.6rem",
              borderRadius: "12px",
              marginRight: userUrl == REACT_APP_WHATSAPP_HOST ? "1.2rem" : 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Select
              open={roleDropdownOpen}
              onOpen={() => !customRole && setRoleDropdownOpen(true)}
              onClose={() => setRoleDropdownOpen(false)}
              disabled={
                isLoading || isStreamingNow || currentErrorMess.length > 2
              }
              name="role"
              id="roles"
              value={selectedRole || "Choose your role"}
              onChange={handleRoleChange}
              onClick={(e) => {
                if (customRole) {
                  e.preventDefault();
                  return;
                }
                e.stopPropagation();
              }}
              className={`custom-role-select ${classes.selectOptionStyle}`}
              displayEmpty
              sx={{
                borderRadius: "12px",
                fontFamily: "'Inter', sans-serif",
                fontSize: "13px",
                background: "var(--rectify-bg-primary, #fff)",
                color: "var(--rectify-text-primary, #333)",
                maxHeight: "3.2em",
                minWidth: "18em",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(74,130,225,0.25)",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#4a82e1",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(74,130,225,0.4)",
                },
                "& .MuiSelect-select": {
                  padding: "12px 16px",
                },
              }}
              MenuProps={{
                PaperProps: {
                  sx: {
                    background: "var(--rectify-bg-primary, #fff)",
                    color: "var(--rectify-text-primary, #333)",
                    borderRadius: "12px",
                    border:
                      "1px solid var(--rectify-border, rgba(74,130,225,0.12))",
                    boxShadow: "0 8px 28px rgba(0,0,0,0.18)",
                    maxHeight: "280px",
                    mt: "4px",
                    "& .MuiMenuItem-root": {
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "13px",
                      color: "var(--rectify-text-primary, #333)",
                      borderRadius: "8px",
                      mx: "4px",
                      my: "1px",
                      "&:hover": {
                        background:
                          "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
                      },
                      "&.Mui-selected": {
                        background: "rgba(74,130,225,0.12)",
                      },
                    },
                    "& .MuiListSubheader-root": {
                      background: "var(--rectify-bg-primary, #fff)",
                      color: "var(--rectify-text-secondary, #8a9bb5)",
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    },
                  },
                },
              }}
              renderValue={(selected) => {
                const predefined = optionForRoles.find(
                  (role) => role.value === selected,
                );

                if (predefined) {
                  return (
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <span
                        dangerouslySetInnerHTML={{
                          __html: predefined.emojiIcon,
                        }}
                      />
                      <span style={{ marginLeft: "0.5rem" }}>
                        {predefined.label}
                      </span>
                    </div>
                  );
                }
                const customRoleItem: any = listCustomRole.find(
                  (role: any) => role.name === selected,
                );
                if (customRoleItem) {
                  const matchedImage: any = images.find(
                    (img: any) => img.label === customRoleItem.label,
                  );

                  const IconComponent = matchedImage?.Icon;

                  return (
                    <div style={{ display: "flex", alignItems: "center" }}>
                      {IconComponent ? (
                        <Avatar
                          sx={{
                            width: 20,
                            height: 20,
                          }}
                        >
                          <IconComponent
                            style={{ fontSize: 10, color: "rgb(8, 75, 142)" }}
                          />
                        </Avatar>
                      ) : (
                        <AccountCircleIcon
                          style={{
                            fontSize: 20,
                            color:
                              "var(--rectify-text-secondary, rgb(8, 75, 142))",
                          }}
                        />
                      )}
                      <span style={{ marginLeft: "0.5rem" }}>
                        {customRoleItem.name}
                      </span>
                    </div>
                  );
                }

                return selected;
              }}
            >
              <InputLabel htmlFor="grouped-native-select">
                <MenuItem
                  value={""}
                  sx={{
                    fontSize: "11px",
                    fontFamily: "'Inter', sans-serif",
                    color: "var(--rectify-text-secondary, #8a9bb5)",
                    fontWeight: 600,
                    letterSpacing: "0.3px",
                    textTransform: "uppercase",
                    pointerEvents: "none",
                  }}
                >
                  Predefined Roles
                </MenuItem>
              </InputLabel>

              {optionForRoles.map((role, index) => (
                <MenuItem key={index} value={role.value}>
                  <span dangerouslySetInnerHTML={{ __html: role.emojiIcon }} />
                  <span style={{ marginLeft: "0.5rem" }}>{role.label}</span>
                </MenuItem>
              ))}

              {listCustomRole && listCustomRole.length > 0 && (
                <InputLabel htmlFor="grouped-native-select">
                  <MenuItem
                    value={""}
                    sx={{
                      fontSize: "11px",
                      fontFamily: "'Inter', sans-serif",
                      color: "var(--rectify-text-secondary, #8a9bb5)",
                      fontWeight: 600,
                      letterSpacing: "0.3px",
                      textTransform: "uppercase",
                      pointerEvents: "none",
                    }}
                  >
                    {" "}
                    My Custom Roles
                  </MenuItem>
                </InputLabel>
              )}

              {listCustomRole.map((v: any, key) => {
                const matchedImage: any = images.find(
                  (img: any) => img.label === v.label,
                );

                const IconComponent = matchedImage?.Icon;

                return (
                  <MenuItem key={key} value={v.name}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {IconComponent ? (
                          <Avatar
                            sx={{
                              width: 20,
                              height: 20,
                            }}
                          >
                            <IconComponent
                              style={{ fontSize: 10, color: "rgb(8, 75, 142)" }}
                            />
                          </Avatar>
                        ) : (
                          <AccountCircleIcon
                            style={{ fontSize: 20, color: "rgb(8, 75, 142)" }}
                          />
                        )}
                        {v.name}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexDirection: "row",
                        }}
                      >
                        <div onClick={(e) => editCustomRole(e, v.name, v._id)}>
                          <ModeEditIcon
                            className="custom-trash-icon"
                            sx={{
                              color: "#00a1f5",
                              cursor: "pointer",
                              fontSize: "1.1rem",
                            }}
                          />
                        </div>
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCustomRole(e, v.name, v._id);
                          }}
                        >
                          <DeleteIcon
                            className="custom-trash-icon"
                            sx={{
                              color: "#c9273a",
                              cursor: "pointer",
                              fontSize: "1.1rem",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </MenuItem>
                );
              })}
            </Select>
            <Box sx={{ flexShrink: 0 }}>
              <Tooltip title="Add new role" placement="bottom">
                <AddIcon
                  style={{
                    background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
                    color: "#fff",
                    borderRadius: "50%",
                    cursor: "pointer",
                    padding: "4px",
                    fontSize: "26px",
                    boxShadow: "0 2px 6px rgba(74,130,225,0.3)",
                    display: "flex",
                  }}
                  id="add-new-role-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlenewRoles();
                  }}
                />
              </Tooltip>
            </Box>
          </form>
        </Box>

        <Collapse in={customRole} timeout={300} unmountOnExit>
          <CustomRolePage
            fx={() => {
              getListCustomRoles();
              setCustomRole(false);
              props.setChatBasedRoleState((prev: any) => ({
                ...prev,
                [props.openChatId]: "Choose your role",
              }));
              setTimeout(() => setCustomRoleToEdit(null), 100);
            }}
            dataToFetchSuggestions={dataToFetchSuggestions}
            editData={customRoleToEdit}
          />
        </Collapse>

        <Divider className={classes.dividerStyle} style={{ margin: 0 }} />

        {/* Message thread — hidden while the Custom Role editor is open */}
        {currentErrorMess && currentErrorMess.length > 2 ? (
          <div className={classes.connectServerErr}>
            <div className={classes.errorMsg}>
              <div className={classes.noMeetingTextRightPane}>
                <EmptyState 
                   headline="Status" 
                   subline={currentErrorMess}
                   classes={classes}
                />
              </div>
              <Tooltip
                title={
                  tooltipEnable ? "Feature is enabled" : "Feature is disabled"
                }
              >
                <Switch
                  onChange={() => handleChatIDSwitchMain()}
                  sx={ChatGptStyle.switchStyles}
                />
              </Tooltip>
            </div>
          </div>
        ) : (
          <Box
            ref={replyScrollRef}
            onScroll={handleReplyScroll}
            style={{
              flex: 1,
              overflowY: "auto",
              display: customRole ? "none" : "flex",
              flexDirection: "column",
              padding: "8px 10px 60px",
              backgroundColor: "var(--rectify-bg-secondary, #edf2fb)",
              minHeight: 0,
            }}
          >
            {replyMessage && (
              <Box
                sx={{
                  mb: 2,
                  p: 1.5,
                  bgcolor: "rgb(74 130 225 / 10%)",
                  borderRadius: "10px",
                  border: "1px dashed #4a82e1",
                }}
              >
                <Typography
                  sx={{
                    fontSize: footerIconSize,
                    color: "#4a82e1",
                    fontWeight: 700,
                    mb: 0.5,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Selected Message
                </Typography>
                <Typography
                  sx={{
                    fontSize: "14px",
                    color: "var(--rectify-text-secondary, #333)",
                    fontStyle: "italic",
                  }}
                >
                  "{replyMessage}"
                </Typography>
              </Box>
            )}

            {replyMessageHistory.length === 0 &&
              !isLoading &&
              !isAborted &&
              !isStreamingNow && (
                <div className={classes.noMeetingTextRightPane}>
                  {!selectedRole || selectedRole === "Choose your role"
                    ? "Please select a role to generate reply options..."
                    : "No reply generated yet. Click the refresh button to generate a reply."}
                </div>
              )}

            {isAborted && replyMessageHistory.length === 0 && (
              <Box sx={{ mb: 1 }}>
                {showAbortMessage(props.globalState, classes)}
              </Box>
            )}

            {replyMessageHistory.map((msg, idx) =>
              renderReplyMessage(msg, idx),
            )}

            {(isLoading ||
              ((!props.endOfResponse || isStreamingNow) &&
                !isAborted &&
                !(
                  replyMessageHistory[replyMessageHistory.length - 1]?.role ===
                    "assistant" &&
                  replyMessageHistory[replyMessageHistory.length - 1]?.content
                ))) &&
              props.appsAIResponse[props.openChatId] == 0 && (
                <div style={{ padding: "0 10px 10px" }}>{loader()}</div>
              )}

            {isAborted && replyMessageHistory.length > 0 && (
              <Box sx={{ mb: 1 }}>
                {showAbortMessage(props.globalState, classes)}
              </Box>
            )}
          </Box>
        )}
      </div>
    );
  };
  const moreIdeasModal = () => {
    const isLoading = props.skeletonLoader || props.appsDisabled;
    const isStreamingNow = Boolean(
      props.globalState?.isUserManuallyAborted?.isStreaming,
    );
    const isAborted = props.globalState?.isUserManuallyAborted?.isAborted;

    const activeFeedbackHandler = handleMoreIdeasFeedback;

    const toggleIdeaExpand = (index: number) => {
      setIdeaExpandedMessages((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index],
      );
    };

    const renderIdeaMessage = (
      msg: { role: "user" | "assistant"; content: string; label?: string },
      index: number,
    ) => {
      const isUser = msg.role === "user";
      const isExpanded = ideaExpandedMessages.includes(index);
      const isLong = msg.content.length > 280;

      if (isUser) {
        return (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "12px",
            }}
          >
            <div className={classes.userBubble}>{msg.label || msg.content}</div>
          </div>
        );
      }

      // Assistant message
      return (
        <div key={index} style={{ marginBottom: "16px" }}>
          <div style={{ position: "relative" }}>
            <div
              style={{
                maxHeight: isExpanded ? "none" : "120px",
                overflow: isExpanded ? "visible" : "hidden",
                position: "relative",
                width: "92%",
              }}
              dir={isRTLText(msg) ? "rtl" : "ltr"}
            >
              <div
                className={classes.assistantChatBubble}
                tabIndex={0}
                onKeyDown={handleKeyDownCopy}
                onCopy={handleCopyEvent}
                dir={isRTLText(msg.content) ? "rtl" : "ltr"}
              >
                {handleFormatting(msg.content)}
              </div>
              {!isExpanded && isLong && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: "40px",
                    background:
                      "linear-gradient(transparent, var(--rectify-bg-secondary, #edf2fb))",
                    pointerEvents: "none",
                    borderRadius: "0 0 20px 20px",
                  }}
                  dir={isRTLText(msg.content) ? "rtl" : "ltr"}
                />
              )}
            </div>

            {/* Expand/Collapse — pill at the bubble mouth */}
            {isLong && (
              <Button
                size="small"
                onClick={() => toggleIdeaExpand(index)}
                startIcon={
                  isExpanded ? (
                    <ExpandLessIcon style={{ fontSize: "14px" }} />
                  ) : (
                    <ExpandMoreIcon style={{ fontSize: "14px" }} />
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
                  background: "var(--rectify-bg-secondary, #edf2fb)",
                  borderRadius: "10px",
                  lineHeight: 1.4,
                  fontFamily: "'Inter', sans-serif",
                  zIndex: 1,
                }}
              >
                {isExpanded ? "Collapse" : "Expand"}
              </Button>
            )}
          </div>

          {/* Action icons — LEFT aligned, lightweight */}
          {(index < meetingMessageHistory.length - 1 ||
            props.endOfResponse ||
            props.globalState?.isSuggestionModalClick?.isModalStream) && (
            <div
              style={{
                display: "flex",
                gap: "4px",
                flexDirection: "row",
                alignItems: "flex-start",
                marginTop: isLong ? "20px" : "4px",
                padding: "0 4px",
              }}
            >
              {/* Insert */}

              {/* Edit & Regenerate */}
              <Tooltip title="Edit & Regenerate" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      ideaEditingIndex === index
                        ? "rgba(74,130,225,0.10)"
                        : undefined,
                    color: ideaEditingIndex === index ? "#4a82e1" : undefined,
                  }}
                  onClick={() =>
                    setIdeaEditingIndex(
                      ideaEditingIndex === index ? null : index,
                    )
                  }
                >
                  <EditOutlinedIcon style={{ fontSize: actionIconSize }} />
                </div>
              </Tooltip>

              {/* Copy */}
              <Tooltip title="Copy to clipboard" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      copyCard === index ? "rgba(46,182,125,0.15)" : undefined,
                    color: copyCard === index ? "#2eb67d" : undefined,
                  }}
                  onClick={() => handleCopy(msg.content, index)}
                >
                  {copyCard === index ? (
                    <CheckIcon style={{ fontSize: actionIconSize }} />
                  ) : (
                    <ContentCopyIcon style={{ fontSize: actionIconSize }} />
                  )}
                </div>
              </Tooltip>

              <Tooltip title="Good response" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      ideaFeedbackMap[getMessageKey(msg, index)]?.rating === 1
                        ? "rgba(46,182,125,0.15)"
                        : undefined,
                    color:
                      ideaFeedbackMap[getMessageKey(msg, index)]?.rating === 1
                        ? "#2eb67d"
                        : undefined,
                  }}
                  onClick={() => {
                    const messageKey = getMessageKey(msg, index);
                    const curRating =
                      ideaFeedbackMap[messageKey]?.rating || null;
                    const rating = curRating === 1 ? null : 1;
                    activeFeedbackHandler(rating, messageKey);
                  }}
                >
                  {ideaFeedbackMap[getMessageKey(msg, index)]?.rating === 1 ? (
                    <ThumbUpIcon style={{ fontSize: actionIconSize }} />
                  ) : (
                    <ThumbUpOutlinedIcon style={{ fontSize: actionIconSize }} />
                  )}
                </div>
              </Tooltip>

              {/* Thumbs Down */}
              <Tooltip title="Bad response" placement="top">
                <div
                  className={classes.actionBtn}
                  style={{
                    background:
                      ideaFeedbackMap[getMessageKey(msg, index)]?.rating === -1
                        ? "rgba(234,67,53,0.15)"
                        : undefined,
                    color:
                      ideaFeedbackMap[getMessageKey(msg, index)]?.rating === -1
                        ? "#ea4335"
                        : undefined,
                  }}
                  onClick={() => {
                    const messageKey = getMessageKey(msg, index);
                    const curRating =
                      ideaFeedbackMap[messageKey]?.rating || null;
                    const rating = curRating === -1 ? null : -1;
                    activeFeedbackHandler(rating, messageKey);
                  }}
                >
                  {ideaFeedbackMap[getMessageKey(msg, index)]?.rating === -1 ? (
                    <ThumbDownIcon style={{ fontSize: actionIconSize }} />
                  ) : (
                    <ThumbDownOutlinedIcon
                      style={{ fontSize: actionIconSize }}
                    />
                  )}
                </div>
              </Tooltip>
              <Tooltip title="Insert into message field" placement="bottom">
                <Button
                  size="small"
                  variant="contained"
                  onClick={() =>
                    props.insertResponseIntoInputField(
                      props.globalState?.getCleanText(msg.content) || "",
                    )
                  }
                  style={{
                    fontSize: "11px",
                    padding: "2px 12px",
                    textTransform: "capitalize",
                    background: "linear-gradient(135deg, #3a6fd8, #5d96f5)",
                    borderRadius: "18px",
                    fontWeight: 600,
                    boxShadow: "0 2px 6px rgba(74,130,225,0.2)",
                    fontFamily: "'Inter', sans-serif",
                    marginLeft: "8px",
                  }}
                  disabled={!msg.content}
                >
                  Insert
                </Button>
              </Tooltip>
            </div>
          )}

          {/* Inline Feedback Box */}
          {ideaEditingIndex === index && (
            <div style={{ marginTop: "8px", padding: "0 10px" }}>
              <Feedback
                aiResponse={msg.content}
                setShowFeedbackBox={() => setIdeaEditingIndex(null)}
                handleFeedbackResponseCall={(feedback) => {
                  handleFeedbackResponseCall(feedback);
                  setIdeaEditingIndex(null);
                }}
              />
            </div>
          )}
        </div>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "98%",
          minHeight: 0,
        }}
      >
        {/* ── Idea selector + memory toggle ─────────────────────────── */}
        <div style={{ flexShrink: 0 }}>
          <Box className={classes.msgReplyAsText}>
            <form style={{ width: "100%" }}>
              <Select
                disabled={
                  isLoading || isStreamingNow || currentErrorMess.length > 2
                }
                name="role"
                id="roles"
                value={selectedIdea}
                onChange={handleIdeaChange}
                onClick={(e) => e.stopPropagation()}
                className={classes.selectOptionStyle}
                displayEmpty
                MenuProps={selectSeprateStyle()}
              >
                {moreIdeas.map((idea, idx) => (
                  <MenuItem
                    key={idx}
                    value={idea.value}
                    style={{ gap: "10px" }}
                  >
                    <span
                      dangerouslySetInnerHTML={{ __html: idea.emojiIcon }}
                    />
                    <span style={{ marginLeft: "0.5rem" }}>{idea.label}</span>
                  </MenuItem>
                ))}
              </Select>
            </form>
          </Box>

          <Divider />
        </div>

        {/* ── Error state ───────────────────────────────────────────── */}
        {currentErrorMess && currentErrorMess.length > 2 ? (
          <div className={classes.connectServerErr}>
            <div className={classes.errorMsg}>
              <div className={classes.noMeetingTextRightPane}>
                <EmptyState 
                   headline="Status" 
                   subline={currentErrorMess}
                   classes={classes}
                />
              </div>
              <Tooltip
                title={
                  tooltipEnable ? "Feature is enabled" : "Feature is disabled"
                }
              >
                <Switch
                  onChange={() => handleChatIDSwitchMain()}
                  sx={ChatGptStyle.switchStyles}
                />
              </Tooltip>
            </div>
          </div>
        ) : (
          <Box
            ref={ideaScrollRef}
            onScroll={handleIdeaScroll}
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              padding: "8px 10px 60px",
              backgroundColor: "var(--rectify-bg-secondary, #edf2fb)",
              minHeight: 0,
            }}
          >
            {/* Empty state */}
            {ideaMessageHistory.length === 0 && !isLoading && !isAborted && (
              <EmptyState 
                headline="No content generated" 
                subline="Please select an idea to generate content..."
                classes={classes}
              />
            )}

            {/* Abort message at top of thread */}
            {isAborted && ideaMessageHistory.length === 0 && (
              <Box sx={{ mb: 1 }}>
                {showAbortMessage(props.globalState, classes)}
              </Box>
            )}

            {/* Message bubbles */}
            {ideaMessageHistory.map((msg, idx) => renderIdeaMessage(msg, idx))}
            {(isLoading ||
              ((!props.endOfResponse || isStreamingNow) &&
                !isAborted &&
                !(
                  ideaMessageHistory[ideaMessageHistory.length - 1]?.role ===
                    "assistant" &&
                  ideaMessageHistory[ideaMessageHistory.length - 1]?.content
                ))) &&
              props.appsAIResponse[props.openChatId] == 0 && (
                <div style={{ padding: "0 10px 10px" }}>{loader()}</div>
              )}

            {/* Abort message inline at end of thread */}
            {isAborted && ideaMessageHistory.length > 0 && (
              <Box sx={{ mb: 1 }}>
                {showAbortMessage(props.globalState, classes)}
              </Box>
            )}
          </Box>
        )}
      </div>
    );
  };

  const handleClearConversation = () => {
    if (props.appsState.name === "idea") {
      setIdeaMessageHistory([]);
      setIdeaExpandedMessages([]);
      setIdeaEditingIndex(null);
      setIdeaFeedbackMap({});
      removeFromLocalStorage(`rectify_ai_ideaHistory_${props.openChatId}`);
    } else if (props.appsState.name === "reply") {
      setReplyMessageHistory([]);
      setReplyExpandedMessages([]);
      setReplyEditingIndex(null);
      setReplyLocalRatings({});
      removeFromLocalStorage(`rectify_ai_replyHistory_${props.openChatId}`);
    } else if (props.appsState.name === "todo") {
      setTodoMessageHistory([]);
      setTodoExpandedMessages([]);
      setTodoEditingIndex(null);
      setTodoLocalRatings({});
      removeFromLocalStorage(`rectify_ai_todoHistory_${props.openChatId}`);
    } else if (props.appsState.name === "meeting") {
      setMeetingMessageHistory([]);
      setMeetingExpandedMessages([]);
      setMeetingEditingIndex(null);
      setMeetingLocalRatings({});
      removeFromLocalStorage(`rectify_ai_meetingHistory_${props.openChatId}`);
    }
    removeFromLocalStorage(
      `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
    );
    props.setAppsAIResponse("", props.openChatId);
  };

  const renderApps = () => {
    switch (props.appsState["name"]) {
      case "reply":
        return messageReplyModal();
      case "todo":
        return showAITodoResponse();
      case "meeting":
        return showAIMeetResponse();
      case "idea":
        return moreIdeasModal();
      default:
        return null;
    }
  };

  const handleAddPremium = () => {
    window.open(REACT_APP_RECTIFY_APP_PRIMIUM_PAGE, "_blank");
  };

  const getLatestFeedback = (history: any[]) => {
    const lastUserMsg = [...history].reverse().find((m) => m.role === "user");
    return lastUserMsg &&
      lastUserMsg.content !== "Generate todos from conversation" &&
      lastUserMsg.content !== "Generate meetings from conversation"
      ? { feedbackPrompt: lastUserMsg.content }
      : {};
  };

  const handleRegenerate = (userFeedback: object) => {
    clearAbort();
    setCopyCard(null);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();

    const isFeedbackEmpty = Object.keys(userFeedback || {}).length === 0;

    switch (props.appsState.name) {
      case "reply":
        {
          const currentRole =
            props.chatBasedRoleState[props.openChatId] ||
            selectedRole ||
            "Project manager";
          const isFeedbackEmpty = Object.keys(userFeedback || {}).length === 0;
          lastMsgReplyHandler(
            currentRole,
            isFeedbackEmpty
              ? getLatestFeedback(replyMessageHistory)
              : userFeedback,
            lastRequestMessageRef.current || "",
            true,
          );
        }
        break;

      case "idea":
        if (selectedIdea !== DEFAULT_IDEA_OPTION) {
          moreIdeasHandler(
            selectedIdea,
            isFeedbackEmpty
              ? getLatestFeedback(ideaMessageHistory)
              : userFeedback,
            true,
          );
        }
        break;

      case "todo":
        todoGenerationHandler(
          isFeedbackEmpty
            ? getLatestFeedback(todoMessageHistory)
            : userFeedback,
          true,
        );
        break;
      case "meeting":
        meetingGenerationHandler(
          isFeedbackEmpty
            ? getLatestFeedback(meetingMessageHistory)
            : userFeedback,
          true,
        );
        break;
      default:
        break;
    }
  };

  const handleFeedbackResponseCall = (userFeedback: object) => {
    const feedbackPrompt = (userFeedback as any)["feedbackPrompt"] || "";
    if (feedbackPrompt) {
      if (props.appsState.name === "idea") {
        setIdeaMessageHistory((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "user",
            content: feedbackPrompt,
            label: feedbackPrompt,
          },
        ]);
      } else if (props.appsState.name === "reply") {
        setReplyMessageHistory((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "user",
            content: feedbackPrompt,
            label: feedbackPrompt,
          },
        ]);
      } else if (props.appsState.name === "todo") {
        setTodoMessageHistory((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "user",
            content: feedbackPrompt,
            label: feedbackPrompt,
          },
        ]);
      } else if (props.appsState.name === "meeting") {
        setMeetingMessageHistory((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "user",
            content: feedbackPrompt,
            label: feedbackPrompt,
          },
        ]);
      }
    }
    handleRegenerate(userFeedback);
  };

  const todoGenerationHandler = async (
    userFeedback: object,
    bypassCache: boolean = false,
  ) => {
    if (waitRef.current) return;
    waitRef.current = true;
    setErrorMessage("");

     const changeModelType = globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;

    let shouldBypassCache = bypassCache;
    if (
      lastUsedAiModelRef.current &&
      lastUsedAiModelRef.current !== changeModelType
    ) {
      shouldBypassCache = true;
    }
    lastUsedAiModelRef.current = changeModelType;

    props.setAppsAIResponse("", props.openChatId);
    removeFromLocalStorage(
      `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
    );

    props.setSkeletonLoader(true);
    props.setDisabledApps(true);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();
    setCopyCard(null);

    const feedbackPrompt = (userFeedback as any)?.feedbackPrompt;
    if (!bypassCache && !feedbackPrompt) {
      setTodoMessageHistory((prev) => {
        const hasUserBubble = prev.some((m) => m.role === "user");
        if (hasUserBubble) return prev;
        return [
          ...prev,
          {
            role: "user",
            content: "Generate todos from conversation",
            label: "Generate todos from conversation",
          },
        ];
      });
    }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    if (
      getPlatformName() == "whatsapp" &&
      currentErrorMess == userNotenabledText
    ) {
      return null;
    }
    try {
      if (props.globalState?.setisUserManuallyAborted) {
        props.globalState.setisUserManuallyAborted({
          isStreaming: true,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      }
      const whatsAppUserId = await getWhatsAppUserId();
      if (abortControllerRef.current?.signal.aborted) return;
      // generateTodo always outputs English — do not read translateLanguage here.
      const url = `${process.env.REACT_APP_SERVER}/api7/generateTodo`;
      const lastTenMessages = getLastTenMessages(
        props.conversationDetails?.messages || [],
        props.conversationDetails,
        props.currentUserDetails?.phoenixUserId,
        props.usersState || [],
      );
      const body = {
        message: lastTenMessages,
        isExternal: isExternal(),
        domain: window.location.host,
        chatId: props.openChatId,
        userId: props.currentUserDetails.phoenixUserId,
        email: getFromLocalStorage("LoginEmail"),
        modelType: changeModelType,
        personaId: getFromLocalStorage("active_persona_id") || undefined,
        state: "appsAIResponse",
        whatsAppUserId: whatsAppUserId,
        userFeedback: userFeedback ?? "",
        tabId: getTabId(),
        bypassCache: shouldBypassCache,
      };
      saveHistoryContextToStorage(props.openChatId, lastTenMessages);
      lastRequestAppRef.current = props.appsState.name;
      await axios.post(url, body, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getFromLocalStorage("phoenixLoginToken")}`,
        },
        signal: abortControllerRef.current.signal,
      });
    } catch (error: any) {
      if (axios.isCancel(error)) return;
      if (props.globalState?.setisUserManuallyAborted)
        props.globalState.setisUserManuallyAborted({
          isStreaming: false,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      const { response } = error;
      const extractedErrorMsg = response
        ? extractErrorMessage(response.data)
        : "Something went wrong!";
      setErrorMessage(extractedErrorMsg);
      enqueueSnackbar(extractedErrorMsg, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      props.setSkeletonLoader(false);
      props.setDisabledApps(false);
      waitRef.current = false;
    }
  };

  const handleAbortRequest = () => {
    if (props.globalState?.setisUserManuallyAborted) {
      props.globalState.setisUserManuallyAborted({
        isStreaming: false,
        isAborted: true,
        responseLoadingText: "Response aborted",
        abortedMessage: "Response aborted",
      });
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    props.setSkeletonLoader(false);
    props.setDisabledApps(false);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();

    waitRef.current = false;
  };

  const meetingGenerationHandler = async (
    userFeedback: object,
    bypassCache: boolean = false,
  ) => {
    if (waitRef.current) return;
    waitRef.current = true;
    setErrorMessage("");
  const changeModelType = globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;

    let shouldBypassCache = bypassCache;
    if (
      lastUsedAiModelRef.current &&
      lastUsedAiModelRef.current !== changeModelType
    ) {
      shouldBypassCache = true;
    }
    lastUsedAiModelRef.current = changeModelType;

    props.setAppsAIResponse("", props.openChatId);
    removeFromLocalStorage(
      `rectify_ai_apps_response_${props.openChatId}_${props.appsState.name}`,
    );

    props.setSkeletonLoader(true);
    props.setDisabledApps(true);
    props.clearFeedback();
    props.clearMessageId();
    props.setMessageId();
    setCopyCard(null);

    const feedbackPrompt = (userFeedback as any)?.feedbackPrompt;
    if (!bypassCache && !feedbackPrompt) {
      setMeetingMessageHistory((prev) => {
        const hasUserBubble = prev.some((m) => m.role === "user");
        if (hasUserBubble) return prev;
        return [
          ...prev,
          {
            role: "user",
            content: "Generate meetings from conversation",
            label: "Generate meetings from conversation",
          },
        ];
      });
    }

    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    if (
      getPlatformName() == "whatsapp" &&
      currentErrorMess == userNotenabledText
    ) {
      return null;
    }
    try {
      if (props.globalState?.setisUserManuallyAborted) {
        props.globalState.setisUserManuallyAborted({
          isStreaming: true,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      }

      const url = `${process.env.REACT_APP_SERVER}/api7/createMeeting`;
      const lastTenMessages = getLastTenMessages(
        props.conversationDetails?.messages || [],
        props.conversationDetails,
        props.currentUserDetails?.phoenixUserId,
        props.usersState || [],
      );
      const tabId = getTabId();

      const whatsAppUserId = await getWhatsAppUserId();
      if (abortControllerRef.current?.signal.aborted) return;

      const body = {
        userFeedback,
        message: lastTenMessages,
        isExternal: isExternal(),
        domain: window.location.host,
        chatId: props.openChatId,
        userId: props.currentUserDetails.phoenixUserId,
        email: getFromLocalStorage("LoginEmail"),
        modelType: changeModelType,

        state: "appsAIResponse",
        whatsAppUserId: whatsAppUserId,
        tabId: tabId,
        bypassCache: shouldBypassCache || false,
      };
      saveHistoryContextToStorage(props.openChatId, lastTenMessages);

      lastRequestAppRef.current = props.appsState.name;

      await axios.post(url, body, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getFromLocalStorage("phoenixLoginToken")}`,
        },
        signal: abortControllerRef.current.signal,
      });
    } catch (error: any) {
      if (axios.isCancel(error)) return;
      if (props.globalState?.setisUserManuallyAborted) {
        props.globalState.setisUserManuallyAborted({
          isStreaming: false,
          isAborted: false,
          responseLoadingText: "",
          abortedMessage: "",
        });
      }
      const { response } = error;
      const extractedErrorMsg = response
        ? extractErrorMessage(response.data)
        : "Something went wrong!";
      setErrorMessage(extractedErrorMsg);
      enqueueSnackbar(extractedErrorMsg, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      props.setSkeletonLoader(false);
      props.setDisabledApps(false);
      waitRef.current = false;
    }
  };
  return (
    <>
      {globalStyles}
      <Slide
        key={props.appsState.name && rightPaneCall}
        direction="left"
        in={props.appsState.display}
        mountOnEnter
        unmountOnExit
      >
        <div className={classes.replyModel} id="replyModal">
          <div className={classes.textAndIcon}>
            <div
              style={{
                marginRight: "12px",
                display: "flex",
                alignItems: "center",
              }}
            >
              {props.appsState.icon}
            </div>
            <div className={classes.replyText}>{props.appsState.heading}</div>
            <Box sx={{ flex: 1 }} />
            <AIPickerGlobal />

            <Tooltip
              title={isStreaming ? "Abort request" : "Regenerate response"}
            >
              <div
                className={classes.headerIconBtn}
                onClick={() => {
                  if (isStreaming) {
                    handleAbortRequest();
                  } else if (!isRegenerateDisabled) {
                    handleRegenerate({});
                  }
                }}
                style={{
                  opacity: !isStreaming && isRegenerateDisabled ? 0.4 : 1,
                  cursor:
                    !isStreaming && isRegenerateDisabled
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                {isStreaming ? (
                  <StopCircleIcon style={{ fontSize: "20px" }} />
                ) : (
                  <RefreshIcon style={{ fontSize: "20px" }} />
                )}
              </div>
            </Tooltip>

            {/* Clear conversation — More Ideas, Suggested Reply, Todo & Meeting */}
            {(props.appsState.name === "idea" ||
              props.appsState.name === "reply" ||
              props.appsState.name === "todo" ||
              props.appsState.name === "meeting") && (
              <Tooltip title="Clear conversation">
                <div
                  className={classes.headerIconBtn}
                  onClick={() => !isStreaming && setClearDialogOpen(true)}
                  style={{
                    opacity: isStreaming ? 0.4 : 1,
                    cursor: isStreaming ? "not-allowed" : "pointer",
                  }}
                >
                  <DeleteSweepIcon style={{ fontSize: "20px" }} />
                </div>
              </Tooltip>
            )}

            <div
              id="cancel_icon"
              className={classes.headerIconBtn}
              onClick={() => {
                if (globalState?.setSelectedSuggestion) {
                  globalState.setSelectedSuggestion(null);
                }
                props.toggleApps(props.appsState.name);
              }}
            >
              <CancelIcon style={{ fontSize: "20px" }} />
            </div>
          </div>

          {appNotConnected ? (
            <div className={classes.errorMsg}>
              <ErrorOutlineIcon
                style={{
                  margin: "auto",
                  display: "block",
                  color: "var(--rectify-text-link, #4a82e1)",
                }}
                fontSize="large"
              />
              <div className={classes.connectServerErr}>
                {appNotConnected ? "App not connected" : ""}
              </div>
              {appNotConnected && (
                <Button
                  onClick={() => props.openSettingModule(2)}
                  variant="contained"
                  color="primary"
                  size="small"
                  className={classes.errorRetryBtn}
                  style={{ textTransform: "capitalize" }}
                >
                  Connect
                </Button>
              )}
            </div>
          ) : (props.appsState["name"] == "todo" ||
              props.appsState["name"] == "meeting") &&
            currentErrorMess &&
            customRole == false &&
            currentErrorMess.length > 2 ? (
            <div className={classes.connectServerErr}>
              <div className={classes.errorMsg}>
                <div className={classes.noMeetingTextRightPane}>
                  {currentErrorMess}
                </div>
                <Tooltip
                  title={
                    tooltipEnable ? "Feature is enabled" : "Feature is disabled"
                  }
                >
                  <Switch
                    onChange={handleChatIDSwitchMain}
                    sx={ChatGptStyle.switchStyles}
                  />
                </Tooltip>
              </div>
            </div>
          ) : (
            <Box
              style={{
                height: "93%",
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
                {renderApps()}
              </div>

              <div style={{ flexShrink: 0, borderTop: "1px solid rgba(74,130,225,0.08)" }}>
                <RectifyAINote />
              </div>
            </Box>
          )}
        </div>
      </Slide>
      <ClearConversationDialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        onConfirm={handleClearConversation}
      />
    </>
  );
}
export default withGlobalState(withStyles(ChatGptStyle)(RightPaneForApps));
