import axios from "axios";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { AIModelType, AI_MODELS } from "../utils/aiModelsConfig";

export type UserAbortState = {
  /**
   * True while we are actively receiving/streaming a model response.
   * Used to toggle Stop/Regenerate controls.
   */
  isStreaming: boolean;
  /**
   * True if the user manually stopped the current generation.
   */
  isAborted: boolean;
  /**
   * Optional loading text shown while generating.
   */
  responseLoadingText: string;
  /**
   * UX message displayed when the user stops generation.
   */
  abortedMessage: string;
};
type suggetionModalStateType = {
  isModalOpen: boolean;
  isModalStream: boolean;
};
export const DEFAULT_ABORT_STATE: UserAbortState = {
  isStreaming: false,
  isAborted: false,
  responseLoadingText: "",
  abortedMessage: "Generation stopped",
};
const suggetionModalState: suggetionModalStateType = {
  isModalOpen: false,
  isModalStream: false,
};
interface GlobalState {
  isChatSuggestionModalOpen: boolean;
  setChatSuggestionModalOpen: (open: boolean) => void;
  selectedSuggestion: string | null;
  setSelectedSuggestion: (suggestion: string | null) => void;
  isUserManuallyAborted: UserAbortState;
  setisUserManuallyAborted: React.Dispatch<
    React.SetStateAction<UserAbortState>
  >;
  isSuggestionModalClick: suggetionModalStateType;
  setIsSuggestionModalClick: React.Dispatch<
    React.SetStateAction<suggetionModalStateType>
  >;
  getCleanText: (text: string) => void;
  selectedAIModel: AIModelType;
  setSelectedAIModel: (model: AIModelType) => void;
  translateLanguage: string;
  setTranslateLanguage: (lang: string) => void;
  translateEnabled: boolean;
  setTranslateEnabled: (enabled: boolean) => void;
  grammarCheckEnabled: boolean;
  setGrammarCheckEnabled: (enabled: boolean) => void;
  getSelectedLanguage: () => string;
}

const GlobalStateContext = createContext<GlobalState | undefined>(undefined);

export const GlobalStateProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isChatSuggestionModalOpen, setChatSuggestionModalOpen] =
    useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(
    null,
  );
  const [isSuggestionModalClick, setIsSuggestionModalClick] =
    useState<suggetionModalStateType>(suggetionModalState);
  const [isUserManuallyAborted, setisUserManuallyAborted] =
    useState<UserAbortState>(DEFAULT_ABORT_STATE);
  const [selectedAIModel, setSelectedAIModel] = useState<AIModelType>(() => {
    const legacyKey = "selected_aiModel";
    const currentKey = "selected_modelType";

    const stored =
      localStorage.getItem(currentKey) || localStorage.getItem(legacyKey);
    if (!stored) return AIModelType.QUICK_RESPONSES;

    // 1. If it's already a recognized intent/modelType, use it
    if (Object.values(AIModelType).includes(stored as AIModelType)) {
      return stored as AIModelType;
    }

    // 2. Legacy Migration: Map old provider IDs to their respective intents
    const LEGACY_MAPPING: Record<string, AIModelType> = {
      "gemma3:27b": AIModelType.QUICK_RESPONSES,
      "stepfun/step-3.5-flash:free": AIModelType.BALANCED_THINKING,
      "deepseek-r1:32b": AIModelType.DEPTH_ANSWERING,
      personalized_AI: AIModelType.PERSONALIZED_AI,
      "arcee-ai/trinity-large-preview:free": AIModelType.ADVANCED_REASONING,
    };

    const migrated = LEGACY_MAPPING[stored];
    if (migrated) {
      localStorage.setItem(currentKey, migrated);
      return migrated;
    }

    return AIModelType.QUICK_RESPONSES;
  });
  const [translateLanguage, setTranslateLanguage] = useState<string>(
    () => localStorage.getItem("translateLanguage") || "English",
  );
  const [translateEnabled, setTranslateEnabled] = useState<boolean>(
    () => localStorage.getItem("translateEnabled") === "true",
  );
  const [grammarCheckEnabled, setGrammarCheckEnabled] = useState<boolean>(
    () => localStorage.getItem("grammarCheckEnabled") === "true",
  );

  const getCleanText = (text: string): string => {
    return text.replace(/[*#-]/g, "");
  };
  const getSelectedLanguage = (): string => {
    return translateLanguage;
  };
  const handleSetTranslateLanguage = (lang: string) => {
    setTranslateLanguage(lang);
    localStorage.setItem("translateLanguage", lang);
  };
  const handleSetTranslateEnabled = (enabled: boolean) => {
    setTranslateEnabled(enabled);
    localStorage.setItem("translateEnabled", enabled.toString());
  };
  const handleSetGrammarCheckEnabled = (enabled: boolean) => {
    setGrammarCheckEnabled(enabled);
    localStorage.setItem("grammarCheckEnabled", enabled.toString());
  };
  const handleSetSelectedAIModel = (modelType: AIModelType) => {
    setSelectedAIModel(modelType);
    localStorage.setItem("selected_modelType", modelType);
    localStorage.setItem("selected_aiModel", modelType);
  };

  useEffect(() => {
    const clearStalePersonaKeys = () => {
      localStorage.removeItem("active_persona_id");
      localStorage.removeItem("active_persona_name");
      localStorage.removeItem("active_persona_label");
    };

    clearStalePersonaKeys();

    return () => {};
  }, []);

  return (
    <GlobalStateContext.Provider
      value={{
        isChatSuggestionModalOpen,
        setChatSuggestionModalOpen,
        selectedSuggestion,
        setSelectedSuggestion,
        isUserManuallyAborted,
        setisUserManuallyAborted,
        getCleanText,
        isSuggestionModalClick,
        setIsSuggestionModalClick,
        getSelectedLanguage,
        selectedAIModel,
        setSelectedAIModel: handleSetSelectedAIModel,
        translateLanguage,
        setTranslateLanguage: handleSetTranslateLanguage,
        translateEnabled,
        setTranslateEnabled: handleSetTranslateEnabled,
        grammarCheckEnabled,
        setGrammarCheckEnabled: handleSetGrammarCheckEnabled,
      }}
    >
      {children}
    </GlobalStateContext.Provider>
  );
};

export const useGlobalState = () => {
  const context = useContext(GlobalStateContext);
  if (context === undefined) {
    throw new Error("useGlobalState must be used within a GlobalStateProvider");
  }
  return context;
};

// Higher Order Component (HOC) for class components
export const withGlobalState = (Component: any) => {
  return (props: any) => {
    const globalState = useGlobalState();
    return <Component {...props} globalState={globalState} />;
  };
};
