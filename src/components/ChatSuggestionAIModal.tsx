import React, { Component } from "react";
import withStyles from "react-jss";
import styles from "./style";
import { RectifyAIChatSuggestion } from "@rectify-ai/components-rectify-ai-chat-suggestion";
import { RectifyAINativeAI } from "@rectify-ai/components-rectify-ai-native-ai";
import { RectifyAIRag } from "@rectify-ai/components-rectify-ai-rag";
import { RectifyAISettings } from "@rectify-ai/components-rectify-ai-settings";
import { checkChatInclusion, setBubbleAndTooltip } from "../index";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { getAISocket } from "./SingleTonSocket";
import { useGlobalState } from "../contexts/GlobalStateContext";
import { enqueueSnackbar } from "notistack";
import SnackbarMessageWithLogo from "./MiscellaneousFeatures/SnackbarMessageWithLogo";
import {
  warmUpIdExtractorConfig,
  getIdExtractorConfig,
  getWhatsAppOpenChatId as getWAFromDom,
  getTeamsIds as getTeamsFromDom,
  getGoogleChatOpenChatId as getGoogleChatFromDom,
} from "./spaceId";
import {
  saveToLocalStorage,
  getFromLocalStorage,
  removeFromLocalStorage,
} from "../utils/common";
import { icons } from "@rectify-ai/components-rectify-ai-chat-suggestion/RectifyAIChatSuggestion/icons";

declare const chrome: any;
const withGlobalState = (WrappedComponent: any) => {
  return (props: any) => {
    const globalState = useGlobalState();
    return <WrappedComponent {...props} globalState={globalState} />;
  };
};
interface AIChatSuggestionProps {
  globalState?: {
    isUserManuallyAborted: any;
    setisUserManuallyAborted: any;
    isChatSuggestionModalOpen: boolean;
    setChatSuggestionModalOpen: (open: boolean) => void;
    translateLanguage: string;
    translateEnabled: boolean;
    grammarCheckEnabled: boolean;
    selectedAIModel: string;
    setSelectedAIModel: (model: string) => void;
  };
}
interface suggestionModelState {
  customUserPrompt: string;
  generalAIResponse: any;
  openChatId: any;
  teamsId: any;
  openSummaryModel: boolean;
  userQuery: string;
  summaryResponse: any;
  userDetails: any;
  desktopView: boolean;
  isRagOpen: boolean;
  connectedApps: Array<string>;
  openRectifyAISettings: boolean;
  appsState: any;
  settingModuleIndex: number;
  appsAIResponse: any;
  skeletonLoader: boolean;
  appsDisabled: boolean;
  responseLoadingText: string;
  todoOrMeetError: string;
  chatBasedRoleState: any;
  endOfResponse: boolean;
  thinkContent: any;
  feedbackId: string | null;
  selectedFeedback: number | null;
  feedbackMap: Record<
    string,
    { feedbackId: string | null; rating: number | null }
  >;
  messageId: string;
  windowHash: string;
  settingsClosedCalled: boolean;
  appsDisabledById: Object;
  hasShownSnackbar: boolean;
}
interface TelemetryParams {
  type: string;
  eventName: string;
  category: string;
  label: string;
  email: string | null;
}
export async function telemetryCall(telemetryParams: TelemetryParams) {
  if (typeof chrome !== "undefined" && chrome.runtime) {
    await chrome.runtime.sendMessage(telemetryParams, (response) => {});
  } else {
    console.error("Chrome runtime is not available.");
  }
}
const appsInfo = {
  todo: {
    name: "todo",
    heading: "List of To-Dos",
    icon: icons.genrateTodoIcon(),
  },
  reply: {
    name: "reply",
    heading: "Suggested Reply",
    icon: icons.suggestMessageIcon(),
  },
  meeting: {
    name: "meeting",
    heading: "List of Meetings",
    icon: icons.meetingInviteIcon(),
  },
  idea: {
    name: "idea",
    heading: "More Ideas",
    icon: icons.moreIdeaIcon(),
  },
  temp: {
    name: "temp name",
    heading: "temp heading",
  },
};

const {
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_SLACK_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_MS_TEAMS_HOST,
  REACT_APP_GCHAT_HOST,
} = process.env;

const userUrl: string = new URL(window.location.href).hostname;

class AIChatSuggestion extends Component<
  AIChatSuggestionProps,
  suggestionModelState
> {
  messageQueue: Record<string, string> = {};
  updateIntervals: Record<string, number | null> = {}; // per-chat timer
  aiSocket: any = null;
  constructor(props) {
    super(props);

    let roleState1;

    try {
      roleState1 = JSON.parse(
        getFromLocalStorage("chatBasedRoleState") || "{}",
      );
    } catch (e) {
      roleState1 = {};
    }

    this.state = {
      customUserPrompt: "",
      generalAIResponse: {},
      openChatId: "",
      teamsId: "",
      openSummaryModel: false,
      userQuery: "",
      summaryResponse: {},
      userDetails: {},
      desktopView: true,
      isRagOpen: false,
      connectedApps: [],
      openRectifyAISettings: false,
      appsState: {},
      settingModuleIndex: 0,
      appsAIResponse: {},
      skeletonLoader: false,
      appsDisabled: false,
      responseLoadingText: "",
      todoOrMeetError: "",
      endOfResponse: true,
      chatBasedRoleState: roleState1,
      thinkContent: {},
      feedbackId: null,
      selectedFeedback: null,
      feedbackMap: {},
      messageId: "",
      windowHash: "",
      settingsClosedCalled: false,
      appsDisabledById: {},
      hasShownSnackbar: false,
    };
    this.messageQueue = {};
    this.updateIntervals = {};
  }
  private getWhatsAppOpenChatId = async (): Promise<string | null> => {
    const cfg = await getIdExtractorConfig();
    return getWAFromDom(cfg);
  };

  private getGoogleChatOpenChatId = async (): Promise<string | null> => {
    const cfg = await getIdExtractorConfig();
    return getGoogleChatFromDom(cfg);
  };

  private getTeamsIds = async (): Promise<{
    openChatId: string;
    teamsId: string;
  }> => {
    const cfg = await getIdExtractorConfig();
    console.warn("[id-extractor] version", cfg.version, cfg.teams);
    return getTeamsFromDom(
      cfg,
      this.getTeamsActiveChatId.bind(this),
      this.getTeamsChannelId.bind(this),
    );
  };
  getPlatformName = () => {
    switch (userUrl) {
      case REACT_APP_SLACK_HOST:
        return "slack";
      case REACT_APP_GCHAT_HOST:
        return "g-chat";
      case REACT_APP_WHATSAPP_HOST:
        return "whatsappp";
      case REACT_APP_MS_TEAMS_HOST:
        return "teams";
      default:
        return userUrl;
    }
  };

  getAppName = () => {
    if (this.state.openSummaryModel) {
      return "chat summary";
    }
    if (this.state.appsState && this.state.appsState.display) {
      const name = this.state.appsState.name;
      if (name === "reply") return "suggest message reply";
      if (name === "meeting") return "meetings";
      if (name === "todo") return "todo";
      if (name === "idea") return "moreidea";
      return name;
    }
    return "rewrite";
  };

  // CRUD wrapper
  createFeedback = async (
    rating: number,
    feedbackId: string = "",
    perMessageId?: string,
  ) => {
    const chatId = this.state.openChatId;

    const isSummary = this.state.openSummaryModel;
    const isApps = !!this.state.appsState.display;

    const responseContent = isSummary
      ? this.state.summaryResponse[chatId]
      : isApps
        ? this.state.appsAIResponse[chatId]
        : this.state.generalAIResponse[chatId];

    const formattedResponse =
      typeof responseContent === "string"
        ? responseContent
        : JSON.stringify(responseContent);
    const payload = {
      userId: this.state.userDetails.phoenixUserId,
      messageId: perMessageId || this.state.messageId,
      rating,
      contextSnapshot: {
        prompt: isSummary
          ? "Summarization Request"
          : this.state.customUserPrompt || "Action App Request",
        // AI response is now stored here
        history: [{ role: "assistant", content: formattedResponse }],
      },
      platformName: this.getPlatformName(),
      appName: this.getAppName(),
      modelName:
        this.props.globalState?.selectedAIModel ||
        process.env.REACT_APP_AI_MODEL ||
        "",
      userName:
        this.state.userDetails?.name ||
        getFromLocalStorage("loginUserName") ||
        "",
    };
    // POST to create a new feedback record (no existing feedbackId)
    // PUT to update an existing record (feedbackId supplied by caller)
    const url = feedbackId
      ? `${process.env.REACT_APP_SERVER}/api7/feedback/${feedbackId}`
      : `${process.env.REACT_APP_SERVER}/api7/feedback`;
    const method = feedbackId ? "put" : "post";

    const { data } = await axios({ method, url, data: payload });
    return data;
  };
  setMessageId = () => {
    this.setState({ messageId: uuidv4() });
  };
  updateFeedback = (id: string, rating: number, perMessageId?: string) => {
    this.createFeedback(rating, id, perMessageId);
  };

  deleteFeedback = (id: string) => {
    return axios.delete(`${process.env.REACT_APP_SERVER}/api7/feedback/${id}`);
  };

  waitForInternetAndExecute = async (callback: Function, retryDelay = 3000) => {
    const isOnline = () => navigator.onLine;
    if (isOnline()) {
      callback(); // Execute immediately if online
    } else {
      const interval = setInterval(() => {
        if (isOnline()) {
          clearInterval(interval);
          callback(); // Execute when back online
        }
      }, retryDelay);
    }
  };
  clearFeedback = () => {
    this.setState({
      feedbackId: null,
      selectedFeedback: null,
    });
  };
  clearMessageId = () => {
    this.setState({
      messageId: "",
    });
  };

  /**
   * handleFeedback is called per assistant message.
   * messageKey — a stable identifier for the message (e.g. its index or uuid).
   *   When omitted we fall back to the legacy single-slot behaviour (last message).
   *
   * Full state machine per message:
   *   no record          → POST  (create)   → store feedbackId + rating
   *   same rating again  → DELETE           → clear record (unlike / un-dislike)
   *   different rating   → PUT              → update record rating (switch like↔dislike)
   */
  handleFeedback = async (rating: number | null, messageKey?: string) => {
    // ── legacy path: no messageKey supplied (last-message only) ──────────────
    if (messageKey === undefined) {
      this.setState(
        (prev) => {
          const newRating = prev.selectedFeedback === rating ? null : rating;
          return { selectedFeedback: newRating };
        },
        async () => {
          const { selectedFeedback, feedbackId } = this.state;
          try {
            if (selectedFeedback === null && feedbackId) {
              await this.deleteFeedback(feedbackId);
              this.setState({ feedbackId: null });
            } else if (selectedFeedback !== null && !feedbackId) {
              const created = await this.createFeedback(selectedFeedback);
              this.setState({ feedbackId: created._id });
            } else if (selectedFeedback !== null && feedbackId) {
              await this.updateFeedback(feedbackId, selectedFeedback);
            }
          } catch (err) {
            console.error("Feedback API error", err);
          }
        },
      );
      return;
    }

    // ── per-message path ─────────────────────────────────────────────────────
    const currentEntry = this.state.feedbackMap[messageKey] ?? {
      feedbackId: null,
      rating: null,
    };
    const isSameRating = currentEntry.rating === rating;
    const newRating = isSameRating ? null : rating; // toggle off if same

    // Optimistic UI update – only touch this message's feedbackMap entry;
    // do NOT overwrite the shared selectedFeedback / feedbackId so other
    // messages keep their independent feedback state.
    this.setState((prev) => ({
      feedbackMap: {
        ...prev.feedbackMap,
        [messageKey]: { ...currentEntry, rating: newRating },
      },
    }));

    try {
      if (newRating === null && currentEntry.feedbackId) {
        // Unlike / un-dislike → DELETE
        await this.deleteFeedback(currentEntry.feedbackId);
        this.setState((prev) => ({
          feedbackMap: {
            ...prev.feedbackMap,
            [messageKey]: { feedbackId: null, rating: null },
          },
        }));
      } else if (newRating !== null && !currentEntry.feedbackId) {
        // First vote → POST
        const created = await this.createFeedback(newRating, "", messageKey);
        this.setState((prev) => ({
          feedbackMap: {
            ...prev.feedbackMap,
            [messageKey]: { feedbackId: created._id, rating: newRating },
          },
        }));
      } else if (newRating !== null && currentEntry.feedbackId) {
        // Switch vote (like ↔ dislike) → PUT
        await this.updateFeedback(
          currentEntry.feedbackId,
          newRating,
          messageKey,
        );
        this.setState((prev) => ({
          feedbackMap: {
            ...prev.feedbackMap,
            [messageKey]: {
              feedbackId: currentEntry.feedbackId,
              rating: newRating,
            },
          },
        }));
      }
    } catch (err) {
      console.error("Feedback API error", err);
      // Revert optimistic update on error
      this.setState((prev) => ({
        feedbackMap: {
          ...prev.feedbackMap,
          [messageKey]: currentEntry,
        },
      }));
    }
  };
  private extractGroupAndName = (url: string) => {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split("/").filter(Boolean); // Split and remove empty parts
    const group = pathParts[0]; // First part of the path
    const name = pathParts[1]; // Second part of the path
    return { group, name };
  };
  private setSkeletonLoader = (skeletonLoader: boolean) => {
    this.setState({ skeletonLoader });
  };
  private extractKeywordfromGroup(group: string) {
    if (group === "group") {
      return "p";
    } else if (group === "direct") {
      return "d";
    } else if (group === "channel") {
      return "c";
    }
  }
  private setChatBasedRoleState = (chatBasedRoleState: any) => {
    this.setState({ chatBasedRoleState });
    saveToLocalStorage(
      "chatBasedRoleState",
      JSON.stringify(chatBasedRoleState),
    );
  };
  private setTodoOrMeetError = (todoOrMeetError: string) => {
    this.setState({ todoOrMeetError });
  };

  private getTeamsChannelId = () => {
    let teamId = "N/A";

    let teamsElement = document.querySelector(
      'span[data-tid="channel-title-avatar"] img',
    );
    if (teamsElement) {
      let teamsAttr = teamsElement.getAttribute("src") || "";
      if (teamsAttr) {
        let explodAttr = teamsAttr.split("/");
        if (explodAttr.length > 10) teamId = explodAttr[12].split("?")[0];
      }
    }
    return teamId;
  };
  private getTeamsActiveChatId = () => {
    let activeChatId = "N/A";

    // Strategy 1: Check for chat header with ID pattern
    const chatHeader = document.querySelector("[id^='chat-header-19:']");
    if (chatHeader) {
      activeChatId = chatHeader.id.replace("chat-header-", "");
      return activeChatId;
    }

    // Strategy 2: Check for channel list item with data-testid
    const channelElement = document.querySelector(".ferormf");
    if (channelElement) {
      const dataTestId = channelElement.getAttribute("data-testid");
      if (dataTestId) {
        activeChatId = dataTestId.replace("sc-channel-list-item-", "");
        return activeChatId;
      }
    }

    // Strategy 3: Check URL pathname for chat ID
    const pathname = window.location.pathname;
    const chatMatch = pathname.match(/\/conversations\/([^\/]+)/);
    if (chatMatch && chatMatch[1]) {
      activeChatId = chatMatch[1];
      return activeChatId;
    }

    // Strategy 4: Check for active/selected chat item with aria-selected
    const selectedChat = document.querySelector(
      '[aria-selected="true"][data-tid]',
    );
    if (selectedChat) {
      const tid = selectedChat.getAttribute("data-tid");
      if (tid) {
        activeChatId = tid;
        return activeChatId;
      }
    }

    // Strategy 5: Check for chat canvas or main content area
    const chatCanvas = document.querySelector('[data-tid="chat-canvas"]');
    if (chatCanvas) {
      const parentWithId = chatCanvas.closest('[id*="19:"]');
      if (parentWithId) {
        const idMatch = parentWithId.id.match(/(19:[^-]+)/);
        if (idMatch) {
          activeChatId = idMatch[1];
          return activeChatId;
        }
      }
    }

    // Strategy 6: Look for conversation ID in the URL hash
    const hash = window.location.hash;
    const hashMatch = hash.match(/\/conversations\/([^\/\?]+)/);
    if (hashMatch && hashMatch[1]) {
      activeChatId = decodeURIComponent(hashMatch[1]);
      return activeChatId;
    }

    console.warn("Could not find Teams active chat ID using any strategy");
    return activeChatId;
  };

  private extractSpaceID = async () => {
    const currentURL = window.location.href;
    const spaceID = window.location.pathname.split("/")[3];
    let openChatId: any;
    let teamsId: any;

    if (window.location.host === "web.whatsapp.com") {
      openChatId = await this.getWhatsAppOpenChatId();
    } else if (
      new URL(currentURL).hostname === process.env.REACT_APP_ROCKETCHAT_HOST
    ) {
      const { group, name } = this.extractGroupAndName(currentURL);
      const keywords = this.extractKeywordfromGroup(group);
      openChatId = { id: name, t: keywords };
    } else if (
      currentURL.includes("mail.google.com/chat") ||
      currentURL.includes("chat.google.com")
    ) {
      const googleId = await this.getGoogleChatOpenChatId();
      if (googleId) openChatId = googleId;
    } else if (window.location.host === REACT_APP_MS_TEAMS_HOST) {
      const ids = await this.getTeamsIds();
      openChatId = ids.openChatId;
      teamsId = ids.teamsId;
    } else {
      openChatId = spaceID;
    }

    saveToLocalStorage("fetchedUpgradedChat", openChatId);
    this.setState({ openChatId, teamsId });
  };

  /**
   * Extracts the WhatsApp numeric ID from a raw JID-containing string.
   *
   * @param {string} rawId
   * @returns {string|null} the number (e.g. "12036…") or null if none found
   */
  extractWhatsAppId(rawId) {
    // look for one or more digits immediately followed by @g.us or @c.us
    const match = rawId.match(/(\d+)(?=@(?:g|c)\.us)/);
    return match ? match[1] : null;
  }
  componentDidMount = async () => {
    const chatSuggAIModal = document.getElementById("chatSuggestionExt");
    if (chatSuggAIModal) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.attributeName === "style") {
            const isVisible = chatSuggAIModal.style.display === "block";

            if (
              this.props.globalState?.isChatSuggestionModalOpen !== isVisible
            ) {
              this.props.globalState?.setChatSuggestionModalOpen(isVisible);
            }
          }
        });
      });

      observer.observe(chatSuggAIModal, {
        attributes: true,
        attributeFilter: ["style"],
      });

      // Store observer for cleanup
      (this as any).modalObserver = observer;
    }
    this.aiSocket = getAISocket();
    this.aiSocket.off("slackBotAdded");
    this.aiSocket.off("slackBotRemoved");
    this.aiSocket.off("AIresp");
    this.aiSocket.off("connect");

    this.aiSocket.on("slackBotAdded", (data: any) => {
      const chatId = window.location.pathname.split("/")[3];
      if (data === chatId) {
        checkChatInclusion();
      }
    });
    this.aiSocket.on("slackBotRemoved", (data: any) => {
      const chatId = window.location.pathname.split("/")[3];
      if (data === chatId) {
        checkChatInclusion();
      }
    });
    // Hydration is handled by GlobalStateProvider
    window.addEventListener("message", this.phoenixToken);
    window.addEventListener("ExtensionIsReady", this.phoenixToken);
    this.extractSpaceID();
    this.setUserDetails();
    window.addEventListener("urlchange", () => {
      void this.extractSpaceID();
      // Closing the modal as chat changes.
      let chatSuggAIModal = document.getElementById("chatSuggestionExt");
      if (chatSuggAIModal) {
        chatSuggAIModal.style.display = "none";
      }
    });
    if (window.location.host === REACT_APP_MS_TEAMS_HOST) {
      const chatItems = document.querySelectorAll<HTMLElement>(
        "[data-fui-tree-item-value]",
      );
      chatItems.forEach((item) => {
        if (!item.dataset.listenerAttached) {
          item.dataset.listenerAttached = "true";

          item.addEventListener("click", () => {
            setTimeout(() => {
              void this.extractSpaceID();
            }, 5000);
          });
        }
      });
    }
    setInterval(() => {
      let phoenixLoginToken = getFromLocalStorage("phoenixLoginToken");

      if (!phoenixLoginToken) {
        let modal = document.getElementById("chatSuggestionExt");

        if (modal && modal.style.display === "block") {
          modal.style.display = "none";

          if (this.props.globalState?.isChatSuggestionModalOpen) {
            this.props.globalState?.setChatSuggestionModalOpen(false);
          }
        }
      }
    }, 1000);
    this.connectedApps();
    // this.waitForInternetAndExecute(() => {
    //   this.connectedApps();
    // });
    if (this.aiSocket) {
      this.handleSocketCallbacks();
    }
  };
  private setDisabledApps = (appsDisabled: boolean) => {
    this.setState({ appsDisabled });
  };
  private setAIModelResp = (aiSummary: string, openChatId: string) => {
    let summaryResponse: any = {
      ...this.state.summaryResponse,
    };
    summaryResponse[openChatId] = aiSummary;
    this.setState({ summaryResponse });
  };
  getStateAndFunctionToUpdate = (state: string): any => {
    switch (state) {
      case "summaryResponse": {
        return {
          state: this.state.summaryResponse,
          function: this.setAIModelResp,
        };
      }
      case "generalAIResponse": {
        return {
          state: this.state.generalAIResponse,
          function: this.setGeneralAIResponse,
        };
      }
      case "appsAIResponse": {
        return {
          state: this.state.appsAIResponse,
          function: this.setAppsAIResponse,
        };
      }
      default: {
        return {};
      }
    }
  };
  private setGeneralAIResponse = (newResp: string, openChatId: string) => {
    let generalAIResponse: any = {
      ...this.state.generalAIResponse,
    };
    generalAIResponse[openChatId] = newResp;
    this.setState({ generalAIResponse });
  };
  private setAppsAIResponse = (newResp: string, openChatId: string) => {
    let appsAIResponse: any = {
      ...this.state.appsAIResponse,
    };
    appsAIResponse[openChatId] = newResp;
    this.setState({ appsAIResponse });
  };

  private clearStreamingBuffers = (chatId: string) => {
    // Clear any queued message chunks
    this.messageQueue[chatId] = "";

    // Stop any active flush interval for this chatId
    if (this.updateIntervals[chatId]) {
      clearInterval(this.updateIntervals[chatId]!);
      this.updateIntervals[chatId] = null;
      delete this.updateIntervals[chatId];
    }
  };
  // this.state = {
  //   appsDisabledById: {}, // { [id: string]: boolean }
  // };
  handleTabid = (isDisabled) => {
    const tabid = this.getTabId();
    this.setState((prev) => ({
      appsDisabledById: {
        ...prev.appsDisabledById,
        [tabid]: isDisabled,
      },
    }));
  };
  getTabId() {
    let tabId = sessionStorage.getItem("AI_TAB_ID");

    if (!tabId) {
      tabId = crypto.randomUUID();
      sessionStorage.setItem("AI_TAB_ID", tabId);
    }

    return tabId;
  }
  handleSocketCallbacks = () => {
    const tabId = this.getTabId(); // Replace "requiredArgument" with the actual argument needed
    // Listen to AI streaming responses
    this.aiSocket.on(
      "AIresp",
      (resp: string, chatId: string, state: string) => {
        let message = "";
        let done = false;
        let responseLoadingText = "";
        try {
          const parsed = JSON.parse(resp);
          message = parsed.resp ?? "";
          done = Boolean(parsed.done);
          responseLoadingText = parsed.loading ?? "";
        } catch (e) {
          // Malformed payload - ignore
          return;
        }

        const isAborted = Boolean(
          this.props.globalState?.isUserManuallyAborted?.isAborted,
        );
        // If user manually aborted, ignore streaming chunks.
        // Cleanup is handled by the abort handler.
        if (isAborted) return;

        // Start of response
        this.setState({ endOfResponse: false });

        // Keep global streaming state in sync from socket events as well.
        if (
          state !== "generalAIResponse" &&
          this.props.globalState?.setisUserManuallyAborted &&
          !this.props.globalState.isUserManuallyAborted?.isStreaming
        ) {
          this.props.globalState.setisUserManuallyAborted((prev: any) => ({
            ...prev,
            isStreaming: true,
            isAborted: false,
          }));
        }
        // Handle loading text
        if (responseLoadingText) {
          this.setState({ responseLoadingText });
          return;
        }
        // Stop skeleton loader if active
        if (this.state.skeletonLoader) {
          this.setSkeletonLoader(false);
        }

        if (done) {
          // Finalize the AI response
          setTimeout(() => {
            if (this.props.globalState?.isUserManuallyAborted?.isAborted)
              return;

            this.setState({ responseLoadingText: "" });
            // this.setDisabledApps(false);
            this.handleTabid(true);

            // Mark streaming finished (unless aborted)
            if (
              state !== "generalAIResponse" &&
              this.props.globalState?.setisUserManuallyAborted
            ) {
              this.props.globalState.setisUserManuallyAborted((prev: any) => ({
                ...prev,
                isStreaming: false,
              }));
            }

            const { state: toUpdateState, function: toUpdateFunction } =
              this.getStateAndFunctionToUpdate(state);

            // Extract <think> content if any
            const thinkMatch = toUpdateState[chatId]?.match(
              /<think>[\s\S]*?<\/think>/gi,
            );
            const thinkText = thinkMatch
              ? thinkMatch[0].replace(/<\/?think>/g, "").trim()
              : "";

            const outputText = toUpdateState[chatId]
              ?.replace(/<think>[\s\S]*?<\/think>/gi, "")
              .trim();

            setTimeout(() => {
              if (this.props.globalState?.isUserManuallyAborted?.isAborted)
                return;

              this.setState({
                endOfResponse: true,
                thinkContent: {
                  ...this.state.thinkContent,
                  [chatId]: thinkText,
                },
              });

              toUpdateFunction(outputText, chatId);
            }, 200);
          }, 300);
        } else {
          // Append streaming chunks to queue
          if (this.state.endOfResponse) this.setState({ endOfResponse: false });
          // if (!this.state.appsDisabled) this.setDisabledApps(true);
          this.handleTabid(true);
          if (this.messageQueue[chatId] !== undefined) {
            this.messageQueue[chatId] += message;
          } else {
            this.messageQueue[chatId] = message;
          }

          // Flush queue every 100ms
          if (!this.updateIntervals[chatId]) {
            const stateName = state;
            this.updateIntervals[chatId] = window.setInterval(
              () => this.flushMessagesQueue(chatId, stateName),
              100,
            );
          }
        }
      },
    );

    // Join user room on socket connect
    this.aiSocket.on("connect", () => {
      this.aiSocket.emit("joinRoom", tabId);
    });

    // If the socket is already connected, join immediately as well.
    if (this.aiSocket.connected) {
      this.aiSocket.emit("joinRoom", tabId);
    }
  };

  // Minimal abort handler
  private handleAbort = () => {
    const userId = this.state.userDetails.phoenixUserId;
    const chatId = this.state.openChatId;

    // Stop any pending flush timers and queued chunks immediately
    this.clearStreamingBuffers(chatId);

    // Ensure UI exits "streaming" mode
    this.setState({ endOfResponse: true, responseLoadingText: "" });
    this.setSkeletonLoader(false);
    this.setDisabledApps(false);

    // Tell backend to stop streaming
    this.aiSocket.emit("abortAIResponse", { tabId: this.getTabId(), chatId });
  };
  componentDidUpdate(
    prevProps: AIChatSuggestionProps,
    prevState: suggestionModelState,
  ) {
    const wasAborted = Boolean(
      prevProps.globalState?.isUserManuallyAborted?.isAborted,
    );
    const nowAborted = Boolean(
      this.props.globalState?.isUserManuallyAborted?.isAborted,
    );

    if (!wasAborted && nowAborted) {
      // Only emit an abort to the backend if there was an in-flight request.
      // This prevents stale abort flags on the server when a user closes UI
      // while nothing is streaming.
      const wasStreaming = Boolean(
        prevProps.globalState?.isUserManuallyAborted?.isStreaming,
      );
      const wasInFlight = !prevState.endOfResponse || wasStreaming;

      if (wasInFlight) {
        this.handleAbort();
      }
    }
  }

  // Replace flushMessagesQueue with this version:
  flushMessagesQueue = (chatId: string, stateName: string) => {
    // Always get the freshest state object + setter inside the flush
    if (this.props.globalState?.isUserManuallyAborted?.isAborted) {
      // If aborted, stop flushing and clear queued chunks
      this.clearStreamingBuffers(chatId);
      return;
    }
    const { state: toUpdateState, function: toUpdateFunction } =
      this.getStateAndFunctionToUpdate(stateName);

    // Atomically read-and-clear the queue for this chat
    const chunk = this.messageQueue[chatId] || "";
    if (!chunk || chunk.trim() === "") {
      // nothing to flush — stop this chat's interval
      if (this.updateIntervals[chatId]) {
        clearInterval(this.updateIntervals[chatId]!);
        this.updateIntervals[chatId] = null;
        delete this.updateIntervals[chatId];
      }
      return;
    }

    // drain queue immediately
    this.messageQueue[chatId] = "";

    // read current (fresh) old value from live state
    const oldAIResp = (toUpdateState && toUpdateState[chatId]) || "";

    // call the updater with new combined text
    try {
      toUpdateFunction(oldAIResp + chunk, chatId);
    } catch (err) {
      // defensive fallback: if toUpdateFunction expects different signature
      // fallback: call with chunk only (adjust if needed)
      toUpdateFunction(chunk, chatId);
    }
  };

  componentWillUnmount = () => {
    this.aiSocket.off("slackBotAdded");
    this.aiSocket.off("slackBotRemoved");
    this.aiSocket.off("AIresp");
    this.aiSocket.off("connect");
    window.removeEventListener("message", this.phoenixToken);
    window.removeEventListener("ExtensionIsReady", this.phoenixToken);

    // Cleanup observer
    if ((this as any).modalObserver) {
      (this as any).modalObserver.disconnect();
    }
  };
  private setUserDetails = async () => {
    const email = getFromLocalStorage("LoginEmail");
    const token = getFromLocalStorage("phoenixLoginToken");
    if (email && token && token !== "null") {
      try {
        // api call
        const response = await fetch(
          `${process.env.REACT_APP_SERVER}/api10/user/details/${email}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          },
        );

        if (response.status === 404) {
          // Logging out since the current user is not found.
          this.logout("session expired, please login again");
          return;
        }

        const res = await response.json();
        this.setState({
          userDetails: res,
        });
        const tabid = this.getTabId();

        saveToLocalStorage("loginUserName", res.name);
        this.aiSocket.emit("joinRoom", tabid);
      } catch (err) {
        // Silent fail.
      }
    }
  };
  private logout = (message?: string) => {
    let href = message
      ? `${process.env.REACT_APP_SERVER}/logout?message=${message}`
      : `${process.env.REACT_APP_SERVER}/logout`;
    window.open(href, "_phoenixLogin", "height=480,width=640");
    // this.openLogoutWindow();
    // We need reload to reset the extension state after logout.
    // window.location.reload();
    // this.handleClose();
    const isGoogleChat =
      window.location.href.includes("mail.google.com/chat") ||
      window.location.href.includes("chat.google.com");
    if (isGoogleChat) {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.location.reload();
        }
      } catch (error) {
        console.warn("Cannot reload parent, forcing navigation refresh");
      }
    } else {
      // For other platforms, use the original reload
      window.location.reload();
    }
    let chatSuggAIModal: HTMLElement | null =
      document.getElementById("chatSuggestionExt");
    if (chatSuggAIModal) {
      chatSuggAIModal.style.display = "none";
    }
    setBubbleAndTooltip({ type: "error", text: "Login required" });
    removeFromLocalStorage("phoenixLoginToken");
    removeFromLocalStorage("LoginEmail");
    removeFromLocalStorage("LoginProvider");
    removeFromLocalStorage("loginProvider");
    removeFromLocalStorage("phoenixRefreshToken");
    sessionStorage.removeItem("phoenix_show_login_snackbar");
    // Remove any localStorage keys that start with "phoenix_" or "rectifyai_"
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("phoenix_") || key.startsWith("rectifyai_"))) {
        localStorage.removeItem(key);
      }
    }
    this.setState({
      userDetails: {},
      generalAIResponse: {},
      summaryResponse: {},
      appsAIResponse: {},
      connectedApps: [],
      openRectifyAISettings: false,
      openSummaryModel: false,
      isRagOpen: false,
      appsState: {},
    });
  };
  private connect = async (
    app: string,
    parameters: any,
    email: string,
    token: string | null,
  ) => {
    let body = { app, parameters, email };
    await fetch(`${process.env.REACT_APP_SERVER}/api10/user/app/connect`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }).then(() => {
      telemetryCall({
        type: "track_event",
        eventName: "button_click",
        category: "User Interaction",
        label: `Connected ${app}`,
        email: email,
      });

      if (this.state.openSummaryModel) {
        this.settingsClosed(false);
      }

      this.connectedApps();
    });
  };
  private phoenixToken = async (event: any) => {
    if (event.data && event.data.type === "HASH_UPDATE") {
      this.setState({ windowHash: event.data.hash });
      return;
    }
    if (event.type === "ExtensionIsReady") {
      this.setUserDetails();
      let chatSuggAIModal = document.getElementById("chatSuggestionExt");
      if (chatSuggAIModal) {
        chatSuggAIModal.style.display = "block";
      }
      setBubbleAndTooltip({ type: "success", text: "All set!" });
      const shouldShow = sessionStorage.getItem("phoenix_show_login_snackbar");
      if (shouldShow === "1") {
        sessionStorage.removeItem("phoenix_show_login_snackbar");
        enqueueSnackbar(
          <SnackbarMessageWithLogo printMessage="You have logged in" />,
          {
            variant: "info",
            autoHideDuration: 3000,
            anchorOrigin: { vertical: "top", horizontal: "right" },
            preventDuplicate: true,
            hideIconVariant: true,
          },
        );
        await this.connectedApps();
      }
      this.setState({ hasShownSnackbar: true });
    } else {
      let { app, code, email } = event.data;
      if (!email) email = getFromLocalStorage("LoginEmail");
      const token = getFromLocalStorage("phoenixLoginToken");
      switch (app) {
        case "googleChat": {
          const parameters = {
            code,
          };
          await this.connect(app, parameters, email, token);
          break;
        }
        case "slack": {
          const parameters = {
            code,
          };
          await this.connect(app, parameters, email, token).then(() => {
            this.setState({
              openRectifyAISettings: false,
            });
            let chatSuggAIModal = document.getElementById("chatSuggestionExt");
            if (chatSuggAIModal) {
              chatSuggAIModal.style.display = "block";
            }
          });
          break;
        }
      }
    }
  };
  private setAIUserPrompt = (customUserPrompt: string) => {
    this.setState({ customUserPrompt });
  };
  private closeSuggestionModel = () => {
    let chatSuggAIModal: HTMLElement | null =
      document.getElementById("chatSuggestionExt");
    if (chatSuggAIModal && chatSuggAIModal.style.display === "block") {
      chatSuggAIModal.style.display = "none";
    }
    this.props.globalState?.setChatSuggestionModalOpen(false);
  };
  private toggleRagModel = () => {
    telemetryCall({
      type: "track_event",
      eventName: "button_click",
      category: "User Interaction",
      label: `Rag model ${!this.state.isRagOpen ? "opened" : "closed"}`,
      email: getFromLocalStorage("LoginEmail"),
    });
    this.setState({
      isRagOpen: !this.state.isRagOpen,
      openSummaryModel: false,
      appsState: false,
    });
  };
  private toggleAISummaryModel = () => {
    telemetryCall({
      type: "track_event",
      eventName: "button_click",
      category: "User Interaction",
      label: `Summary model ${
        !this.state.openSummaryModel ? "opened" : "closed"
      }`,
      email: getFromLocalStorage("LoginEmail"),
    });
    const newOpenState = !this.state.openSummaryModel;
    this.setState({
      openSummaryModel: !this.state.openSummaryModel,
      isRagOpen: false,
      appsState: false,
    });
    this.props.globalState?.setChatSuggestionModalOpen(newOpenState);
  };
  private setUserAIQuery = (userQuery) => {
    this.setState({ userQuery });
  };
  private connectedApps = (): Promise<string[]> => {
    let isConnected = false;
    let loginEmail = getFromLocalStorage("LoginEmail");
    const token = getFromLocalStorage("phoenixLoginToken");
    if (!token || token === "null" || !loginEmail) {
      return Promise.resolve([]);
    }
    return new Promise<string[]>((resolve, reject) => {
      fetch(`${process.env.REACT_APP_SERVER}/api10/user/getConnectedApps`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: loginEmail }),
      })
        .then((res) => {
          //below commented code need for future refrence for closing or opening dafet left menu in extension
          // if (res.status === 200) {
          //   openDashboardMenuManager.setOpenDashboardMenu(true);
          // }

          return res.json();
        })
        .then((res) => {
          // this.setState({ connectedApps: [...res, "whatsApp"] });
          this.setState({ connectedApps: res });
          isConnected = true;
          resolve(res as string[]);
        })
        .catch((err) => {
          reject(err);
        });
    });
  };
  private settingsClosed = (closeModel: boolean) => {
    this.setState({
      openRectifyAISettings: closeModel,
    });
  };
  private callGetConnctedApps = async (data: boolean) => {
    return new Promise(async (resolve, reject) => {
      // this.connectedApps();
      if (data) {
        // await this.waitForInternetAndExecute(() => {
        this.connectedApps()
          // })
          .then((response) => {
            resolve(response);
          })
          .catch((err) => {
            reject(err);
          });
      }
    });
  };

  private openSettingModule = (index?: any) => {
    this.setState({ openRectifyAISettings: true, settingModuleIndex: index });
    // this.connectedApps();
    // this.waitForInternetAndExecute(() => {
    this.connectedApps();
    // });
    if (!this.state.userDetails.name) {
      this.setUserDetails();
    }
  };
  setConnectedApps = (connectedApps: string[]) => {
    this.setState({
      connectedApps,
    });
  };
  private toggleApps = (app: string, isSoftRemove: boolean = true) => {
    telemetryCall({
      type: "track_event",
      eventName: "button_click",
      category: "User Interaction",
      label: `${app} model ${
        !this.state.appsState.display ? "opened" : "closed"
      }`,
      email: getFromLocalStorage("LoginEmail"),
    });
    if (this.state.appsState["name"] === app) {
      this.setState({
        appsState: {
          ...(isSoftRemove ? appsInfo.temp : this.state.appsState),
          display: isSoftRemove
            ? !this.state.appsState.display
            : this.state.appsState.display,
        },
      });
      return;
    }
    this.setState({
      appsState: { ...appsInfo[app], display: true },
      isRagOpen: false,
      openSummaryModel: false,
    });
  };
  private isExternal = () => {
    if (window.location.host !== process.env.REACT_APP_DOMAIN) {
      return true;
    } else {
      return false;
    }
  };
  private teamsInsertTextInEditor = (data: any) => {
    let raw = "";
    // Treat `data` as any to allow runtime checks
    if (
      data &&
      typeof data === "object" &&
      "heading" in data &&
      "content" in data
    ) {
      // Now that we know `data` is an object with `heading` and `content`
      const header = (data as { heading: string }).heading
        ? `${(data as { heading: string }).heading}\n`
        : "";
      const content = (data as { content: string }).content
        ? (data as { content: string }).content
        : "";
      raw = `${header}${content}`;
    } else {
      // If `data` is not an object or doesn't have `heading`/`content`, treat it as a string
      raw = String(data);
    }

    const selector = 'div[role="textbox"][contenteditable="true"]';
    const input = document.querySelector<HTMLElement>(selector);
    if (!input) {
      console.error("Teams input not found");
      return;
    }

    input.focus();

    // 1. Simulate multiple backspaces to clear existing Lexical editor state
    const length = input.textContent?.length || 0;
    for (let i = 0; i < length; i++) {
      const beforeInputEvent = new InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: "deleteContentBackward",
      });
      input.dispatchEvent(beforeInputEvent);
    }

    // 2. Clear DOM nodes as backup (optional)
    while (input.firstChild) {
      input.removeChild(input.firstChild);
    }

    if (!raw) {
      // If empty text, just notify editor input change
      input.dispatchEvent(new InputEvent("input", { bubbles: true }));
      return;
    }

    // 3. Prepare paste data (text + html)
    const text = raw.replace(/['"]/g, "");
    const lines = text.split("\n");
    const html = `<p>${lines
      .map(
        (line, i) =>
          `<span data-lexical-text="true">${line}</span>${
            i < lines.length - 1 ? "<br>" : ""
          }`,
      )
      .join("")}</p>`;
    const plain = lines.join("\n");

    const dt = new DataTransfer();
    dt.setData("text/plain", plain);
    dt.setData("text/html", html);

    // 4. Dispatch synthetic paste event with new content
    const pasteEvent = new ClipboardEvent("paste", {
      clipboardData: dt,
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(pasteEvent);
    // 5. Dispatch input event to notify editor of changes
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  };

  // This function is used to insert AI generated response into chat input editor.
  private insertResponseIntoInputField = (responseData: any) => {
    let data = responseData;
    if (this.isExternal()) {
      if (userUrl === REACT_APP_SLACK_HOST) {
        const inputArea = document.querySelector(
          'div[role="textbox"]',
        ) as HTMLElement | null;

        if (!inputArea) return;

        // Normalize line breaks for Slack
        const cleanText = responseData
          .replace(/\r\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n"); // max 1 empty line

        // ✅ THIS is the key line
        inputArea.textContent = cleanText;

        // Trigger Slack input event
        inputArea.dispatchEvent(new InputEvent("input", { bubbles: true }));
      } else if (userUrl === REACT_APP_ROCKETCHAT_HOST) {
        const textarea = document.querySelector(
          "textarea[aria-label]",
        ) as HTMLTextAreaElement | null;
        if (textarea) {
          // Extract the aria-label value to verify the chat or DM context
          const ariaLabel = textarea.getAttribute("aria-label");
          // Use regex to match a proper message label (chat name or direct message name)
          const matchedValue = ariaLabel?.match(/Message [#@]?[\w\s]+/);
          if (matchedValue) {
            // Remove any single or double quotes from the data
            const stringWithoutQuotes = data.replace(/['"]/g, "");
            // Replace the entire textarea value with the new data.
            // Newline characters in the data will be preserved.
            textarea.value = stringWithoutQuotes;
            // Dispatch an input event so that any listeners (or frameworks) are updated
            const inputEvent = new Event("input", { bubbles: true });
            textarea.dispatchEvent(inputEvent);
            // Optionally focus the textarea if needed
            textarea.focus();
          } else {
            console.error("Could not match aria-label format.");
          }
        } else {
          console.error("Textarea not found.");
        }
      } else if (userUrl === REACT_APP_WHATSAPP_HOST) {
        const stringWithoutQuotes = data.replace(/['"]/g, "");
        this.injectViaPaste(stringWithoutQuotes);
      } else if (
        window.location.href.includes("mail.google.com/chat") ||
        window.location.href.includes("chat.google.com")
      ) {
        const googleChatInput = document.querySelector(
          'div[role="textbox"][contenteditable="true"].editable',
        ) as HTMLElement | null;
        if (googleChatInput) {
          let formattedData = "";

          // Treat `data` as any to allow runtime checks
          if (
            data &&
            typeof data === "object" &&
            "heading" in data &&
            "content" in data
          ) {
            // Now that we know `data` is an object with `heading` and `content`
            const header = (data as { heading: string }).heading
              ? `${(data as { heading: string }).heading}\n`
              : "";
            const content = (data as { content: string }).content
              ? (data as { content: string }).content
              : "";
            formattedData = `${header}${content}`;
          } else {
            // If `data` is not an object or doesn't have `heading`/`content`, treat it as a string
            formattedData = String(data);
          }

          // Clean up any quotes in the data
          const stringWithoutQuotes = formattedData.replace(/['"]/g, "");

          // Clear the input and insert the new formatted text with line breaks
          googleChatInput.innerHTML = "";
          const lines = stringWithoutQuotes.split("\n");

          lines.forEach((line, index) => {
            const textNode = document.createTextNode(line);
            googleChatInput.appendChild(textNode);
            if (index < lines.length - 1) {
              const br = document.createElement("br");
              googleChatInput.appendChild(br);
            }
          });

          googleChatInput.focus();
          const range = document.createRange();
          const selection = window.getSelection();
          range.selectNodeContents(googleChatInput);
          range.collapse(false);
          selection?.removeAllRanges();
          selection?.addRange(range);
          const inputEvent = new Event("input", { bubbles: true });
          googleChatInput.dispatchEvent(inputEvent);
          const customInputEvent = new Event("q3884e", { bubbles: true });
          googleChatInput.dispatchEvent(customInputEvent);
        } else {
          console.error("Google Chat input not found.");
        }
      } else if (userUrl === REACT_APP_MS_TEAMS_HOST) {
        this.teamsInsertTextInEditor(responseData);
      }
    } else {
    }
    this.setAIUserPrompt("");
  };
  /**
   * Injects a multi-line string into WhatsApp Web’s Lexical editor by simulating a paste.
   * @param raw The text to insert (quotes will be stripped, supports \n for line breaks)
   */
  private injectViaPaste(raw: string): void {
    const selector =
      'div[contenteditable="true"][data-tab="10"][data-lexical-editor="true"]';
    const input = document.querySelector<HTMLElement>(selector);
    if (!input) {
      console.error("❌ WhatsApp input not found");
      return;
    }

    input.focus();

    // 1. Simulate multiple backspaces to clear existing Lexical editor state
    const length = input.textContent?.length || 0;
    for (let i = 0; i < length; i++) {
      const beforeInputEvent = new InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: "deleteContentBackward",
      });
      input.dispatchEvent(beforeInputEvent);
    }

    // 2. Clear DOM nodes as backup (optional)
    while (input.firstChild) {
      input.removeChild(input.firstChild);
    }

    if (!raw) {
      // If empty text, just notify editor input change
      input.dispatchEvent(new InputEvent("input", { bubbles: true }));
      return;
    }

    // 3. Prepare paste data (text + html)

    let text: string;
    if (typeof raw === "object" && raw !== null) {
      const escapeQuotes = (str: string) => str.replace(/"/g, '\\"').trim();

      text = Object.entries(raw)
        .map(([key, value]) => `${key}: "${escapeQuotes(String(value))}",`)
        .join("\n");
    } else if (typeof raw === "string") {
      text = raw;
    } else {
      text = String(raw);
    }

    const lines = text.split("\n");
    const html = `<p>${lines
      .map(
        (line, i) =>
          `<span data-lexical-text="true">${line}</span>${
            i < lines.length - 1 ? "<br>" : ""
          }`,
      )
      .join("")}</p>`;
    const plain = lines.join("\n");

    const dt = new DataTransfer();
    dt.setData("text/plain", plain);
    dt.setData("text/html", html);

    // 4. Dispatch synthetic paste event with new content
    const pasteEvent = new ClipboardEvent("paste", {
      clipboardData: dt,
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(pasteEvent);
    // 5. Dispatch input event to notify editor of changes
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }
  render() {
    return (
      <div>
        <RectifyAIChatSuggestion
          //keep comment for feature purpose
          // key={`chat-suggestion-${this.state.openChatId || "no-chat"}`}
          insertResponseIntoInputField={this.insertResponseIntoInputField}
          endOfResponse={this.state.endOfResponse}
          appsAIResponse={this.state.appsAIResponse}
          setDisabledApps={this.setDisabledApps}
          appsDisabled={this.state.appsDisabled}
          telemetryCall={telemetryCall}
          toggleChatSuggAI={this.closeSuggestionModel}
          openChatSuggestionModel={true}
          generalAIResponse={this.state.generalAIResponse}
          setGeneralAIResponse={this.setGeneralAIResponse}
          aiUserPrompt={this.state.customUserPrompt}
          setAIUserPrompt={this.setAIUserPrompt}
          openChatId={this.state.openChatId}
          openRagModel={this.toggleRagModel}
          openChatSummaryModel={this.toggleAISummaryModel}
          openSettingModule={this.openSettingModule}
          toggleApps={this.toggleApps}
          currentUserDetails={this.state.userDetails}
          appsState={this.state.appsState}
          setAppsAIResponse={this.setAppsAIResponse}
          setSkeletonLoader={this.setSkeletonLoader}
          connectedApps={this.state.connectedApps}
          setTodoOrMeetError={this.setTodoOrMeetError}
          thinkContent={this.state.thinkContent}
          setMessageId={this.setMessageId}
          clearFeedback={this.clearFeedback}
          clearMessageId={this.clearMessageId}
          chatBasedRoleState={this.state.chatBasedRoleState}
          summaryResponse={this.state.summaryResponse}
        />
        <RectifyAINativeAI
          key={`native-ai-${this.state.openChatId || "no-chat"}`}
          endOfResponse={this.state.endOfResponse}
          appsDisabled={this.state.appsDisabled}
          responseLoadingText={this.state.responseLoadingText}
          telemetryCall={telemetryCall}
          currentUserDetails={this.state.userDetails}
          connectedApps={this.state.connectedApps}
          openChatAISummModel={this.state.openSummaryModel}
          closeAIChatModel={this.toggleAISummaryModel}
          setUserAIQuery={this.setUserAIQuery}
          userQuery={this.state.userQuery}
          setAIModelResp={this.setAIModelResp}
          summaryResponse={this.state.summaryResponse}
          desktopView={this.state.desktopView}
          openChatId={this.state.openChatId}
          openSettingModule={this.openSettingModule}
          isChatAIExtension={true}
          setDisabledApps={this.setDisabledApps}
          thinkContent={this.state.thinkContent}
          phoenixLoggedInUserDetail={this.state.userDetails}
          selectedFeedback={this.state.selectedFeedback}
          feedbackId={this.state.feedbackId}
          feedbackMap={this.state.feedbackMap}
          handleFeedback={this.handleFeedback}
          setMessageId={this.setMessageId}
          clearFeedback={this.clearFeedback}
          clearMessageId={this.clearMessageId}
          teamsId={this.state.teamsId}
          appsState={this.state.appsState}
        />
        {/* This is RAG and rest of the apps */}
        <RectifyAIRag
          insertResponseIntoInputField={this.insertResponseIntoInputField}
          endOfResponse={this.state.endOfResponse}
          setChatBasedRoleState={this.setChatBasedRoleState}
          chatBasedRoleState={this.state.chatBasedRoleState}
          appsDisabled={this.state.appsDisabled}
          responseLoadingText={this.state.responseLoadingText}
          setDisabledApps={this.setDisabledApps}
          skeletonLoader={this.state.skeletonLoader}
          setSkeletonLoader={this.setSkeletonLoader}
          telemetryCall={telemetryCall}
          connectedApps={this.state.connectedApps}
          isRagOpen={this.state.isRagOpen}
          closeChatBotApp={this.toggleRagModel}
          desktopView={this.state.desktopView}
          appsState={this.state.appsState}
          openChatId={this.state.openChatId}
          toggleApps={this.toggleApps}
          openSettingModule={this.openSettingModule}
          currentUserDetails={this.state.userDetails}
          appsAIResponse={this.state.appsAIResponse}
          setAppsAIResponse={this.setAppsAIResponse}
          todoOrMeetError={this.state.todoOrMeetError}
          thinkContent={this.state.thinkContent}
          selectedFeedback={this.state.selectedFeedback}
          feedbackId={this.state.feedbackId}
          handleFeedback={this.handleFeedback}
          setMessageId={this.setMessageId}
          clearFeedback={this.clearFeedback}
          clearMessageId={this.clearMessageId}
          openChatAISummModel={this.state.openSummaryModel}
        />
        <RectifyAISettings
          currentUserDetails={this.state.userDetails}
          telemetryCall={telemetryCall}
          setConnectedApps={this.setConnectedApps}
          logout={this.logout}
          connectedApps={this.state.connectedApps}
          openSettings={this.state.openRectifyAISettings}
          settingsClosed={this.settingsClosed}
          callGetConnctedApps={this.callGetConnctedApps}
          phoenixLoggedInUserDetail={this.state.userDetails}
          isChatAIExtension={true}
          host={window.location.host}
          settingModuleIndex={this.state.settingModuleIndex}
          appsState={this.state.appsState}
        />
      </div>
    );
  }
}

export default withGlobalState(withStyles(styles)(AIChatSuggestion));
