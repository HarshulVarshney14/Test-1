import { useState, useEffect, useRef, useCallback } from "react";
import {
  removeFromLocalStorage,
  saveToLocalStorageEncrypted,
  getFromLocalStorageEncrypted,
} from "../../../../src/utils/common";

/**
 * Hook to manage Z-Index of external elements (like Google Header) to ensure
 * the AI modal remains visible.
 */
export const useZIndexManager = (isOpen: boolean) => {
  const observerRef = useRef<MutationObserver | null>(null);

  const applyZIndexes = useCallback(() => {
    const aiChatElement = document.querySelector("#gb") as HTMLElement | null;

    const modalElement = document.querySelector(
      ".AIChat-summary-Model",
    ) as HTMLElement | null;
    const el2 = document.querySelector(".WQKmIb .XT3Vq") as HTMLElement | null;
    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    const gChatIcon = document.querySelector(
      ".sYBKHd.ERsD7.AwnI1b",
    ) as HTMLElement | null;

    if (aiChatElement) {
      aiChatElement.style.setProperty(
        "z-index",
        isOpen ? "0" : "2",
        "important",
      );
    }

    if (el2) {
      el2.style.setProperty("z-index", isOpen ? "-1" : "1", "important");
    }

    if (modalElement && isOpen) {
      modalElement.style.setProperty("z-index", "9999", "important");
    }

    if (el && el2) {
      el.style.setProperty("z-index", isOpen ? "-1" : "1");
      // Re-apply if hidden
      if (isOpen) {
        el.style.setProperty("z-index", "1", "important");
        el2.style.setProperty("z-index", "-1", "important");
      } else {
        // Reset or standard behavior if not open?
        // Original code had some logic check here, simplifying to maintain visibility management
        // Specifically: if (chatSuggestionModal.style.display === "none") { ... }
      }
    }

    if (gChatIcon) {
      gChatIcon.style.setProperty("z-index", isOpen ? "-1" : "");
    }
  }, [isOpen]);

  useEffect(() => {
    applyZIndexes();

    const header = document.querySelector("#gb");
    if (!header) return;

    observerRef.current = new MutationObserver(() => {
      if (isOpen) {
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
      subtree: false,
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [isOpen, applyZIndexes]);
};

/**
 * Hook to manage Clipboard operations with feedback.
 */
export const useClipboard = () => {
  const [tooltipText, setTooltipText] = useState("Copy to clipboard");

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setTooltipText("Copied!");
    setTimeout(() => {
      setTooltipText("Copy to clipboard");
    }, 3000);
  }, []);

  return { tooltipText, copyToClipboard };
};

/**
 * Hook to manage Persistence of AI responses and modes.
 */
export interface PersistenceHelpers {
  saveResponse: (response: string) => void;
  loadResponse: () => string | null;
  saveMode: (mode: string) => void;
  loadMode: () => string;
  clearResponse: () => void;
  saveHistory: (history: any[]) => void;
  loadHistory: () => any[];
  saveAbortedState: (isAborted: boolean) => void;
  loadAbortedState: () => boolean;
}

/**
 * Hook to manage Persistence of AI responses and modes.
 */
export const usePersistence = (chatId: string): PersistenceHelpers => {
  const saveResponse = useCallback(
    (response: string) => {
      if (!chatId) return;
      if (!response) {
        removeFromLocalStorage(`rectify_ai_response_${chatId}`);
        return;
      }
      saveToLocalStorageEncrypted(`rectify_ai_response_${chatId}`, response);
    },
    [chatId],
  );

  const loadResponse = useCallback((): string | null => {
    if (!chatId) return null;
    return getFromLocalStorageEncrypted(`rectify_ai_response_${chatId}`);
  }, [chatId]);

  const saveMode = useCallback(
    (mode: string) => {
      if (!chatId) return;
      saveToLocalStorageEncrypted(`rectify_ai_selectedMode_${chatId}`, mode);
    },
    [chatId],
  );

  const loadMode = useCallback((): string => {
    if (!chatId) return "";
    return (
      getFromLocalStorageEncrypted(`rectify_ai_selectedMode_${chatId}`) || ""
    );
  }, [chatId]);

  const saveAbortedState = useCallback(
    (isAborted: boolean) => {
      if (!chatId) return;
      if (!isAborted) {
        removeFromLocalStorage(`rectify_ai_isAborted_${chatId}`);
        return;
      }
      saveToLocalStorageEncrypted(`rectify_ai_isAborted_${chatId}`, "true");
    },
    [chatId],
  );

  const loadAbortedState = useCallback((): boolean => {
    if (!chatId) return false;
    return (
      getFromLocalStorageEncrypted(`rectify_ai_isAborted_${chatId}`) === "true"
    );
  }, [chatId]);

  const clearResponse = useCallback(() => {
    if (!chatId) return;
    removeFromLocalStorage(`rectify_ai_response_${chatId}`);
    removeFromLocalStorage(`rectify_ai_history_${chatId}`);
    removeFromLocalStorage(`rectify_ai_isAborted_${chatId}`);
  }, [chatId]);

  const saveHistory = useCallback(
    (history: any[]) => {
      if (!chatId || !history) return;
      saveToLocalStorageEncrypted(
        `rectify_ai_history_${chatId}`,
        JSON.stringify(history),
      );
    },
    [chatId],
  );

  const loadHistory = useCallback((): any[] => {
    if (!chatId) return [];
    const saved = getFromLocalStorageEncrypted(`rectify_ai_history_${chatId}`);
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse history", e);
      return [];
    }
  }, [chatId]);

  return {
    saveResponse,
    loadResponse,
    saveMode,
    loadMode,
    saveAbortedState,
    loadAbortedState,
    clearResponse,
    saveHistory,
    loadHistory,
  };
};
