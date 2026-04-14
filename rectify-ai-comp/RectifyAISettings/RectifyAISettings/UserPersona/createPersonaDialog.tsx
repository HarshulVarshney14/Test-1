import {
  Avatar,
  Box,
  CircularProgress,
  Dialog,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  InputLabel,
  FormControl,
  Checkbox,
  Select,
  MenuItem as MuiMenuItem,
  Button,
  Card,
  Tooltip,
  Alert,
  IconButton,
  Autocomplete,
  Chip,
} from "@mui/material";
import React, {
  Dispatch,
  SetStateAction,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  UploadedDocument,
  ExistingDocument,
  TextDocument,
  FormErrors,
} from "./userPersonaMain";

import PersonIcon from "@mui/icons-material/Person";
import HelpOutlineIcon from "@mui/icons-material/Help";
import GroupsIcon from "@mui/icons-material/Groups";
import ListSubheader from "@mui/material/ListSubheader";
import CancelIcon from "@mui/icons-material/Cancel";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import HtmlTooltip from "@mui/material/Tooltip";
import RestoreIcon from "@mui/icons-material/Restore";
import { useSnackbar } from "notistack";
import { apihandlerForPersonas } from "../../../../src/utils/ApiHandler";
import { notification } from "../../../../src/services/Notification/Notification";
import SearchIcon from "@mui/icons-material/Search";
import { AIModelType } from "../../../../src/utils/aiModelsConfig";


// Shared premium button styles for createPersonaDialog
const _btnBase = {
  textTransform: "capitalize" as const,
  fontWeight: 600,
  fontSize: "0.85rem",
  borderRadius: "10px",
  px: "16px",
  py: "6px",
};
const _cancelBtnSx = {
  ..._btnBase,
  borderColor: "var(--rectify-border, rgba(211,47,47,0.3))",
  color: "var(--rectify-error, #d32f2f)",
  "&:hover": {
    borderColor: "var(--rectify-error, #d32f2f)",
    backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.04))",
  },
};
const _primaryBtnSx = {
  ..._btnBase,
  borderColor: "var(--rectify-border, rgba(74,130,225,0.3))",
  color: "var(--rectify-text-link, #4a82e1)",
  "&:hover": {
    borderColor: "var(--rectify-text-link, #4a82e1)",
    backgroundColor: "var(--rectify-hover-bg, rgba(74,130,225,0.04))",
  },
};
const _nextBtnSx = {
  ..._btnBase,
  backgroundColor: "var(--rectify-text-link, #4a82e1)",
  color: "#fff",
  "&:hover": {
    backgroundColor: "var(--rectify-text-link-hover, #3b6ec2)",
    color: "#fff",
  },
  "&.Mui-disabled": {
    backgroundColor: "var(--rectify-border, rgba(74,130,225,0.3))",
    color: "#fff",
  },
};

// Shared premium form field styles
const _fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    fontSize: "0.9rem",
    "& fieldset": { borderColor: "var(--rectify-border, rgba(130,130,130,0.35))" },
    "&:hover fieldset": { borderColor: "rgba(74,130,225,0.6)" },
    "&.Mui-focused fieldset": { borderColor: "#4a82e1", borderWidth: "1.5px" },
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.9rem",
    color: "var(--rectify-text-secondary, rgba(130,130,130,0.9))",
    "&.Mui-focused": { color: "var(--rectify-text-link, #4a82e1)" },
  },
};
const _selectSx = {
  borderRadius: "10px",
  fontSize: "0.9rem",
  "& fieldset": { borderColor: "var(--rectify-border, rgba(130,130,130,0.35))" },
  "&:hover fieldset": { borderColor: "rgba(74,130,225,0.6)" },
  "&.Mui-focused fieldset": { borderColor: "#4a82e1", borderWidth: "1.5px" },
};

type Step = number | "form";
function CreatePersonaDialog({
  isCreatedPersona,
  personaShowDialog,
  toggleDialog,
  imageToRender,
  isEditing,
  step,
  generatedQuestions,
  isGeneratingQuestions,
  isStoringMessages,
  isGeneratingBatch,
  formData,
  formErrors,
  availableChats,
  loadingChats,
  errorMess,
  selectedChats,
  setSelectedChats,
  personalAiOptionOrder,
  loadingTones,
  loadingRoles,
  loadingDesc,
  availableTones,
  availableRoles,
  setPendingDeletedExisting,
  images,
  handleImageSelect,
  setIsSavePersonaDetails,
  formInitialRef,
  selectedChatsInitialRef,
  lastFetchParams,
  setLastFetchParams,
  isFetchingFollowUp,
  questionAnswers,
  setQuestionAnswers,
  errors,
  setErrors,
  inputRef,
  handleDocumentUpload,
  uploadedDocuments,
  getHeaderText,
  handleRemoveDocument,
  existingDocuments,
  handleRemoveExistingDocument,
  pendingDeletedExisting,
  onDragOver,
  onDragLeave,
  onDrop,
  isDragging,
  uploadError,
  textDocuments,
  setTextDocuments,
  allUnSelectedChats,
  personaUpdate,
  allSelectedChats,
  getAllPersonas,
  setAvailableTones,
  setAvailableRoles,
  setPersonalAiOptionOrder,
  setLoadingTones,
  setLoadingRoles,
  setLoadingDesc,
  apiCallIdRef,
  setFormErrors,
  setGeneratedQuestions,
  setUploadedDocuments,
  setIsGeneratingQuestions,
  fetchPersonalityQuestions,
  setIsGeneratingBatch,
  setStep,
  getFilesSize,
  getTextDocumentsTotalSize,
  getExistingDocumentsSize,
  setIsStoringMessages,
  setPersonalityQuestions,
  personalityQuestions,
  MAX_TOTAL_SIZE,
  MAX_FILES,
  MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO,
  setFormData,
  currentUserDetails,
  formatFileSize,
  getTextSize,
  handleRestoreExistingDocument,
  getCurrentTotalCount,
  personas,
  onDismissDuringPrep,
  pendingPrepTask,
  setPendingPrepTask,
  onPrepProgress,
  removePrepTask,
  deepDiveRetryTrigger,
  onDeepDiveFailed,
}: {
  isCreatedPersona: boolean;
  personas: any[];
  personaShowDialog: boolean;
  toggleDialog: () => void;
  imageToRender: any;
  isEditing: boolean;
  step: Step;
  generatedQuestions: any[];
  isGeneratingQuestions: boolean;
  isStoringMessages: boolean;
  isGeneratingBatch: boolean;
  formData: any;
  formErrors: any;
  availableChats: any[];
  loadingChats: boolean;
  errorMess: string;
  selectedChats: string[];
  setSelectedChats: React.Dispatch<React.SetStateAction<string[]>>;
  personalAiOptionOrder: string[];
  loadingTones: boolean;
  loadingRoles: boolean;
  loadingDesc: boolean;
  availableTones: string[];
  availableRoles: string[];
  images: { label: string; Icon: React.ElementType }[];
  handleImageSelect: (label: string) => void;
  setIsSavePersonaDetails: (value: boolean) => void;
  formInitialRef?: React.MutableRefObject<Record<string, string> | null>;
  selectedChatsInitialRef?: React.MutableRefObject<string[] | null>;
  lastFetchParams: any;
  setLastFetchParams: (params: any) => void;
  isFetchingFollowUp: boolean;
  questionAnswers: string[];
  setQuestionAnswers: React.Dispatch<React.SetStateAction<string[]>>;
  errors: string[];
  setErrors: React.Dispatch<React.SetStateAction<string[]>>;
  inputRef: any;
  handleDocumentUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  uploadedDocuments: UploadedDocument[];
  getHeaderText: (
    isEditing: boolean,
    step: Step,
    generatedQuestions?: any[],
    isCreatedPersona?: boolean,
  ) => string;
  handleRemoveDocument: (index: number) => void;
  existingDocuments: ExistingDocument[];
  handleRemoveExistingDocument: (index: number) => void;
  pendingDeletedExisting: string[];
  handleRestoreExistingDocument: (fileName: string) => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  isDragging: boolean;
  uploadError: string;
  textDocuments: TextDocument[];
  setTextDocuments: React.Dispatch<React.SetStateAction<TextDocument[]>>;
  allUnSelectedChats: any[];
  personaUpdate: boolean;
  allSelectedChats: {
    labelName: string;
    chatIds: string[];
    displayName: string;
    spaceType?: string;
    groupMemberNames?: string;
  }[];
  setPendingDeletedExisting: React.Dispatch<React.SetStateAction<string[]>>;
  getAllPersonas: () => void;
  setAvailableTones: React.Dispatch<React.SetStateAction<string[]>>;
  setAvailableRoles: React.Dispatch<React.SetStateAction<string[]>>;
  setPersonalAiOptionOrder: Dispatch<SetStateAction<("role" | "tone")[]>>;
  setLoadingTones: React.Dispatch<React.SetStateAction<boolean>>;
  setLoadingRoles: React.Dispatch<React.SetStateAction<boolean>>;
  setLoadingDesc: React.Dispatch<React.SetStateAction<boolean>>;
  apiCallIdRef: React.MutableRefObject<number>;
  setFormErrors: React.Dispatch<React.SetStateAction<FormErrors>>;
  setGeneratedQuestions: React.Dispatch<React.SetStateAction<any[]>>;
  setUploadedDocuments: React.Dispatch<
    React.SetStateAction<UploadedDocument[]>
  >;
  setIsGeneratingQuestions: React.Dispatch<React.SetStateAction<boolean>>;
  fetchPersonalityQuestions: (questions: any[]) => void;
  setIsGeneratingBatch: React.Dispatch<React.SetStateAction<boolean>>;
  setStep: React.Dispatch<React.SetStateAction<Step>>;
  getFilesSize: (files: UploadedDocument[]) => number;
  getTextDocumentsTotalSize: (docs: TextDocument[]) => number;
  getExistingDocumentsSize: (docs: ExistingDocument[]) => number;
  setIsStoringMessages: React.Dispatch<React.SetStateAction<boolean>>;
  setPersonalityQuestions: React.Dispatch<React.SetStateAction<string[]>>;
  setFormData: React.Dispatch<
    React.SetStateAction<{
      personaId: string;
      name: string;
      label: string;
      role: string;
      tone: string;
      description: string;
      personaImage: string;
    }>
  >;
  personalityQuestions: string[];
  MAX_TOTAL_SIZE: number;
  MAX_FILES: number;
  MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO: number;
  currentUserDetails: any;
  formatFileSize: (sizeInBytes: number) => string;
  getTextSize: (text: string) => number;
  getCurrentTotalCount: () => number;
  onDismissDuringPrep: (
    taskId: string,
    label: string,
    extra?: {
      prepStage?: "foundation" | "deep_dive";
      questionsSnapshot?: any[];
      answersSnapshot?: string[];
      personalityQuestionsSnapshot?: string[];
      lastProgress?: number;
      lastStage?: string;
    },
  ) => void;
  pendingPrepTask: any;
  setPendingPrepTask: (task: any) => void;
  onPrepProgress?: (
    progress: number,
    stage: string,
    qualityPercent?: number,
  ) => void;
  removePrepTask?: (key: string) => void;
  // Counter incremented by parent to trigger a fresh deep-dive retry.
  // The dialog watches this in a useEffect so it always runs with committed state.
  deepDiveRetryTrigger?: number;
  // Called when generateBatchFollowUpQuestions fails (non-abort) so the parent
  // can write a new failed entry to prepTasksMap and re-show the Retry button.
  onDeepDiveFailed?: (snapshot: {
    questions: any[];
    answers: string[];
    personalityQuestions: string[];
  }) => void;
}) {
  const { enqueueSnackbar } = useSnackbar();
  const openRef = useRef(personaShowDialog);
  const abortControllerRef = useRef<AbortController | null>(null);
  useEffect(() => {
    openRef.current = personaShowDialog;
  }, [personaShowDialog]);
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const [isUploadingDocs, setIsUploadingDocs] = useState(false);

  const [textDraft, setTextDraft] = useState("");

  // ── Progress-anchored loading phrases ──
  // Messages are grouped by progress stage so they appear chronologically.
  // "Almost there" only shows when we're actually almost there (≥85%).
  const LOADING_PHRASES_BY_STAGE: Array<{
    minProgress: number;
    phrases: string[];
  }> = [
    {
      minProgress: 0,
      phrases: [
        "🧠 Reading your conversations...",
        "📥 Fetching your chat history...",
        "💬 Loading your messages...",
      ],
    },
    {
      minProgress: 15,
      phrases: [
        "✍️ Picking up on your unique writing quirks...",
        "💬 Decoding your conversation DNA...",
        "🔍 Spotting the patterns that make your writing 'you'...",
      ],
    },
    {
      minProgress: 40,
      phrases: [
        "🧬 Mapping out your communication fingerprint...",
        "🎭 Shaping a digital twin of your communication style...",
        "📝 Cooking up questions that'll capture your voice...",
      ],
    },
    {
      minProgress: 65,
      phrases: [
        "🎯 Calibrating tone, rhythm, and personality...",
        "🚀 Teaching your persona how you think...",
      ],
    },
    {
      minProgress: 85,
      phrases: ["🌟 Almost there — putting the finishing touches on..."],
    },
  ];

  // Tracks which phrase within the current stage we're showing
  const [loadingPhraseIdx, setLoadingPhraseIdx] = useState(0);

  // Reset phrase index whenever loading starts fresh
  const prevIsStoringRef = useRef(false);
  useEffect(() => {
    if (isStoringMessages && !prevIsStoringRef.current) {
      setLoadingPhraseIdx(0); // reset on each new prep run
    }
    prevIsStoringRef.current = isStoringMessages;
  }, [isStoringMessages]);

  // ── Async preparation polling state ──
  // IMPORTANT: prepProgressRef and currentLoadingPhrase MUST be declared after
  // prepProgress — they read it, so declaring them before causes a TDZ crash.
  const [prepProgress, setPrepProgress] = useState(0);
  const [prepStage, setPrepStage] = useState("");
  const [prepError, setPrepError] = useState("");
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Ref so the setInterval closure always sees the latest prepProgress value
  // without needing prepProgress as an interval dependency (avoids teardown churn)
  const prepProgressRef = useRef(0);
  useEffect(() => {
    prepProgressRef.current = prepProgress;
  }, [prepProgress]);

  // Advance to the next phrase within the current stage every 4 seconds
  useEffect(() => {
    if (!isStoringMessages) return;
    const interval = setInterval(() => {
      const progress = prepProgressRef.current;
      let stageIdx = 0;
      for (let i = LOADING_PHRASES_BY_STAGE.length - 1; i >= 0; i--) {
        if (progress >= LOADING_PHRASES_BY_STAGE[i].minProgress) {
          stageIdx = i;
          break;
        }
      }
      const stageSize = LOADING_PHRASES_BY_STAGE[stageIdx].phrases.length;
      setLoadingPhraseIdx((prev) => {
        const next = prev + 1;
        return next < stageSize ? next : prev; // stop at last phrase, don't wrap
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [isStoringMessages]);

  // Derive the currently visible phrase from progress + index
  // Safe to call here: prepProgress is declared above
  const currentLoadingPhrase = (() => {
    if (!isStoringMessages) return "";
    const progress = prepProgress;
    let stageIdx = 0;
    for (let i = LOADING_PHRASES_BY_STAGE.length - 1; i >= 0; i--) {
      if (progress >= LOADING_PHRASES_BY_STAGE[i].minProgress) {
        stageIdx = i;
        break;
      }
    }
    const phrases = LOADING_PHRASES_BY_STAGE[stageIdx].phrases;
    const idx = Math.min(loadingPhraseIdx, phrases.length - 1);
    return phrases[idx];
  })();

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!personaShowDialog && pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, [personaShowDialog]);

  // Resume polling when dialog re-opens with an existing pending task
  useEffect(() => {
    if (
      personaShowDialog &&
      isStoringMessages &&
      pendingPrepTask &&
      !pollingRef.current
    ) {
      const { taskId, label } = pendingPrepTask;
      const isDeepDive = pendingPrepTask.prepStage === "deep_dive";
      setCurrentTaskId(taskId);
      setCurrentTaskLabel(label);

      // Restore question state for Stage 2 so we can append to it
      if (isDeepDive && pendingPrepTask.questionsSnapshot) {
        setGeneratedQuestions(pendingPrepTask.questionsSnapshot);
        setQuestionAnswers(pendingPrepTask.answersSnapshot || []);
        setPersonalityQuestions(
          pendingPrepTask.personalityQuestionsSnapshot || [],
        );
      }

      // Seed progress from last known background-polling values (avoids 0% flash)
      if (pendingPrepTask.lastProgress != null) {
        setPrepProgress(pendingPrepTask.lastProgress);
        setPrepStage(pendingPrepTask.lastStage || "Processing...");
      }

      // If the task already completed in the background, use stored result
      if (pendingPrepTask.completedResult) {
        if (isDeepDive) {
          handleDeepDiveResult(pendingPrepTask.completedResult);
        } else {
          handlePrepResult(pendingPrepTask.completedResult);
          setStep(1);
        }
        setIsStoringMessages(false);
        setCurrentTaskId(null);
        setPendingPrepTask(null);
        return;
      }

      // Otherwise resume polling
      pollPreparationStatus(taskId, label)
        .then((result) => {
          if (!openRef.current) {
            setIsStoringMessages(false);
            return;
          }
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          setPendingPrepTask(null);
          if (isDeepDive) {
            handleDeepDiveResult(result);
          } else {
            handlePrepResult(result);
            setStep(1);
          }
        })
        .catch(() => {
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          setPendingPrepTask(null);
        });
    }
  }, [personaShowDialog, isStoringMessages, pendingPrepTask]);

  // ── Keyboard shortcuts for Q&A steps (1-4 selects option, Enter advances) ──
  useEffect(() => {
    if (typeof step !== "number" || step < 1 || step > 10) return;
    const currentIdx = step - 1;
    const currentQ = generatedQuestions[currentIdx];
    // Only enable shortcuts when radio options are showing (not text input)
    if (!currentQ?.options?.length) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture if user is actively typing in a real text/textarea field.
      // NOTE: MUI Radio buttons are also <input type="radio"> — we must NOT block
      // those, otherwise number keys stop working after mouse-click selection.
      const target = e.target as HTMLInputElement;
      const tag = target?.tagName;
      const isTextInput =
        (tag === "INPUT" &&
          target.type !== "radio" &&
          target.type !== "checkbox") ||
        tag === "TEXTAREA";
      if (isTextInput) return;

      const keyNum = parseInt(e.key, 10);
      if (keyNum >= 1 && keyNum <= currentQ.options.length) {
        e.preventDefault();
        handleQuestionAnswerUpdate(currentIdx, currentQ.options[keyNum - 1]);
        // Return focus to body so subsequent key presses aren't swallowed by the radio
        (document.activeElement as HTMLElement)?.blur?.();
      }

      if (e.key === "Enter" && questionAnswers[currentIdx]?.trim()) {
        e.preventDefault();
        if (step === 5 && generatedQuestions.length === 5) {
          generateBatchFollowUpQuestions();
        } else if (step < 10) {
          setStep(step + 1);
        } else if (step === 10) {
          setStep(11);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [step, generatedQuestions, questionAnswers]);

  /** Process the task result — extract questions or show retry UI */
  const handlePrepResult = (result: any) => {
    if (!result) return;
    const { questions } = result;
    if (questions && questions.length > 0) {
      setGeneratedQuestions(questions);
      fetchPersonalityQuestions(questions);
      setQuestionAnswers(Array(questions.length).fill(""));
      enqueueSnackbar("Persona prepared successfully!", {
        variant: "success",
        autoHideDuration: 3000,
      });
    } else {
      // Questions failed or empty — user can retry via generateQuestionsFromJSONL
      enqueueSnackbar(
        "Persona data is ready, but questions couldn't be generated. You can retry or skip.",
        { variant: "warning", autoHideDuration: 6000 },
      );
    }
  };
  /** Process Stage 2 (deep-dive) result — append new questions to existing set */
  const handleDeepDiveResult = (result: any) => {
    if (!result) return;
    const newQuestions = result.questions;
    if (newQuestions && newQuestions.length > 0) {
      setGeneratedQuestions((prev) => [...prev, ...newQuestions]);
      setPersonalityQuestions((prev) => [
        ...prev,
        ...newQuestions.map((q: any) => q.question),
      ]);
      setQuestionAnswers((prev) => [
        ...prev,
        ...Array(newQuestions.length).fill(""),
      ]);
      setErrors((prev) => [...prev, ...Array(newQuestions.length).fill("")]);
      setStep(6);
      enqueueSnackbar("Deeper questions ready!", {
        variant: "success",
        autoHideDuration: 3000,
      });
    } else {
      enqueueSnackbar(
        "Deep-dive questions couldn't be generated. You can proceed with the current questions.",
        { variant: "warning", autoHideDuration: 5000 },
      );
      // Navigate back to the last answered question
      setStep(5);
    }
  };

  const pollPreparationStatus = (
    taskId: string,
    labelName: string,
  ): Promise<any> => {
    return new Promise((resolve, reject) => {
      setPrepError("");

      // Guard: if taskId is somehow falsy, reject immediately
      if (!taskId) {
        setPrepError("Invalid task ID.");
        reject(new Error("Invalid task ID."));
        return;
      }

      pollingRef.current = setInterval(async () => {
        try {
          const res = await apihandlerForPersonas("GET", {
            request: "getPreparationStatus",
            taskId,
          });
          const { status, progress, stage, result, error, qualityPercent } =
            res.data;
          setPrepProgress(progress || 0);
          setPrepStage(stage || "Processing...");
          // Sync to parent so persona cards update in real-time (including quality)
          onPrepProgress?.(
            progress || 0,
            stage || "Processing...",
            qualityPercent ?? undefined,
          );

          if (status === "complete") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            pollingRef.current = null;
            setPrepProgress(100);
            setPrepStage("Ready!");
            resolve(result);
          } else if (status === "error") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            pollingRef.current = null;
            setPrepError(error || "Preparation failed");
            reject(new Error(error || "Preparation failed"));
          }
        } catch (err: any) {
          if (err.response?.status === 404 || err.status === 404) {
            if (pollingRef.current) clearInterval(pollingRef.current);
            pollingRef.current = null;
            setPrepError("Task expired. Please try again.");
            reject(new Error("Task expired. Please try again."));
          }
          // For other errors, keep polling — they might be transient
        }
      }, 5000);
    });
  };

  // Track the current prep task so the dialog can hand it off to the parent
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [currentTaskLabel, setCurrentTaskLabel] = useState<string>("");
  const isDraftCreated = useRef(false);

  const startAsyncStoreMessages = async (
    chatIds: string[],
    labelName: string,
  ) => {
    setIsStoringMessages(true);
    setPrepProgress(0);
    setPrepStage("Starting preparation...");
    setPrepError("");
    setCurrentTaskId(null);
    setCurrentTaskLabel(labelName);
    isDraftCreated.current = false; // Reset for this new creation session

    // Create a draft persona in DB immediately so a real card appears in the grid
    if (!formData.personaId && !personaUpdate && !isEditing) {
      try {
        const draftRes = await apihandlerForPersonas("POST", {
          request: "createPersona",
          personaDetails: {
            name: formData.name,
            label: labelName,
            role: formData.role || "",
            tone: formData.tone || "",
            description: formData.description || "",
            personaImage: formData.personaImage || "",
            percentageTrained: 0, // initially 0% for draft
            personalityAnswers: [],
            personalityQuestions: [],
            selectedChats: chatIds,
          },
        });
        if (draftRes?.data?.personaId || draftRes?.data?.data?.personaId) {
          const newId = draftRes.data.personaId || draftRes.data.data.personaId;
          setFormData((prev: any) => ({ ...prev, personaId: newId }));
          isDraftCreated.current = true;
        }
        getAllPersonas(); // Refresh grid so the real card appears
      } catch (draftErr: any) {
        // Non-fatal — persona will be created at final submit instead
        console.warn("Draft persona creation failed:", draftErr.message);
      }
    }
    // Now trigger the actual message pull / prep
    try {
      const res = await apihandlerForPersonas("POST", {
        request: "storeMultipleChatsMessages",
        chatIds,
        label: labelName,
        platform: "googleChat",
        personaName: formData.name,
        personaDescription: formData.description,
        tone: formData.tone,
        role: formData.role,
        generateQuestions: true,
        isFollowUp: false,
        previousQandA: [],
        modelType: AIModelType.QUICK_RESPONSES,
      });

      // Handle async (202) vs legacy sync (200)
      const taskId = res.data?.data?.taskId || res.data?.taskId;
      if (taskId) {
        setCurrentTaskId(taskId);
        // Async flow — poll for completion (result includes questions)
        const result = await pollPreparationStatus(taskId, labelName);
        if (!openRef.current) {
          setIsStoringMessages(false);
          return false;
        }
        setIsStoringMessages(false);
        setCurrentTaskId(null);
        handlePrepResult(result);
        return true;
      }
      // If no taskId (legacy), the call already completed synchronously
      if (!openRef.current) {
        setIsStoringMessages(false);
        return false;
      }
      enqueueSnackbar("Pulled chat context", {
        variant: "success",
        autoHideDuration: 3000,
      });
      setIsStoringMessages(false);
      setCurrentTaskId(null);
      return true;
    } catch (err: any) {
      setIsStoringMessages(false);
      setCurrentTaskId(null);
      const msg = prepError || "Failed to pull chat context. Please try again.";
      enqueueSnackbar(msg, {
        variant: "error",
        autoHideDuration: 5000,
      });
      return false;
    }
  };
  const [isSmartFilling, setIsSmartFilling] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  // Typewriter helper — streams text into a field char by char
  // When field === "description", auto-focus the textarea so user sees the output
  const typewriterFill = (
    field: string,
    text: string,
    speed = 18,
  ): Promise<void> =>
    new Promise((resolve) => {
      let i = 0;
      setFormData((prev) => ({ ...prev, [field]: "" }));
      // Auto-scroll/focus description when streaming starts
      if (field === "description" && descriptionRef.current) {
        descriptionRef.current.focus();
        descriptionRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      const timer = setInterval(() => {
        i++;
        setFormData((prev) => ({ ...prev, [field]: text.slice(0, i) }));
        if (i >= text.length) {
          clearInterval(timer);
          resolve();
        }
      }, speed);
    });

  const handleSmartFill = async () => {
    if (!selectedChats || selectedChats.length === 0) {
      notification("warning", "Please select at least one chat first.");
      return;
    }
    setIsSmartFilling(true);
    try {
      const res = await apihandlerForPersonas("POST", {
        request: "personalAiOptionsSmartFill",
        chatId: selectedChats,
        userId: currentUserDetails.phoenixUserId,
        modelType: process.env.REACT_APP_AI_MODEL,
        label: formData.label || "default",
        name: formData.name || "default",
        role: formData.role || "",
      });
      if (res?.data) {
        let parsed = res.data;
        if (typeof parsed === "string") {
          try {
            parsed = JSON.parse(parsed);
          } catch {
            /* ignore */
          }
        }

        // Populate dropdown options (5 each)
        if (parsed.toneOptions && Array.isArray(parsed.toneOptions)) {
          setAvailableTones(parsed.toneOptions);
        } else if (parsed.tone) {
          setAvailableTones([parsed.tone]);
        }
        if (parsed.roleOptions && Array.isArray(parsed.roleOptions)) {
          setAvailableRoles(parsed.roleOptions);
        } else if (parsed.role) {
          setAvailableRoles([parsed.role]);
        }

        // Typewriter animation — tone first, then role, then description
        if (parsed.tone) {
          await typewriterFill("tone", parsed.tone, 30);
          setPersonalAiOptionOrder((prev) =>
            prev.includes("tone") ? prev : [...prev, "tone"],
          );
        }
        if (parsed.role) {
          await typewriterFill("role", parsed.role, 30);
          setPersonalAiOptionOrder((prev) =>
            prev.includes("role") ? prev : [...prev, "role"],
          );
        }
        if (parsed.description) {
          await typewriterFill("description", parsed.description, 12);
        }

        notification("success", "Intelligent Sync applied!");
      }
    } catch (err: any) {
      // 429 = Intelligent Sync daily limit reached — show the backend message directly
      if (err?.response?.status === 429 || err?.status === 429) {
        const backendMsg =
          err?.response?.data?.message ||
          "Intelligent Sync limit reached (3 uses per day). Try again tomorrow.";
        notification("warning", backendMsg);
      } else {
        console.error("Smart Fill error:", err);
        notification(
          "error",
          "Intelligent Sync failed. Try individual options.",
        );
      }
    } finally {
      setIsSmartFilling(false);
    }
  };
  const handleToggleChat = (chatId: string) => {
    setSelectedChats((prev) =>
      prev.includes(chatId)
        ? prev.filter((id) => id !== chatId)
        : [...prev, chatId],
    );
  };
  const getCleanFileLabel = (fileName: string, fileType?: string) => {
    if (fileName && fileName.includes(".")) {
      const ext = fileName.split(".").pop()?.toUpperCase();
      if (ext === "MARKDOWN") return "MD";
      if (ext && ext.length <= 4) return ext;
    }
    if (fileType) {
      const type = fileType.toLowerCase();
      if (
        type.includes("sheet") ||
        type.includes("excel") ||
        type.includes("spreadsheet")
      )
        return "XLSX";
      if (
        type.includes("word") ||
        type.includes("document") ||
        type.includes("officedocument")
      )
        return "DOCX";
      if (type.includes("pdf")) return "PDF";
      if (type.includes("powerpoint") || type.includes("presentation"))
        return "PPTX";
      if (type.includes("csv")) return "CSV";
      if (type.includes("json")) return "JSON";
      if (type.includes("markdown") || type.includes("md")) return "MD";
      if (type.includes("text") || type.includes("plain")) return "TXT";
    }
    return "DOC";
  };
  const handleFinalSubmit = async (isFullEdit = false) => {
    const formattedName =
      formData.name.charAt(0).toUpperCase() + formData.name.slice(1);
    const formattedLabel = formData.label.toLowerCase().replace(/\s+/g, "-");
    try {
      setIsUploadingDocs(true);
      let extractedDocumentsContent: any[] = [];

      // Upload if there are either file uploads or text documents
      if (uploadedDocuments.length > 0 || textDocuments.length > 0) {
        const formDataUpload = new FormData();

        // append file uploads (UploadedDocument objects assumed to have .file)
        uploadedDocuments.forEach((doc) => {
          // doc.file should be a File instance
          formDataUpload.append("documents", doc.file);
        });

        // append text documents as .txt blobs so backend can process them
        textDocuments.forEach((t) => {
          const blob = new Blob([t.content], { type: "text/plain" });
          // provide a filename so the server treats it like a file upload
          formDataUpload.append(
            "documents",
            blob,
            makeSafeFilename(t.content, 20),
          );
        });

        formDataUpload.append(
          "email",
          localStorage.getItem("LoginEmail") || "",
        );
        formDataUpload.append(
          "personaId",
          personaUpdate || isFullEdit
            ? formData.personaId
            : `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        );

        const uploadResponse = await apihandlerForPersonas("POST", {
          request: "uploadPersonaDocuments",
          formData: formDataUpload,
        });

        if (uploadResponse && uploadResponse.data) {
          extractedDocumentsContent = uploadResponse.data.extractedContent;
        }
      }
      // -------------- perform pending delete calls on server (only here) --------------
      if (pendingDeletedExisting && pendingDeletedExisting.length > 0) {
        try {
          // call delete endpoint for each pending filename (or batch if your API supports it)
          await Promise.all(
            pendingDeletedExisting.map((fileName) =>
              apihandlerForPersonas("DELETE", {
                request: "deletePersonaDocument",
                personaId: formData.personaId,
                fileName,
              }),
            ),
          );
          // clear pending deletes after successful delete
          setPendingDeletedExisting([]);
          // optional: show a small toast (or skip)
          enqueueSnackbar("Removed selected existing documents.", {
            variant: "info",
            autoHideDuration: 2000,
          });
        } catch (delErr: any) {
          // If deletion failed, you can still proceed or abort; choose desired behavior.
          // I recommend aborting and showing error so user can retry.
          console.error("Failed to delete existing documents:", delErr);
          enqueueSnackbar(
            "Failed to delete previously selected documents. Please try again.",
            {
              variant: "error",
              autoHideDuration: 3000,
            },
          );
          setIsUploadingDocs(false);
          return; // abort submit so deletion can be retried
        }
      }

      const updatedPersona: any = {
        personaId:
          personaUpdate ||
          isFullEdit ||
          isDraftCreated.current ||
          formData.personaId
            ? formData.personaId
            : `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: formattedName,
        label: formattedLabel,
        role: formData.role,
        tone: formData.tone,
        percentageTrained:
          personaUpdate ||
          isFullEdit ||
          isDraftCreated.current ||
          formData.personaId
            ? undefined
            : 20,
        description: formData.description,
        personaImage: formData.personaImage,
        personalityAnswers: questionAnswers,
        personalityQuestions: generatedQuestions,
        selectedChats: selectedChats,
      };

      if (extractedDocumentsContent && extractedDocumentsContent.length > 0) {
        updatedPersona.documentsContent = extractedDocumentsContent;
      } else if (!personaUpdate) {
        updatedPersona.documentsContent = [];
      }

      const isUpdate =
        personaUpdate ||
        isFullEdit ||
        isDraftCreated.current ||
        !!formData.personaId;
      const method = isUpdate ? "PUT" : "POST";
      const payload = {
        request: isUpdate ? "editPersona" : "createPersona",
        personaDetails: updatedPersona,
      };

      const res = await apihandlerForPersonas(method, payload);

      if (res && res.data) {
        // Clear the prep overlay from the card — remove both possible keys
        // (label key from early polling, personaId key from after draft creation)
        if (removePrepTask) {
          if (formData.personaId) removePrepTask(formData.personaId);
          if (formData.label)
            removePrepTask(formData.label.toLowerCase().replace(/\s+/g, "-"));
        }
        setPendingPrepTask(null);
        toggleDialog();
        getAllPersonas();
        setAvailableTones([]);
        setAvailableRoles([]);
        setPersonalAiOptionOrder([]);
        setLoadingTones(false);
        setLoadingRoles(false);
        apiCallIdRef.current = -1;
        setSelectedChats([]);
        setFormErrors({});
        setStep("form");
        setQuestionAnswers(personalityQuestions.map(() => ""));
        setGeneratedQuestions([]);

        // clear both uploaded files and text documents after successful submit
        setUploadedDocuments([]);
        setTextDocuments([]);

        enqueueSnackbar(
          <span>
            Persona role{" "}
            <strong style={{ color: "yellow" }}>{formData.name}</strong>{" "}
            {personaUpdate || isFullEdit ? "updated" : "created"} successfully.
          </span>,
          { variant: "info", autoHideDuration: 3000 },
        );
      }
    } catch (err: any) {
      console.error("Failed to submit persona:", err);
      if (err.status === 403) {
        // Backend enforced persona limit — show user-friendly upgrade message
        enqueueSnackbar(
          err.response?.message ||
            "Free plan allows up to 5 personas. Upgrade to Pro for unlimited personas.",
          {
            variant: "warning",
            autoHideDuration: 6000,
          },
        );
      } else if (
        err.message &&
        (err.message.includes(24) || err.message.includes("label"))
      ) {
        enqueueSnackbar(
          "Cannot edit labels within 1 hour of already labeled chats",
          {
            variant: "error",
            autoHideDuration: 3000,
          },
        );
      } else {
        enqueueSnackbar("Something went wrong. Please try again.", {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    } finally {
      setIsUploadingDocs(false);
    }
  };
  const makeSafeFilename = (content: string, maxChars = 20): string => {
    // 1) truncate early
    let name = truncate(content ?? "", maxChars);

    // 2) replace unicode ellipsis with ASCII dots
    name = name.replace(/\u2026/g, "...");

    // 3) normalize and remove diacritics (é -> e)
    name = name.normalize?.("NFKD").replace(/[\u0300-\u036f]/g, "") ?? name;

    // 4) remove characters that are not letters, numbers, space, hyphen or underscore
    name = name.replace(/[^a-zA-Z0-9 _-]/g, "");

    // 5) trim and replace consecutive spaces with single hyphen
    name = name.trim().replace(/\s+/g, "-");

    // fallback if everything removed
    if (!name) name = "text";

    return `${name}.txt`;
  };
  const generateQuestionsFromJSONL = async (label: string) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsGeneratingQuestions(true);
      setPrepProgress(0);
      setPrepStage("Generating questions...");
      const res = await apihandlerForPersonas("POST", {
        request: "generatePersonalityQuestions",
        label: label,
        email: localStorage.getItem("LoginEmail"),
        role: formData.role,
        tone: formData.tone,
        personaName: formData.name,
        personaDescription: formData.description,
        signal: controller.signal,
      });
      if (controller.signal.aborted) {
        return;
      }

      // Check for async 202 response (new pattern)
      const taskId = res.data?.data?.taskId || res.data?.taskId;
      if ((res.status === 202 || res.data?.status === 202) && taskId) {
        // Show storing messages UI for the progress bar
        setIsGeneratingQuestions(false);
        setIsStoringMessages(true);
        setCurrentTaskId(taskId);
        setCurrentTaskLabel(label);
        setPrepProgress(0);
        setPrepStage("Building foundation — Generating questions...");
        try {
          const result = await pollPreparationStatus(taskId, label);
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          if (result) {
            handlePrepResult(result);
            setStep(1);
          }
        } catch (pollErr: any) {
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          enqueueSnackbar(pollErr.message || "Question generation failed", {
            variant: "error",
            autoHideDuration: 5000,
          });
        }
        return;
      }

      // Backward compatible: old sync response (200)
      if (res && res.data) {
        if (res.data.questions) {
          setGeneratedQuestions(res.data.questions);
          fetchPersonalityQuestions(res.data.questions);
          setQuestionAnswers(Array(res.data.questions.length).fill(""));
        }
      }
    } catch (err: any) {
      if (
        err.name === "AbortError" ||
        (abortControllerRef.current &&
          abortControllerRef.current.signal.aborted)
      ) {
        return;
      }
      if (
        err.code === "ECONNABORTED" ||
        err.message?.includes("timeout") ||
        err.message?.includes("Timeout")
      ) {
        enqueueSnackbar(
          "Our AI service is temporarily busy. Your chat data is saved — try generating questions again in a moment.",
          {
            variant: "warning",
            autoHideDuration: 8000,
          },
        );
      } else {
        enqueueSnackbar(err.message || "Failed to generate questions", {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    } finally {
      if (
        !abortControllerRef.current ||
        !abortControllerRef.current.signal.aborted
      ) {
        setIsGeneratingQuestions(false);
      }
    }
  };

  // Number of initial core questions before follow-up questions
  const INITIAL_QUESTIONS_COUNT = 5;

  /**
   * Updates a question answer and resets follow-up questions if needed.
   * When editing a core question (index < 5) after follow-ups have been generated,
   * this will reset the arrays to only contain the first 5 items.
   */
  const handleQuestionAnswerUpdate = (index: number, newValue: string) => {
    if (
      index < INITIAL_QUESTIONS_COUNT &&
      generatedQuestions.length > INITIAL_QUESTIONS_COUNT
    ) {
      // Reset to initial questions only
      setGeneratedQuestions((prev) => prev.slice(0, INITIAL_QUESTIONS_COUNT));
      setPersonalityQuestions((prev) => prev.slice(0, INITIAL_QUESTIONS_COUNT));
      setQuestionAnswers((prev) => {
        const newArr = prev.slice(0, INITIAL_QUESTIONS_COUNT);
        newArr[index] = newValue;
        return newArr;
      });
      setErrors((prev) => {
        const newErrs = prev.slice(0, INITIAL_QUESTIONS_COUNT);
        newErrs[index] = "";
        return newErrs;
      });
    } else {
      // Normal update without resetting
      setQuestionAnswers((prev) => {
        const arr = [...prev];
        arr[index] = newValue;
        return arr;
      });
      setErrors((prev) => {
        const errs = [...prev];
        errs[index] = "";
        return errs;
      });
    }
  };
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "name") {
      const capitalizedValue = value.charAt(0).toUpperCase() + value.slice(1);
      // Auto-generate label from name (hidden from user)
      const autoLabel = value
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      setFormData((prev) => ({
        ...prev,
        name: capitalizedValue,
        label: autoLabel,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
    setFormErrors((prev: any) => ({
      ...prev,
      [name]: "",
    }));
  };
  const generateBatchFollowUpQuestions = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      setIsGeneratingBatch(true);
      setPrepProgress(0);
      setPrepStage("Deep-dive analysis — Preparing...");
      const previousQandA = generatedQuestions.slice(0, 5).map((q, index) => ({
        question: q.question,
        answer: questionAnswers[index],
        questionNumber: index + 1,
      }));
      const res = await apihandlerForPersonas("POST", {
        request: "generatePersonalityQuestions",
        label: formData.label,
        email: localStorage.getItem("LoginEmail"),
        role: formData.role,
        tone: formData.tone,
        personaName: formData.name,
        personaDescription: formData.description,
        previousQandA: previousQandA,
        isFollowUp: true,
        signal: controller.signal,
      });
      if (controller.signal.aborted) {
        return;
      }

      // Handle async 202 response (new pattern)
      const taskId = res.data?.data?.taskId || res.data?.taskId;
      if ((res.status === 202 || res.data?.status === 202) && taskId) {
        // Switch to the progress bar UI
        setIsGeneratingBatch(false);
        setIsStoringMessages(true);
        setCurrentTaskId(taskId);
        setCurrentTaskLabel(formData.label);
        setPrepProgress(0);
        setPrepStage("Deep-dive analysis — Generating questions...");

        try {
          const result = await pollPreparationStatus(taskId, formData.label);
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          if (result && result.questions && result.questions.length > 0) {
            const newQuestions = result.questions;
            setGeneratedQuestions((prev) => [...prev, ...newQuestions]);
            setPersonalityQuestions((prev) => [
              ...prev,
              ...newQuestions.map((q: any) => q.question),
            ]);
            setQuestionAnswers((prev) => [
              ...prev,
              ...Array(newQuestions.length).fill(""),
            ]);
            setErrors((prev) => [
              ...prev,
              ...Array(newQuestions.length).fill(""),
            ]);
            setStep(6);
          } else {
            enqueueSnackbar(
              "Deep-dive questions couldn't be generated. You can proceed with the current questions.",
              { variant: "warning", autoHideDuration: 5000 },
            );
          }
        } catch (pollErr: any) {
          setIsStoringMessages(false);
          setCurrentTaskId(null);
          enqueueSnackbar(
            pollErr.message || "Failed to generate deep-dive questions.",
            { variant: "error", autoHideDuration: 5000 },
          );
        }
        return;
      }

      // Backward compatible: old sync response (200)
      if (res && res.data && res.data.questions) {
        const newQuestions = res.data.questions;
        setGeneratedQuestions((prev) => [...prev, ...newQuestions]);
        setPersonalityQuestions((prev) => [
          ...prev,
          ...newQuestions.map((q: any) => q.question),
        ]);
        setQuestionAnswers((prev) => [...prev, "", "", "", "", ""]);
        setErrors((prev) => [...prev, "", "", "", "", ""]);
        setStep(6);
      }
    } catch (err: any) {
      if (
        err.name === "AbortError" ||
        (abortControllerRef.current &&
          abortControllerRef.current.signal.aborted)
      ) {
        return;
      }
      // Notify parent to write a failed task to prepTasksMap so the card
      // shows "Stage 2: Deep-Dive — Failed" with a working Retry button again.
      onDeepDiveFailed?.({
        questions: generatedQuestions.slice(0, 5),
        answers: questionAnswers.slice(0, 5),
        personalityQuestions: personalityQuestions.slice(0, 5),
      });
      if (
        err.code === "ECONNABORTED" ||
        err.message?.includes("timeout") ||
        err.message?.includes("Timeout")
      ) {
        enqueueSnackbar(
          "Questions are taking longer than expected. Your chat data is saved — please try again in a moment.",
          {
            variant: "warning",
            autoHideDuration: 8000,
          },
        );
      } else {
        enqueueSnackbar("Failed to generate follow-up questions.", {
          variant: "error",
          autoHideDuration: 5000,
        });
      }
    } finally {
      if (
        !abortControllerRef.current ||
        !abortControllerRef.current.signal.aborted
      ) {
        setIsGeneratingBatch(false);
      }
    }
  };

  // When the parent increments deepDiveRetryTrigger (same batch as opening the
  // dialog at step 6), run generateBatchFollowUpQuestions here, AFTER the
  // render where all restored Q&A state (questions/answers) is committed.
  // This completely avoids the stale-closure problem of the old setTimeout+ref.
  useEffect(() => {
    if (deepDiveRetryTrigger && deepDiveRetryTrigger > 0 && personaShowDialog) {
      generateBatchFollowUpQuestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepDiveRetryTrigger]);

  // Combined (new-only) size: newly uploaded files + text documents
  const getCurrentNewFilesSize = (): number =>
    getFilesSize(uploadedDocuments) + getTextDocumentsTotalSize(textDocuments);

  // NEW: Combined total size (existing excluding pending deletes + new uploads + text docs)
  const getCurrentTotalSize = (): number =>
    getExistingDocumentsSize(existingDocuments) +
    getFilesSize(uploadedDocuments) +
    getTextDocumentsTotalSize(textDocuments);
  // limit a string to `n` chars and append an ellipsis (keeps ASCII-safe ellipsis if needed elsewhere)
  const truncate = (s: string | undefined | null, n = 120): string => {
    if (!s) return "";
    return s.length > n ? s.substring(0, n) + "…" : s;
  };
  return (
    <Dialog
      open={personaShowDialog}
      onClose={(event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return; // block accidental dismissal
        }
        // Route through dirty check — same logic as the X button
        const initial = formInitialRef?.current;
        const initialChats = selectedChatsInitialRef?.current;
        const formDirty =
          !!initial &&
          Object.keys(initial).some((k) => (formData as any)[k] !== initial[k]);
        const chatsDirty =
          !!initialChats &&
          (selectedChats.length !== initialChats.length ||
            selectedChats.some((c) => !initialChats.includes(c)));
        const answersDirty = questionAnswers.some((a) => a.trim().length > 0);
        if (formDirty || chatsDirty || answersDirty) {
          setIsSavePersonaDetails(true);
        } else {
          toggleDialog();
        }
      }}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          boxShadow: isSmartFilling
            ? "0 24px 48px rgba(0,0,0,0.12)"
            : "0 24px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.08)",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh",
          overflow: "hidden",
          ...(isSmartFilling && {
            animation: "innerBorderGlow 2.4s ease-in-out infinite",
            "@keyframes innerBorderGlow": {
              "0%, 100%": {
                boxShadow:
                  "inset 0 0 0 1.5px rgba(74,130,225,0.55), 0 24px 48px rgba(0,0,0,0.12)",
              },
              "33%": {
                boxShadow:
                  "inset 0 0 0 1.5px rgba(118,75,162,0.55), 0 24px 48px rgba(0,0,0,0.12)",
              },
              "66%": {
                boxShadow:
                  "inset 0 0 0 1.5px rgba(102,126,234,0.55), 0 24px 48px rgba(0,0,0,0.12)",
              },
            },
          }),
          background: "var(--rectify-bg-primary, #fff)",
          color: "var(--rectify-text-primary, #1a1a2e)",
        },
      }}
    >
      {/* Sticky header */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          px: "24px",
          pt: "20px",
          pb: "12px",
          background: "var(--rectify-bg-primary, #fff)",
          borderBottom: "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left side: Avatar + Title */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                background: isSmartFilling
                  ? "linear-gradient(135deg, #764ba2 0%, #667eea 100%)"
                  : "linear-gradient(135deg, #4a82e1 0%, #6a9ef5 100%)",
                flexShrink: 0,
                transition: "background 0.5s ease",
              }}
            >
              {imageToRender ? <imageToRender.Icon /> : <PersonIcon />}
            </Avatar>

            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "var(--rectify-text-primary, #1a1a2e)",
                lineHeight: 1.2,
              }}
            >
              {getHeaderText(
                isEditing,
                step,
                generatedQuestions,
                isCreatedPersona,
              )}
            </Typography>
          </Stack>

          {/* Right side: Close icon */}
          <IconButton
            onClick={() => {
              if (abortControllerRef.current) {
                abortControllerRef.current.abort();
              }
              // If storing messages with an active task, hand off to parent (no cancel alert)
              if (isStoringMessages && currentTaskId) {
                if (pollingRef.current) {
                  clearInterval(pollingRef.current);
                  pollingRef.current = null;
                }
                const isDeepDive =
                  currentTaskId.startsWith("qgen_") ||
                  generatedQuestions.length >= 5;
                onDismissDuringPrep(currentTaskId, currentTaskLabel, {
                  prepStage: isDeepDive ? "deep_dive" : "foundation",
                  questionsSnapshot: isDeepDive
                    ? [...generatedQuestions]
                    : undefined,
                  answersSnapshot: isDeepDive
                    ? [...questionAnswers]
                    : undefined,
                  personalityQuestionsSnapshot: isDeepDive
                    ? [...personalityQuestions]
                    : undefined,
                  lastProgress: prepProgress,
                  lastStage: prepStage,
                });
                return;
              }
              // Smart cancel: only show confirm if something actually changed.
              // null snapshot = dialog not yet initialised = treat as clean.
              const initial = formInitialRef?.current;
              const initialChats = selectedChatsInitialRef?.current;
              const formDirty =
                !!initial &&
                Object.keys(initial).some(
                  (k) => (formData as any)[k] !== initial[k],
                );
              const chatsDirty =
                !!initialChats &&
                (selectedChats.length !== initialChats.length ||
                  selectedChats.some((c) => !initialChats.includes(c)));
              const answersDirty = questionAnswers.some(
                (a) => a.trim().length > 0,
              );
              if (formDirty || chatsDirty || answersDirty) {
                setIsSavePersonaDetails(true);
              } else {
                toggleDialog();
              }
            }}
            sx={{
              color: "#999",
              padding: "4px",
              borderRadius: "8px",
              transition: "all 0.15s ease",
              "&:hover": {
                color: "var(--rectify-text-secondary, #555)",
                backgroundColor: "rgba(0,0,0,0.04)",
              },
            }}
          >
            <CancelIcon sx={{ fontSize: "1.3rem" }} />
          </IconButton>
        </Box>
      </Box>

      {/* Scrollable body */}
      <Box
        component="form"
        sx={{
          px: "24px",
          py: "20px",
          overflowY: "auto",
          flex: 1,
          position: "relative",
          zIndex: 1,
          background: "var(--rectify-bg-primary, #fff)",
        }}
      >
        {isGeneratingQuestions || isStoringMessages || isGeneratingBatch ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 4,
              px: 3,
              gap: 0,
            }}
          >
            {/* Animated pulsing indicator */}
            <Box sx={{ mb: 3, position: "relative" }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, rgba(74,130,225,0.15) 0%, rgba(106,158,245,0.20) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "prepRing 2s ease-in-out infinite",
                  "@keyframes prepRing": {
                    "0%, 100%": { transform: "scale(1)", opacity: 1 },
                    "50%": { transform: "scale(1.12)", opacity: 0.7 },
                  },
                }}
              >
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    backgroundColor: "#4a82e1",
                    animation: "prepDot 2s ease-in-out infinite",
                    "@keyframes prepDot": {
                      "0%, 100%": { transform: "scale(1)" },
                      "50%": { transform: "scale(0.75)" },
                    },
                  }}
                />
              </Box>
            </Box>

            {/* Rotating headline */}
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "0.95rem",
                color: "var(--rectify-text-primary, #1a1a2e)",
                mb: 3,
                textAlign: "center",
                minHeight: "1.4em",
                lineHeight: 1.4,
                maxWidth: 320,
              }}
            >
              {isGeneratingBatch
                ? "🔍 Generating deeper questions..."
                : isStoringMessages
                  ? currentLoadingPhrase
                  : "Generating personalized questions..."}
            </Typography>

            {/* Progress section */}
            {(isStoringMessages || isGeneratingBatch) && (
              <Box sx={{ width: "100%", maxWidth: 340 }}>
                {/* Slim progress bar — always blue */}
                <Box
                  sx={{
                    width: "100%",
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: "rgba(74, 130, 225, 0.12)",
                    overflow: "hidden",
                    mb: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: `${Math.max(prepProgress, 2)}%`,
                      height: "100%",
                      borderRadius: 3,
                      background:
                        "linear-gradient(90deg, #4a82e1 0%, #6a9ef5 100%)",
                      transition: "width 0.7s cubic-bezier(0.4, 0, 0.2, 1)",
                      boxShadow: "0 0 6px rgba(74,130,225,0.4)",
                    }}
                  />
                </Box>

                {/* Stage + percentage */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb:
                      prepProgress > 0 &&
                      prepProgress <= 12 &&
                      !isGeneratingBatch
                        ? 0.5
                        : 0,
                  }}
                >
                  <Typography
                    sx={{ fontSize: "0.78rem", color: "#888", flex: 1 }}
                    noWrap
                  >
                    {prepStage || "Processing..."}
                  </Typography>
                  {prepProgress > 0 && (
                    <Typography
                      sx={{
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "var(--rectify-text-link, #4a82e1)",
                        ml: 1,
                        flexShrink: 0,
                      }}
                    >
                      {prepProgress}%
                    </Typography>
                  )}
                </Box>

                {/* Quality badge — appears once BE emits it */}
                {pendingPrepTask?.lastQualityPercent != null &&
                  (() => {
                    const q = pendingPrepTask.lastQualityPercent!;
                    const qColor =
                      q < 40 ? "#d32f2f" : q < 70 ? "#e65100" : "#2e7d32";
                    const qBg =
                      q < 40
                        ? "rgba(211,47,47,0.07)"
                        : q < 70
                          ? "rgba(255,152,0,0.09)"
                          : "rgba(46,125,50,0.08)";
                    const qIcon = q < 40 ? "🔴" : q < 70 ? "🟡" : "🟢";
                    return (
                      <Box sx={{ mt: 1.5 }}>
                        <Tooltip
                          title={`Data quality: ${q}% — reflects how rich your training data is`}
                          placement="top"
                        >
                          <Chip
                            label={`${qIcon} Data Quality: ${q}%`}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              backgroundColor: qBg,
                              color: qColor,
                              borderRadius: "6px",
                              border: `1px solid ${q < 40 ? "rgba(211,47,47,0.15)" : q < 70 ? "rgba(255,152,0,0.15)" : "rgba(46,125,50,0.15)"}`,
                            }}
                          />
                        </Tooltip>
                      </Box>
                    );
                  })()}

                {prepProgress > 0 &&
                  prepProgress <= 12 &&
                  !isGeneratingBatch && (
                    <Typography
                      sx={{
                        fontSize: "0.72rem",
                        color: "#bbb",
                        mt: 1,
                        fontStyle: "italic",
                        textAlign: "center",
                      }}
                    >
                      Usually takes 3–5 minutes
                    </Typography>
                  )}

                {prepError && (
                  <Typography
                    sx={{
                      fontSize: "0.82rem",
                      color: "#d32f2f",
                      mt: 1.5,
                      textAlign: "center",
                    }}
                  >
                    {prepError}
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        ) : step === "form" ? (
          <Stack spacing={0}>
            {/* ═══════════════════════════════════════════════
                SECTION 1 — Define Source Data
            ═══════════════════════════════════════════════ */}
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="overline"
                sx={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "var(--rectify-text-link, #4a82e1)",
                  display: "block",
                  mb: 1.5,
                }}
              >
                1 · Define Source Data
              </Typography>

              {/* Name row */}
              <Box sx={{ mb: 1.5 }}>
                <TextField
                  label="Persona Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={!!formErrors.name}
                  helperText={formErrors.name}
                  fullWidth
                  placeholder="e.g., Technical Guide, Project Update Persona"
                  sx={_fieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <HtmlTooltip
                          title={
                            <p
                              style={{
                                padding: "0px",
                                maxWidth: "200px",
                                color: "#fffff",
                              }}
                            >
                              Give your persona a memorable name — think of it
                              as naming a character that writes like you.
                            </p>
                          }
                          placement="bottom-start"
                          style={{
                            backgroundColor: "var(--rectify-bg-primary, #fff)",
                            color: "var(--rectify-text-primary, #000)",
                            fontSize: "12px",
                            width: "30px",
                          }}
                        >
                          <HelpOutlineIcon
                            style={{
                              fontSize: "15px",
                              color: "var(--rectify-text-secondary, #bbb)",
                            }}
                          />
                        </HtmlTooltip>
                      </InputAdornment>
                    ),
                  }}
                />
                {/* Hidden label field */}
                <TextField
                  style={{ display: "none" }}
                  name="label"
                  value={formData.label}
                  onChange={handleInputChange}
                />
              </Box>

              {/* Chats to learn from + Smart Fill icon-button */}
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                <FormControl
                  fullWidth
                  error={!!formErrors.labelCount}
                  sx={{ flex: 1 }}
                >
                  <InputLabel
                    sx={{
                      fontSize: "0.9rem",
                      "&.Mui-focused": {
                        color: "var(--rectify-text-link, #4a82e1)",
                      },
                    }}
                  >
                    Chats to learn from
                  </InputLabel>
                  <Select
                    multiple
                    value={selectedChats}
                    onChange={(e) =>
                      setSelectedChats(e.target.value as string[])
                    }
                    label="Chats to learn from"
                    renderValue={(selected) =>
                      selected.length === 0
                        ? "None"
                        : selected.length === 1
                          ? "1 chat selected"
                          : `${selected.length} chats selected`
                    }
                    sx={_selectSx}
                    onClose={() => setChatSearchQuery("")}
                    MenuProps={{
                      anchorOrigin: { vertical: "bottom", horizontal: "left" },
                      transformOrigin: { vertical: "top", horizontal: "left" },
                      PaperProps: {
                        style: { minHeight: 100, maxHeight: 280, width: 270 },
                      },
                    }}
                  >
                    {loadingChats && (
                      <MuiMenuItem disabled>
                        <CircularProgress />
                      </MuiMenuItem>
                    )}
                    {!loadingChats && availableChats.length === 0 && (
                      <MuiMenuItem disabled>
                        {errorMess && errorMess.includes("App not connected")
                          ? "App not connected"
                          : "No chats found"}
                      </MuiMenuItem>
                    )}
                    {!loadingChats && availableChats.length > 0 && (
                      <>
                        {/* Search box */}
                        <ListSubheader
                          sx={{
                            p: 0,
                            lineHeight: "unset",
                            backgroundColor: "var(--rectify-bg-primary, #fff)",
                          }}
                        >
                          <TextField
                            size="small"
                            placeholder="Search chats..."
                            fullWidth
                            value={chatSearchQuery}
                            onChange={(e) => setChatSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            sx={{
                              px: 1,
                              py: 0.75,
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                fontSize: "0.85rem",
                                backgroundColor: "var(--rectify-bg-secondary, #f4f6f8)",
                                "& fieldset": { borderColor: "var(--rectify-border, rgba(130,130,130,0.3))" },
                                "&:hover fieldset": { borderColor: "rgba(74,130,225,0.5)" },
                                "&.Mui-focused fieldset": { borderColor: "#4a82e1" },
                              },
                            }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <SearchIcon sx={{ fontSize: "16px", color: "var(--rectify-text-secondary, #888)" }} />
                                </InputAdornment>
                              ),
                            }}
                          />
                        </ListSubheader>
                        <ListSubheader>Available chats</ListSubheader>
                        {(() => {
                          const filtered = allUnSelectedChats.filter((c) =>
                            c.displayName?.toLowerCase().includes(chatSearchQuery.toLowerCase())
                          );
                          return filtered.length === 0 ? (
                            <MuiMenuItem disabled>
                              {chatSearchQuery ? "No matching chats" : "No available chats"}
                            </MuiMenuItem>
                          ) : (
                            filtered.map((chat) => (
                            <MuiMenuItem
                              key={chat.chatIds[0]}
                              value={chat.chatIds[0]}
                              onClick={() => handleToggleChat(chat.chatIds[0])}
                            >
                              <Checkbox
                                checked={selectedChats.includes(
                                  chat.chatIds[0],
                                )}
                              />
                              <span
                                style={{
                                  marginRight: "10px",
                                  width: "25px",
                                  height: "25px",
                                  borderRadius: "50%",
                                  background: "var(--rectify-border, #C9CCD5)",
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                }}
                              >
                                {chat.chatIds[0].includes("dm") ||
                                chat.chatIds[0].includes("DM") ? (
                                  <PersonIcon
                                    style={{
                                      fontSize: "1.1rem",
                                      marginBottom: "4px",
                                    }}
                                  />
                                ) : (
                                  <GroupsIcon
                                    style={{
                                      fontSize: "1.2rem",
                                      marginBottom: "4px",
                                    }}
                                  />
                                )}
                              </span>
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                }}
                              >
                                <Typography variant="body2">
                                  {chat.displayName}
                                </Typography>
                                {chat.labelName && (
                                  <Typography
                                    variant="caption"
                                    color="textSecondary"
                                  >
                                    <span
                                      style={{
                                        background:
                                          "var(--rectify-hover-bg, lightGray)",
                                        pointerEvents: "none",
                                        userSelect: "none",
                                        padding: "4px 6px",
                                        borderRadius: "6px",
                                        marginTop: "5px",
                                      }}
                                    >
                                      {chat.labelName}
                                    </span>
                                  </Typography>
                                )}
                              </Box>
                            </MuiMenuItem>
                            ))
                          );
                        })()}
                        <ListSubheader>Already included chats</ListSubheader>
                        {(() => {
                          const filteredSel = allSelectedChats.filter((c) =>
                            c.displayName?.toLowerCase().includes(chatSearchQuery.toLowerCase())
                          );
                          return filteredSel.length === 0 ? (
                            <MuiMenuItem disabled>
                              {chatSearchQuery ? "No matching chats" : "No selected chats"}
                            </MuiMenuItem>
                          ) : (
                            filteredSel.map((chat) => (
                              <MuiMenuItem
                                key={chat.chatIds[0]}
                                value={chat.chatIds[0]}
                              >
                                <span
                                  style={{
                                    marginRight: "10px",
                                    width: "25px",
                                    height: "25px",
                                    borderRadius: "50%",
                                    background: "var(--rectify-border, #C9CCD5)",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  {chat.chatIds[0].includes("dm") ||
                                  chat.chatIds[0].includes("DM") ? (
                                    <PersonIcon
                                      style={{
                                        fontSize: "1.1rem",
                                        marginBottom: "4px",
                                      }}
                                    />
                                  ) : (
                                    <GroupsIcon
                                      style={{
                                        fontSize: "1.2rem",
                                        marginBottom: "4px",
                                      }}
                                    />
                                  )}
                                </span>
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                  }}
                                >
                                  <Typography variant="body2">
                                    {chat.displayName}
                                  </Typography>
                                  {chat.labelName && (
                                    <Typography
                                      variant="caption"
                                      color="textSecondary"
                                    >
                                      <span
                                        style={{
                                          background:
                                            "var(--rectify-hover-bg, lightGray)",
                                          pointerEvents: "none",
                                          userSelect: "none",
                                          padding: "4px 6px",
                                          borderRadius: "6px",
                                          marginTop: "5px",
                                        }}
                                      >
                                        {chat.labelName}
                                      </span>
                                    </Typography>
                                  )}
                                </Box>
                              </MuiMenuItem>
                            ))
                          );
                        })()}
                      </>
                    )}
                  </Select>
                  {formErrors.labelCount && (
                    <Typography variant="caption" color="error">
                      {formErrors.labelCount}
                    </Typography>
                  )}
                </FormControl>

                {/* Smart Fill icon-button — sits right of chats dropdown */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={
                      isSmartFilling ||
                      !selectedChats ||
                      selectedChats.length === 0
                    }
                    onClick={handleSmartFill}
                    startIcon={
                      isSmartFilling ? (
                        <CircularProgress
                          size={14}
                          sx={{ color: "var(--rectify-text-link, #764ba2)" }}
                        />
                      ) : (
                        <span style={{ fontSize: "14px" }}>✨</span>
                      )
                    }
                    sx={{
                      borderColor: isSmartFilling
                        ? "var(--rectify-text-link, #764ba2)"
                        : "var(--rectify-border, rgba(118,75,162,0.35))",
                      color: "var(--rectify-text-link, #764ba2)",
                      borderRadius: "10px",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.78rem",
                      whiteSpace: "nowrap",
                      px: 1.5,
                      py: "10px",
                      height: "56px",
                      minWidth: "auto",
                      background: isSmartFilling
                        ? "linear-gradient(135deg, rgba(118,75,162,0.08), rgba(102,126,234,0.08))"
                        : "rgba(118,75,162,0.04)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        borderColor: "#764ba2",
                        background: "rgba(118,75,162,0.1)",
                        boxShadow: "0 2px 8px rgba(118,75,162,0.2)",
                      },
                      "&:disabled": {
                        borderColor: isSmartFilling
                          ? "var(--rectify-text-link, #764ba2)"
                          : "var(--rectify-border, rgba(0,0,0,0.12))",
                        color: isSmartFilling
                          ? "var(--rectify-text-link, #764ba2)"
                          : "var(--rectify-text-secondary, #bbb)",
                        background: isSmartFilling
                          ? "linear-gradient(135deg, rgba(118,75,162,0.08), rgba(102,126,234,0.08))"
                          : "transparent",
                      },
                    }}
                  >
                    {isSmartFilling ? "Syncing…" : "Intelligent Sync"}
                  </Button>
                  <Typography
                    variant="caption"
                    sx={{
                      color: isSmartFilling ? "#764ba2" : "#999",
                      fontSize: "0.6rem",
                      mt: 0.4,
                      textAlign: "center",
                      maxWidth: "80px",
                      lineHeight: 1.2,
                      fontWeight: isSmartFilling ? 600 : 400,
                      animation: isSmartFilling
                        ? "syncPulse 1.5s ease-in-out infinite"
                        : "none",
                      "@keyframes syncPulse": {
                        "0%, 100%": { opacity: 1 },
                        "50%": { opacity: 0.5 },
                      },
                    }}
                  >
                    {isSmartFilling ? "✦ ✦ ✦" : ""}
                  </Typography>
                </Box>
              </Box>
            </Box>
            {/* Divider between sections */}
            <Box
              sx={{ borderTop: "1px dashed rgba(74,130,225,0.15)", mb: 2 }}
            />
            {/* ═══════════════════════════════════════════════
                SECTION 2 — Configure Persona Details
            ═══════════════════════════════════════════════ */}
            <Box>
              <Typography
                variant="overline"
                sx={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "var(--rectify-text-link, #4a82e1)",
                  display: "block",
                  mb: 1.5,
                }}
              >
                2 · Configure Persona Details
              </Typography>

              {/* Tone & Role */}
              <Box
                sx={{
                  display: "grid",
                  gap: 1.5,
                  gridTemplateColumns: "1fr 1fr",
                  mb: 2,
                }}
              >
                {/* Tone */}
                <Box sx={{ position: "relative" }}>
                  {isSmartFilling && (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 2,
                        borderRadius: "10px",
                        background:
                          "linear-gradient(105deg, transparent 40%, rgba(118,75,162,0.08) 50%, transparent 60%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmerSweep 1.8s ease-in-out infinite",
                        pointerEvents: "none",
                        "@keyframes shimmerSweep": {
                          "0%": { backgroundPosition: "-200% 0" },
                          "100%": { backgroundPosition: "200% 0" },
                        },
                      }}
                    />
                  )}
                  <Autocomplete
                    freeSolo
                    disabled={isSmartFilling}
                    options={availableTones}
                    value={formData.tone || ""}
                    onChange={(_e, newValue) => {
                      setFormData((prev) => ({
                        ...prev,
                        tone: (newValue as string) || "",
                      }));
                      setFormErrors((prev: any) => ({ ...prev, tone: "" }));
                    }}
                    onInputChange={(_e, newInput, reason) => {
                      if (reason === "input") {
                        setFormData((prev) => ({ ...prev, tone: newInput }));
                        setFormErrors((prev: any) => ({ ...prev, tone: "" }));
                      }
                    }}
                    loading={loadingTones}
                    forcePopupIcon={true}
                    slotProps={{
                      paper: {
                        elevation: 0,
                        sx: {
                          borderRadius: "12px",
                          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                          border: "1px solid rgba(74, 130, 225, 0.1)",
                          mt: "4px",
                          "& .MuiAutocomplete-option": {
                            minHeight: "40px",
                            p: "8px 16px",
                            fontSize: "0.9rem",
                            borderRadius: "8px",
                            mx: "6px",
                            "&:hover": {
                              backgroundColor: "rgba(74,130,225,0.08)",
                            },
                            "&[aria-selected='true']": {
                              backgroundColor:
                                "rgba(102,126,234,0.12) !important",
                            },
                          },
                        },
                      },
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Tone"
                        placeholder="Type or pick a tone"
                        error={!!formErrors.tone}
                        helperText={formErrors.tone}
                        sx={{
                          ..._fieldSx,
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "10px",
                            transition: "box-shadow 0.3s ease",
                            ...(isSmartFilling && {
                              boxShadow: "0 0 0 2px rgba(102,126,234,0.3)",
                              animation:
                                "smartFillPulse 1.5s ease-in-out infinite",
                            }),
                          },
                          "@keyframes smartFillPulse": {
                            "0%, 100%": {
                              boxShadow: "0 0 0 2px rgba(102,126,234,0.15)",
                            },
                            "50%": {
                              boxShadow: "0 0 0 3px rgba(102,126,234,0.35)",
                            },
                          },
                        }}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingTones ? (
                                <CircularProgress size={18} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                </Box>

                {/* Role */}
                <Box sx={{ position: "relative" }}>
                  {isSmartFilling && (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 2,
                        borderRadius: "10px",
                        background:
                          "linear-gradient(105deg, transparent 40%, rgba(118,75,162,0.08) 50%, transparent 60%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmerSweep 1.8s ease-in-out infinite",
                        pointerEvents: "none",
                        "@keyframes shimmerSweep": {
                          "0%": { backgroundPosition: "-200% 0" },
                          "100%": { backgroundPosition: "200% 0" },
                        },
                      }}
                    />
                  )}
                  <Autocomplete
                    freeSolo
                    disabled={isSmartFilling}
                    options={availableRoles}
                    value={formData.role || ""}
                    onChange={(_e, newValue) => {
                      setFormData((prev) => ({
                        ...prev,
                        role: (newValue as string) || "",
                      }));
                      setFormErrors((prev: any) => ({ ...prev, role: "" }));
                    }}
                    onInputChange={(_e, newInput, reason) => {
                      if (reason === "input") {
                        setFormData((prev) => ({ ...prev, role: newInput }));
                        setFormErrors((prev: any) => ({ ...prev, role: "" }));
                      }
                    }}
                    loading={loadingRoles}
                    forcePopupIcon={true}
                    slotProps={{
                      paper: {
                        elevation: 0,
                        sx: {
                          borderRadius: "12px",
                          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                          border: "1px solid rgba(74, 130, 225, 0.1)",
                          mt: "4px",
                          "& .MuiAutocomplete-option": {
                            minHeight: "40px",
                            p: "8px 16px",
                            fontSize: "0.9rem",
                            borderRadius: "8px",
                            mx: "6px",
                            "&:hover": {
                              backgroundColor: "rgba(74,130,225,0.08)",
                            },
                            "&[aria-selected='true']": {
                              backgroundColor:
                                "rgba(102,126,234,0.12) !important",
                            },
                          },
                        },
                      },
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Role"
                        placeholder="Type or pick a role"
                        error={!!formErrors.role}
                        helperText={formErrors.role}
                        sx={{
                          ..._fieldSx,
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "10px",
                            transition: "box-shadow 0.3s ease",
                            ...(isSmartFilling && {
                              boxShadow: "0 0 0 2px rgba(102,126,234,0.3)",
                              animation:
                                "smartFillPulse 1.5s ease-in-out infinite",
                            }),
                          },
                          "@keyframes smartFillPulse": {
                            "0%, 100%": {
                              boxShadow: "0 0 0 2px rgba(102,126,234,0.15)",
                            },
                            "50%": {
                              boxShadow: "0 0 0 3px rgba(102,126,234,0.35)",
                            },
                          },
                        }}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingRoles ? (
                                <CircularProgress size={18} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                </Box>
              </Box>

              {/* Avatar grid */}
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "var(--rectify-text-secondary, #555)",
                    mb: 1,
                  }}
                >
                  Select Profile Avatar
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: 0.8,
                    p: "8px",
                    border:
                      "1px solid var(--rectify-border, rgba(74,130,225,0.1))",
                    borderRadius: "12px",
                    background:
                      "var(--rectify-hover-bg, rgba(74,130,225,0.02))",
                  }}
                >
                  {images.map((item, index) => (
                    <Avatar
                      key={index}
                      onClick={() => handleImageSelect(item.label)}
                      sx={{
                        width: 52,
                        height: 52,
                        mx: "auto",
                        border:
                          formData.personaImage === item.label
                            ? "2px solid var(--rectify-text-link, #4a82e1) !important"
                            : "2px solid transparent !important",
                        backgroundColor:
                          formData.personaImage === item.label
                            ? "var(--rectify-hover-bg, rgba(74,130,225,0.1)) !important"
                            : "var(--rectify-bg-secondary, #f5f5f5) !important",
                        cursor: "pointer",
                        borderRadius: "10px !important",
                        transition: "all 0.18s ease",
                        marginLeft: "0 !important",
                        "&:hover": {
                          transform: "scale(1.08)",
                          boxShadow:
                            "var(--rectify-shadow, 0 2px 8px rgba(0,0,0,0.12))",
                          border:
                            "2px solid var(--rectify-text-link, #4a82e1) !important",
                          backgroundColor:
                            "var(--rectify-hover-bg, rgba(74,130,225,0.06)) !important",
                          zIndex: 1,
                        },
                      }}
                    >
                      <item.Icon />
                    </Avatar>
                  ))}
                </Box>
                {formErrors.image && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {formErrors.image}
                  </Typography>
                )}
              </Box>

              {/* Description with char counter + shimmer overlay */}
              <Box sx={{ position: "relative" }}>
                {isSmartFilling && (
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      zIndex: 2,
                      borderRadius: "10px",
                      background:
                        "linear-gradient(105deg, transparent 40%, var(--rectify-hover-bg, rgba(118,75,162,0.08)) 50%, transparent 60%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmerSweep 1.8s ease-in-out infinite",
                      pointerEvents: "none",
                      "@keyframes shimmerSweep": {
                        "0%": { backgroundPosition: "-200% 0" },
                        "100%": { backgroundPosition: "200% 0" },
                      },
                    }}
                  />
                )}
                <TextField
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  error={!!formErrors.description}
                  helperText={formErrors.description}
                  multiline
                  rows={3}
                  fullWidth
                  disabled={isSmartFilling}
                  inputProps={{ maxLength: 500 }}
                  inputRef={descriptionRef}
                  placeholder="Describe your persona's communication goal, expertise, and writing patterns. For example: A detailed guide focused on debugging steps and summarizing code changes."
                  sx={{
                    ..._fieldSx,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      transition: "box-shadow 0.3s ease",
                      pb: "20px",
                      ...(isSmartFilling && {
                        boxShadow: "0 0 0 2px rgba(102,126,234,0.3)",
                        animation: "smartFillPulse 1.5s ease-in-out infinite",
                      }),
                    },
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    bottom: formErrors.description ? "24px" : "8px",
                    right: "14px",
                    color:
                      (formData.description?.length || 0) >= 480
                        ? "var(--rectify-error, #d32f2f)"
                        : "var(--rectify-text-secondary, #bbb)",
                    fontSize: "0.7rem",
                    pointerEvents: "none",
                  }}
                >
                  {formData.description?.length || 0} / 500
                </Typography>
              </Box>
            </Box>
            {/* Disclaimer */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                mt: 1.5,
                fontSize: "0.72rem",
                color: "var(--rectify-text-secondary, #999)",
                fontStyle: "italic",
                px: "2px",
              }}
            >
              <InfoOutlinedIcon
                sx={{
                  fontSize: "14px",
                  color: "var(--rectify-text-secondary, #bbb)",
                  flexShrink: 0,
                }}
              />
              <span>
                Note: AI-generated content may be inaccurate or misleading.
                Always check for accuracy.
              </span>
            </Box>{" "}
            {/* <RectifyAINote/> */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: "8px",
                mt: "16px",
                pt: "16px",
                borderTop: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <Button
                variant="outlined"
                onClick={async () => {
                  const labelName =
                    formData.label ||
                    formData.name.toLowerCase().replace(/\s+/g, "-");
                  const hasExistingQuestions =
                    generatedQuestions && generatedQuestions.length > 0;
                  if (hasExistingQuestions) {
                    setStep(1);
                    return;
                  }
                  let shouldStoreMessages = false;
                  try {
                    shouldStoreMessages = selectedChats.length >= 2;
                  } catch (err) {
                    shouldStoreMessages = selectedChats.length >= 2;
                  }
                  if (shouldStoreMessages) {
                    const success = await startAsyncStoreMessages(
                      selectedChats,
                      labelName,
                    );
                    if (!success) return;
                  }
                  setStep(1);
                }}
                sx={{
                  ..._primaryBtnSx,
                  display: step === "form" && !isEditing ? "none" : "flex",
                }}
              >
                Edit Questions
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                  }
                  const initial = formInitialRef?.current;
                  const initialChats = selectedChatsInitialRef?.current;
                  const formDirty =
                    !!initial &&
                    Object.keys(initial).some(
                      (k) => (formData as any)[k] !== initial[k],
                    );
                  const chatsDirty =
                    !!initialChats &&
                    (selectedChats.length !== initialChats.length ||
                      selectedChats.some((c) => !initialChats.includes(c)));
                  if (formDirty || chatsDirty) {
                    setIsSavePersonaDetails(true);
                  } else {
                    toggleDialog();
                  }
                }}
                sx={_cancelBtnSx}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                disabled={isSmartFilling}
                onClick={async () => {
                  const errs: FormErrors = {};
                  if (!formData.name.trim()) errs.name = "Name is required.";
                  if (
                    !isEditing &&
                    !isCreatedPersona &&
                    personas.some(
                      (p) =>
                        p.name.trim().toLowerCase() ===
                        formData.name.trim().toLowerCase(),
                    )
                  ) {
                    errs.name = "Name already exists.";
                  }
                  if (formData.name.length > 20)
                    errs.name = "Name should be less than 20 characters.";

                  if (!formData.label.trim()) {
                    errs.label = "Label is required.";
                  }
                  if (
                    !isEditing &&
                    !isCreatedPersona &&
                    personas.some(
                      (p) =>
                        p.label.trim().toLowerCase() ===
                        formData.label.trim().toLowerCase(),
                    )
                  ) {
                    errs.label = "Label already exists.";
                  } else if (formData.label.length > 30) {
                    errs.label = "Label should be less than 30 characters.";
                  }
                  if (selectedChats.length < 1) {
                    errs.labelCount = "At least 1 chat is required.";
                  }

                  if (Object.keys(errs).length > 0) {
                    setFormErrors(errs);
                    return;
                  }
                  setFormErrors({});
                  if (!formData.role.trim()) errs.role = "Role is required.";
                  if (formData.role.length > 100)
                    errs.role = "Role should be less than 100 characters.";
                  if (!formData.tone.trim()) errs.tone = "Tone is required.";
                  if (!formData.description.trim())
                    errs.description = "Description is required.";
                  const wordCount = formData.description
                    .trim()
                    .split(/\s+/).length;
                  if (wordCount >= 1000) {
                    errs.description = `Description should be less than 1000 words, currently it is ${wordCount}.`;
                  }
                  if (formData.description.length < 10)
                    errs.description =
                      "Description should be greater than 10 characters.";
                  if (Object.keys(errs).length > 0) {
                    setFormErrors(errs);
                    return;
                  }
                  setFormErrors({});
                  if (isEditing && step === "form") {
                    handleFinalSubmit();
                    return;
                  } else {
                    // Force-clear stale questions and pending task from any previous persona
                    setGeneratedQuestions([]);
                    setPersonalityQuestions([]);
                    setQuestionAnswers([]);
                    setPendingPrepTask(null);
                    if (selectedChats.length >= 1) {
                      const success = await startAsyncStoreMessages(
                        selectedChats,
                        formData.label,
                      );
                      if (!success) return;
                    }
                    setStep(1);
                  }
                }}
                sx={_nextBtnSx}
              >
                {isEditing ? "Save Changes" : "Next"}
              </Button>
            </Box>
          </Stack>
        ) : (step as number) <= 10 ? (
          <Box>
            {/* No questions generated — show retry/skip */}
            {generatedQuestions.length === 0 &&
            !isGeneratingQuestions &&
            !isFetchingFollowUp ? (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography
                  sx={{
                    fontSize: "0.95rem",
                    color: "var(--rectify-text-secondary, #555)",
                    mb: 2,
                  }}
                >
                  Questions couldn't be generated automatically.
                </Typography>
                <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
                  <Button
                    variant="outlined"
                    onClick={async () => {
                      setIsGeneratingQuestions(true);
                      await generateQuestionsFromJSONL(formData.label);
                      setIsGeneratingQuestions(false);
                    }}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: "8px",
                      borderColor:
                        "var(--rectify-border, rgba(74,130,225,0.3))",
                      color: "var(--rectify-text-link, #4a82e1)",
                    }}
                  >
                    Generate Questions
                  </Button>
                  <Button
                    variant="text"
                    onClick={() => handleFinalSubmit()}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: "8px",
                      color: "var(--rectify-text-secondary, #888)",
                    }}
                  >
                    Skip
                  </Button>
                </Box>
              </Box>
            ) : (
              <>
                {isFetchingFollowUp && (step as number) > 5 ? (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      my: 2,
                    }}
                  >
                    <CircularProgress />
                    <Typography sx={{ ml: 2 }}>
                      Generating follow-up question...
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <Typography mb={1}>
                      {personalityQuestions[(step as number) - 1]}
                    </Typography>
                    {generatedQuestions.length > 0 &&
                    generatedQuestions[(step as number) - 1] ? (
                      <FormControl component="fieldset" fullWidth>
                        <RadioGroup
                          value={questionAnswers[(step as number) - 1]}
                          onChange={(e) => {
                            const index = (step as number) - 1;
                            const newValue = e.target.value;
                            handleQuestionAnswerUpdate(index, newValue);
                          }}
                        >
                          {generatedQuestions[(step as number) - 1].options.map(
                            (
                              option: any,
                              idx: React.Key | null | undefined,
                            ) => (
                              <FormControlLabel
                                key={idx}
                                value={option}
                                control={<Radio />}
                                label={
                                  <span>
                                    <span
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 18,
                                        height: 18,
                                        borderRadius: "4px",
                                        backgroundColor:
                                          "var(--rectify-hover-bg, rgba(74,130,225,0.08))",
                                        color:
                                          "var(--rectify-text-link, #4a82e1)",
                                        fontSize: "0.65rem",
                                        fontWeight: 700,
                                        marginRight: 6,
                                      }}
                                    >
                                      {(idx as number) + 1}
                                    </span>
                                    {option}
                                  </span>
                                }
                              />
                            ),
                          )}
                        </RadioGroup>
                      </FormControl>
                    ) : (
                      <TextField
                        inputRef={inputRef}
                        value={questionAnswers[(step as number) - 1] || ""}
                        onChange={(e) => {
                          const index = (step as number) - 1;
                          const newValue = e.target.value;
                          handleQuestionAnswerUpdate(index, newValue);
                        }}
                        placeholder="Share your thoughts — the more you say, the smarter your persona gets..."
                        multiline
                        rows={3}
                        fullWidth
                        sx={_fieldSx}
                      />
                    )}
                    {errors[(step as number) - 1] && (
                      <Typography color="error" variant="caption">
                        {errors[(step as number) - 1]}
                      </Typography>
                    )}
                  </>
                )}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: "16px",
                    pt: "16px",
                    borderTop:
                      "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
                  }}
                >
                  {((step as number) > 1 || isEditing) && (
                    <Button
                      variant="outlined"
                      onClick={() => {
                        if ((step as number) > 1) {
                          setStep((step as number) - 1);
                        } else {
                          setStep("form" as "form");
                        }
                      }}
                      sx={_primaryBtnSx}
                    >
                      Back
                    </Button>
                  )}
                  <Button
                    onClick={() => {
                      if (abortControllerRef.current) {
                        abortControllerRef.current.abort();
                      }
                      const initial = formInitialRef?.current;
                      const initialChats = selectedChatsInitialRef?.current;
                      const formDirty =
                        !!initial &&
                        Object.keys(initial).some(
                          (k) => (formData as any)[k] !== initial[k],
                        );
                      const chatsDirty =
                        !!initialChats &&
                        (selectedChats.length !== initialChats.length ||
                          selectedChats.some((c) => !initialChats.includes(c)));
                      const answersDirty = questionAnswers.some(
                        (a) => a.trim().length > 0,
                      );
                      if (formDirty || chatsDirty || answersDirty) {
                        setIsSavePersonaDetails(true);
                      } else {
                        toggleDialog();
                      }
                    }}
                    variant="outlined"
                    sx={_cancelBtnSx}
                  >
                    Cancel
                  </Button>
                  {(step as number) < 10 ? (
                    <Button
                      variant="contained"
                      disabled={isGeneratingBatch || isSmartFilling}
                      onClick={async () => {
                        const currentIdx = (step as number) - 1;
                        if (!questionAnswers[currentIdx]?.trim()) {
                          const errs = [...errors];
                          errs[currentIdx] = "This field is required.";
                          setErrors(errs);
                          return;
                        }
                        if (
                          (step as number) === 5 &&
                          generatedQuestions.length === 5
                        ) {
                          await generateBatchFollowUpQuestions();
                          return;
                        }
                        setStep((step as number) + 1);
                      }}
                      sx={_nextBtnSx}
                    >
                      {(step as number) === 5 && generatedQuestions.length === 5
                        ? "Deeper Questions"
                        : "Next"}
                    </Button>
                  ) : (step as number) === 10 ? (
                    <Button
                      variant="contained"
                      onClick={() => {
                        const currentIdx = (step as number) - 1;
                        if (!questionAnswers[currentIdx]?.trim()) {
                          const errs = [...errors];
                          errs[currentIdx] = "This field is required.";
                          setErrors(errs);
                          return;
                        }
                        setStep(11);
                      }}
                      sx={_nextBtnSx}
                    >
                      Next
                    </Button>
                  ) : null}
                </Box>
              </>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              height: "60vh",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                pr: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.78rem",
                  color: "var(--rectify-text-secondary, #888)",
                  mb: "12px",
                  letterSpacing: "0.01em",
                }}
              >
                Allowed formats: PDF, DOCX, TXT, CSV, XLSX, JSON, PPTX, MD, ODT,
                ODS, ODP
              </Typography>

              <Box
                sx={{
                  border: "2px dashed",
                  borderColor:
                    uploadedDocuments.length +
                      existingDocuments.length +
                      textDocuments.length >=
                    10
                      ? "var(--rectify-error, #d32f2f)"
                      : isDragging
                        ? "var(--rectify-text-link, #4a82e1)"
                        : "var(--rectify-border, rgba(74,130,225,0.3))",
                  borderRadius: "14px",
                  p: "20px",
                  textAlign: "center",
                  mb: 2,
                  cursor: "pointer",
                  backgroundColor: isDragging
                    ? "var(--rectify-hover-bg, rgba(74,130,225,0.04))"
                    : "var(--rectify-hover-bg, rgba(74,130,225,0.01))",
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    borderColor: "var(--rectify-text-link, #4a82e1)",
                    backgroundColor:
                      "var(--rectify-hover-bg, rgba(74,130,225,0.04))",
                  },
                }}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={(e) => {
                  /* Keep your existing onDrop but also allow text drop to be captured.
                   We call your existing onDrop first so existing logic runs, then
                   capture plain text (if any) and add it to textDocuments. */
                  onDrop(e);

                  // capture dropped text (if provided by the browser)
                  try {
                    const dt = e.dataTransfer;
                    if (dt && dt.items) {
                      for (let i = 0; i < dt.items.length; i++) {
                        const item = dt.items[i];
                        if (
                          item.kind === "string" &&
                          item.type === "text/plain"
                        ) {
                          item.getAsString((s) => {
                            const trimmed = (s || "").trim();
                            if (!trimmed) return;
                            // enforce same total-doc limit
                            const totalCount =
                              uploadedDocuments.length +
                              existingDocuments.length +
                              textDocuments.length +
                              1;
                            if (totalCount > 10) {
                              enqueueSnackbar(
                                "Maximum limit of 10 documents reached.",
                                {
                                  variant: "error",
                                  autoHideDuration: 3000,
                                },
                              );
                              return;
                            }
                            setTextDocuments((prev) => [
                              ...prev,
                              {
                                id: `${Date.now()}-${Math.random()}`,
                                content: trimmed,
                              },
                            ]);
                          });
                        }
                      }
                    }
                  } catch (err) {
                    // fail silently — your original onDrop handled files already
                    console.error("text drop capture failed", err);
                  }
                }}
                onClick={() => {
                  // Prevent opening file browser if limit is reached
                  if (
                    uploadedDocuments.length +
                      existingDocuments.length +
                      textDocuments.length <
                    10
                  ) {
                    document.getElementById("document-upload")?.click();
                  } else {
                    enqueueSnackbar("Maximum limit of 10 documents reached.", {
                      variant: "error",
                      autoHideDuration: 3000,
                    });
                  }
                }}
              >
                <input
                  id="document-upload"
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt,.csv,.xlsx,.json,.pptx,.md,.odt,.ods,.odp"
                  style={{ display: "none" }}
                  onChange={handleDocumentUpload}
                  disabled={
                    uploadedDocuments.length +
                      existingDocuments.length +
                      textDocuments.length >=
                    10
                  }
                />

                {/* NEW: text field to type/paste text (user can Add it as a "document") */}
                <TextField
                  placeholder="Paste reference text here — emails, docs, or writing samples that capture your style. Then click 'Add text'."
                  multiline
                  minRows={3}
                  maxRows={6}
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  fullWidth
                  sx={{ mb: "10px", ..._fieldSx }}
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  onFocus={(e: React.FocusEvent) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      const content = (textDraft || "").trim();
                      if (!content) {
                        enqueueSnackbar("Please enter some text first.", {
                          variant: "info",
                          autoHideDuration: 3000,
                        });
                        return;
                      }
                      if (
                        uploadedDocuments.length +
                          existingDocuments.length +
                          textDocuments.length >=
                        10
                      ) {
                        enqueueSnackbar(
                          "Maximum limit of 10 documents reached.",
                          {
                            variant: "error",
                            autoHideDuration: 3000,
                          },
                        );
                        return;
                      }
                      setTextDocuments((prev) => [
                        ...prev,
                        {
                          id: `${Date.now()}-${Math.random()}`,
                          content,
                        },
                      ]);
                      setTextDraft("");
                    }
                  }}
                />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (
                        uploadedDocuments.length +
                          existingDocuments.length +
                          textDocuments.length <
                        10
                      ) {
                        document.getElementById("document-upload")?.click();
                      } else {
                        enqueueSnackbar(
                          "Maximum limit of 10 documents reached.",
                          {
                            variant: "error",
                            autoHideDuration: 3000,
                          },
                        );
                      }
                    }}
                    sx={_primaryBtnSx}
                  >
                    Browse files
                  </Button>

                  <Button
                    size="small"
                    variant="contained"
                    onClick={(e) => {
                      e.stopPropagation();
                      const content = (textDraft || "").trim();
                      if (!content) {
                        enqueueSnackbar("Please enter some text to add.", {
                          variant: "info",
                        });
                        return;
                      }
                      if (
                        uploadedDocuments.length +
                          existingDocuments.length +
                          textDocuments.length >=
                        10
                      ) {
                        enqueueSnackbar(
                          "Maximum limit of 10 documents reached.",
                          {
                            variant: "error",
                            autoHideDuration: 3000,
                          },
                        );
                        return;
                      }
                      const currentExistingSize =
                        getExistingDocumentsSize(existingDocuments);
                      const totalCurrentTextDocsSize =
                        getTextSize(content) +
                        getTextDocumentsTotalSize(textDocuments);
                      const currentNewSize = getCurrentNewFilesSize();
                      const thisTextSize = getTextSize(content);
                      const proposedTotal =
                        currentExistingSize + currentNewSize + thisTextSize;

                      if (
                        totalCurrentTextDocsSize >
                        MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO
                      ) {
                        enqueueSnackbar(
                          `You can add text of ${formatFileSize(
                            MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO,
                          )} in a single go.`,
                          { variant: "error", autoHideDuration: 3000 },
                        );
                        return;
                      }

                      if (proposedTotal > MAX_TOTAL_SIZE) {
                        enqueueSnackbar(
                          `Adding this text would exceed the ${formatFileSize(
                            MAX_TOTAL_SIZE,
                          )} limit (Total).`,
                          { variant: "error", autoHideDuration: 3000 },
                        );
                        return;
                      }
                      setTextDocuments((prev) => [
                        ...prev,
                        {
                          id: `${Date.now()}-${Math.random()}`,
                          content,
                        },
                      ]);
                      setTextDraft("");
                    }}
                    sx={_nextBtnSx}
                  >
                    Add text as document
                  </Button>
                </Box>

                <Typography
                  sx={{
                    fontSize: "0.85rem",
                    color:
                      uploadedDocuments.length +
                        existingDocuments.length +
                        textDocuments.length >=
                      10
                        ? "var(--rectify-error, #d32f2f)"
                        : "var(--rectify-text-secondary, #888)",
                    mt: "4px",
                  }}
                >
                  {uploadedDocuments.length +
                    existingDocuments.length +
                    textDocuments.length >=
                  10
                    ? "Maximum document limit reached"
                    : "Click to browse or drag and drop files here (or paste/type text below)"}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.78rem",
                    color: "var(--rectify-text-secondary, #aaa)",
                    mt: "6px",
                  }}
                >
                  {getCurrentTotalCount()}/10 files •{" "}
                  {formatFileSize(getCurrentTotalSize())} /{" "}
                  {formatFileSize(MAX_TOTAL_SIZE)} (Total)
                </Typography>
              </Box>

              {uploadError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {uploadError}
                </Alert>
              )}

              {(uploadedDocuments.length > 0 ||
                existingDocuments.length > 0 ||
                textDocuments.length > 0) && (
                <Box
                  sx={{
                    mb: 2,
                    pr: 1,
                    pt: 1,
                  }}
                >
                  <Typography variant="subtitle2" mb={1}>
                    Documents:
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(130px, 1fr))",
                      gap: 2,
                    }}
                  >
                    {existingDocuments.map((doc, index) => {
                      const isMarked = pendingDeletedExisting.includes(
                        doc.fileName,
                      );

                      return (
                        <Card
                          key={`existing-${index}`}
                          variant="outlined"
                          sx={{
                            position: "relative",
                            p: 2,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            height: "100%",
                            background: isMarked
                              ? "var(--rectify-hover-bg, rgba(220, 220, 220, 0.6))"
                              : "var(--rectify-bg-secondary, rgba(240, 240, 240, 0.7))",
                            opacity: isMarked ? 0.6 : 1,
                            backdropFilter: "blur(6px)",
                            borderRadius: "12px",
                            border:
                              "1px solid var(--rectify-border, rgba(255, 255, 255, 0.8))",
                            boxShadow:
                              "var(--rectify-shadow, 0 4px 6px rgba(0,0,0,0.05))",
                            transition: "transform 0.2s, box-shadow 0.2s",
                            "&:hover": {
                              transform: isMarked ? "none" : "translateY(-2px)",
                              boxShadow: isMarked
                                ? "none"
                                : "0 6px 12px rgba(0,0,0,0.1)",
                            },
                          }}
                        >
                          {/* If marked, action should be Restore; otherwise, Remove */}
                          <Box
                            sx={{
                              position: "absolute",
                              top: 6,
                              right: 6,
                              zIndex: 2,
                            }}
                          >
                            {!isMarked ? (
                              <CancelIcon
                                sx={{
                                  fontSize: 18,
                                  cursor: "pointer",
                                  color:
                                    "var(--rectify-text-secondary, rgba(0,0,0,0.4))",
                                  "&:hover": {
                                    color: "var(--rectify-error, #d32f2f)",
                                  },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveExistingDocument(index);
                                }}
                              />
                            ) : (
                              <Tooltip title="Restore Document">
                                <RestoreIcon
                                  style={{
                                    cursor: "pointer",
                                    color:
                                      "var(--rectify-text-secondary, rgba(0,0,0,0.6))",
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRestoreExistingDocument(doc.fileName);
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Box>

                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: "8px",
                              background:
                                "var(--rectify-bg-primary, rgba(255, 255, 255, 0.9))",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mb: 1,
                              boxShadow:
                                "var(--rectify-shadow, 0 2px 4px rgba(0,0,0,0.05))",
                            }}
                          >
                            <Typography
                              variant="caption"
                              fontWeight="bold"
                              sx={{
                                color: "var(--rectify-text-secondary, #555)",
                              }}
                            >
                              {getCleanFileLabel(doc.fileName, doc.fileType)}
                            </Typography>
                          </Box>

                          <Tooltip
                            title={truncate(doc.fileName, 80)}
                            arrow
                            placement="top"
                          >
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{
                                width: "100%",
                                fontSize: "0.8rem",
                                fontWeight: 500,
                                mb: 0.5,
                              }}
                            >
                              {doc.fileName}
                            </Typography>
                          </Tooltip>

                          <Typography
                            variant="caption"
                            color="textSecondary"
                            sx={{ fontSize: "0.7rem" }}
                          >
                            {isMarked ? "Marked for deletion" : "Existing"}
                          </Typography>

                          {/* optional: show file size */}
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            sx={{ fontSize: "0.7rem", mt: 0.5 }}
                          >
                            {formatFileSize(doc.size || 0)}
                          </Typography>
                        </Card>
                      );
                    })}

                    {uploadedDocuments.map((doc, index) => (
                      <Card
                        key={`new-${index}`}
                        variant="outlined"
                        sx={{
                          position: "relative",
                          p: 2,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          textAlign: "center",
                          height: "100%",
                          background:
                            "var(--rectify-hover-bg, rgba(227, 242, 253, 0.7))",
                          backdropFilter: "blur(6px)",
                          borderRadius: "12px",
                          border:
                            "1px solid var(--rectify-border, rgba(255, 255, 255, 0.8))",
                          boxShadow:
                            "var(--rectify-shadow, 0 4px 6px rgba(25, 118, 210, 0.1))",
                          transition: "transform 0.2s, box-shadow 0.2s",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow: "0 6px 12px rgba(25, 118, 210, 0.15)",
                            borderColor: "#1976d2",
                          },
                        }}
                      >
                        <CancelIcon
                          sx={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            fontSize: 18,
                            cursor: "pointer",
                            color: "rgba(0,0,0,0.4)",
                            transition: "color 0.2s",
                            zIndex: 2,
                            "&:hover": { color: "error.main" },
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveDocument(index);
                          }}
                        />
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "8px",
                            background:
                              "var(--rectify-bg-primary, rgba(255, 255, 255, 0.9))",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            mb: 1,
                            boxShadow:
                              "var(--rectify-shadow, 0 2px 4px rgba(25, 118, 210, 0.1))",
                          }}
                        >
                          <Typography
                            variant="caption"
                            fontWeight="bold"
                            color="primary"
                          >
                            {getCleanFileLabel(doc.name, doc.type)}
                          </Typography>
                        </Box>

                        <Tooltip
                          title={
                            <Box
                              sx={{
                                maxWidth: 260,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {doc.name}
                            </Box>
                          }
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              width: "100%",
                              fontSize: "0.8rem",
                              fontWeight: 500,
                              mb: 0.5,
                              color: "#0d47a1",
                            }}
                          >
                            {doc.name}
                          </Typography>
                        </Tooltip>

                        <Typography
                          variant="caption"
                          color="textSecondary"
                          sx={{ fontSize: "0.7rem" }}
                        >
                          {formatFileSize(doc.size)}
                        </Typography>
                      </Card>
                    ))}

                    {textDocuments.map((t) => (
                      <Card
                        key={t.id}
                        variant="outlined"
                        sx={{
                          position: "relative",
                          p: 2,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          justifyContent: "center",
                          textAlign: "left",
                          height: "100%",
                          background:
                            "var(--rectify-hover-bg, rgba(255, 249, 230, 0.9))",
                          borderRadius: "12px",
                          border:
                            "1px solid var(--rectify-border, rgba(0,0,0,0.06))",
                        }}
                      >
                        <CancelIcon
                          sx={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            fontSize: 18,
                            cursor: "pointer",
                            color: "rgba(0,0,0,0.4)",
                            transition: "color 0.2s",
                            zIndex: 2,
                            "&:hover": { color: "error.main" },
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setTextDocuments((prev) =>
                              prev.filter((x) => x.id !== t.id),
                            );
                          }}
                        />
                        <Typography
                          variant="caption"
                          fontWeight="bold"
                          sx={{ mb: 0.5 }}
                        >
                          Text
                        </Typography>

                        <Tooltip
                          title={
                            <Box
                              sx={{
                                maxWidth: 300,
                                whiteSpace: "normal",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {truncate(t.content, 100)}
                            </Box>
                          }
                          arrow
                          placement="top"
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              width: "100%",
                              fontSize: "0.8rem",
                              fontWeight: 500,
                              mb: 0.5,
                              whiteSpace: "pre-wrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 4,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            {t.content}
                          </Typography>
                        </Tooltip>

                        <Typography
                          variant="caption"
                          color="textSecondary"
                          sx={{ fontSize: "0.7rem" }}
                        >
                          {formatFileSize(getTextSize(t.content))}
                        </Typography>
                      </Card>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: "16px",
                pt: "16px",
                borderTop: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <Button
                variant="outlined"
                onClick={() => setStep(10)}
                sx={_primaryBtnSx}
              >
                Back
              </Button>
              <Button
                onClick={() => {
                  if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                  }
                  const initial = formInitialRef?.current;
                  const initialChats = selectedChatsInitialRef?.current;
                  const formDirty =
                    !!initial &&
                    Object.keys(initial).some(
                      (k) => (formData as any)[k] !== initial[k],
                    );
                  const chatsDirty =
                    !!initialChats &&
                    (selectedChats.length !== initialChats.length ||
                      selectedChats.some((c) => !initialChats.includes(c)));
                  const answersDirty = questionAnswers.some(
                    (a) => a.trim().length > 0,
                  );
                  if (formDirty || chatsDirty || answersDirty) {
                    setIsSavePersonaDetails(true);
                  } else {
                    toggleDialog();
                  }
                }}
                variant="outlined"
                sx={_cancelBtnSx}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                disabled={isUploadingDocs}
                onClick={() => {
                  if (!isCreatedPersona) {
                    handleFinalSubmit();
                  } else {
                    handleFinalSubmit(true);
                  }
                }}
                sx={_nextBtnSx}
              >
                {isEditing
                  ? isUploadingDocs
                    ? "Updating..."
                    : "Update Persona"
                  : isUploadingDocs
                    ? "Creating..."
                    : "Create persona"}
              </Button>
            </Box>
          </Box>
        )}
      </Box>
    </Dialog>
  );
}

export default CreatePersonaDialog;
