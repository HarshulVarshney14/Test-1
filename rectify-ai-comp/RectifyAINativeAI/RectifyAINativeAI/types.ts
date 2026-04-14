import { Classes } from "jss";

export interface Message {
  id?: string;
  role: "user" | "assistant";
  content: string;
  label?: string;
}

export interface TelemetryParams {
  type: string;
  eventName: string;
  category: string;
  label: string;
  email: string | null;
}

export interface GlobalState {
  selectedSuggestion: string | null;
  setSelectedSuggestion: (suggestion: string | null) => void;
  isUserManuallyAborted: {
    isStreaming: boolean;
    isAborted: boolean;
    responseLoadingText: string;
    abortedMessage: string;
  };
  setisUserManuallyAborted: (state: any) => void;
  getCleanText: (text: string) => string;
  isSuggestionModalClick: {
    isModalStream: boolean;
  };
  setIsSuggestionModalClick: (state: any) => void;
  getSelectedLanguage: () => string;
  translateLanguage: string;
  setTranslateLanguage: (lang: string) => void;
  selectedAIModel: string;
  setSelectedAIModel: (model: string) => void;
}

export interface NativeAIProps {
  // UI Control
  openChatAISummModel?: boolean;
  closeAIChatModel?: (modelName: string) => void;
  desktopView?: boolean;
  classes?: Classes; // From react-jss

  // Data & State
  userQuery?: string;
  openChatId?: string;
  teamsId?: string;
  currentUserDetails?: any;
  phoenixLoggedInUserDetail?: any;
  conversationDetails?: any;
  summaryResponse?: Record<string, string>;
  thinkContent?: Record<string, string>;

  // App State
  connectedApps: string[];
  appsDisabled: boolean;
  setDisabledApps: (disableApps: boolean) => void;
  appsState?: any;
  isChatAIExtension?: boolean;

  // Response Handling
  setUserAIQuery: (aiResp: string) => void;
  setAIModelResp: (aiResp: string, openChatId: string) => void;

  // Feedback & Telemetry
  telemetryCall?: (telemetryParams: TelemetryParams) => void;
  handleFeedback: (rating: number | null, messageKey?: string) => void;
  clearFeedback: () => void;
  selectedFeedback: number | null;
  feedbackId: string | null;

  // Message IDs
  messageId: string;
  setMessageId: () => void;
  clearMessageId: () => void;

  // Misc
  responseLoadingText: string;
  endOfResponse: boolean;
  isThreadOn: boolean;
  currentErrorMess: string;
  tooltipEnable: boolean;
  openPostToShareSummary: (openChatId: string) => void;
  openSettingModule?: (index: number) => void;
  PhoenixSocketIo?: any;

  // Context
  globalState?: GlobalState;
  feedbackMap?: Record<string, { feedbackId: string | null; rating: number | null }>;
}

export interface NativeAIState {
  inputText: string;
  showTextSkeleton: boolean;
  errorMessage: string;
  disableCustomResBtn: boolean;
  copySummary: string;
  isExtension: boolean;
  canGetSummary: boolean;
  summaryQueue: any[];
  aiSummResponse: string;
  appNotConnected: boolean;
  isThinkDropdownOpen: boolean;
  tooltipText: string;
  isThreadOn: boolean;
  queryErrorState: boolean;
  tooltipEnable: boolean;
  isChatenable: string;
  currentErrorMess: string;
  selectedMode: string;
  showFeedbackBox: boolean;
  observer: MutationObserver | null;
  lastZIndexState: boolean | null;
  isNativeAicall: boolean | null;
}
