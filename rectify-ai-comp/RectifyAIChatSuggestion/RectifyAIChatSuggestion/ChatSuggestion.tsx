import axios from "axios";
import { getFromLocalStorageEncrypted } from "../../../src/utils/common";
import CancelIcon from "@mui/icons-material/Cancel";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Divider from "@mui/material/Divider";
import React, { Component, createRef, CSSProperties } from "react";
import Skeleton from "@mui/material/Skeleton";
import SuggestionModalStyle from "./ChatSuggestionStyle";
import withStyles from "react-jss";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import dayjs, { Dayjs } from "dayjs";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import GradeOutlinedIcon from "@mui/icons-material/GradeOutlined";
import FeedbackIcon from "@mui/icons-material/FeedbackOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Tooltip from "@mui/material/Tooltip";
import ReactMarkdown from "react-markdown";
import { Select, MenuItem, SelectChangeEvent, Menu } from "@mui/material";
import { getLastTenMessages } from "./chatUtils";
import PersonalizedPencil, {
  PencilHandle,
  getInputBoxContent,
} from "./components/PersonalizedPencil";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ForwardToInboxOutlinedIcon from "@mui/icons-material/ForwardToInboxOutlined";
import {
  handleCopyEvent,
  handleKeyDownCopy,
  handlerReplySelectedMess,
} from "../../RectifyAIRag/RectifyAIRag/RightPaneForApps";
import GrammarChecker from "../../../src/components/MiscellaneousFeatures/GrammarChecker";
import CheckIcon from "@mui/icons-material/Check";
import { RectifyAINote } from "./components/RectifyAINote";
import { ChatAITextarea } from "./components/ChatAITextarea";
import { withGlobalState } from "../../../src/contexts/GlobalStateContext";
import { enqueueSnackbar } from "notistack";
// @ts-ignore: allow importing image asset without type declaration
import AIChatIcon from "./assets/aiChatIcon.png";
import { constants } from "./constant";
import RefreshIcon from "@mui/icons-material/Refresh";
import KeyboardReturnIcon from "@mui/icons-material/KeyboardReturn";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import TabViewComponent from "./components/TabViewComponent";
import { isMsTeams } from "../../../src/utils/getCurrentHost";
import AIPickerGlobal from "../../../src/components/AIPickerGlobal";
import { Box } from "@mui/material";
import { AIModelType } from "../../../src/utils/aiModelsConfig";

import { withThemeMode } from "../../../src/contexts/ThemeContext";
const userUrl: string = new URL(window.location.href).hostname;
type Suggestion = {
  emoji?: any;
  msg: string;
  action?: string;
};
interface TelemetryParams {
  type: string;
  eventName: string;
  category: string;
  label: string;
  email: string | null;
}
let messageSuggestion: Suggestion[] = constants.messageSuggestion;

type ApiMapping = {
  todo: string;
  meeting: string;
  idea: string;
};
const apiMapping: ApiMapping = {
  todo: "generateTodo",
  meeting: "createMeeting",
  idea: "generateIdea",
};
interface Props {
  openChatSuggestionModel: boolean;
  toggleChatSuggAI?: () => void;
  setAIUserPrompt?: (aiUserPrompt: string) => void;
  generalAIResponse?: any;
  setGeneralAIResponse?: (generalAIResponse: string, chatId: string) => void;
  aiUserPrompt?: string;
  messageState?: { [key: string]: string };
  openChatId?: any;
  conversationDetails?: any;
  usersState?: any[];
  openRagModel?: any;
  openChatSummaryModel?: any;
  openSettingModule?: any;
  toggleApps: (app: string, isSoftRemove?: boolean) => void;
  logout?: () => void;
  appsAIResponse?: any;
  setAppsAIResponse?: (appsAIResponse: any, chatId: string) => void;
  currentUserDetails: any;
  telemetryCall?: (telemetryParams: TelemetryParams) => void;
  appsState: any;
  setSkeletonLoader: (skeletonLoader: boolean) => void;
  connectedApps: string[];
  appsDisabled: boolean;
  setDisabledApps: (disabledApps: boolean) => void;
  setTodoOrMeetError: (todoOrMeetError: string) => void;
  insertResponseIntoInputField: (response: string) => void;
  endOfResponse: boolean;
  thinkContent?: any;
  isFormattingOn: boolean;
  portalNode: boolean;
  clearFeedback: () => void;
  setMessageId: () => void;
  clearMessageId: () => void;
  chatBasedRoleState?: any;
  globalState?: {
    selectedSuggestion: string | null;
    setSelectedSuggestion: (suggestion: string | null) => void;
    isUserManuallyAborted: any;
    setisUserManuallyAborted: any;
    isChatSuggestionModalOpen: boolean;
    getCleanText: (text: string) => void;
    isSuggestionModalClick: any;
    setIsSuggestionModalClick: any;
    translateLanguage: string;
    setTranslateLanguage: (lang: string) => void;
    selectedAIModel: AIModelType;
    setSelectedAIModel: (model: AIModelType) => void;
  };
  summaryResponse: any;
  themeContext: any;
}
interface State {
  inputText: string;
  showTextSkeleton: boolean;
  showErrorMsg: string;
  openMoreSuggestionModel: boolean;
  chatWithoutMSg: string;
  taskAddLoader: boolean;
  todoAddedSuccessMsg: string;
  todoListStore: Array<any>;
  selectedTodos: Array<any>;
  todoApiResponse: string;
  selecAttendessList: Array<string>;
  topic: string;
  startTime: Dayjs;
  keyPressed: string;
  dnsServer: string;
  currentItem: string;
  selectedLanguageIs: string;
  languages: Array<string>;
  isThinkDropdownOpen: boolean;
  tooltipText: String;
  isFormattingOn: boolean;
  exMainDivRef: React.RefObject<HTMLDivElement>;
  isFloating: boolean;
  floatingTop: string | null;
  floatingLeft: string | null;
  portalNode: HTMLDivElement | null;
  loginProvider: any;
  selectedChatText: string;
  isProgrammaticUpdate: boolean;
  selectedSuggestionMessage: string;
  capturedMessage: string;
  currentSelectedMethod: string;
  userSelectSuggestion: boolean;
  userCurrentlySelected: string;
  activeTab: number;
  userPrompt: string;
  anchorElMore: HTMLElement | null;
  activeAiModel: string | null;
  activePersonaId: string | null;
  personaHintText: string;
  showPersonaHintInput: boolean;
  showPersonaPicker: boolean;
  availablePersonas: Array<{
    personaId: string;
    label: string;
    name: string;
    percentageTrained?: number;
    isTraining?: boolean;
    isQueued?: boolean;
    chatIds?: string[];
    updatedAt?: string;
  }>;
  personasLoaded: boolean;
  // Per-request persona: selected in the chip panel, never written to localStorage
  reqPersonaId: string | null;
  reqPersonaName: string;
  refinementPhase: "input" | "refine";
  refinementInstruction: string;
  composeKeywords: string[];
  lastGeneratedDraft: string | null;
  lastAIContext: any;
}
const {
  REACT_APP_SERVER,
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_SLACK_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
} = process.env;
class RectifyAIChatSuggestion extends Component<Props, State> {
  timeout: any;
  constructor(props: Props) {
    super(props);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.state = {
      inputText: "",
      showTextSkeleton: false,
      showErrorMsg: "",
      openMoreSuggestionModel: false,
      chatWithoutMSg: "",
      taskAddLoader: false,
      todoAddedSuccessMsg: "",
      todoListStore: [],
      selectedTodos: [],
      todoApiResponse: "",
      selecAttendessList: [],
      topic: "",
      startTime: dayjs(),
      keyPressed: "",
      dnsServer: "",
      currentItem: "",
      selectedLanguageIs: props.globalState?.translateLanguage || "English",
      languages: constants.languages,
      isThinkDropdownOpen: false,
      tooltipText: "Copy to clipboard",
      isFormattingOn: true,
      exMainDivRef: createRef<HTMLDivElement>(),
      isFloating: false,
      floatingTop: null,
      floatingLeft: null,
      portalNode: null,
      loginProvider: localStorage.getItem("loginProvider"),
      selectedChatText: "",
      isProgrammaticUpdate: false,
      selectedSuggestionMessage: "",
      capturedMessage: "",
      currentSelectedMethod: "",
      userSelectSuggestion: false,
      userCurrentlySelected: "",
      activeTab: -1,
      userPrompt: "",
      anchorElMore: null,
      activeAiModel: localStorage.getItem("selected_modelType"),
      activePersonaId: null,
      personaHintText: "",
      showPersonaHintInput: false,
      showPersonaPicker: false,
      availablePersonas: [],
      personasLoaded: false,
      reqPersonaId: null,
      reqPersonaName: "",
      refinementPhase: "input",
      refinementInstruction: "",
      composeKeywords: [],
      lastGeneratedDraft: null,
      lastAIContext: null,
    };
    this.timeout = null;
  }
  private pencilRef = React.createRef<PencilHandle>();
  private pressedKeys: Set<string> = new Set();
  private abortController: AbortController | null = null;
  private lastUsedAiModel: AIModelType | null = null;

  private dnsCalled: boolean = false;

  // ── Sync activeAiModel / activePersonaId state from localStorage changes ──
  private _syncPersonaState = () => {
    const nextModel = localStorage.getItem("selected_modelType");
    const nextPersona = localStorage.getItem("active_persona_id");
    if (
      nextModel !== this.state.activeAiModel ||
      nextPersona !== this.state.activePersonaId
    ) {
      this.setState({
        activeAiModel: nextModel,
        activePersonaId: nextPersona,
        // Also reset per-request persona to the new global value
        reqPersonaId: nextPersona,
        reqPersonaName:
          localStorage.getItem("active_persona_name") ||
          localStorage.getItem("active_persona_label") ||
          "",
      });
    }
  };

  getCurrentApp = () => {
    switch (window.location.host) {
      case REACT_APP_ROCKETCHAT_HOST:
        return "rocketChat";
      case REACT_APP_SLACK_HOST:
        return "slack";
      default:
        return "";
    }
  };
  handleCopy = (message: string) => {
    const formatedtext = message.replace(/[*#-]/g, "");
    const stringWithoutQuotes = formatedtext.replace(/['"]/g, "");
    navigator.clipboard.writeText(stringWithoutQuotes);
    this.setState({ tooltipText: "Copied!" });
    setTimeout(() => {
      this.setState({ tooltipText: "Copy to clipboard" });
    }, 3000);
  };
  checkIfActiveAppIsChanged = (oldProps: Props) => {
    const currentActiveApp = this.getCurrentApp();
    if (
      !oldProps.connectedApps.includes(currentActiveApp) &&
      this.props.connectedApps.includes(currentActiveApp)
    ) {
      this.getAIResponse(this.props.appsState["name"], true);
    }
  };
  DNSCall = () => {
    const token = localStorage.getItem("phoenixLoginToken");
    if (!token || token === "null") {
      console.debug("[auth] Missing or null token, skipping DNS call.");
      return;
    }

    fetch(`${process.env.REACT_APP_SERVER}/api7/dnsServer`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res: any) => {
        if (!window.opener) {
          if (res.status === 401) {
            this.props.logout();
          }
        }
        return res.json();
      })
      .then((res) => {
        if (res.isLocalhost) {
          this.setState({ dnsServer: "127.0.0.1" });
        } else {
          this.setState({ dnsServer: res.address });
        }
      })
      .catch((err) => {
        console.log(err);
      });
  };

  debounceTimeout: ReturnType<typeof setTimeout> | null = null;
  handleUserFormatting = () => {
    this.setState((prevState) => {
      const newState = !prevState.isFormattingOn;
      const formattingDiv = document.querySelector(
        ".c-wysiwyg_container__formatting",
      );
      if (formattingDiv instanceof HTMLElement) {
        formattingDiv.setAttribute(
          "data-qa",
          newState
            ? "wysiwyg-container_formatting-enabled"
            : "wysiwyg-container_formatting-disabled",
        );
      }

      return { isFormattingOn: newState };
    });
  };

  componentDidMount() {
    if (REACT_APP_WHATSAPP_HOST === userUrl) {
      const exMainDiv = this.state.exMainDivRef?.current;

      const portalContainer = document.createElement("div");

      this.setState({ portalNode: portalContainer });
      document.body.appendChild(portalContainer);

      // Add drag behavior
      const header = exMainDiv.querySelector(`.headerAIIconDiv`) as HTMLElement;

      if (header) {
        let shiftX: number, shiftY: number;
        header.style.position = "relative";
        header.style.zIndex = "2147483648";
        header.style.setProperty("z-index", "2147483648", "important");
        exMainDiv.addEventListener("mousedown", function (event: MouseEvent) {
          event.preventDefault();

          const rect = exMainDiv.getBoundingClientRect();
          shiftX = event.clientX - rect.left + 600;

          shiftY = event.clientY - rect.top;

          function moveAt(pageX: number, pageY: number) {
            const maxX = window.innerWidth - exMainDiv.offsetWidth;
            const maxY = window.innerHeight - exMainDiv.offsetHeight - 60;

            const clampedX = Math.max(0, Math.min(pageX - shiftX, maxX));
            const clampedY = Math.max(0, Math.min(pageY - shiftY, maxY));

            exMainDiv.style.left = `${clampedX}px`;
            exMainDiv.style.top = `${clampedY}px`;
            exMainDiv.style.maxHeight = `fit-content`;

            //   exMainDiv.style.left = pageX - shiftX + "px";
            //   exMainDiv.style.top = pageY - shiftY + "px";
          }

          function onMouseMove(event: MouseEvent) {
            moveAt(event.pageX, event.pageY);
          }

          document.addEventListener("mousemove", onMouseMove);

          document.addEventListener("mouseup", function onMouseUp() {
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
          });
        });
      }
    }
    const classname = document.getElementsByClassName(
      "c-wysiwyg_container__button",
    );
    for (let i = 0; i < classname.length; i++) {
      classname[i].addEventListener("click", this.handleUserFormatting);
    }
    const formattingDiv = document.querySelector(
      ".c-wysiwyg_container__formatting",
    );
    const isFormattingEnabled =
      formattingDiv instanceof HTMLElement &&
      formattingDiv.getAttribute("data-qa") ===
        "wysiwyg-container_formatting-enabled";

    const initialUser = localStorage.getItem("initialUser");
    if (!initialUser) {
      this.setState({ isFormattingOn: isFormattingEnabled });
      localStorage.setItem("initialUser", JSON.stringify(true));
    } else {
      this.setState({ isFormattingOn: isFormattingEnabled });
    }
    document.addEventListener("keydown", this.handleEsc);
    const tabBar = document.querySelector(
      ".channel_tab_bar__HY3uU",
    ) as HTMLElement;
    if (tabBar) {
      tabBar.style.zIndex = "50"; // Lower z-index
    }
    this.handleKeyPress();
    if (!this.dnsCalled) {
      this.dnsCalled = true;
      this.DNSCall();
    }
    setInterval(() => {
      this.updateEditorStateOnMount();
    }, 1000);

    // ── Sync pencil visibility when AI model or persona changes ──
    // 'storage' fires when another tab writes to localStorage
    window.addEventListener("storage", this._syncPersonaState);
    // 'persona-changed' fires when settings panel changes model/persona in same tab
    window.addEventListener("persona-changed", this._syncPersonaState);
    this.fetchPersonasOnMount();
  }

  private resolveAutoPersona = (list: State["availablePersonas"]) => {
    const openChatId = this.props.openChatId;
    if (!openChatId || !list || list.length === 0) return null;

    // Filter for personas that are fully trained (100% and not currently training/queued)
    const isTrained = (p: (typeof list)[0]) =>
      !p.isTraining && !p.isQueued && (p.percentageTrained ?? 0) >= 100;

    const matching = list
      .filter((p) => {
        const trained = isTrained(p);
        const hasChatId = p.chatIds?.some(
          (id) => String(id) === String(openChatId),
        );
        return trained && hasChatId;
      })
      .sort((a, b) => {
        // Sort by most recent update
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return tb - ta;
      });

    return matching.length > 0 ? matching[0] : null;
  };

  private fetchPersonasOnMount = async () => {
    try {
      const loginEmail = localStorage.getItem("LoginEmail") || "";
      const token = localStorage.getItem("phoenixLoginToken") || "";
      if (!loginEmail || !token) return;

      const res = await axios.get(
        `${REACT_APP_SERVER}/api9/personas?email=${encodeURIComponent(loginEmail)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 8000,
        },
      );
      const raw: any[] = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];
      const list = raw.map((p: any) => ({
        personaId: p.personaId || p._id,
        label: p.label || p.name,
        name: p.name,
        percentageTrained: p.percentageTrained ?? 0,
        isTraining: p.isTraining || false,
        isQueued: p.isQueued || false,
        chatIds: Array.isArray(p.selectedChats) ? p.selectedChats : [],
        updatedAt: p.updatedAt || p.trainedAt || "",
      }));
      const best = this.resolveAutoPersona(list);
      this.setState({
        availablePersonas: list,
        personasLoaded: true,
        reqPersonaId: best ? best.personaId : "__base__",
        reqPersonaName: best ? best.name || best.label : "Base Model",
      });
    } catch (error) {
      console.error("Error fetching personas:", error);
      this.setState({
        personasLoaded: true,
        reqPersonaId: "__base__",
        reqPersonaName: "Base Model",
      });
    }
  };

  handleEsc = (e: any) => {
    if (e.key === "Escape" || e.keyCode === 27) {
      debugger;
      this.props.toggleChatSuggAI();
    }
  };

  componentWillUnmount() {
    const tabBar = document.querySelector(
      ".channel_tab_bar__HY3uU",
    ) as HTMLElement;
    if (tabBar) {
      tabBar.style.zIndex = "202"; // Reset on unmount
    }
    if (this.timeout) clearTimeout(this.timeout);
    window.removeEventListener("storage", this._syncPersonaState);
    window.removeEventListener("persona-changed", this._syncPersonaState);
  }
  private languageModalStyle = (): any => {
    return {
      PaperProps: {
        style: {
          maxHeight: 192, // 12rem → 12*16px = 192px
          width: 72, // 4.5rem → 4.5*16px = 72px
          borderRadius: 16, // 1rem → 16px
          overflowY: "auto",
          fontSize: "12px",
        },
        sx: {
          /* Hide scrollbar - Chrome, Safari */
          "&::-webkit-scrollbar": {
            width: "0px",
          },
          /* Hide scrollbar - Firefox */
          scrollbarWidth: "none",
          /* Hide scrollbar - IE/Edge */
          msOverflowStyle: "none",
        },
      },
      anchorOrigin: {
        vertical: "bottom",
        horizontal: "left",
      },
      transformOrigin: {
        vertical: "top",
        horizontal: "left",
      },
    };
  };

  componentDidUpdate(prevProps: any, prevState: any): void {
    if (prevProps.openChatId !== this.props.openChatId) {
      const best = this.resolveAutoPersona(this.state.availablePersonas);
      this.setState({
        reqPersonaId: best ? best.personaId : "__base__",
        reqPersonaName: best ? best.name || best.label : "Base Model",
        todoApiResponse: "",
        refinementPhase: "input",
        refinementInstruction: "",
      });
      this.updateEditorStateOnMount();
    }
    if (!prevProps.endOfResponse && this.props.endOfResponse) {
      if (
        !this.props.generalAIResponse[this.props.openChatId] &&
        !this.props.appsAIResponse &&
        !this.props.summaryResponse
      ) {
        this.setErrorMessage("No answer from AI");
      }
      if (this.props.endOfResponse) {
        this.props.globalState.setIsSuggestionModalClick({
          isModalStream: false,
        });
      }
    }

    if (this.props.appsState["name"]) {
      this.checkIfActiveAppIsChanged(prevProps);
    }
  }
  private updateEditorStateOnMount = () => {
    if (userUrl === REACT_APP_SLACK_HOST) {
      const inputArea = document.querySelector("div[role='textbox']");
      if (inputArea) {
        let outputDiv = (inputArea as HTMLElement).innerText;
        this.updateExternalEditorState(outputDiv);
      }
    } else if (userUrl === REACT_APP_ROCKETCHAT_HOST) {
      const textarea: any = document.querySelector('[aria-label^="Message #"]');
      if (textarea) {
        const typedValue = textarea.value;
        this.updateExternalEditorState(typedValue);
      }
    } else if (userUrl === REACT_APP_WHATSAPP_HOST) {
      const inputArea = document.querySelectorAll("div[role='textbox']")[1];
      if (inputArea) {
        let outputDiv = (inputArea as HTMLElement).innerText;
        this.updateExternalEditorState(outputDiv);
      }
    } else if (userUrl === REACT_APP_GCHAT_HOST) {
      const inputArea = document.querySelector(
        "div.hj99tb.KRoqRc.editable.wLWUAc-qyVyld[role='textbox']",
      );
      if (inputArea) {
        let outputDiv = (inputArea as HTMLElement).innerText;
        this.updateExternalEditorState(outputDiv);
      }
    } else if (userUrl === REACT_APP_MS_TEAMS_HOST) {
      const inputAreas = document.querySelectorAll<HTMLDivElement>(
        "div[role='textbox']",
      );
      if (inputAreas.length > 0) {
        const firstInput = inputAreas[0];
        let outputDiv = firstInput.innerText;
        this.updateExternalEditorState(outputDiv);
      }
    }
  };
  private toggleThinkDropdown = () => {
    this.setState((prevState) => ({
      isThinkDropdownOpen: !prevState.isThinkDropdownOpen,
    }));
    if (this.props.telemetryCall) {
      this.props.telemetryCall({
        type: "track_event",
        eventName: "button_click",
        category: "User Interaction",
        label: `Think dropdown ${
          this.state.isThinkDropdownOpen ? "closed" : "opened"
        }`,
        email: localStorage.getItem("LoginEmail"),
      });
    }
  };
  private handleKeyPress = () => {
    if (userUrl === REACT_APP_SLACK_HOST) {
      const inputArea = document.querySelector("div[role='textbox']");
      // Check if the inputArea exists before adding an event listener
      if (inputArea) {
        inputArea.addEventListener("input", (event) => {
          // Get the current value of the content inside the editable div
          let outputDiv = (event.target as HTMLElement).innerText;
          this.updateExternalEditorState(outputDiv);
        });
      }
    }
    if (userUrl === REACT_APP_WHATSAPP_HOST) {
      const inputArea = document.querySelectorAll("div[role='textbox']")[1];
      // Check if the inputArea exists before adding an event listener
      if (inputArea) {
        inputArea.addEventListener("input", (event) => {
          // Get the current value of the content inside the editable div
          let outputDiv = (event.target as HTMLElement).innerText;
          this.updateExternalEditorState(outputDiv);
        });
      }
    } else if (userUrl === REACT_APP_ROCKETCHAT_HOST) {
      const textarea = document.querySelector('[aria-label^="Message #"]');
      if (textarea) {
        textarea.addEventListener("input", () => {
          const textarea = document.querySelector(
            '[aria-label^="Message #"]',
          ) as any;
          const typedValue = textarea.value;
          this.updateExternalEditorState(typedValue);
        });
      }
    } else if (userUrl === REACT_APP_GCHAT_HOST) {
      const inputArea = document.querySelector(
        "div.hj99tb.KRoqRc.editable.wLWUAc-qyVyld[role='textbox']",
      );
      if (inputArea) {
        inputArea.addEventListener("input", (event) => {
          let outputDiv = (event.target as HTMLElement).innerText;
          this.updateExternalEditorState(outputDiv);
        });
      }
    }
  };
  private updateExternalEditorState = (outputDiv: string) => {
    //Clear the previous debounce timer
    if (this.state.isProgrammaticUpdate) {
      return;
    }
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
      if (outputDiv.trim() === "") {
        // this.props.setAIUserPrompt("");
        this.setState({ keyPressed: "", refinementPhase: "input" });
        return;
      }
    }
    this.debounceTimeout = setTimeout(() => {
      this.setState((prevState) => {
        let updates: Partial<State> = { keyPressed: outputDiv };
        if (
          prevState.refinementPhase === "refine" &&
          prevState.lastGeneratedDraft &&
          outputDiv.trim() !== prevState.lastGeneratedDraft.trim()
        ) {
          updates.refinementPhase = "input";
        }
        return updates as Pick<State, keyof State>;
      });
    }, 500);
  };

  /* DONE! - 1. when AI icon is clicked, an entry to generate to-dos should be shown
    2. clicking on that button should read last 10 messages and send to server to generate to-dos
    3. capture server's response
    4. parse response to add entry to Todos list
    5. display visual confirmation to user 
  */

  private getLastTenMsg = () => {
    return getLastTenMessages(
      this.props.conversationDetails?.messages || [],
      this.props.conversationDetails,
      this.props.currentUserDetails?.phoenixUserId,
      this.props.usersState,
    );
  };
  //This is language hnnadler

  // This function constructs AI-generated responses suggestions.
  private suggestionMsgClicked = (
    inputLine: Suggestion,
    bypassCache: boolean = false,
  ): void => {
    if (this.props.endOfResponse) {
      this.setState((prevState) => ({
        ...prevState,
        showTextSkeleton: true,
        showErrorMsg: "",
      }));

      // Capture the current message when suggestion is clicked
      const message = this.getCurrentMessage() || "";
      // const chatInputMessage = this.state.inputText || "";
      // const message =
      //   platformMessage.trim().length > 0
      //     ? platformMessage
      //     : chatInputMessage;

      if (!message || message.trim().length === 0) {
        enqueueSnackbar("Nothing in the input box to work with", {
          variant: "error",
          autoHideDuration: 3000,
        });
        return;
      }

      // continue your logic here

      // Store it in state WITH HTML tags stripped (same logic as aiUserPromptRespopnse used)
      const cleanMessage = message?.replace(/(<([^>]+)>)/gi, "").trim() || "";
      this.setState({ capturedMessage: cleanMessage });

      this.setState((prevState) => ({
        ...prevState,
        openMoreSuggestionModel: false,
      }));
      const isTranslation = inputLine.msg === " Language translator";
      const promptText = this.preparePromptText(inputLine.msg, isTranslation);
      const msgWithPrompt = `${promptText}${message || ""}`;

      this.makeAIRequest(msgWithPrompt, bypassCache);
    }
    this.setState({ userCurrentlySelected: inputLine.msg });
    this.props.setAIUserPrompt(inputLine.msg);
    this.setState({ userPrompt: "" });
  };

  private trackSuggestionClick = (msg: string): void => {
    if (!this.props.telemetryCall) return;
    this.props.telemetryCall({
      type: "track_event",
      eventName: "button_click",
      category: "user_interaction",
      label: msg,
      email: localStorage.getItem("LoginEmail"),
    });
  };

  private getCurrentMessage = (forSuggestion: boolean = false): string => {
    // 1️⃣ If suggestion mode and we already captured text
    if (forSuggestion && this.state.selectedSuggestionMessage) {
      return this.state.selectedSuggestionMessage.trim();
    }

    const { messageState, openChatId } = this.props;

    // 2️⃣ Redux/state message
    if (messageState?.[openChatId]) {
      return messageState[openChatId].replace(/(<([^>]+)>)/gi, "").trim();
    }

    // 3️⃣ Local key pressed fallback
    if (this.state?.keyPressed) {
      return this.state.keyPressed.trim();
    }

    // 4️⃣ 🔥 DOM fallback (important for Slack & Teams)
    const selector = this.getTargetSelector?.();
    if (selector) {
      const editors = Array.from(
        document.querySelectorAll(selector),
      ) as HTMLElement[];

      const visibleEditor = editors.find((el) => el.offsetParent !== null);

      if (visibleEditor) {
        if (
          visibleEditor instanceof HTMLInputElement ||
          visibleEditor instanceof HTMLTextAreaElement
        ) {
          return visibleEditor.value.trim();
        }

        return (
          visibleEditor.innerText?.trim() ||
          visibleEditor.textContent?.trim() ||
          ""
        );
      }
    }

    return "";
  };
  private preparePromptText = (
    inputMsg: string,
    isTranslation: boolean,
  ): string => {
    if (isTranslation) {
      const userLanguage =
        this.props.globalState?.translateLanguage || "English";
      return `Translate the following message into ${userLanguage} and respond ONLY with the translated version in double quotes. Do not include transliterations, explanations, or any additional text.\n\nMessage: `;
    } else if (inputMsg === "Check Sensitivity") {
      return `Analyze the sensitivity of the following message. Provide a one-liner response explaining if it's sensitive or appropriate. Do not include quotes or extra text.\n\nMessage: `;
    } else if (inputMsg === "Check message emotions") {
      return `Analyze the emotions of the following message. Provide a one-liner response explaining the emotional tone. Provide ONLY the one-liner response without quotes or extra text.\n\nMessage: `;
    } else {
      const modifierText = inputMsg
        .replace(/^(Make it |Sound )/i, "")
        .toLowerCase();
      return `Rewrite the following message to ${modifierText} while keeping it grammatically correct and preserving its original language(s). Respond ONLY with the revised version enclosed in double quotes. Do not add explanations or extra text.\n\nMessage: `;
    }
  };
  private getTabId() {
    let tabId = sessionStorage.getItem("AI_TAB_ID");

    if (!tabId) {
      tabId = crypto.randomUUID();
      sessionStorage.setItem("AI_TAB_ID", tabId);
    }

    return tabId;
  }

  private makeAIRequest = (
    msgWithPrompt: string,
    bypassCache: boolean = false,
  ): void => {
    const { REACT_APP_SERVER } = process.env;
    const { openChatId, currentUserDetails } = this.props;
    const url = `${REACT_APP_SERVER}/api7/nativeAI`;
    this.props.setGeneralAIResponse("", openChatId);
    const context: unknown[] = [];
    const token = localStorage.getItem("phoenixLoginToken");
    if (!token || token === "null") {
      console.debug("[auth] Missing or null token, skipping AI request.");
      this.handleAuthError();
      return;
    }
    const tabId = this.getTabId();

    const currentAiModel = this.props.globalState?.selectedAIModel;
    let shouldBypassCache = bypassCache;
    if (
      this.lastUsedAiModel !== null &&
      this.lastUsedAiModel !== currentAiModel
    ) {
      shouldBypassCache = true;
    }
    this.lastUsedAiModel = currentAiModel;

    let finalAiModel = currentAiModel;
    let resolvedPersonaId = this.state.reqPersonaId;
    if (
      finalAiModel === AIModelType.PERSONALIZED_AI &&
      (!resolvedPersonaId || resolvedPersonaId === "__base__")
    ) {
      finalAiModel = AIModelType.ADVANCED_REASONING;
    }

    this.setState({ userSelectSuggestion: true });
    const body = {
      messages: msgWithPrompt,
      context,
      modelType: finalAiModel,
      personaId:
        resolvedPersonaId && resolvedPersonaId !== "__base__"
          ? resolvedPersonaId
          : undefined,
      userId: currentUserDetails.phoenixUserId,
      chatId: openChatId,
      state: "generalAIResponse",
      tabId: tabId,
      bypassCache: shouldBypassCache,
    };

    this.props.globalState.setIsSuggestionModalClick({
      isModalStream: true,
    });
    axios
      .post(url, body, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        this.setState((prevState) => ({
          ...prevState,
          userSelectSuggestion: false,
        }));

        if (res.status !== 200) {
          this.handleErrorCondition(res);
        }
      })
      .catch((error) => {
        this.handleErrorCondition(error);
        console.error("AI request failed:", error);
        // notification("error", error.message);
      })
      .finally(() => {
        this.setState((prevState) => ({
          ...prevState,
          showTextSkeleton: false,
        }));
      });
  };

  private handleAuthError = (): void => {
    this.setState((prevState) => ({
      ...prevState,
      showErrorMsg: "Authentication error. Please login again.",
      showTextSkeleton: false,
    }));
  };
  private languageHandler = (event: SelectChangeEvent<string>) => {
    this.setState({ selectedLanguageIs: event.target.value });
    this.props.globalState?.setTranslateLanguage(event.target.value);
  };
  private isExternal = () => {
    if (window.location.host !== process.env.REACT_APP_DOMAIN) {
      return true;
    } else {
      return false;
    }
  };

  private handleErrorCondition = (err: any) => {
    let errorMsg = err.message || "Something went wrong";
    const { response } = err;
    if (response) {
      if (err.status === 504 || response.status === 504) {
        errorMsg = "Native AI server seems down";
      } else {
        errorMsg =
          response.data?.uiMessage || "Error occured while fetching response";
      }
    }
    this.setErrorMessage(errorMsg);
  };

  // This function is called when user type their own query for AI response
  private enterBtnClicked = (event: any) => {
    // event.preventDefault();
    if (this.state.inputText.length > 2) {
      this.suggestionMsgClicked({ msg: this.state.inputText });
      this.setState({ userPrompt: this.state.inputText });
    }
  };

  private handleFormatting = (message: string) => {
    if (message) {
      const { classes }: any = this.props;
      let messageFromChatGpt = message.trim();
      const thinkText = this.props.thinkContent?.[this.props.openChatId] || "";
      return (
        <div className={classes.moreideaPreTag}>
          <div
            className={classes.topRow}
            style={{
              justifyContent: thinkText ? "space-between" : "flex-end",
              color: "var(--rectify-text-secondary, #757575)",
            }}
          >
            {thinkText && (
              <Tooltip title="View thought process" placement="bottom-start">
                <div
                  onClick={this.toggleThinkDropdown}
                  className={classes.thinkToggle}
                  data-testid="think-dropdown-toggle"
                  style={{ color: "var(--rectify-text-primary, inherit)" }}
                >
                  <PsychologyIcon className={classes.iconMarginRight} />
                  <span style={{ whiteSpace: "nowrap" }}>Thought Process</span>
                  {this.state.isThinkDropdownOpen ? (
                    <ExpandLessIcon />
                  ) : (
                    <ExpandMoreIcon />
                  )}
                </div>
              </Tooltip>
            )}
          </div>
          {thinkText && this.state.isThinkDropdownOpen && (
            <div
              className={classes.thinkDropdownContent}
              data-testid="think-dropdown-content"
              style={{
                userSelect: "text",
                whiteSpace: "pre-wrap",
                color: "var(--rectify-text-primary, inherit)",
              }}
              tabIndex={0}
              contentEditable={true}
              suppressContentEditableWarning={true}
              onKeyDown={handleKeyDownCopy}
              onCopy={handleCopyEvent}
            >
              <ReactMarkdown>{thinkText}</ReactMarkdown>
            </div>
          )}
          <div
            className={classes.moreideaPreTagChild}
            style={{
              userSelect: "text",
              whiteSpace: "pre-wrap",
              color: "var(--rectify-text-primary, #1a1a2e)",
            }}
            tabIndex={0}
            suppressContentEditableWarning={true}
            onKeyDown={handleKeyDownCopy}
            onCopy={handleCopyEvent}
          >
            {messageFromChatGpt}
          </div>
        </div>
      );
    }
  };

  private getAIResponse = async (
    app: keyof ApiMapping,
    canGetRespThisTime?: boolean,
  ) => {
    const token = localStorage.getItem("phoenixLoginToken");
    if (!token || token === "null") {
      console.debug("[auth] Missing or null token, skipping AI response call.");
      return;
    }
    // - Should be a valid app name.
    // - Should not be the current app.

    if (
      REACT_APP_WHATSAPP_HOST === userUrl &&
      localStorage.getItem("userstate") == "NotEnabled"
    ) {
      return;
    }
    this.props.globalState?.setisUserManuallyAborted({
      isStreaming: true,
      isAborted: false,
      responseLoadingText: "",
      abortedMessage: "",
    });
    const tabId = this.getTabId();
    const aiModel =
      this.props.globalState?.selectedAIModel || AIModelType.QUICK_RESPONSES;
    const language = localStorage.getItem("translateLanguage")
      ? localStorage.getItem("translateLanguage")
      : "English";

    let finalAiModel = aiModel;
    let activePersonaId =
      localStorage.getItem("active_persona_id") || undefined;
    if (finalAiModel === AIModelType.PERSONALIZED_AI && !activePersonaId) {
      finalAiModel = AIModelType.ADVANCED_REASONING;
    }

    const canGetResp =
      this.props.appsState["name"] !== app || canGetRespThisTime;
    if (apiMapping[app] && canGetResp) {
      this.props.setDisabledApps(true);
      this.props.setAppsAIResponse("", this.props.openChatId);
      this.props.setSkeletonLoader(true);
      this.props.clearFeedback();
      this.props.clearMessageId();
      this.props.setMessageId();
      const url = `${REACT_APP_SERVER}/api7/${apiMapping[app]}`;
      const body = {
        message: this.isExternal()
          ? ""
          : this.getLastTenMsg().replace(/<\/?[^>]+(>|$)/g, ""),
        isExternal: this.isExternal(),
        domain: window.location.host,
        chatId: this.props.openChatId,
        userId: this.props.currentUserDetails.phoenixUserId,
        email: localStorage.getItem("LoginEmail"),
        modelType: finalAiModel,
        personaId: localStorage.getItem("active_persona_id") || undefined,
        state: "appsAIResponse",
        whatsAppUserId: await getWhatsAppUserId(),
        userFeedback: "",
        tabId: tabId,
        language: language,
      };
      this.props.setTodoOrMeetError("");
      if (this.abortController) {
        this.abortController.abort();
      }
      this.abortController = new AbortController();

      await axios
        .post(url, body, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          signal: this.abortController.signal,
        })
        .catch((error) => {
          if (this.props.globalState?.setisUserManuallyAborted) {
            this.props.globalState.setisUserManuallyAborted({
              isStreaming: false,
              isAborted: false,
              responseLoadingText: "",
              abortedMessage: "",
            });
          }
          const { response } = error;
          if (response) {
            const { data } = response;
            this.props.setTodoOrMeetError(
              data.message || "Something went wrong!",
            );
          }
        })
        .finally(() => {
          if (!this.abortController?.signal.aborted) {
            this.props.setSkeletonLoader(false);
            this.props.setDisabledApps(false);
          }
        });
    }
  };
  private setErrorMessage = (message: string) => {
    if (!message) return;
    this.setState({ showErrorMsg: message });
    enqueueSnackbar(message, { variant: "error", autoHideDuration: 3000 });
  };
  //this is a initial suggestion list
  private initialSuggestionList: Suggestion[] = constants.initialSuggestionList;
  //this is  handler function for a initial suggestion list
  public optionHandler = (
    action: any,
    msg: string,
    isSoftRemove: boolean = true,
  ) => {
    const { globalState } = this.props;
    if (!globalState) return;

    this.setState({ currentSelectedMethod: action });

    // Toggle selection - if clicking the same item, deselect it
    const newSelection =
      globalState.selectedSuggestion === msg && isSoftRemove ? null : msg;
    globalState.setSelectedSuggestion(newSelection);

    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    const gChatIcon = document.querySelector(
      ".sYBKHd.ERsD7.AwnI1b",
    ) as HTMLElement | null;
    let chatSuggestionModal: HTMLElement | null =
      document.getElementById("chatSuggestionExt");

    if (globalState.selectedSuggestion === msg && action == "chat") {
      if (el && chatSuggestionModal && gChatIcon) {
        el.style.setProperty("z-index", "1", "important");
        // gChatIcon.style.setProperty("z-index", "1", "important");
      }
    }

    // Clear previous responses when switching features
    //this.props.setGeneralAIResponse?.("", this.props.openChatId);
    // this.props.setAppsAIResponse?.("", this.props.openChatId);
    this.setState({
      showErrorMsg: "",
      todoApiResponse: "",
    });
    // Only reset global abortion state if we are NOT in chat mode with an active stream
    // This prevents resetting 'isStreaming' to false when toggling Chat Summary,
    // which effectively disables the duplicate-request protection in NativeAI.tsx.
    const isChatAndStreaming =
      action === "chat" && globalState?.isUserManuallyAborted?.isStreaming;

    if (!isChatAndStreaming) {
      this.props.globalState?.setisUserManuallyAborted({
        isStreaming: false,
        isAborted: false,
        responseLoadingText: "",
        abortedMessage: "",
      });
    }
    switch (action) {
      case "chat":
        return this.props.openChatSummaryModel();
      case "reply":
        if (!isSoftRemove) {
          return this.props.toggleApps("reply", false);
        } else {
          return this.props.toggleApps("reply");
        }
      case "meeting": {
        // Detect if we are closing (panel currently open) or opening
        const isMeetingCurrentlyOpen =
          this.props.appsState["name"] === "meeting" &&
          this.props.appsState.display === true;
        this.props.toggleApps("meeting");
        // Only trigger API check when OPENING the panel, not when closing it
        if (!isMeetingCurrentlyOpen && !this.props.appsDisabled) {
          const savedMeetingHistory = getFromLocalStorageEncrypted(
            `rectify_ai_meetingHistory_${this.props.openChatId}`,
          );
          let hasMeetingCache = false;
          if (savedMeetingHistory) {
            try {
              const parsed = JSON.parse(savedMeetingHistory);
              hasMeetingCache = Array.isArray(parsed) && parsed.length > 0;
            } catch (e) {
              hasMeetingCache = false;
            }
          }
          if (!hasMeetingCache) {
            this.getAIResponse("meeting");
          }
        }
        break;
      }
      case "todo": {
        // Detect if we are closing (panel currently open) or opening
        const isTodoCurrentlyOpen =
          this.props.appsState["name"] === "todo" &&
          this.props.appsState.display === true;
        this.props.toggleApps("todo");
        // Only trigger API check when OPENING the panel, not when closing it
        if (!isTodoCurrentlyOpen && !this.props.appsDisabled) {
          const savedTodoHistory = getFromLocalStorageEncrypted(
            `rectify_ai_todoHistory_${this.props.openChatId}`,
          );
          let hasTodoCache = false;
          if (savedTodoHistory) {
            try {
              const parsed = JSON.parse(savedTodoHistory);
              hasTodoCache = Array.isArray(parsed) && parsed.length > 0;
            } catch (e) {
              hasTodoCache = false;
            }
          }
          if (!hasTodoCache) {
            this.getAIResponse("todo");
          }
        }
        break;
      }
      case "idea":
        this.props.setAppsAIResponse?.("", this.props.openChatId);
        return this.props.toggleApps("idea");
    }
  };

  private initialSuggestion = () => {
    const { classes, globalState }: any = this.props;
    const { selectedSuggestion } = globalState || {};
    let maxDivHeight = "15.9rem";
    if (userUrl === "teams.cloud.microsoft") {
      maxDivHeight = "25.9rem";
    }
    return (
      <div>
        <div style={{ maxHeight: maxDivHeight, marginBottom: "10px" }}>
          {this.initialSuggestionList.map((item, i) => {
            const isSelected = selectedSuggestion === item.msg;
            const showDivider = i !== this.initialSuggestionList.length - 1;
            return (
              <>
                <div
                  className={
                    (!this.props.appsDisabled &&
                      !this.props.globalState?.isUserManuallyAborted
                        .isStreaming) ||
                    this.checkIfSameMethodIsSelected(item.action)
                      ? classes.appItem
                      : classes.appItemDisabled
                  }
                  style={{
                    backgroundColor: isSelected ? "rgb(74 130 225 / 20%)" : "",
                    position: "relative",
                  }}
                  key={i}
                  id="appItem"
                  onClick={(e) => {
                    this.optionHandler(item.action, item.msg);

                    e.preventDefault();
                  }}
                >
                  {item.emoji()}
                  {i == 0 ? (
                    <span
                      className={classes.botHeading}
                      data-testid="Rag_header"
                      style={{ marginLeft: "0.6rem" }}
                    >
                      {item.msg}
                    </span>
                  ) : (
                    <span style={{ marginLeft: "0.6rem" }}>{item.msg}</span>
                  )}
                </div>
                {showDivider && <Divider className={classes.replyMsgDivider} />}
              </>
            );
          })}
        </div>
      </div>
    );
  };
  private handleRefine = () => {
    const { refinementInstruction, composeKeywords } = this.state;
    if (!refinementInstruction.trim()) return;
    const currentDraft = getInputBoxContent();
    this.pencilRef.current?.triggerGenerate(
      "",
      undefined,
      refinementInstruction,
      currentDraft,
      composeKeywords,
    );
  };

  private handleStartFresh = (e: React.MouseEvent) => {
    e.preventDefault();
    this.setState({
      refinementPhase: "input",
      refinementInstruction: "",
      inputText: "",
      composeKeywords: [],
      lastAIContext: null,
    });
  };
  private optionForTypedMsg = () => {
    const { classes }: any = this.props;
    const { inputText } = this.state;
    const hasPrompt = Boolean(this.props.aiUserPrompt?.length);
    return (
      /*
        200%-wide flex-row slider approach:
        Both panels sit side-by-side in a row that is twice the viewport width.
        When showing the list: the row is at translateX(0), left panel visible.
        When showing the result: the row slides to translateX(-50%), right panel visible.
        No position:absolute, no z-index conflicts, no pointer-events stacking issues.
      */
      <div style={{ overflow: "hidden", height: "100%", width: "100%" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            width: "200%",
            height: "100%",
            transform: hasPrompt ? "translateX(-50%)" : "translateX(0)",
            transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {/* ── Left: List panel (Rewrites options + input) ── */}
          <div
            style={{
              width: "50%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                overflowX: "hidden",
                scrollbarWidth: "none",
              }}
            >
              {this.suggestionForTypedMsg()}
            </div>
            <ChatAITextarea
              self={this}
              classes={classes}
              inputText={inputText}
              active={!hasPrompt}
              onInputChange={(val: any) => {
                this.setState({ inputText: val }); // ✅ updates parent state
                this.setState({ userPrompt: val });
              }}
            />
          </div>

          {/* ── Right: Result panel (AI response) ── */}
          <div
            style={{
              width: "50%",
              height: "100%",
              overflowY: "auto",
              overflowX: "hidden",
              scrollbarWidth: "none",
              flexShrink: 0,
            }}
          >
            {this.aiUserPromptRespopnse()}
          </div>
        </div>
      </div>
    );
  };
  checkIfSameMethodIsSelected = (currentSelection: string) => {
    return (
      this.state.currentSelectedMethod.trim().toLowerCase() ===
      currentSelection.trim().toLowerCase()
    );
  };
  // This function is used to make changes in your typed message if necessary before sending.
  private suggestionForTypedMsg = () => {
    const { classes }: any = this.props;
    const languageIs = localStorage.getItem("translateLanguage");
    return (
      <div
        style={{ maxHeight: "207px", paddingBottom: "10px", overflowY: "auto" }}
      >
        {/* ✏️ Personalized Reply Pencil — always shown; falls back to base model when no persona */}
        {(() => {
          const { reqPersonaId, reqPersonaName } = this.state;
          const activePersonaId = this.state.activePersonaId || "__base__";

          const { conversationDetails, openChatId, currentUserDetails } = this
            .props as any;
          const partnerName =
            conversationDetails?.participants?.[0]?.displayName ||
            conversationDetails?.participants?.[0]?.name ||
            conversationDetails?.name;
          const currentUserName =
            currentUserDetails?.googleName ||
            currentUserDetails?.displayName ||
            currentUserDetails?.fullName ||
            currentUserDetails?.name ||
            "";
          const userGender: "male" | "female" | "other" | undefined =
            currentUserDetails?.gender || undefined;

          // Resolve what persona is used for THIS request
          const reqIsBuiltIn =
            reqPersonaId === "__base__" ||
            reqPersonaId === "__arcee__" ||
            !reqPersonaId;
          const effectivePersonaId =
            activePersonaId === "__base__" ? null : activePersonaId;

          const reqPencilId =
            reqPersonaId === "__arcee__"
              ? "__arcee__"
              : reqIsBuiltIn
                ? null
                : reqPersonaId || effectivePersonaId || null;
          const reqPencilName =
            reqPersonaId === "__arcee__"
              ? "__arcee__"
              : reqIsBuiltIn
                ? null
                : reqPersonaName || reqPersonaId || effectivePersonaId || null;

          // Sort: Trained first, then Training/Queued
          type PersonaItem = {
            personaId: string;
            label: string;
            name: string;
            percentageTrained?: number;
            isTraining?: boolean;
            isQueued?: boolean;
            chatIds?: string[];
            updatedAt?: string;
          };
          const isTrained = (p: PersonaItem) =>
            !p.isTraining && !p.isQueued && (p.percentageTrained ?? 0) >= 100;

          const sortedPersonas = [...this.state.availablePersonas].sort(
            (a, b) => {
              const aT = isTrained(a);
              const bT = isTrained(b);
              if (aT === bT) {
                const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
                const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
                return tb - ta;
              }
              return aT ? -1 : 1;
            },
          );

          const personaChips = [
            {
              personaId: "__base__",
              label: "🤖 Base",
              name: "base",
              updatedAt: "",
              chatIds: [] as string[],
            },
            ...sortedPersonas.map((p) => {
              const baseLabel = p.label || p.name || "";
              const capitalized =
                baseLabel.charAt(0).toUpperCase() + baseLabel.slice(1);
              return {
                ...p,
                label: isTrained(p) ? `✨ ${capitalized}` : `⏳ ${capitalized}`,
              };
            }),
          ];
          const currentReqPersona = personaChips.find(
            (p) => p.personaId === reqPersonaId,
          );
          const globalLabel = currentReqPersona
            ? currentReqPersona.personaId === "__base__"
              ? "Base Model"
              : currentReqPersona.label.replace(/^✨\s?|^⏳\s?/, "")
            : "Base Model";

          // Resolve training status
          const resolvedPId =
            reqPersonaId === "__arcee__"
              ? null
              : reqIsBuiltIn
                ? null
                : reqPersonaId || effectivePersonaId || null;

          const resolvedPersonaMeta = this.state.availablePersonas.find(
            (p) => p.personaId === resolvedPId,
          );

          const isResolvedTraining =
            resolvedPersonaMeta?.isTraining ||
            resolvedPersonaMeta?.isQueued ||
            (resolvedPersonaMeta?.percentageTrained !== undefined &&
              resolvedPersonaMeta.percentageTrained < 100);

          const finalReqPencilId = isResolvedTraining ? null : reqPencilId;
          const finalReqPencilName = isResolvedTraining ? null : reqPencilName;

          const fetchPersonas = async () => {
            if (this.state.personasLoaded) return;
            this.fetchPersonasOnMount();
          };

          const toneChips = [
            { label: "✅ Affirm", intent: "affirm", pretext: "Yes, " },
            {
              label: "❌ Disagree",
              intent: "disagree",
              pretext: "I don't think ",
            },
            {
              label: "🔍 Looking into it",
              intent: "looking_into_it",
              pretext: "Let me check ",
            },
            {
              label: "⏳ Need more time",
              intent: "need_more_time",
              pretext: "Will need some time ",
            },
            {
              label: "😔 Apologize",
              intent: "apologize",
              pretext: "Sorry about ",
            },
            { label: "✉️ Acknowledge", intent: "acknowledge", pretext: "" },
          ];

          const triggerChip = (pretext: string, intent?: string) => {
            this.setState({
              showPersonaHintInput: false,
              personaHintText: "",
              composeKeywords: [pretext, intent].filter(Boolean) as string[],
            });
            this.pencilRef.current?.triggerGenerate(pretext, intent);
          };

          return (
            <>
              {/* ── Main row: pencil icon + label + readonly persona badge ── */}
              <div
                className={classes.msgSuggestionBody}
                style={{
                  borderBottom:
                    "1px solid var(--rectify-border, rgba(0,0,0,0.08))",
                  margin: "2px 4px",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #3a6fd8, #4a82e1)",
                    flexShrink: 0,
                    marginRight: 2,
                  }}
                >
                  <PersonalizedPencil
                    ref={this.pencilRef}
                    personaId={finalReqPencilId}
                    personaName={finalReqPencilName ?? undefined}
                    userId={currentUserDetails?.phoenixUserId || ""}
                    chatId={openChatId}
                    conversationPartnerName={partnerName}
                    currentUserName={currentUserName}
                    userGender={userGender}
                    insertResponseIntoInputField={
                      this.props.insertResponseIntoInputField
                    }
                    onStreamingComplete={(success) => {
                      if (success) {
                        this.setState({
                          refinementPhase: "refine",
                          lastGeneratedDraft: getInputBoxContent(),
                        });
                      }
                    }}
                  />
                </span>

                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    flex: 1,
                    minWidth: 0,
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = !this.state.showPersonaHintInput;
                    this.setState({ showPersonaHintInput: next });
                    if (next) fetchPersonas();
                  }}
                >
                  <span className={classes.listname} style={{ flex: 1 }}>
                    {this.state.refinementPhase === "refine"
                      ? "✨ Refine your draft"
                      : "Reply in your voice"}
                  </span>
                  {/* Readonly persona badge — shows globally active persona */}
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      color: "#2e7d32",
                      background: " rgba(46,125,50,0.1)",
                      border: `1px solid #2e7d32`,
                      borderRadius: "20px",
                      padding: "2px 8px",
                      whiteSpace: "nowrap",
                      maxWidth: "140px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      flexShrink: 0,
                    }}
                  >
                    {reqPersonaId === "__base__" ? "🤖" : "✨"}{" "}
                    {globalLabel.charAt(0).toUpperCase() + globalLabel.slice(1)}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--rectify-text-secondary, #9ca3af)",
                      flexShrink: 0,
                    }}
                  >
                    {this.state.showPersonaHintInput ? "▲" : "▼"}
                  </span>
                </span>
              </div>

              {this.state.showPersonaHintInput && (
                <div
                  style={{
                    padding: "8px 10px 10px 10px",
                    borderBottom: "1px solid var(--rectify-border, #e9ecef)",
                    background: "var(--rectify-bg-secondary, #f4f6f8)",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {isResolvedTraining && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        background: "rgba(245,166,35,0.08)",
                        border: "1px solid rgba(245,166,35,0.2)",
                        borderRadius: "8px",
                        padding: "6px 10px",
                        marginBottom: 10,
                        fontSize: "11px",
                        color: "#b47804",
                      }}
                    >
                      <span style={{ fontSize: "14px" }}>ℹ️</span>
                      <span style={{ fontWeight: 500 }}>
                        "
                        {resolvedPersonaMeta?.label ||
                          resolvedPersonaMeta?.name}
                        " is still training
                      </span>
                    </div>
                  )}

                  <div style={{ marginBottom: 8 }}>
                    <div
                      style={{
                        fontSize: "10px",
                        fontWeight: 600,
                        color: "var(--rectify-text-secondary, #64748b)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        marginBottom: 5,
                      }}
                    >
                      Persona for this reply
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 5,
                        overflowX: "auto",
                        paddingBottom: 2,
                      }}
                    >
                      {personaChips.map((p: any) => {
                        const isBase = p.personaId === "__base__";
                        const meta = isBase
                          ? null
                          : this.state.availablePersonas.find(
                              (ap) => ap.personaId === p.personaId,
                            );
                        const isTraining =
                          meta?.isTraining ||
                          meta?.isQueued ||
                          (meta?.percentageTrained !== undefined &&
                            meta.percentageTrained < 100);
                        const selected =
                          reqPersonaId === p.personaId ||
                          (!reqPersonaId && activePersonaId === p.personaId);
                        const borderColor = selected
                          ? isTraining
                            ? "#f5a623"
                            : "#2e7d32"
                          : "var(--rectify-border, #d1d5db)";
                        const background = selected
                          ? isTraining
                            ? "rgba(245,166,35,0.1)"
                            : "rgba(46,125,50,0.1)"
                          : "var(--rectify-bg-tertiary, #e9ecef)";
                        const color = selected
                          ? isTraining
                            ? "#f5a623"
                            : "#2e7d32"
                          : "var(--rectify-text-primary, #1e293b)";

                        return (
                          <button
                            key={p.personaId}
                            disabled={isTraining}
                            onClick={() =>
                              this.setState({
                                reqPersonaId: p.personaId,
                                reqPersonaName: p.name,
                              })
                            }
                            style={{
                              fontSize: "11px",
                              padding: "3px 10px",
                              borderRadius: "20px",
                              border: `1px solid ${borderColor}`,
                              background: background,
                              color: color,
                              cursor: isTraining ? "not-allowed" : "pointer",
                              fontWeight: selected ? 600 : 400,
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                              transition: "all 0.15s",
                              opacity: isTraining ? 0.6 : 1,
                              display: "flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ── Row 2: Tone chips (horizontal scroll) ── */}
                  {this.state.refinementPhase === "input" && (
                    <div style={{ marginBottom: 8 }}>
                      <div
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          color: "var(--rectify-text-secondary, #64748b)",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          marginBottom: 5,
                        }}
                      >
                        Tone
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: 5,
                          overflowX: "auto",
                          paddingBottom: 2,
                        }}
                      >
                        {toneChips.map((chip) => (
                          <button
                            key={chip.label}
                            onClick={() =>
                              triggerChip(chip.pretext, chip.intent)
                            }
                            style={{
                              fontSize: "11px",
                              padding: "3px 10px",
                              borderRadius: "20px",
                              border: "1px solid rgba(74,130,225,0.35)",
                              background: "rgba(74,130,225,0.1)",
                              color: "var(--rectify-text-link, #4a82e1)",
                              cursor: "pointer",
                              fontWeight: 500,
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                              transition: "all 0.15s",
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background =
                                "var(--rectify-hover-bg, rgba(74,130,225,0.15))";
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background =
                                "rgba(74,130,225,0.1)";
                            }}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Custom intent input */}
                  {this.state.refinementPhase === "input" && (
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 5 }}
                    >
                      <input
                        autoFocus
                        value={this.state.personaHintText}
                        onChange={(e) =>
                          this.setState({ personaHintText: e.target.value })
                        }
                        onKeyDown={(e) => {
                          // Stop host app (Google Chat etc.) from intercepting
                          // Backspace/Delete before the input handles them
                          if (e.key === "Backspace" || e.key === "Delete") {
                            e.stopPropagation();
                            (e.nativeEvent as any).stopImmediatePropagation?.();
                          }
                          if (
                            e.key === "Enter" &&
                            this.state.personaHintText.trim()
                          )
                            triggerChip(this.state.personaHintText.trim());
                          if (e.key === "Escape")
                            this.setState({
                              showPersonaHintInput: false,
                              personaHintText: "",
                            });
                        }}
                        placeholder="Or describe intent: e.g. push back, thank, follow up…"
                        style={{
                          flex: 1,
                          fontSize: "12px",
                          padding: "5px 10px",
                          borderRadius: "8px",
                          border: "1px solid var(--rectify-border, #d1d5db)",
                          outline: "none",
                          background: "var(--rectify-bg-primary, #fff)",
                          color: "var(--rectify-text-primary, #1e293b)",
                        }}
                      />
                      <button
                        onClick={() => {
                          if (this.state.personaHintText.trim())
                            triggerChip(this.state.personaHintText.trim());
                        }}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: this.state.personaHintText.trim()
                            ? "linear-gradient(135deg, #3a6fd8, #5d96f5)"
                            : "rgba(74,130,225,0.08)",
                          border: "none",
                          cursor: this.state.personaHintText.trim()
                            ? "pointer"
                            : "default",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 0,
                          transition:
                            "background 0.2s ease, transform 0.15s ease",
                        }}
                      >
                        <PlayArrowIcon
                          style={{
                            fontSize: "1rem",
                            color: this.state.personaHintText.trim()
                              ? "#fff"
                              : "rgba(74,130,225,0.35)",
                          }}
                        />
                      </button>
                    </div>
                  )}
                  {this.state.refinementPhase === "refine" && (
                    <div style={{ marginTop: 5 }}>
                      <div style={{ marginBottom: 8 }}>
                        <div
                          style={{
                            fontSize: "10px",
                            fontWeight: 600,
                            color: "var(--rectify-text-secondary, #64748b)",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            marginBottom: 4,
                          }}
                        >
                          Current Draft
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "var(--rectify-text-primary, #1e293b)",
                            background: "var(--rectify-bg-primary, #fff)",
                            padding: "6px 10px",
                            borderRadius: "8px",
                            border: "1px solid var(--rectify-border, #d1d5db)",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            lineHeight: "1.4",
                            opacity: 0.8,
                          }}
                        >
                          {getInputBoxContent() ||
                            "Wait for generation to complete..."}
                        </div>
                      </div>

                      <div
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          color: "var(--rectify-text-secondary, #64748b)",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          marginBottom: 5,
                        }}
                      >
                        Refinement Instructions
                      </div>
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 5 }}
                      >
                        <input
                          autoFocus
                          value={this.state.refinementInstruction}
                          onChange={(e) =>
                            this.setState({ refinementInstruction: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Backspace" || e.key === "Delete") {
                              e.stopPropagation();
                              (e.nativeEvent as any).stopImmediatePropagation?.();
                            }
                            if (
                              e.key === "Enter" &&
                              this.state.refinementInstruction.trim()
                            ) {
                              this.handleRefine();
                            }
                          }}
                          placeholder="e.g. make it shorter, add urgency..."
                          style={{
                            flex: 1,
                            fontSize: "12px",
                            padding: "5px 10px",
                            borderRadius: "8px",
                            border: "1px solid var(--rectify-border, #d1d5db)",
                            outline: "none",
                            background: "var(--rectify-bg-primary, #fff)",
                            color: "var(--rectify-text-primary, #1e293b)",
                          }}
                        />
                        <button
                          onClick={() => {
                            if (this.state.refinementInstruction.trim()) {
                              this.handleRefine();
                            }
                          }}
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            background: this.state.refinementInstruction.trim()
                              ? "linear-gradient(135deg, #3a6fd8, #5d96f5)"
                              : "rgba(74,130,225,0.08)",
                            border: "none",
                            cursor: this.state.refinementInstruction.trim()
                              ? "pointer"
                              : "default",
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: 0,
                            transition:
                              "background 0.2s ease, transform 0.15s ease",
                          }}
                        >
                          <PlayArrowIcon
                            style={{
                              fontSize: "1rem",
                              color: this.state.refinementInstruction.trim()
                                ? "#fff"
                                : "rgba(74,130,225,0.35)",
                            }}
                          />
                        </button>
                      </div>
                      <div style={{ marginTop: 6, textAlign: "right" }}>
                        <a
                          href="#"
                          onClick={this.handleStartFresh}
                          style={{
                            fontSize: "11px",
                            color: "var(--rectify-text-link, #4a82e1)",
                            textDecoration: "none",
                            fontWeight: 600,
                            padding: "2px 4px",
                          }}
                        >
                          ↩ Start fresh
                        </a>
                      </div>
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: "10px",
                      color: "var(--rectify-text-secondary, #64748b)",
                      marginTop: 4,
                    }}
                  >
                    {this.state.refinementPhase === "refine"
                      ? "Select persona → provide refinement instructions · or click ↩ Start fresh"
                      : "Select persona → pick tone · or type intent and hit Enter / ▶"}
                  </div>
                </div>
              )}
            </>
          );
        })()}
        {messageSuggestion.map((data, i) => {
          return (
            <div
              key={i}
              className={
                this.props.endOfResponse ||
                this.checkIfSameMethodIsSelected(data.msg) ||
                this.state.userCurrentlySelected == data.msg.trim()
                  ? classes.msgSuggestionBody
                  : classes.msgSuggestionBodyDisabled
              }
              data-testid={data.msg}
              onClick={() => this.suggestionMsgClicked(data)}
              style={{
                borderBottom:
                  i === messageSuggestion.length - 1
                    ? "none"
                    : "1px solid var(--rectify-border, rgba(74,130,225,0.09))",
              }}
            >
              {data.emoji()}{" "}
              <span className={classes.listname}>{data.msg}</span>
              {i === 1 && (
                <div onClick={(e) => e.stopPropagation()}>
                  <Select
                    labelId="language-select-label"
                    value={languageIs || this.state.selectedLanguageIs}
                    onChange={this.languageHandler}
                    className={classes.languageSelect}
                    style={{ borderRadius: "1rem" }}
                    displayEmpty
                    renderValue={(selected) => {
                      if (!selected) {
                        return <span>Select Language</span>;
                      }
                      return selected;
                    }}
                    MenuProps={this.languageModalStyle()}
                  >
                    {this.state.languages.map((lang, index) => (
                      <MenuItem
                        key={index}
                        value={lang}
                        style={{ fontSize: "14px" }}
                      >
                        {lang}
                      </MenuItem>
                    ))}
                  </Select>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };
  private handleRefresh = (action: string) => {
    const inputline = messageSuggestion.find((item) => item.msg == action);
    if (inputline) this.suggestionMsgClicked(inputline, true);
  };
  private getActionForMessage = (
    mess: string,
    completeState: boolean,
  ): string => {
    const presentStagetext = constants.presentStagetext;
    const runningStagetext = constants.runningStagetext;
    const completeStagetext = constants.completeStagetext;
    let indexIs = presentStagetext.indexOf(mess);
    if (indexIs || indexIs == 0) {
      return completeState
        ? completeStagetext[indexIs]
        : runningStagetext[indexIs];
    }
    return "Working on your action";
  };
  private aiUserPromptRespopnse = () => {
    const { classes }: any = this.props;
    const message: string = this.state.capturedMessage;
    const aiOutput: string =
      this.props.generalAIResponse[this.props.openChatId] || "";
    const isStreaming = !this.props.endOfResponse;
    const actionIcons = isMsTeams() ? "unset" : "1rem";

    return (
      <div className={classes.msgResponse}>
        {/* ════ Header row: [← Back] [message pill] ──── [↩ insert] [copy] [refresh] ════ */}
        <div className={classes.responseHeaderRow}>
          {/* Back */}
          <Tooltip title="Back" arrow>
            <div
              className={classes.aiRespClose}
              onClick={() => {
                this.props.setAIUserPrompt?.("");
                if (this.props.endOfResponse) {
                  this.setState({ capturedMessage: "" });
                }
              }}
            >
              <ArrowBackIcon style={{ fontSize: actionIcons }} />
            </div>
          </Tooltip>

          {/* Message preview */}
          <div className={classes.textSearchAndMsg}>
            <span className={classes.messageStyle}>{message}</span>
          </div>

          {/* Action icons — appear once response is available */}
          {aiOutput && !this.state.showErrorMsg && (
            <div
              style={{
                display: "flex",
                gap: "4px",
                marginLeft: "auto",
                flexShrink: 0,
              }}
            >
              {/* Insert */}
              <Tooltip title="Insert into chat" arrow>
                <div
                  className={classes.headerActionBtn}
                  onClick={() => {
                    const cleanText =
                      this.props.globalState?.getCleanText?.(aiOutput);
                    if (typeof cleanText === "string") {
                      this.props.insertResponseIntoInputField(cleanText);
                    }
                  }}
                >
                  <KeyboardReturnIcon style={{ fontSize: actionIcons }} />
                </div>
              </Tooltip>

              {/* Copy */}
              <Tooltip title={this.state.tooltipText} arrow>
                <div
                  className={classes.headerActionBtn}
                  onClick={() => this.handleCopy(aiOutput.trim())}
                >
                  {this.state.tooltipText === "Copied!" ? (
                    <CheckIcon
                      style={{ fontSize: actionIcons, color: "#22c55e" }}
                    />
                  ) : (
                    <ContentCopyIcon style={{ fontSize: actionIcons }} />
                  )}
                </div>
              </Tooltip>

              {/* Regenerate */}
              <Tooltip title="Regenerate" arrow>
                <div
                  className={classes.headerActionBtn}
                  onClick={() =>
                    this.handleRefresh(this.props.aiUserPrompt ?? "")
                  }
                >
                  <RefreshIcon style={{ fontSize: actionIcons }} />
                </div>
              </Tooltip>
            </div>
          )}
        </div>

        {/* Status line */}
        <div className={classes.actionStatusText}>
          ✨{" "}
          {this.state.userPrompt && this.state.userPrompt.length > 2
            ? this.state.userPrompt
            : this.getActionForMessage(
                this.props.aiUserPrompt ?? "",
                !isStreaming,
              )}
        </div>

        {/* Skeleton loader */}
        {isStreaming && aiOutput.length === 0 && (
          <div>
            <Skeleton />
            <Skeleton animation="wave" />
          </div>
        )}

        {/* AI output */}
        {aiOutput && (
          <div
            data-testid="aiSuggestionResponse"
            className={classes.aiSuggestionres}
          >
            {this.handleFormatting(aiOutput)}
          </div>
        )}

        {/* Note — only shown after generation completes */}
        {!isStreaming && aiOutput && <RectifyAINote />}
      </div>
    );
  };

  private openSettingModule = (index?: any) => {
    this.props.openSettingModule(index);
  };
  handleFeedbackClick = () => {
    if (this.props.telemetryCall) {
      this.props.telemetryCall({
        type: "track_event",
        eventName: "button_click",
        category: "User Interaction",
        label: `Open feedback page`,
        email: localStorage.getItem("LoginEmail"),
      });
    }
    window.open(process.env.REACT_APP_FEEDBACK_FORM, "_blank");
  };

  private handleRattingClick = () => {
    window.open(
      "https://chromewebstore.google.com/detail/rectify-chat-ai/oejbocdioeahdbbdbppkjpbapmjcopdl/reviews",
    );
  };
  private handleContactUs = () => {
    window.open("https://www.rectifychat.com/index.html#support");
  };
  handleMoreClick = (event: React.MouseEvent<HTMLElement>) => {
    this.setState({ anchorElMore: event.currentTarget });
  };
  handleMoreClose = () => {
    this.setState({ anchorElMore: null });
  };

  handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    this.pressedKeys.add(event.key);

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
      const textarea = event.target as HTMLTextAreaElement;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = textarea.value.substring(start, end);

      if (selectedText) {
        event.preventDefault();
        navigator.clipboard.writeText(selectedText);
      }
    }
    if (
      (event.key === "Enter" || event.metaKey) &&
      this.pressedKeys.has("Enter")
    ) {
      event.preventDefault(); // Prevent new line
      this.enterBtnClicked(event); // Your submit function
    }
    if (event.key === "?") {
      event.preventDefault(); // Prevent the shortcut
      this.setState((prevState) => ({
        inputText: prevState.inputText + event.key, // Append the "?" to inputText
      }));
    }
  };

  handleKeyUp = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    this.pressedKeys.delete(event.key);
  };

  private mainDivStyle = (): CSSProperties => {
    // Google Chat
    if (window.location.host === REACT_APP_GCHAT_HOST) {
      const gchatInputBox = document.querySelector(
        ".KCm9Q.GdHcWc.uhTKS",
      ) as HTMLElement | null;

      if (gchatInputBox) {
        const editable = gchatInputBox.querySelector(
          '[contenteditable="true"]',
        ) as HTMLElement | null;
        const text = editable?.innerText?.trim() || "";
        // const numLines = text.split(/\n/).length;

        const inputBoxHeightPx = gchatInputBox.offsetHeight;
        const rootFontSize = parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        );

        const MAX_INPUT_PX = 176; // max height before scroll
        const BASE_OFFSET_REM = 2.5; // base gap for empty input
        const EXTRA_OFFSET_FOR_TEXT_REM = 1; // extra offset if input has text
        //const EXTRA_LINE_BUFFER_REM = 0.6; // extra offset per line for pasted lines

        const hasOverflow = inputBoxHeightPx >= MAX_INPUT_PX;

        const effectiveHeightPx = Math.min(inputBoxHeightPx, MAX_INPUT_PX);
        const inputHeightRem = effectiveHeightPx / rootFontSize;

        // Base dynamic offset
        let dynamicOffsetRem = inputHeightRem + BASE_OFFSET_REM;

        // Add extra offset if input has any text
        if (text.length > 0) {
          dynamicOffsetRem += EXTRA_OFFSET_FOR_TEXT_REM;
        }

        // Hide modal if input box scrolls
        // const modalEl = document.querySelector(".modal") as HTMLElement | null;
        // if (modalEl) modalEl.style.display = hasOverflow ? "block" : "block";
        return {
          bottom: `${dynamicOffsetRem}rem`,
          transition: "bottom 0.25s ease",
          display: hasOverflow ? "none" : "block",
        };
      }
    }
    return {};
  };

  private handleGrammarCorrection = (text: string): void => {
    this.props.setAIUserPrompt?.("Make it grammatically correct");
    const cleanText = text?.replace(/(<([^>]+)>)/gi, "").trim() || "";

    this.setState({
      isProgrammaticUpdate: true,
      showTextSkeleton: true,
      showErrorMsg: "",
      keyPressed: text,
      capturedMessage: cleanText,
    });
    setTimeout(() => {
      this.setState({ isProgrammaticUpdate: false });
    }, 1000);
    this.trackSuggestionClick("Make it grammatically correct");
    const promptText = this.preparePromptText(
      "Make it grammatically correct",
      false,
    );
    const msgWithPrompt = `${promptText}${text}`;
    const chatSuggAIModal = document.getElementById("chatSuggestionExt");
    if (chatSuggAIModal) {
      chatSuggAIModal.style.display = "block";
    }
    this.makeAIRequest(msgWithPrompt);
  };

  private handleTranslation = (text: string): void => {
    this.props.setAIUserPrompt?.(" Language translator");
    const translateLanguage =
      localStorage.getItem("translateLanguage") || "English";
    const cleanText = text?.replace(/(<([^>]+)>)/gi, "").trim() || "";

    this.setState((prevState) => ({
      ...prevState,
      showTextSkeleton: true,
      showErrorMsg: "",
      keyPressed: text,
      capturedMessage: cleanText,
    }));
    // let promptText = `Translate to ${translateLanguage}`;
    this.trackSuggestionClick(" Language translator");
    const msgWithPrompt = `Translate the following text to ${translateLanguage}. Respond ONLY with the translated text in double quotes without any additional explanations or notes:\n\n${text}`;

    const chatSuggAIModal = document.getElementById("chatSuggestionExt");
    if (chatSuggAIModal) {
      chatSuggAIModal.style.display = "block";
    }
    this.makeAIRequest(msgWithPrompt);
  };

  private handleSuggestMessReply = (selectedMess: string): void => {
    const icon = document.getElementById("native-ai-icon");
    if (icon) {
      let chatSuggestionModal: any =
        document.getElementById("chatSuggestionExt");
      const isChatSuggestionModal =
        window.getComputedStyle(chatSuggestionModal).display == "none";
      // Only click if it's NOT already visible

      if (isChatSuggestionModal) {
        icon.click();
      }
    }

    setTimeout(() => {
      this.optionHandler("reply", "Suggest Message Reply", false);
      handlerReplySelectedMess(selectedMess);
    }, 0);
  };

  private shouldShowApp = (appName: string): boolean => {
    return this.props.connectedApps?.includes(appName);
  };
  private handleSelectedChatText = (selectedText: string): void => {
    this.setState({
      selectedChatText: selectedText,
    });
  };

  private handleCloseModal = () => {
    this.props.toggleChatSuggAI?.();
    const el2 = document.querySelector(".WQKmIb .XT3Vq") as HTMLElement | null;
    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    if (el) el.style.setProperty("z-index", "1", "important");
    if (el2) el2.style.setProperty("z-index", "1", "important");
  };
  private getTargetSelector = () => {
    switch (userUrl) {
      case REACT_APP_WHATSAPP_HOST:
        return 'div[contenteditable="true"][data-tab="10"][data-lexical-editor="true"]';
      case REACT_APP_SLACK_HOST:
        return 'div[role="textbox"]';
      case REACT_APP_ROCKETCHAT_HOST:
        return '[aria-label^="Message #"]';
      case REACT_APP_GCHAT_HOST:
        return 'div.hj99tb.KRoqRc.editable.wLWUAc-qyVyld[role="textbox"]';
      case REACT_APP_MS_TEAMS_HOST:
        return 'div[contenteditable="true"][data-tid="ckeditor"]';

      default:
        return 'div[contenteditable="true"], textarea, input[type="text"]';
    }
  };
  render() {
    const {
      classes,
      openChatSuggestionModel,
      messageState,
      openChatId,
      chatBasedRoleState,
    }: any = this.props;
    let message: any = this.getCurrentMessage();
    if (messageState && openChatId && messageState[openChatId]) {
      message = messageState[openChatId]?.replace(/(<([^>]+)>)/gi, "").trim();
    } else if (this.state.keyPressed) {
      message = this.state.keyPressed;
    }

    const currentChatRole =
      chatBasedRoleState && openChatId
        ? chatBasedRoleState[openChatId]
        : undefined;

    return (
      <div
        className={classes.modal}
        style={this.mainDivStyle()}
        ref={this.state.exMainDivRef}
      >
        {openChatSuggestionModel ? (
          <div style={{ position: "relative" }}>
            <div className={classes.header}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "move",
                }}
                className="headerAIIconDiv"
              >
                <img
                  src={AIChatIcon}
                  className={classes.headerAIIcon}
                  alt="ai_icon"
                />
                <Tooltip
                  title={this.state.dnsServer === "127.0.0.1" ? "Local" : ""}
                  arrow
                >
                  <span className={classes.getStarted}>Rectify Chat AI</span>
                </Tooltip>
              </div>
              <div className={classes.exitDivisionStyle}>
                {/* AI Picker should only be visible when Rewrite is enabled */}
                {this.state.activeTab === 1 && (
                  <Box sx={{ mr: 1, display: "flex", alignItems: "center" }}>
                    <AIPickerGlobal />
                  </Box>
                )}
                {this.isExternal() ? (
                  <>
                    <Tooltip title="Settings" arrow>
                      <div
                        onClick={this.openSettingModule}
                        className={`${classes.headerIconBtn} ${classes.iconSettings}`}
                      >
                        <SettingsOutlinedIcon />
                      </div>
                    </Tooltip>

                    <Tooltip title="More" arrow>
                      <div
                        onClick={this.handleMoreClick}
                        className={classes.headerIconBtn}
                      >
                        <MoreVertIcon />
                      </div>
                    </Tooltip>

                    <Menu
                      anchorEl={this.state.anchorElMore}
                      open={Boolean(this.state.anchorElMore)}
                      onClose={this.handleMoreClose}
                      anchorOrigin={{
                        vertical: "bottom",
                        horizontal: "right",
                      }}
                      transformOrigin={{
                        vertical: "top",
                        horizontal: "right",
                      }}
                      PaperProps={{
                        className: classes.menuPaper,
                      }}
                    >
                      <MenuItem
                        className={classes.menuItem}
                        onClick={() => {
                          this.handleMoreClose();
                          this.handleFeedbackClick();
                        }}
                      >
                        <FeedbackIcon />
                        Give Feedback
                      </MenuItem>
                      <MenuItem
                        className={classes.menuItem}
                        onClick={() => {
                          this.handleMoreClose();
                          this.handleRattingClick();
                        }}
                      >
                        <GradeOutlinedIcon />
                        Please Rate Us
                      </MenuItem>
                      <MenuItem
                        className={classes.menuItem}
                        onClick={() => {
                          this.handleMoreClose();
                          this.handleContactUs();
                        }}
                      >
                        <ForwardToInboxOutlinedIcon />
                        Get In Touch
                      </MenuItem>
                    </Menu>
                  </>
                ) : (
                  ""
                )}
                <div
                  onClick={this.handleCloseModal}
                  className={`${classes.headerIconBtn} ${classes.iconClose}`}
                >
                  <CancelIcon data-testid="close_AI_suggestion_model" />
                </div>
              </div>
            </div>
            <TabViewComponent
              optionForTypedMsg={this.optionForTypedMsg}
              initialSuggestion={this.initialSuggestion}
              message={message}
              aiUserPrompt={this.props.aiUserPrompt}
              classes={classes} // also pass your classes object
              onTabChange={(index: any) => this.setState({ activeTab: index })}
            />
          </div>
        ) : (
          ""
        )}

        <GrammarChecker
          targetSelector={this.getTargetSelector()}
          onGrammarCorrectClick={this.handleGrammarCorrection}
          onTranslateClick={this.handleTranslation}
          onSuggestionMsgClicked={this.handleSuggestMessReply}
          appsState={this.props.appsState}
          role={currentChatRole}
          onOpenSettings={() => {
            const featuresTabIndex = this.shouldShowApp("whatsApp") ? 4 : 3;
            if (this.props.openSettingModule) {
              this.props.openSettingModule(featuresTabIndex);
            }
          }}
          onSelectedChatText={this.handleSelectedChatText}
        />
      </div>
    );
  }
}

// @ts-ignore
export default withGlobalState(
  withThemeMode(withStyles(SuggestionModalStyle)(RectifyAIChatSuggestion)),
);
