// GrammarChecker.tsx
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import LanguageToolService from "../../services/LanguageToolService";
import { SpellChecker } from "./SpellChecker";
import { TextAction } from "./TextAction";
import { useGlobalState } from "../../contexts/GlobalStateContext";
import { isTranslateEnabled, isGrammarCheckEnabled } from "../../utils/common";
import {
  SLACK_TOOLBAR_SELECTOR,
  WHATSAPP_TOOLBAR_SELECTOR_OLD,
  WHATSAPP_TOOLBAR_SELECTOR_NEW,
  MS_TEAMS_TOOLBAR_SELECTOR,
  GOOGLE_CHAT_INPUT_SELECTOR,
} from "../../../src/index";
/* -------------------- small helper: stable debounced callback -------------------- */
/**
 * Returns a stable debounced function that calls the latest callback after `wait` ms.
 * The returned function has a `.cancel()` method to clear pending timeouts.
 */
function useDebouncedCallback<T extends (...args: any[]) => any>(
  cb: T,
  wait = 400
) {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  }, [cb]);

  const timeoutRef = useRef<number | null>(null);

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        cbRef.current(...args);
        timeoutRef.current = null;
      }, wait) as unknown as number;
    },
    [wait]
  );

  (debounced as any).cancel = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return debounced as T & { cancel: () => void };
}

/* -------------------- component -------------------- */
interface GrammarCheckerProps {
  targetSelector: string;
  onGrammarCorrectClick?: (text: string) => void;
  onTranslateClick?: (text: string) => void;
  onOpenSettings?: () => void;
  onSelectedChatText?: (selectedText: string) => void;
  onSuggestionMsgClicked?: (action: string) => void;
  appsState?: any;
  role?: string;
}

const SUGGESTION_TYPES = {
  CURATED: "Curated",
  IGNORE: "Ignore",
  GRAMMAR_CORRECT: "GrammarCorrect",
  TRANSLATE: "Translate",
  REPLACEALL: "ReplaceAll",
  SUGGMESSREPLY: "SuggestMessageReply",
};

const GrammarChecker: React.FC<GrammarCheckerProps> = ({
  targetSelector,
  onGrammarCorrectClick,
  onTranslateClick,
  onOpenSettings,
  onSuggestionMsgClicked,
}) => {
  const {
    isChatSuggestionModalOpen,
    isUserManuallyAborted,
    isSuggestionModalClick,
    translateEnabled,
    grammarCheckEnabled,
    translateLanguage,
  } = useGlobalState();
  const isActive = translateEnabled || grammarCheckEnabled;

  const targetRef = useRef<HTMLElement | null>(null);
  const isProgrammatic = useRef(false);

  const [errors, setErrors] = useState<any[]>([]);
  const [suggestionDropdown, setSuggestionDropdown] = useState<any | null>(
    null
  );
  const [correctedText, setCorrectedText] = useState<any>(null);
  const lastSelectionRef = useRef<string>("");
  const isOutsideToolbarRef = useRef(false);

  /* -------------------- getTarget (stable) -------------------- */
  const getTarget = useCallback((): HTMLElement | null => {
    if (targetRef.current) return targetRef.current;

    if (targetSelector) {
      targetRef.current = document.querySelector(
        targetSelector
      ) as HTMLElement | null;
      if (targetRef.current) return targetRef.current;
    }

    targetRef.current =
      (document.querySelector(
        'div[aria-label="Message Body"], div[role="textbox"], div[contenteditable="true"]'
      ) as HTMLElement | null) ||
      (document.querySelector("input, textarea") as HTMLElement | null) ||
      null;

    return targetRef.current;
  }, [targetSelector]);

  const getText = (el: HTMLElement) => el.innerText || el.textContent || "";

  /* -------------------- getCurrentText (reads from current target if no event) -------------------- */
  const getCurrentText = useCallback(
    (e?: Event) => {
      const hostname = window.location.hostname;

      if (
        hostname.includes("chat.google.com") ||
        hostname.includes("mail.google.com") ||
        hostname === "slack.com" ||
        hostname === "web.whatsapp.com"
      ) {
        if (e?.currentTarget) {
          return (
            (e.currentTarget as HTMLElement).innerText ||
            (e.currentTarget as HTMLElement).textContent ||
            ""
          );
        }
        const node = getTarget();
        return (node?.innerText ?? node?.textContent ?? "") as string;
      } else {
        if (e?.currentTarget) {
          return (e.currentTarget as HTMLElement).textContent || "";
        }
        const node = getTarget();
        return (node?.textContent ?? "") as string;
      }
    },
    [getTarget]
  );

  // --- throttle + heuristics controls (tune safely) ---
  const THROTTLE_MS = 2500; // ✅ call less often
  const MIN_DELTA_CHARS = 15; // ✅ don't call for tiny edits
  const MIN_TEXT_LEN = 3;

  const lastSentTextRef = useRef<string>("");
  const lastRunAtRef = useRef<number>(0);
  const throttleTimerRef = useRef<number | null>(null);
  const pendingTextRef = useRef<string | null>(null);

  /* -------------------- checkGrammar with stale-response guard -------------------- */
  // request counter approach to ignore stale responses
  const requestCounterRef = useRef(0);
  const currentControllerRef = useRef<AbortController | null>(null); // optional: used if your service supports signal

  const checkGrammar = useCallback(
    async (text: string) => {
      if (!text?.trim()) {
        setErrors([]);
        removePencilIcon();
        return;
      }
      if (!text.trim().length) return;
      if (correctedText && text === correctedText) return;

      const id = ++requestCounterRef.current;

      try {
        const result: any = await LanguageToolService.checkText(text);

        // ignore stale result
        if (id !== requestCounterRef.current) return;

        const edits = Array.isArray(result?.edits) ? result.edits : [];

        // ✅ local usage logging if you want
        if (result?.usage) {
          console.warn("GrammarChecker usage:");
        }

        setErrors(edits);
        setSuggestionDropdown(null);

        const liveInputValue = getText(getTarget() || document.body);

        if (edits.length > 0 && liveInputValue.length > 1) {
          const editButton = document.getElementById(
            "spell_check"
          ) as HTMLElement;
          if (editButton) {
            editButton.innerText = "✎";
            editButton.style.fontSize = "18px";
            editButton.style.rotate = "60deg";
          }
        } else {
          removePencilIcon();
        }
      } catch (err: any) {
        // ignore aborts (typing again)
        if (err?.name === "AbortError") return;

        // ignore stale
        if (id !== requestCounterRef.current) return;

        removePencilIcon();
        setErrors([]);
      }
    },
    [correctedText, getTarget]
  );

  const removePencilIcon = () => {
    const editButton = document.getElementById("spell_check") as HTMLElement;
    editButton.innerText = "";
    editButton.style.fontSize = "0px";
  };

  /* -------------------- onInput + debounced handler -------------------- */
  const scheduleGrammarCheck = useCallback(
    (text: string) => {
      const now = Date.now();
      const remaining = THROTTLE_MS - (now - lastRunAtRef.current);

      // run immediately if outside throttle window
      if (remaining <= 0) {
        lastRunAtRef.current = now;
        checkGrammar(text);
        return;
      }

      // otherwise coalesce into one later call
      pendingTextRef.current = text;

      if (throttleTimerRef.current) return;

      throttleTimerRef.current = window.setTimeout(() => {
        throttleTimerRef.current = null;
        if (pendingTextRef.current) {
          lastRunAtRef.current = Date.now();
          checkGrammar(pendingTextRef.current);
          pendingTextRef.current = null;
        }
      }, remaining) as unknown as number;
    },
    [checkGrammar]
  );

  const onInput = useCallback(
    (e?: Event) => {
      if (isProgrammatic.current) return;

      const currentText = getCurrentText(e);
      removePencilIcon();

      if (!currentText.trim()) {
        setErrors([]);
        setCorrectedText(null);
        setSuggestionDropdown(null);
        return;
      }

      // ✅ heuristics: only call if change is meaningful OR user ended a word/sentence
      const last = lastSentTextRef.current;
      const delta = Math.abs(currentText.length - last.length);
      const endedWordOrSentence =
        /\s$/.test(currentText) || /[.!?\n]\s*$/.test(currentText);

      if (currentText.length < MIN_TEXT_LEN) return;

      if (delta < MIN_DELTA_CHARS && !endedWordOrSentence) {
        return; // skip tiny edits to save calls/tokens
      }

      lastSentTextRef.current = currentText;

      // ✅ throttle + coalesce
      scheduleGrammarCheck(currentText);
    },
    [getCurrentText, scheduleGrammarCheck]
  );

  const debouncedOnInput = useDebouncedCallback(onInput, 600); // tune 400-700ms as desired

  /* -------------------- attach input listeners safely -------------------- */
  useEffect(() => {
    if (!isActive) return;

    const node = getTarget();
    if (!node) return;

    node.addEventListener("input", debouncedOnInput as EventListener);
    node.addEventListener("paste", debouncedOnInput as EventListener);

    // initial check (use debounced to avoid duplicate immediate calls)
    debouncedOnInput();

    if (throttleTimerRef.current) {
      window.clearTimeout(throttleTimerRef.current);
      throttleTimerRef.current = null;
    }
    pendingTextRef.current = null;

    return () => {
      node.removeEventListener("input", debouncedOnInput as EventListener);
      node.removeEventListener("paste", debouncedOnInput as EventListener);

      // cancel any pending debounce
      (debouncedOnInput as any).cancel?.();

      // abort in-flight request if using AbortController
      if (currentControllerRef.current) {
        try {
          currentControllerRef.current.abort();
        } catch (err) {
          /* ignore */
        } finally {
          currentControllerRef.current = null;
        }
      }
    };
    // note: include getTarget and debouncedOnInput which are stable via useCallback/useDebouncedCallback
  }, [isActive, targetSelector, debouncedOnInput, getTarget]);

  /* -------------------- selection / dropdown logic (kept same, guarded) -------------------- */
  const errorMap = useMemo(() => {
    const map = new Map<string, string>();
    errors.forEach((e: any) => {
      map.set(e.originalWord.toLowerCase(), e.correctedWord);
    });
    return map;
  }, [errors]);

  const showDropdownTimeout = useRef<number | null>(null);
  const previousSelectedTextRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);

  const handleSelection = useCallback(() => {
    if (showDropdownTimeout.current) {
      window.clearTimeout(showDropdownTimeout.current);
      showDropdownTimeout.current = null;
    }

    if (isProgrammatic.current) return;

    const el = getTarget();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setSuggestionDropdown(null);
      return;
    }

    const anchorEl = getSelectionElement(selection.anchorNode);
    const focusEl = getSelectionElement(selection.focusNode);

    if (!anchorEl || !focusEl) {
      setSuggestionDropdown(null);
      return;
    }

    if (isFloatingUI(anchorEl) || isFloatingUI(focusEl)) {
      setSuggestionDropdown(null);
      return;
    }

    const range1 = selection.getRangeAt(0);
    if (range1.collapsed) {
      setSuggestionDropdown(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const container =
      range.commonAncestorContainer.nodeType === Node.TEXT_NODE
        ? (range.commonAncestorContainer as Text).parentElement
        : (range.commonAncestorContainer as HTMLElement);

    const selectedText = selection.toString().trim();
    if (!selectedText) {
      setSuggestionDropdown(null);
      return;
    }

    const isInsideTarget = container && el?.contains(container);

    previousSelectedTextRef.current = selectedText;
    savedRangeRef.current = range.cloneRange();

    showDropdownTimeout.current = window.setTimeout(() => {
      showDropdownTimeout.current = null;
      const currentSelectionText =
        window.getSelection()?.toString().trim() || "";
      if (currentSelectionText !== previousSelectedTextRef.current) {
        return;
      }

      if (anchorRef.current) {
        anchorRef.current.remove();
        anchorRef.current = null;
      }

      const rect = savedRangeRef.current!.getBoundingClientRect();
      const anchor = document.createElement("div");
      anchor.style.position = "absolute";
      anchor.style.left = `${rect.left + window.scrollX}px`;
      anchor.style.top = `${rect.bottom + window.scrollY}px`;
      anchor.style.zIndex = "9999";
      anchor.style.pointerEvents = "none";
      document.body.appendChild(anchor);
      anchorRef.current = anchor;

      let suggestions: any[] = [];

      if (isInsideTarget) {
        const words = selectedText.split(/\s+/);
        const correctedWords = words.map((word) => {
          const match = errors.find(
            (e) => e.originalWord?.toLowerCase() === word.toLowerCase()
          );
          return match?.correctedWord || word;
        });
        const correctedTextCombined = correctedWords.join(" ");

        suggestions = [
          {
            value: "Make it grammatically correct",
            type: SUGGESTION_TYPES.GRAMMAR_CORRECT,
          },
          ...(translateEnabled
            ? [
              {
                value: `Translate to ${translateLanguage || "Language"}`,
                type: SUGGESTION_TYPES.TRANSLATE,
              },
            ]
            : []),
          {
            value: "Suggest Message Reply",
            type: SUGGESTION_TYPES.SUGGMESSREPLY,
            disabled:
              isUserManuallyAborted?.isStreaming ||
              isSuggestionModalClick?.isModalStream,
          },
        ];

        if (correctedTextCombined !== selectedText) {
          suggestions.push({
            value: correctedTextCombined,
            type: SUGGESTION_TYPES.CURATED,
          });
        }
      } else if (isOutsideToolbarRef.current) {
        suggestions = [
          {
            value: "Make it grammatically correct",
            type: SUGGESTION_TYPES.GRAMMAR_CORRECT,
          },
        ];

        suggestions.push({
          value: "Suggest Message Reply",
          type: SUGGESTION_TYPES.SUGGMESSREPLY,
          disabled:
            isUserManuallyAborted?.isStreaming ||
            isSuggestionModalClick?.isModalStream,
        });
      } else {
        if (anchorRef.current) {
          anchorRef.current.remove();
          anchorRef.current = null;
        }
        setSuggestionDropdown(null);
        return;
      }

      if (suggestions.length > 0) {
        setSuggestionDropdown({
          anchorEl: anchor,
          selectedText,
          suggestions,
        });
      } else {
        if (anchorRef.current) {
          anchorRef.current.remove();
          anchorRef.current = null;
        }
        setSuggestionDropdown(null);
      }
    }, 1000);
  }, [errors, getTarget, isUserManuallyAborted, isSuggestionModalClick]);

  useEffect(() => {
    return () => {
      if (showDropdownTimeout.current) {
        window.clearTimeout(showDropdownTimeout.current);
        showDropdownTimeout.current = null;
      }
      if (anchorRef.current) {
        anchorRef.current.remove();
        anchorRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!previousSelectedTextRef.current) return;
    handleSelection();
  }, [errors, handleSelection]);

  useEffect(() => {
    document.addEventListener("selectionchange", handleSelection);
    return () =>
      document.removeEventListener("selectionchange", handleSelection);
  }, [handleSelection]);

  /* -------------------- edit all button wiring (clean) -------------------- */
  useEffect(() => {
    const editButton = document.getElementById(
      "spell_check"
    ) as HTMLElement | null;
    if (!editButton) return;

    const handler = async () => {
      // If there's no pencil, do nothing (also prevents click during loader)
      if (editButton.innerText === "") return;

      const target = getTarget();
      if (!target) return;

      const token = localStorage.getItem("phoenixLoginToken");
      if (!token) {
        triggerLogin();
        return;
      }

      const currentText = getText(target);
      if (!currentText.trim()) return;

      try {
        isProgrammatic.current = true;

        // ✅ Advanced call ONLY on click
        const result = await LanguageToolService.improveText(currentText);

        const corrected = result?.correctedText || "";
        if (corrected && corrected.trim() && corrected !== currentText) {
          replaceAllTextWithCorrections(corrected, true);
          setCorrectedText(corrected);
        }

        // clear edits + icon after applying
        setErrors([]);
        removePencilIcon();
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("ImproveText error:", err);
        }
      } finally {
        setTimeout(() => {
          isProgrammatic.current = false;
        }, 50);
      }
    };

    editButton.addEventListener("click", handler);
    return () => {
      editButton.removeEventListener("click", handler);
    };
  }, [getTarget]);

  /* -------------------- apply suggestion -------------------- */
  const applySuggestion = (value: string, suggestionType?: string) => {
    const token = localStorage.getItem("phoenixLoginToken");

    if (!token) {
      triggerLogin();
      setSuggestionDropdown(null);
      window.getSelection()?.removeAllRanges();
      return;
    }

    const target = getTarget();
    if (!target) return;
    let targetText = getText(target);

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const selectedText = selection?.toString() || "";
    const range = selection.getRangeAt(0);

    isProgrammatic.current = true;

    if (suggestionType === SUGGESTION_TYPES.CURATED) {
      range.deleteContents();
      range.insertNode(document.createTextNode(value));
      target.dispatchEvent(new InputEvent("input", { bubbles: true }));
    } else if (suggestionType === SUGGESTION_TYPES.REPLACEALL) {
      let targetText = getText(target);
      errorMap.forEach((corrected, original) => {
        const regex = new RegExp(`\\b${original}\\b`, "gi");
        targetText = targetText.replace(regex, corrected);
      });
      target.innerText = targetText;
      target.dispatchEvent(new InputEvent("input", { bubbles: true }));
    } else if (suggestionType === SUGGESTION_TYPES.GRAMMAR_CORRECT) {
      onGrammarCorrectClick?.(selectedText);
    } else if (suggestionType === SUGGESTION_TYPES.TRANSLATE) {
      onTranslateClick?.(target.innerText || target.textContent || "");
    } else if (suggestionType === SUGGESTION_TYPES.SUGGMESSREPLY) {
      onSuggestionMsgClicked?.(selectedText);
    } else if (suggestionType === SUGGESTION_TYPES.IGNORE) {
      console.warn(
        "Ignored selected text:",target.innerText || target.textContent || ""
      );
    }

    selection.removeAllRanges();
    setSuggestionDropdown(null);

    setTimeout(() => {
      isProgrammatic.current = false;
    }, 50);
  };

  /* -------------------- toolbar mousedown detection -------------------- */
  useEffect(() => {
    const TOOLBAR_SELECTORS = [
      SLACK_TOOLBAR_SELECTOR,
      WHATSAPP_TOOLBAR_SELECTOR_NEW,
      WHATSAPP_TOOLBAR_SELECTOR_OLD,
      GOOGLE_CHAT_INPUT_SELECTOR,
      MS_TEAMS_TOOLBAR_SELECTOR,
    ];

    const handleMouseDown = (event: MouseEvent) => {
      const clickedInsideToolbar = TOOLBAR_SELECTORS.some((selector) => {
        const el = document.querySelector(selector);
        return el && el.contains(event.target as Node);
      });

      isOutsideToolbarRef.current = !clickedInsideToolbar;
    };

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  /* -------------------- render -------------------- */
  return (
    <>
      {!isChatSuggestionModalOpen && isActive && (
        <SpellChecker
          suggestionDropdown={suggestionDropdown}
          applySuggestion={applySuggestion}
          SUGGESTION_TYPES={SUGGESTION_TYPES}
          replaceAllTextWithCorrections={replaceAllTextWithCorrections}
        />
      )}

      <TextAction
        chatMessageDropdown={null}
        CHAT_MESSAGE_ACTIONS={{}}
        onOpenSettings={onOpenSettings}
      />
    </>
  );
};

export default GrammarChecker;

/* -------------------- helpers used externally -------------------- */
export const replaceAllTextWithCorrections = (
  correctText: string,
  skipGrammarCheck = true
) => {
  let target: HTMLElement | null = null;
  target =
    document.querySelector(
      'div[aria-label="Message Body"], div[role="textbox"], div[contenteditable="true"]'
    ) ||
    document.querySelector("input, textarea") ||
    null;
  if (!target) return;

  if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
    (target as HTMLInputElement | HTMLTextAreaElement).value = correctText;
  } else {
    target.innerText = correctText;
  }

  if (skipGrammarCheck) {
    target.dispatchEvent(
      new InputEvent("input", { bubbles: true, cancelable: false })
    );
  } else {
    target.dispatchEvent(new InputEvent("input", { bubbles: true }));
  }
};

/* -------------------- small utility -------------------- */
const triggerLogin = () => {
  const chatSuggestionModal: any = document.getElementById("chatSuggestionExt");
  if (chatSuggestionModal) chatSuggestionModal.style.display = "none";
  const href = `${process.env.REACT_APP_SERVER}/?source=extension`;
  window.open(href, "_phoenixLogin", "height=480,width=640");
  sessionStorage.setItem("phoenix_show_login_snackbar", "1");
};

const isFloatingUI = (el: Element | null): boolean => {
  if (!el) return false;

  let current: Element | null = el;

  while (current && current !== document.body) {
    const style = window.getComputedStyle(current);

    if (
      current.getAttribute("role") === "dialog" ||
      current.getAttribute("aria-modal") === "true"
    ) {
      return true;
    }
    if (style.position === "fixed") {
      return true;
    }

    if (style.position === "absolute" && Number(style.zIndex) >= 1000) {
      return true;
    }
    if (current.hasAttribute("data-overlay")) {
      return true;
    }

    current = current.parentElement;
  }

  return false;
};

const getSelectionElement = (node: Node | null): Element | null => {
  if (!node) return null;
  return node.nodeType === Node.TEXT_NODE
    ? node.parentElement
    : node instanceof Element
      ? node
      : null;
};
