import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { Box, Typography } from "@mui/material";
import Skeleton from "@mui/material/Skeleton";
import { apihandlerForPersonas } from "../../../../src/utils/ApiHandler";
import { useSnackbar } from "notistack";
import { images } from "../assets/assets";
import { connectToSocket5555 } from "../singleTonSocket";
import { notification } from "../../../../src/services/Notification/Notification";
import TrainingQueue from "./trainingQueue";
import { getActiveTrainings, ActiveTraining } from "./trainingApi";
import CreatePersonaDialog from "./createPersonaDialog";
import { MemoPersonaCard } from "./personaCard";
import PersonasHeader from "./personasHeader";
import PersonaVersionDialog from "./PersonaVersionDialog";
import {
  AbortOrSaveConfirmDialog,
  ConfirmDeleteOrTrainDialog,
  PersonaLimitDialog,
  LabelLimitDialog,
} from "./personaDialogs";
import { useSettingsTabs } from "../hooks/useSettingsTabs";
import { useGlobalState } from "../../../../src/contexts/GlobalStateContext";
export interface FormErrors {
  name?: string;
  label?: string;
  role?: string;
  tone?: string;
  communicationStyle?: string;
  description?: string;
  image?: string;
  labelCount?: string;
}

export type Persona = {
  personaId: string;
  name: string;
  label: string;
  description: string;
  category?: string;
  role?: string;
  traits: string;
  personaImage?: string;
  expertise: string;
  communicationStyle: string;
  tone: string;
  percentageTrained: number;
  isActive?: boolean;
  isDefault?: boolean;
  personalityAnswers: string[];
  personalityQuestions?: Array<{
    question: string;
    options: string[];
  }>;
  isTraining: boolean;
  isQueued: boolean;
  documentsContent?: Array<{
    fileName: string;
    fileType: string;
    uploadedAt: Date;
  }>;
  lastTrainedAt?: string | Date;
};
interface UserPersonaProps {
  currentUserDetails: any;
  setTab: (tabIndex: number) => void;
  getTabIndex: (
    tab: keyof ReturnType<typeof useSettingsTabs>["TAB_INDEX"],
  ) => number;
}
export interface TextDocument {
  id: string;
  content: string;
}

export interface TrainingDelta {
  totalMessages?: number;
  selectedDocs?: number;
  quizAnswers?: number;
  positiveFeedbacks?: number;
  [key: string]: any;
}

export type TrainingProgressData = {
  personaId: string;
  status: string;
  percentage: number;
  step?: number;
  message?: string;
  step_label?: string; // Human-readable current step text (e.g. "⚙️ Preparing...")
  trainingMode?: "warm_start" | "cold_start" | null;
  previousVersion?: string;
  startedAt: number;
  error?: string;
  etaSeconds?: number | null;
  targetVersion?: string;
  trainingDelta?: TrainingDelta | null;
  jobId?: string;
};

export interface ExistingDocument {
  fileName: string;
  fileType: string;
  size?: number;
}
export interface UploadedDocument {
  file: File;
  name: string;
  size: number;
  type: string;
}

let trainingSocket: any = null;
// ── Pending preparation task type + helpers (outside component for perf) ──
const PREP_TASK_KEY = "rectify_pendingPrepTask";
const PREP_TASKS_KEY = "rectify_pendingPrepTasks"; // Map version
type PendingPrepTask = {
  taskId: string;
  label: string;
  personaId?: string; // NEW: for Map keying
  personaName: string;
  startedAt: string;
  formDataSnapshot: any;
  selectedChatsSnapshot: string[];
  completedResult?: any; // Populated when background polling completes
  failed?: boolean; // Marked true when task has errored — stops polling
  lastProgress?: number; // Last known progress % from background polling
  lastStage?: string; // Last known stage text from background polling
  lastQualityPercent?: number; // Last known quality % from background polling (0–100)
  prepStage?: "foundation" | "deep_dive"; // Which stage of creation
  // Stage 2 resume data — needed to restore questions on re-open
  questionsSnapshot?: any[];
  answersSnapshot?: string[];
  personalityQuestionsSnapshot?: string[];
};

type PrepTasksMap = Record<string, PendingPrepTask>;

/** Read all prep tasks from localStorage (Map version) */
const readPrepTasks = (): PrepTasksMap => {
  try {
    const raw = localStorage.getItem(PREP_TASKS_KEY);
    if (raw) return JSON.parse(raw);
    // Migrate from legacy single-task format
    const legacy = localStorage.getItem(PREP_TASK_KEY);
    if (legacy) {
      const task = JSON.parse(legacy) as PendingPrepTask;
      const key = task.personaId || task.label || task.taskId;
      localStorage.removeItem(PREP_TASK_KEY);
      const map = { [key]: task };
      localStorage.setItem(PREP_TASKS_KEY, JSON.stringify(map));
      return map;
    }
    return {};
  } catch (_e) {
    return {};
  }
};

/** Legacy compat — read first active task */
const readPrepTask = (): PendingPrepTask | null => {
  const map = readPrepTasks();
  const entries = Object.values(map);
  return entries.length > 0 ? entries[0] : null;
};

function UserPersona(props: UserPersonaProps) {
  // Initialize socket connection once, passing userId so register_user
  // is automatically re-emitted on every connect/reconnect.
  if (!trainingSocket) {
    trainingSocket = connectToSocket5555(props.currentUserDetails.phoenixUserId);
  }
  const CURRENTLY_TRAING_SERVICE_ACTIVE = false;
  const { selectedAIModel } = useGlobalState();
  const { enqueueSnackbar } = useSnackbar();
  const inputRef = useRef<HTMLInputElement>(null);
  const aimodal = selectedAIModel || "";
  const apiCallIdRef = useRef<number>(-1);
  // Remember original existing documents so we can restore on cancel/back
  const originalExistingDocsRef = useRef<ExistingDocument[] | null>(null);
  // Snapshots of formData + selectedChats when the dialog was opened — used for dirty detection.
  // null = dialog not yet fully initialised (treat as NOT dirty, not as dirty).
  const formInitialRef = useRef<Record<string, string> | null>(null);
  const selectedChatsInitialRef = useRef<string[] | null>(null);
  // Exposed by the dialog — lets onResumePrep trigger a fresh deep-dive
  // without the dialog needing to detect the "failed" state itself.
  // Incrementing this counter tells the dialog to call generateBatchFollowUpQuestions
  // AFTER the render where all Q&A state has been restored — avoids stale-closure races.
  const [deepDiveRetryTrigger, setDeepDiveRetryTrigger] = useState(0);

  // --- STATE ---
  const [personaShowDialog, setPersonaShowDialog] = useState(false);
  const [inProgressTrainingId, setInProgressTrainingId] = useState<
    string | null
  >(null);
  const [step, setStep] = useState<"form" | number>("form");
  const [formData, setFormData] = useState({
    personaId: "",
    name: "",
    label: "",
    role: "",
    tone: "",
    description: "",
    personaImage: "",
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [questionAnswers, setQuestionAnswers] = useState<string[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [personaUpdate, setPersonaUpdate] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [personalityQuestions, setPersonalityQuestions] = useState<string[]>(
    [],
  );
  const [isPersonaLimitReached, setIsPersonaLimitReached] = useState(false);
  const [isPersonaTraing, setIsPersonaTraining] = useState<Persona | null>(
    null,
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [allSelectedChats, setAllSelectedchats] = useState<
    Array<{
      labelName: string;
      chatIds: string[];
      displayName: string;
      spaceType?: string;
      groupMemberNames?: string;
    }>
  >([]);
  const [trainButtonText, setTrainButtonText] =
    useState<string>("confirm training");
  const [loader, setLoader] = useState(false);
  const [labelChatCounts, setLabelChatCounts] = useState<
    Record<string, number>
  >({});
  const [labelLimitError, setLabelLimitError] = useState<string | null>(null);
  const [availableChats, setAvailableChats] = useState<
    Array<{
      chatId: string;
      displayName: string;
      type: string;
      spaceType: string;
      groupMemberNames?: string;
    }>
  >([]);
  const [allUnSelectedChats, setAllUnSelectedchats] = useState<
    Array<{
      labelName: string;
      chatIds: string[];
      type: string[];
      displayName: string;
    }>
  >([]);
  const [selectedChats, setSelectedChats] = useState<string[]>([]);
  const [availableTones, setAvailableTones] = useState<string[]>([]);
  const [availableRoles, setAvailableRoles] = useState<string[]>([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingTones, setLoadingTones] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [loadingDesc, setLoadingDesc] = useState(false);
  const [isCreatedPersona, setIsCreatedPersona] = useState(false);
  const [IsSavePersonaDetails, setIsSavePersonaDetails] = useState(false);
  const [abortConfirmOpen, setAbortConfirmOpen] = useState<boolean>(false);
  const [abortTargetPersonaId, setAbortTargetPersonaId] = useState<
    string | null
  >(null);

  const [aborting, setAborting] = useState<boolean>(false);
  const [errorMess, setErrorMess] = useState<string>("");
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isStoringMessages, setIsStoringMessages] = useState(false);
  const [personalAiOptionOrder, setPersonalAiOptionOrder] = useState<
    ("tone" | "role")[]
  >([]);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<
    Array<{
      question: string;
      options: string[];
    }>
  >([]);
  const [isFetchingFollowUp, setIsFetchingFollowUp] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<
    UploadedDocument[]
  >([]);
  const [uploadError, setUploadError] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [existingDocuments, setExistingDocuments] = useState<
    ExistingDocument[]
  >([]);
  // new state (do not modify your existing handlers)
  const [textDocuments, setTextDocuments] = useState<TextDocument[]>([]);
  const [isFinalTrainIngStart, setIsFinalTrainIngStart] = useState(false);
  const [isFinalAbortStart, setIsFinalAbortStart] = useState(false);

  // ── Versioning state ──
  const [versionDialogPersona, setVersionDialogPersona] =
    useState<Persona | null>(null);
  const [personaVersionLabels, setPersonaVersionLabels] = useState<
    Record<string, string>
  >({});

  // ── Rich training progress state (from socket events) ──
  // Persist to localStorage so it survives tab switches
  const [trainingProgress, _setTrainingProgress] = useState<
    Record<string, TrainingProgressData>
  >(() => {
    try {
      const stored = localStorage.getItem("training_progress");
      if (stored) {
        const parsed = JSON.parse(stored);
        // Clean out terminal states older than 10s
        const now = Date.now();
        const cleaned: Record<string, TrainingProgressData> = {};
        for (const [k, v] of Object.entries(parsed) as [
          string,
          TrainingProgressData,
        ][]) {
          const isTerminal = [
            "training_completed",
            "training_done",
            "training_failed",
            "failed",
            "training_aborted",
          ].includes(v.status);
          if (!isTerminal || now - v.startedAt < 10000) {
            cleaned[k] = v;
          }
        }
        return cleaned;
      }
    } catch (_e) {
      /* ignore */
    }
    return {};
  });
  const setTrainingProgress = useCallback(
    (updater: React.SetStateAction<Record<string, TrainingProgressData>>) => {
      _setTrainingProgress((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        try {
          localStorage.setItem("training_progress", JSON.stringify(next));
        } catch (_e) {
          /* ignore */
        }
        return next;
      });
    },
    [],
  );
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({}); // personaId → hoursRemaining

  // ── Background preparation tasks (persisted to localStorage) ──
  const [prepTasksMap, _setPrepTasksMap] = useState<PrepTasksMap>(() =>
    readPrepTasks(),
  );
  // Legacy compat: keep pendingPrepTask as the "active" task for the open dialog
  const [pendingPrepTask, _setPendingPrepTask] =
    useState<PendingPrepTask | null>(() => readPrepTask());
  const bgPollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /** Set a prep task by persona key (multi-task write) */
  const setPrepTask = useCallback(
    (key: string, task: PendingPrepTask | null) => {
      _setPrepTasksMap((prev) => {
        const next = { ...prev };
        if (task) {
          next[key] = task;
        } else {
          delete next[key];
        }
        localStorage.setItem(PREP_TASKS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  /** Remove a prep task by key */
  const removePrepTask = useCallback((key: string) => {
    _setPrepTasksMap((prev) => {
      const next = { ...prev };
      delete next[key];
      localStorage.setItem(PREP_TASKS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Legacy single-task setter — ONLY for dialog resume compat.
   *  Does NOT remove old tasks from the map (multi-task safe). */
  const setPendingPrepTask = useCallback(
    (task: PendingPrepTask | null) => {
      _setPendingPrepTask(task);
      // Sync to the map (add only — never remove here, multi-task safe)
      if (task) {
        const key = task.personaId || task.label || task.taskId;
        setPrepTask(key, task);
      }
    },
    [setPrepTask],
  );

  // Keep a ref to the latest pendingPrepTask so the interval can read it without being a dependency
  const pendingPrepTaskRef = useRef(pendingPrepTask);
  pendingPrepTaskRef.current = pendingPrepTask;

  // Keep a ref to the latest prepTasksMap so the interval reads fresh data
  const prepTasksMapRef = useRef(prepTasksMap);
  prepTasksMapRef.current = prepTasksMap;

  // BUG FIX 2: Keep fresh ref to trainingProgress so getAllPersonas (useCallback [])
  // can read the CURRENT progress map instead of the stale initial value.
  const trainingProgressRef = useRef(trainingProgress);
  trainingProgressRef.current = trainingProgress;

  // Polling ref for Training Queue tab auto-refresh
  const queuePollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Fallback poller for warm-up readiness — used when Colab→Node HTTP callback fails
  const warmUpPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Fallback poller for post-training merge completion — used when merge_complete socket is missed
  const mergePollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Multi-task background polling ──
  // Polls ALL active (non-completed) tasks in prepTasksMap when dialog is closed.
  // Each task is polled independently so multiple personas can prepare simultaneously.
  const activePrepCount = useMemo(() => {
    return Object.values(prepTasksMap).filter(
      (t) => t && t.taskId && !t.completedResult && !t.failed,
    ).length;
  }, [prepTasksMap]);

  useEffect(() => {
    // Only run background polling when dialog is closed and there are active tasks
    if (personaShowDialog || activePrepCount === 0) {
      if (bgPollingRef.current) {
        clearInterval(bgPollingRef.current);
        bgPollingRef.current = null;
      }
      return;
    }

    bgPollingRef.current = setInterval(async () => {
      const currentMap = prepTasksMapRef.current;
      const activeTasks = Object.entries(currentMap).filter(
        ([, t]) => t && t.taskId && !t.completedResult && !t.failed,
      );

      if (activeTasks.length === 0) {
        if (bgPollingRef.current) {
          clearInterval(bgPollingRef.current);
          bgPollingRef.current = null;
        }
        return;
      }

      // Poll each active task independently
      for (const [key, task] of activeTasks) {
        // Guard: corrupt entry with no taskId would produce a 404 on
        // /preparation-status/ (empty URL segment). Remove and skip it.
        if (!task.taskId) {
          removePrepTask(key);
          continue;
        }
        try {
          const res = await apihandlerForPersonas("GET", {
            request: "getPreparationStatus",
            taskId: task.taskId,
          });
          const { status, progress, stage, result, error, qualityPercent } =
            res.data;
          const newProgress = progress || 0;
          const newStage = stage || "Processing...";

          if (status === "complete") {
            const completedTask = {
              ...task,
              completedResult: result,
              lastProgress: 100,
              lastStage: "Ready!",
              ...(qualityPercent != null && {
                lastQualityPercent: qualityPercent,
              }),
            };
            setPrepTask(key, completedTask);

            // If this was the "active" pending task, update it too
            if (pendingPrepTaskRef.current?.taskId === task.taskId) {
              _setPendingPrepTask(completedTask);
            }

            enqueueSnackbar(
              task.prepStage === "deep_dive"
                ? `✅ Deep-dive questions for "${task.personaName}" are ready! Click to continue.`
                : `✅ "${task.personaName}" is ready! Click to continue.`,
              { variant: "success", autoHideDuration: 5000 },
            );
          } else if (status === "error") {
            // Mark as failed in the map (keep entry so card shows retry)
            setPrepTask(key, {
              ...task,
              lastStage: `Failed: ${error || "Unknown error"}`,
              lastProgress: newProgress,
              failed: true,
            });

            enqueueSnackbar(
              `Persona preparation failed for "${task.personaName}": ${error || "Unknown error"}.`,
              { variant: "error", autoHideDuration: 6000 },
            );
          } else {
            // In-progress update — carry qualityPercent forward if we just received it
            setPrepTask(key, {
              ...task,
              lastProgress: newProgress,
              lastStage: newStage,
              ...(qualityPercent != null && {
                lastQualityPercent: qualityPercent,
              }),
            });
          }
        } catch (err: any) {
          if (err.response?.status === 404 || err.status === 404) {
            // Task expired — remove from map
            removePrepTask(key);

            enqueueSnackbar(
              `Preparation task for "${task.personaName}" expired. Please try again.`,
              { variant: "warning", autoHideDuration: 5000 },
            );
          }
          // For other errors, keep polling — they might be transient
        }
      }
    }, 5000);

    return () => {
      if (bgPollingRef.current) {
        clearInterval(bgPollingRef.current);
        bgPollingRef.current = null;
      }
    };
  }, [
    personaShowDialog,
    activePrepCount,
    setPrepTask,
    removePrepTask,
    enqueueSnackbar,
  ]);

  const handleDismissDuringPrep = (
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
  ) => {
    const formattedLabel = label.toLowerCase().replace(/\s+/g, "-");
    const task: PendingPrepTask = {
      taskId,
      label: formattedLabel,
      personaId: formData.personaId || undefined,
      personaName: formData.name,
      startedAt: new Date().toISOString(),
      formDataSnapshot: { ...formData },
      selectedChatsSnapshot: [...selectedChats],
      prepStage: extra?.prepStage || "foundation",
      questionsSnapshot: extra?.questionsSnapshot,
      answersSnapshot: extra?.answersSnapshot,
      personalityQuestionsSnapshot: extra?.personalityQuestionsSnapshot,
      lastProgress: extra?.lastProgress || 0,
      lastStage: extra?.lastStage || "Preparing...",
    };
    // Add to multi-task map directly (won't overwrite other tasks)
    const key = formData.personaId || formattedLabel;
    // Carry forward lastQualityPercent from the existing map entry so the
    // card quality badge doesn't disappear while the task continues in background.
    const existingEntry = prepTasksMapRef.current[key];
    if (existingEntry?.lastQualityPercent != null) {
      task.lastQualityPercent = existingEntry.lastQualityPercent;
    }
    setPrepTask(key, task);
    // Also set as the latest pending task for resume functionality
    _setPendingPrepTask(task);
    // Close dialog FIRST so the form doesn't flash while isStoringMessages resets
    setPersonaShowDialog(false);
    // Delay resetting isStoringMessages so the dialog fully unmounts before the
    // loading overlay disappears (prevents a 1-frame flash of the form)
    setTimeout(() => setIsStoringMessages(false), 300);
  };

  const [lastFetchParams, setLastFetchParams] = useState<{
    personaId: string;
    name: string;
    label: string;
    chats: string[];
  } | null>(null);

  // files the user removed in the UI but which will be deleted only when submitting
  const [pendingDeletedExisting, setPendingDeletedExisting] = useState<
    string[]
  >([]);
  const [trainings, setTrainings] = useState<ActiveTraining[]>([]);
  const [value, setValue] = useState<number>(0);
  // on mount / when persona loads, capture original set (call this when you set existingDocuments initially)
  useEffect(() => {
    // only set once when component mounts or when persona data loads
    if (originalExistingDocsRef.current === null) {
      originalExistingDocsRef.current = existingDocuments.slice();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingDocuments]);

  // --- type guards ---
  const isFile = (v: unknown): v is File => v instanceof File;
  const setTrainingsFunc = (activeList: ActiveTraining[]) => {
    setTrainings(activeList);

    // Cross-reference with current personas to fix out-of-sync DB states
    // A persona is only truly training if there is a job in active/waiting/queued state
    setPersonas((prevPersonas) => {
      let changed = false;
      const nextPersonas = prevPersonas.map((p) => {
        if (!p.isTraining && !p.isQueued) return p;

        // Find if this persona has any pending BullMQ job
        const hasActiveJob = activeList.some(
          (t) =>
            t.data.personaId === p.personaId &&
            (t.state === "active" ||
              t.state === "waiting" ||
              t.state === "queued"),
        );

        if (!hasActiveJob) {
          changed = true;
          return {
            ...p,
            isTraining: false,
            isQueued: false,
            percentageTrained: 100,
          };
        }
        return p;
      });
      return changed ? nextPersonas : prevPersonas;
    });

    // Also clear any stale phantom trainingProgress that got seeded
    setTrainingProgress((prevProgress) => {
      let changed = false;
      const nextProgress = { ...prevProgress };

      for (const [pId, entry] of Object.entries(nextProgress)) {
        if (
          entry.status === "training" ||
          entry.status === "started" ||
          entry.status === "processing_data"
        ) {
          const hasActiveJob = activeList.some(
            (t) =>
              t.data.personaId === pId &&
              (t.state === "active" ||
                t.state === "waiting" ||
                t.state === "queued"),
          );
          if (!hasActiveJob) {
            changed = true;
            delete nextProgress[pId];
          }
        }
      }
      return changed ? nextProgress : prevProgress;
    });
  };
  const isUploadedDocument = (v: unknown): v is UploadedDocument =>
    !!v &&
    typeof v === "object" &&
    "file" in (v as object) &&
    (v as any).file instanceof File;

  // bytes cap (25 MB)
  const MAX_TOTAL_SIZE = 25 * 1024 * 1024;
  const MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO = 80 * 1024;
  const MAX_FILES = 10;

  // Exclude files that are pending deletion (pendingDeletedExisting is a state array of fileName strings)
  const getExistingDocumentsSize = (
    existing: ExistingDocument[] = [],
  ): number =>
    (existing || [])
      .filter((d) => !pendingDeletedExisting.includes(d.fileName))
      .reduce((sum, d) => sum + (d.size || 0), 0);

  // --- getFilesSize (safe, narrow first) ---
  const getFilesSize = (
    files: File[] | FileList | UploadedDocument[] | null | undefined,
  ): number => {
    if (!files) return 0;

    // FileList branch (from input.files)
    if (typeof (files as FileList).item === "function") {
      return Array.from(files as FileList).reduce(
        (sum, f) => sum + (f.size || 0),
        0,
      );
    }

    // Array branch: could be File[] or UploadedDocument[]
    if (Array.isArray(files)) {
      return (files as Array<File | UploadedDocument>).reduce((sum, f) => {
        if (isFile(f)) return sum + (f.size || 0);
        if (isUploadedDocument(f)) return sum + ((f.file && f.file.size) || 0);
        return sum;
      }, 0);
    }

    // fallback
    return 0;
  };

  // Calculate size of a text document (bytes)
  const getTextSize = (content: string): number => {
    try {
      return new Blob([content]).size; // accurate bytes for UTF-8 content
    } catch {
      return content ? content.length : 0; // fallback approximation
    }
  };

  // Total size of all text docs
  const getTextDocumentsTotalSize = (texts: TextDocument[] = []): number =>
    (texts || []).reduce((sum, t) => sum + getTextSize(t.content), 0);

  // Combined total count (existing excluding pending deletes + uploaded files + text docs)
  const getCurrentTotalCount = (): number =>
    existingDocuments.filter(
      (d) => !pendingDeletedExisting.includes(d.fileName),
    ).length +
    uploadedDocuments.length +
    textDocuments.length;

  const handleCancelAbort = () => {
    setAbortConfirmOpen(false);
    setAbortTargetPersonaId(null);
  };
  const handleConfirmAbort = async () => {
    setAborting(true);
    if (!isFinalAbortStart) {
      setIsFinalAbortStart(true);
    }
    if (!abortTargetPersonaId) {
      handleCancelAbort();
      return;
    }
    try {
      await apihandlerForPersonas("POST", {
        request: "abortTraining",
        personaId: abortTargetPersonaId,
        userId: props.currentUserDetails.phoenixUserId,
        jobId: trainings.find((t) => t.data.personaId === abortTargetPersonaId)
          ?.id,
      }).then(async () => {
        setInProgressTrainingId(null);
        setTimeout(async () => {
          await getAllPersonas();
        }, 5000);
      });
    } catch (err) {
      console.error("Error aborting training:", err);
      enqueueSnackbar(`Failed to abort training. Please try again.`, {
        variant: "error",
        autoHideDuration: 3000,
      });
    } finally {
      handleCancelAbort();
      setAborting(false);
      setIsFinalAbortStart(false);
    }
  };
  useEffect(() => {
    const onTrainingProgress = (progress: any) => {
      const personaId = progress.personaId;
      if (!personaId) return;
      const status = progress.status || "training";
      const percentage = progress.percentage ?? 0;
      const personaName =
        personas.find((p) => p.personaId === personaId)?.name || "Persona";

      // Debug: log every socket event for end-to-end tracing
      console.info(
        `[FE-SOCKET] training_progress received: personaId=${personaId} status=${status} pct=${percentage}%`,
        progress.message ? `| msg="${progress.message}"` : "",
      );

      // ── Unified percentage mapping ──────────────────────────────────────────
      // Training phases:  data-prep 2-20% | startup 22% | LoRA 22-88% | convert 89%+
      // Warm-up phases:   merging 30%   | loading 70% | ready 100%
      //                   (with vLLM these arrive near-instantly)
      const mapColabPct = (st: string, pct: number): number => {
        switch (st) {
          // ── Data-prep phase (FE-driven, Colab not yet started) ──
          case "processing_data":
          case "processing_injected_data":
            return Math.max(2, Math.min(pct || 2, 20));

          // ── Colab startup (always advance to at least 22%) ──
          case "started":
          case "warm_start":
          case "cold_start":
            return 22;

          // ── LoRA training steps ──
          case "training":
            return 22 + Math.round((pct / 100) * 66); // 22→88

          // ── Adapter save / finalization ──
          case "converting_to_gguf":
          case "adapter_saved":
            return 89;

          // ── Training terminal states ──
          case "training_completed":
          case "training_done":
          case "training_skipped":
            return 100;
          case "training_failed":
          case "failed":
          case "training_aborted":
            return pct || 0; // preserve wherever it stopped, no reset

          // ── Pool warm-up phases (use socket pct directly) ──
          case "merging":
            return pct || 5;
          case "loading":
            return pct || 60;
          case "ready":
            return 100;
          case "merge_failed":
            return pct || 0;

          default:
            return pct || 0;
        }
      };
      const mappedPct = mapColabPct(status, percentage);
      // Read prev percentage from ref (outside setState) for monotonic guard
      const prevEntry = trainingProgressRef.current[personaId];
      const prevPct = prevEntry?.percentage ?? 0;
      // Only advance — never go back (monotonic for ALL status types)
      const finalPct = Math.max(mappedPct, prevPct);

      // Terminal states: cleanup and notify
      const WARM_UP_TERMINAL = ["ready", "merge_failed"];
      const isTerminal = [
        "training_completed",
        "training_failed",
        "training_aborted",
        "training_skipped",
        "failed",
        "training_done",
        ...WARM_UP_TERMINAL,
      ].includes(status);

      // Pool warm-up statuses: show progress on the card without polluting trainings state
      // post_training_merge: keeps card in training view after training_completed (merge happening)
      const isWarmUpStatus = [
        "merging",
        "loading",
        "ready",
        "merge_failed",
        "post_training_merge",
      ].includes(status);

      // merge_complete: post-training merge finished — clear training state, show Activate button
      if (status === "merge_complete") {
        console.info(
          `[FE-SOCKET] merge_complete: post-training merge done for ${personaId}`,
        );
        // Stop the fallback merge poll (socket delivered first)
        if (mergePollRef.current) {
          clearInterval(mergePollRef.current);
          mergePollRef.current = null;
        }
        setInProgressTrainingId(null);
        setPersonas((prev) =>
          prev.map((p) =>
            p.personaId === personaId
              ? {
                  ...p,
                  isTraining: false,
                  isQueued: false,
                  isActive: false,
                  percentageTrained: 100,
                }
              : p,
          ),
        );
        setTrainingProgress((prev) => {
          const n = { ...prev };
          delete n[personaId];
          return n;
        });
        enqueueSnackbar(`✅ ${personaName} is ready to activate!`, {
          variant: "success",
          autoHideDuration: 5000,
        });
        getAllPersonas();
        return;
      }

      if (isTerminal) {
        setInProgressTrainingId(null);

        // For warm-up terminal states (ready / merge_failed), only update persona card
        // and show a snackbar — don't touch isTraining (it was set by our warm-up path).
        if (WARM_UP_TERMINAL.includes(status)) {
          // Always clear the fallback poll first (interval + pending delay timer)
          if ((warmUpPollRef as any)._delayTimer) {
            clearTimeout((warmUpPollRef as any)._delayTimer);
          }
          if (warmUpPollRef.current) {
            clearInterval(warmUpPollRef.current);
            warmUpPollRef.current = null;
          }
          // ready: immediately set isActive:true so card goes green without waiting for getAllPersonas() round-trip
          if (status === "ready") {
            setPersonas((prev) =>
              prev.map((p) =>
                p.personaId === personaId
                  ? { ...p, isTraining: false, isQueued: false, isActive: true }
                  : p,
              ),
            );
            enqueueSnackbar(
              `✅ ${personaName} is ready! Your next chat will be instant.`,
              { variant: "success", autoHideDuration: 5000 },
            );
            getAllPersonas();
          } else {
            setPersonas((prev) =>
              prev.map((p) =>
                p.personaId === personaId
                  ? { ...p, isTraining: false, isQueued: false }
                  : p,
              ),
            );
            enqueueSnackbar(
              progress.message ||
                `⚠️ Persona setup for "${personaName}" failed. Check logs.`,
              { variant: "error", autoHideDuration: 6000 },
            );
          }
          // On 'ready': immediately clear tp so card transitions straight to Deactivate button.
          // On 'merge_failed': show the error state briefly (6s) so user can see the message.
          if (status === "ready") {
            setTrainingProgress((prev) => {
              const n = { ...prev };
              delete n[personaId];
              return n;
            });
          } else {
            setTrainingProgress((prev) => ({
              ...prev,
              [personaId]: {
                ...(prev[personaId] || { personaId, startedAt: Date.now() }),
                status,
                percentage: prev[personaId]?.percentage ?? 0,
                message: progress.message,
              },
            }));
            setTimeout(() => {
              setTrainingProgress((prev) => {
                const n = { ...prev };
                delete n[personaId];
                return n;
              });
            }, 6000);
          }
          return;
        }

        // Regular training terminal states below:
        // Update persona object — ALWAYS deactivate on training complete so
        // user must manually re-activate after the merge finishes.
        const isSuccess =
          status === "training_completed" || status === "training_done";
        setPersonas((prev) =>
          prev.map((p) =>
            p.personaId === personaId
              ? {
                  ...p,
                  isTraining: false,
                  isQueued: false,
                  isActive: isSuccess ? false : p.isActive, // deactivate on success
                  percentageTrained: isSuccess ? 100 : p.percentageTrained,
                }
              : p,
          ),
        );

        // Handle training_skipped: data unchanged, no actual training happened.
        // Show a friendly message and clear the card — no post_training_merge needed.
        if (status === "training_skipped") {
          setPersonas((prev) =>
            prev.map((p) =>
              p.personaId === personaId
                ? { ...p, isTraining: false, isQueued: false }
                : p,
            ),
          );
          enqueueSnackbar(
            progress.message || `"${personaName}" is already up to date — no training needed.`,
            { variant: "info", autoHideDuration: 5000 },
          );
          setTrainingProgress((prev) => ({
            ...prev,
            [personaId]: {
              ...(prev[personaId] || { personaId, startedAt: Date.now() }),
              status: "training_skipped",
              percentage: 100,
              message: progress.message || "Already up to date ✅",
            },
          }));
          setTimeout(() => {
            setTrainingProgress((prev) => {
              const n = { ...prev };
              delete n[personaId];
              return n;
            });
          }, 4000);
          return;
        }

        if (status === "training_completed" || status === "training_done") {
          // ── Post-training finalization ─────────────────────────────────────
          // Training is done. The vLLM inference server reloads its engine to
          // pick up the new adapter. We keep the card in "training" view
          // showing "Finalizing model..." until engine reload completes.
          // ─────────────────────────────────────────────────────────────────
          console.info(
            `[FE] training_completed → transitioning to post_training_merge for ${personaId}`,
          );
          enqueueSnackbar(
            `"${personaName}" trained! Finalizing, please wait...`,
            { variant: "info", autoHideDuration: 6000 },
          );
          refreshVersionLabel(personaId);
          // Set to post_training_merge — card stays in training view, Activate blocked
          setPersonas((prev) =>
            prev.map((p) =>
              p.personaId === personaId
                ? { ...p, isTraining: true, isQueued: false, isActive: false }
                : p,
            ),
          );
          setTrainingProgress((prev) => ({
            ...prev,
            [personaId]: {
              personaId,
              startedAt: Date.now(),
              status: "post_training_merge",
              percentage: 92,
              message: "Finalizing model... ⚙️",
            },
          }));

          // ── Fallback polling for merge completion ────────────────────────
          // Socket merge_complete might be missed if socket reconnects during
          // engine reload. Poll pool-status every 15s; when is_merged=true
          // we clear the state ourselves (same effect as receiving merge_complete).
          if (mergePollRef.current) clearInterval(mergePollRef.current);
          mergePollRef.current = setInterval(async () => { // poll every 15s
            try {
              const current = trainingProgressRef.current[personaId];
              if (current?.status !== "post_training_merge") {
                clearInterval(mergePollRef.current!);
                mergePollRef.current = null;
                return;
              }
              const res = await apihandlerForPersonas("GET", {
                request: "poolStatus",
                personaId,
                userId: props.currentUserDetails.phoenixUserId,
              });
              const isMerged = (res as any)?.is_merged === true;
              console.info(
                `[FE-MERGE-POLL] personaId=${personaId} is_merged=${isMerged}`,
              );
              if (isMerged) {
                clearInterval(mergePollRef.current!);
                mergePollRef.current = null;
                setTrainingProgress((prev) => {
                  const n = { ...prev };
                  delete n[personaId];
                  return n;
                });
                setPersonas((prev) =>
                  prev.map((p) =>
                    p.personaId === personaId
                      ? {
                          ...p,
                          isTraining: false,
                          isActive: false,
                          percentageTrained: 100,
                        }
                      : p,
                  ),
                );
                enqueueSnackbar(
                  `✅ "${personaName}" is ready to activate!`,
                  { variant: "success", autoHideDuration: 5000 },
                );
                getAllPersonas();
              }
            } catch {
              /* poll silently */
            }
          }, 15000); // check every 15s

          // Safety timeout: 1 min max (vLLM engine reload is fast)
          const safetyMs = 1 * 60 * 1000;
          setTimeout(() => {
            if (mergePollRef.current) {
              clearInterval(mergePollRef.current);
              mergePollRef.current = null;
            }
            setTrainingProgress((prev) => {
              const entry = prev[personaId];
              // Only clear if still stuck in post_training_merge
              if (entry?.status !== "post_training_merge") return prev;
              const next = { ...prev };
              delete next[personaId];
              return next;
            });
            setPersonas((prev) =>
              prev.map((p) =>
                p.personaId === personaId && p.isTraining
                  ? { ...p, isTraining: false }
                  : p,
              ),
            );
            getAllPersonas();
          }, safetyMs);
          return; // ← do NOT fall through to the old "show Activate" handler
        }

        if (status === "training_aborted") {
          enqueueSnackbar(`Training for "${personaName}" was cancelled.`, {
            variant: "warning",
            autoHideDuration: 4000,
          });
        } else {
          // training_failed or failed
          enqueueSnackbar(
            progress.message ||
              `Training for "${personaName}" failed. Please retry.`,
            { variant: "error", autoHideDuration: 5000 },
          );
        }

        // Update progress state with terminal status, then auto-clear after 6s
        setTrainingProgress((prev) => ({
          ...prev,
          [personaId]: {
            ...(prev[personaId] || {
              personaId,
              startedAt: Date.now(),
            }),
            status,
            percentage:
              status === "training_completed" || status === "training_done"
                ? 100
                : (prev[personaId]?.percentage ?? 0),
            message: progress.message,
            error: progress.message,
            jobId: progress.jobId ?? prev[personaId]?.jobId,
          },
        }));
        setTimeout(() => {
          setTrainingProgress((prev) => {
            const next = { ...prev };
            delete next[personaId];
            // Also clean any stale entries for the same persona (personaId mismatch cleanup)
            for (const key of Object.keys(next)) {
              if (key !== personaId && next[key]?.personaId === personaId) {
                delete next[key];
              }
            }
            // Clean entries whose persona is no longer training
            const currentPersonas = personas;
            if (currentPersonas) {
              for (const key of Object.keys(next)) {
                const matchedPersona = currentPersonas.find(
                  (p) => p.personaId === key,
                );
                if (
                  matchedPersona &&
                  !matchedPersona.isTraining &&
                  !matchedPersona.isQueued
                ) {
                  const entryStatus = next[key]?.status;
                    if (
                    ![
                      "training_completed",
                      "training_done",
                      "training_failed",
                      "training_skipped",
                      "failed",
                      "training_aborted",
                    ].includes(entryStatus)
                  ) {
                    delete next[key];
                  }
                }
              }
            }
            return next;
          });
        }, 6000);
        return;
      }

      // Pool warm-up in-progress: show the progress card without marking persona as 'in queue'.
      // Use finalPct (monotonic) to avoid the socket % ever going backward.
      if (isWarmUpStatus) {
        console.info(
          `[FE-SOCKET] warm-up update: status=${status} finalPct=${finalPct}% for ${personaId}`,
        );
        setTrainingProgress((prev) => {
          const existing = prev[personaId];
          return {
            ...prev,
            [personaId]: {
              personaId,
              status,
              percentage: finalPct, // monotonic — never regress
              message: progress.message ?? existing?.message,
              startedAt: existing?.startedAt || Date.now(),
            },
          };
        });
        setPersonas((prev) =>
          prev.map((p) =>
            p.personaId === personaId
              ? { ...p, isTraining: true, isQueued: false }
              : p,
          ),
        );
        return;
      }

      // Detect training mode from warm_start / cold_start events
      const isWarmStart = status === "warm_start";
      const isColdStart = status === "cold_start";

      setTrainingProgress((prev) => {
        const existing = prev[personaId];
        return {
          ...prev,
          [personaId]: {
            personaId,
            status,
            percentage: finalPct, // remapped + monotonic
            step: progress.step ?? existing?.step,
            message: progress.message ?? existing?.message,
            trainingMode: isWarmStart
              ? "warm_start"
              : isColdStart
                ? "cold_start"
                : (existing?.trainingMode ?? null),
            previousVersion:
              progress.previousVersion ??
              progress.previous_version ??
              existing?.previousVersion,
            startedAt: existing?.startedAt || Date.now(),
            error: undefined,
            etaSeconds:
              progress.etaSeconds ??
              progress.eta_seconds ??
              existing?.etaSeconds,
            targetVersion:
              progress.targetVersion ??
              progress.target_version ??
              existing?.targetVersion,
            jobId: progress.jobId ?? existing?.jobId,
          },
        };
      });

      // Keep persona.percentageTrained in sync
      setPersonas((prev) =>
        prev.map((p) =>
          p.personaId === personaId
            ? {
                ...p,
                percentageTrained: finalPct,
                isTraining: true,
                isQueued: false,
              }
            : p,
        ),
      );
    };

    trainingSocket.on("training_progress", onTrainingProgress);
    return () => {
      trainingSocket.off("training_progress", onTrainingProgress);
    };
  }, [personas]);

  const toggleDialog = () => {
    setPersonaShowDialog(false);
    setIsCreatedPersona(false);
    setFormErrors({});
    setStep("form");
    setIsSavePersonaDetails(false);
    formInitialRef.current = null;         // Clear snapshot on close
    selectedChatsInitialRef.current = null; // Clear chat snapshot on close
    apiCallIdRef.current = -1;
    setLoadingTones(false);
    setLoadingRoles(false);
    setAvailableTones([]);
    setAvailableRoles([]);
    // Delay resetting loading overlays so the dialog fully unmounts BEFORE
    // the UI switches back to the form, preventing a 1-frame flash of the form.
    setTimeout(() => {
      setIsGeneratingQuestions(false);
      setIsStoringMessages(false);
      setIsGeneratingBatch(false);
    }, 300);
    setIsFetchingFollowUp(false);
    if (originalExistingDocsRef.current) {
      setExistingDocuments(originalExistingDocsRef.current.slice());
    }
    setPendingDeletedExisting([]);
    // Always clear questions/answers when dialog closes to prevent stale data
    // from a previous persona appearing when creating a new one
    setGeneratedQuestions([]);
    setQuestionAnswers([]);
    if (!personaShowDialog) {
      setFormData({
        personaId: "",
        name: "",
        label: "",
        role: "",
        tone: "",
        description: "",
        personaImage: "",
      });
      setPersonalAiOptionOrder([]);
      setIsEditing(false);
      setPersonaUpdate(false);
      setExistingDocuments([]);
      setUploadedDocuments([]);
    }
  };

  const getAllselectedChatsFromLabels = React.useCallback(
    async (data: any) => {
      try {
        const res = await apihandlerForPersonas("GET", {
          request: "getAllselectedChatsFromLabels",
        });

        if (!res?.data) return;

        const allLabelIds = res.data.labels.map((l: any) => ({
          labelName: l.labelName,
          chatIds: l.chatIds.map((c: any) => c.chatId),
        }));

        const selected = allLabelIds.flatMap((label: any) =>
          label.chatIds
            .map((id: any) => availableChats.find((c) => c.chatId === id))
            .filter(Boolean)
            .map((chat: any) => ({
              chatIds: [chat.chatId],
              displayName: chat.displayName,
              type: chat.type,
              labelName: label.labelName,
              spaceType: chat.spaceType,
              ...(chat.groupMemberNames !== undefined && {
                groupMemberNames: chat.groupMemberNames,
              }),
            })),
        );

        setAllSelectedchats(selected);

        const unselected = data
          .filter(
            (chat: any) =>
              !allLabelIds.some((label: any) =>
                label.chatIds.includes(chat.chatId),
              ),
          )
          .map((chat: any) => ({
            chatId: chat.chatId,
            displayName: chat.displayName,
            type: chat.type,
            labelName: "",
            spaceType: chat.spaceType,
            ...(chat.groupMemberNames !== undefined && {
              groupMemberNames: chat.groupMemberNames,
            }),
          }));

        setAllUnSelectedchats(
          unselected.map((chat: any) => ({
            labelName: chat.labelName,
            chatIds: [chat.chatId],
            type: [chat.type],
            displayName: chat.displayName,
            spaceType: chat.spaceType,
            ...(chat.groupMemberNames !== undefined && {
              groupMemberNames: chat.groupMemberNames,
            }),
          })),
        );
      } catch (err) {
        console.error("Error fetching all selected chats", err);
      }
    },
    [availableChats],
  );
  const handleCreatePersona = async (
    isPartialCreatedPersona = false,
    id = "",
  ) => {
    let persona: any;
    if (id.length >= 1) {
      persona = personas.find((p) => p.personaId === id);
      setIsCreatedPersona(true);
      try {
        const labelName =
          persona.label || persona.name.toLowerCase().replace(/\s+/g, "-");
        const res = await apihandlerForPersonas("GET", {
          request: "getChatsByLabel",
          labelName: labelName,
        });
        if (persona) {
          const chatIdsNew =
            res?.data?.chatIds?.map((chat: any) => chat.chatId) || [];
          const chatIds = chatIdsNew || persona["selectedChats"] || [];
          isPartialCreatedPersona
            ? setSelectedChats(chatIds)
            : setSelectedChats([]);
        }
      } catch (err) {
        console.error(err);
      }
    }
    const uniqueId = Date.now(); // better than Math.random
    apiCallIdRef.current = uniqueId;
    setPersonaShowDialog((prev) => !prev);
    setFormErrors({});
    setStep("form");
    setQuestionAnswers(personalityQuestions.map(() => ""));
    fetchAvailableChats();
    setIsGeneratingQuestions(false);
    setIsStoringMessages(false);
    setIsGeneratingBatch(false);
    setIsFetchingFollowUp(false);
    if (!personaShowDialog) {
      const initialData = {
        personaId: isPartialCreatedPersona ? persona.personaId : "",
        name: isPartialCreatedPersona ? persona.name : "",
        label: isPartialCreatedPersona ? persona.label : "",
        role: "",
        tone: "",
        description: "",
        personaImage: "",
      };
      setFormData(initialData);
      // Snapshot for dirty detection — so cancel won't prompt on untouched new form
      formInitialRef.current = initialData;
      selectedChatsInitialRef.current = []; // Create dialog starts with no chats selected
      selectedChats.length = 0;
      setAvailableTones([]);
      setAvailableRoles([]);
      setPersonalAiOptionOrder([]);
      setLoadingTones(false);
      setLoadingRoles(false);
      setIsEditing(false);
      setPersonaUpdate(false);
      setGeneratedQuestions([]);
    }
  };

  const handlecreationLimitReached = () => {
    setIsPersonaLimitReached(true);
    setTimeout(() => {
      setIsPersonaLimitReached(false);
    }, 8000);
  };

  const fetchPersonalityQuestions = async (
    generated?: Array<{ question: string; options: string[] }>,
  ) => {
    try {
      if (generated && generated.length > 0) {
        setPersonalityQuestions(generated.map((q) => q.question));
        setGeneratedQuestions(generated);
        setErrors(Array(generated.length).fill(""));
        return;
      }
    } catch (err) {
      console.error("Error fetching personality questions", err);
    }
  };

  const initialLoadDone = useRef(false);
  const getAllPersonas = React.useCallback(async () => {
    // Only show loader on initial load, not on refetches
    if (!initialLoadDone.current) setLoader(true);
    const fetchAllChatCounts = async (personasList: Persona[]) => {
      const counts: Record<string, number> = {};
      for (const persona of personasList) {
        const labelName =
          persona.label || persona.name.toLowerCase().replace(/\s+/g, "-");
        const count = await fetchChatCountForLabel(labelName);
        counts[persona.personaId] = count;
      }
      setLabelChatCounts(counts);
    };
    const setActiveTrainingId = (personas: Persona[]) => {
      // Seed trainingProgress for any persona that's currently training/queued
      // This handles resume-after-navigation
      personas.forEach((p) => {
        if (p.isTraining) {
          setInProgressTrainingId(p.personaId);
          setTrainingProgress((prev) => {
            if (prev[p.personaId]) return prev; // Don't overwrite socket data
            return {
              ...prev,
              [p.personaId]: {
                personaId: p.personaId,
                status: "training",
                percentage: p.percentageTrained || 0,
                startedAt: Date.now(),
              },
            };
          });
        }
      });
    };
    try {
      const res = await apihandlerForPersonas("GET", {
        request: "getAllPersonas",
        personaDetails: {},
      });
      if (res && res.data) {
        // Merge: preserve isTraining=true for personas with active trainingProgress entries
        const TERMINAL = [
          "training_completed",
          "training_done",
          "training_failed",
          "failed",
          "training_aborted",
        ];
        // BUG FIX 2: use ref so the stale useCallback closure reads current progress
        const currentProgress = trainingProgressRef.current;
        const refreshed = res.data.map((p: Persona) => {
          const tp = currentProgress[p.personaId];
          if (tp && !TERMINAL.includes(tp.status)) {
            return { ...p, isTraining: true };
          }
          return p;
        });
        setPersonas(refreshed);
        setLoader(false);
        fetchAllChatCounts(res.data);
        setActiveTrainingId(res.data);
        fetchVersionLabels(res.data);
        // Keep active_persona_id in localStorage in sync (only SET, never remove)
        const activePersona = res.data.find((p: Persona) => p.isActive);
        if (activePersona) {
          localStorage.setItem("active_persona_id", activePersona.personaId);
          localStorage.setItem("active_persona_name", activePersona.name); // adapter folder name
          localStorage.setItem("active_persona_label", activePersona.label); // display label
          window.dispatchEvent(new Event("persona-changed"));
        }
      }
      getAndSetTrainings();
    } catch (err) {
      console.error("Error fetching personas:", err);
    } finally {
      setLoader(false);
      initialLoadDone.current = true;
    }
  }, []);
  useEffect(() => {
    getAllPersonas();
    fetchPersonalityQuestions();
    fetchAvailableChats();
    const handlePersonaCreated = (event: MessageEvent) => {
      if (event.data.type === "PERSONA_AUTO_CREATED") {
        const label = event.data.label;
        notification("success", "personaCreForlabel", label);
        getAllPersonas();
      }
    };
    window.addEventListener("message", handlePersonaCreated);
    // if (personas.length >= 1) {
    //   setIsPersonaLimitReached(true);
    // }
    return () => {
      window.removeEventListener("message", handlePersonaCreated);
    };
  }, [enqueueSnackbar, getAllPersonas]);

  useEffect(() => {
    if (availableChats.length > 0) {
      getAllselectedChatsFromLabels(availableChats);
    }
  }, [availableChats, getAllselectedChatsFromLabels]);

  const handleEdit = async (id: string) => {
    if (inProgressTrainingId && inProgressTrainingId === id) {
      notification("warning", "trainProNotEdit");
      return;
    }
    setPersonaUpdate(true);
    setPersonaShowDialog(true);
    fetchAvailableChats();
    const uniqueId = Date.now(); // better than Math.random
    apiCallIdRef.current = uniqueId;
    const persona = personas.find((p) => p.personaId === id);
    if (persona) {
      try {
        const labelName =
          persona.label || persona.name.toLowerCase().replace(/\s+/g, "-");
        const res = await apihandlerForPersonas("GET", {
          request: "getChatsByLabel",
          labelName: labelName,
        });
        const chatIds =
          res?.data?.chatIds?.map((chat: any) => chat.chatId) || [];
        setSelectedChats(chatIds);
        setFormData({
          personaId: id,
          name: persona.name,
          label: persona.label,
          role: persona.role || persona.category || "",
          tone: persona.tone,
          description: persona.description,
          personaImage: persona.personaImage || "",
        });
        // Snapshot for dirty detection
        formInitialRef.current = {
          personaId: id,
          name: persona.name,
          label: persona.label,
          role: persona.role || persona.category || "",
          tone: persona.tone,
          description: persona.description,
          personaImage: persona.personaImage || "",
        };
        selectedChatsInitialRef.current = [...chatIds]; // snapshot chats at edit-open time
        setAvailableTones(persona.tone ? [persona.tone] : []);
        const effectiveRole = persona.role || persona.category || "";
        setAvailableRoles(effectiveRole ? [effectiveRole] : []);
        setPersonalAiOptionOrder(["role", "tone"]);
        if (
          persona.personalityQuestions &&
          persona.personalityQuestions.length > 0
        ) {
          setGeneratedQuestions(persona.personalityQuestions);
          setPersonalityQuestions(
            persona.personalityQuestions.map((q) => q.question),
          );
        } else {
          setGeneratedQuestions([]);
          setPersonalityQuestions([]);
        }
        setExistingDocuments(persona.documentsContent || []);
        setUploadedDocuments([]);
        setQuestionAnswers(persona.personalityAnswers || []);
        setIsEditing(true);
        setLastFetchParams({
          personaId: id,
          name: persona.name,
          label: persona.label,
          chats: chatIds,
        });
      } catch (error: any) {
        if (error.message && error.message.includes("App not connected")) {
          setErrorMess(error.message);
        } else {
          enqueueSnackbar(error.message, {
            variant: "error",
            autoHideDuration: 3000,
          });
        }
      }
    }
  };

  const handleDeleteClick = (id: string) => {
    if (inProgressTrainingId && inProgressTrainingId === id) {
      notification("warning", "trainProNotDelete");
      return;
    }
    setSelectedId(id);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedId) {
      const personaToDelete = personas.find((p) => p.personaId === selectedId);
      let name;
      if (personaToDelete) {
        name = personaToDelete.name;
      }

      // ── Abort any in-flight prep task for this persona before deleting ──
      // The BE also auto-aborts on delete, but fire from FE too for belt-and-braces.
      const prepKey = selectedId;
      const formattedLabel = personaToDelete?.label || "";
      const activePrepTask =
        prepTasksMap[prepKey] ||
        prepTasksMap[formattedLabel] ||
        Object.values(prepTasksMap).find(
          (t) =>
            t && (t.personaId === selectedId || t.label === formattedLabel),
        );

      if (
        activePrepTask &&
        activePrepTask.taskId &&
        !activePrepTask.completedResult &&
        !activePrepTask.failed
      ) {
        // Fire-and-forget — don't block the delete on this
        apihandlerForPersonas("POST", {
          request: "abortPrepTask",
          taskId: activePrepTask.taskId,
        }).catch(() => {
          /* non-fatal */
        });

        // Remove from local map immediately so card stops showing prep state
        removePrepTask(prepKey);
        removePrepTask(formattedLabel);
        if (pendingPrepTask?.taskId === activePrepTask.taskId) {
          _setPendingPrepTask(null);
        }
      }

      try {
        const payload = {
          request: "deletePersona",
          personaDetails: {
            personaId: selectedId,
            userId: props.currentUserDetails.phoenixUserId,
            jobId:
              trainings.find((t) => t.data.personaId === selectedId)?.id || "",
          },
        };
        await apihandlerForPersonas("DELETE", payload);
        notification("success", "personaDelete", name);

        getAllPersonas();
      } catch (err) {
        console.error("Error deleting persona:", err);
        enqueueSnackbar(`Something went wrong. Please try again`, {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
    }
    setConfirmOpen(false);
  };


  const handleImageSelect = (seletedImage: any) => {
    setFormData({ ...formData, personaImage: seletedImage });
  };
  const trainPersona = async (persona: Persona, incremental?: boolean) => {
    if (!persona) return;

    const isCurrentlyTraining = trainings.some(
      (t) =>
        t.data.personaId === persona.personaId &&
        (t.state === "active" || t.state === "waiting" || t.state === "queued"),
    );
    if (isCurrentlyTraining || persona.isTraining) {
      enqueueSnackbar(
        "A version of this persona is already training or queued.",
        { variant: "error", autoHideDuration: 4000 },
      );
      setIsPersonaTraining(null);
      return;
    }

    setSelectedId(persona.personaId);
    setIsFinalTrainIngStart(true);
    try {
      const chatIds = await fetchChatIdsForPersona(persona);
      if (!chatIds) {
        // fetchChatIdsForPersona already showed a snackbar
        setIsFinalTrainIngStart(false);
        setIsPersonaTraining(null);
        return;
      }
      await startTrainingProcess(persona, chatIds, incremental);
    } catch (err) {
      console.error("trainPersona error:", err);
      setIsFinalTrainIngStart(false);
      setIsPersonaTraining(null);
    }
  };

  const fetchChatIdsForPersona = async (
    persona: Persona,
  ): Promise<string[] | null> => {
    try {
      const labelResponse = await apihandlerForPersonas("GET", {
        request: "getChatsByLabel",
        labelName: persona.label,
      });
      if (
        !labelResponse ||
        !labelResponse.data ||
        labelResponse.data.chatIds.length === 0
      ) {
        enqueueSnackbar(
          "No chats found for this persona. Please add conversations first.",
          { variant: "warning", autoHideDuration: 3000 },
        );
        return null;
      }
      return labelResponse.data.chatIds;
    } catch (err: any) {
      console.error("Error fetching chats for persona:", err);
      const errMsg =
        typeof err === "string" ? err : err?.message || "Unknown error";
      if (errMsg.toLowerCase().includes("not connected")) {
        setErrorMess(errMsg);
      } else {
        enqueueSnackbar(errMsg, {
          variant: "error",
          autoHideDuration: 3000,
        });
      }
      return null;
    }
  };

  const startTrainingProcess = async (
    persona: Persona,
    chatIds: string[],
    incremental?: boolean,
  ) => {
    try {
      setInProgressTrainingId(persona.personaId);
      // updateTrainingStatus now closes the dialog and seeds trainingProgress immediately
      await updateTrainingStatus(chatIds, persona, incremental);
      getAllPersonas();
      getAndSetTrainings();
    } catch (err) {
      console.error("Error during training process:", err);
      enqueueSnackbar("Failed to train persona. Please try again.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      setInProgressTrainingId(null);
      // Clear training progress so card returns to idle
      setTrainingProgress((prev) => {
        const next = { ...prev };
        delete next[persona.personaId];
        return next;
      });
    } finally {
      setIsPersonaTraining(null);
      setIsFinalTrainIngStart(false);
      setTrainButtonText("Confirm Training");
    }
  };
  // declare const $: any;

  const storeMessagesForChats = async (
    chats: any[],
    labelName: string,
    persona?: Persona,
    incremental?: boolean,
  ): Promise<TrainingDelta | null> => {
    try {
      if (!chats || chats.length === 0) return null;
      const chatIds =
        typeof chats[0] === "string" ? chats : chats.map((c) => c.chatId || c);
      // trainingMode: "incremental" skips synthetic, "full" always runs synthetic
      const trainingMode = incremental === true ? "incremental" : "full";
      // Time-based stage messages. These rotate every 5s starting BEFORE the API call
      // because storeMultipleChatsMessages may run synchronously for 60-90s (synthetic gen)
      // and the poll-loop below only runs when taskId is returned.
      const PREP_MESSAGES = [
        "Analyzing your conversations...",
        "Building your communication profile...",
        "Generating questions from your chats...",
        "Crafting persona voice examples (this can take ~1 min)...",
        "Writing example 1 of ~4 in your voice...",
        "Writing example 2 of ~4 in your voice...",
        "Writing example 3 of ~4 in your voice...",
        "Writing example 4 of ~4 in your voice...",
        "Finalizing your training data...",
        "Almost ready to submit...",
      ];

      let msgIdx = 0;
      const rotatePrepMessage = () => {
        if (!persona) return;
        msgIdx++;
        setTrainingProgress((prev) => {
          const existing = prev[persona.personaId];
          if (!existing) return prev;
          const crawlPct = 2 + Math.min(msgIdx * 2, 16); // slow crawl 2→18%
          return {
            ...prev,
            [persona.personaId]: {
              ...existing,
              status: "processing_injected_data",
              percentage: Math.max(crawlPct, existing.percentage ?? 0),
              message:
                PREP_MESSAGES[Math.min(msgIdx - 1, PREP_MESSAGES.length - 1)],
            },
          };
        });
      };

      // Start rotating BEFORE the API call so user sees activity during synchronous processing
      const prePollTimer = setInterval(rotatePrepMessage, 5000);

      const storeResponse = await apihandlerForPersonas("POST", {
        request: "storeMultipleChatsMessages",
        email: localStorage.getItem("LoginEmail"),
        chatIds: chatIds,
        label: labelName,
        platform: "googleChat",
        messageLimit: 1000,
        personaName: persona?.name || labelName,
        personaDescription: persona?.description || "",
        tone: persona?.tone || "",
        role: persona?.role || persona?.category || "",
        traits: persona?.traits || "",
        trainingMode,
      });

      clearInterval(prePollTimer); // Stop pre-API rotation once response arrives

      // Handle async (202) response — poll for completion
      const taskId =
        storeResponse?.data?.data?.taskId || storeResponse?.data?.taskId;
      if (taskId) {
        let complete = false;
        let pollCount = 0;

        while (!complete) {
          await new Promise((r) => setTimeout(r, 5000));
          pollCount++;
          try {
            const statusRes = await apihandlerForPersonas("GET", {
              request: "getPreparationStatus",
              taskId,
            });
            const {
              status: taskStatus,
              progress: prepProgress,
              stage: prepStage,
            } = statusRes.data;

            // Always update message + percentage so user sees activity.
            // If BE returns real progress use it; else do a slow crawl (2% per poll).
            if (persona) {
              const msgIdx = Math.min(pollCount - 1, PREP_MESSAGES.length - 1);
              const liveMessage = prepStage || PREP_MESSAGES[msgIdx];
              setTrainingProgress((prev) => {
                const existing = prev[persona.personaId];
                if (!existing) return prev;
                const basePct =
                  prepProgress != null
                    ? 2 + Math.round((prepProgress / 100) * 16) // real BE progress
                    : 2 + Math.min(pollCount * 2, 16); // fallback: +2% per poll
                const newPct = Math.max(basePct, existing.percentage ?? 0); // monotonic
                return {
                  ...prev,
                  [persona.personaId]: {
                    ...existing,
                    status: "processing_injected_data",
                    percentage: Math.min(newPct, 18), // cap at 18% until job submits
                    message: liveMessage,
                  },
                };
              });
            }

            if (taskStatus === "complete") {
              complete = true;
              // Extract trainingDelta from result if available
              const result =
                statusRes.data?.data?.result || statusRes.data?.result;
              if (result?.trainingDelta && persona) {
                setTrainingProgress((prev) => {
                  const existing = prev[persona.personaId];
                  if (!existing) return prev;
                  return {
                    ...prev,
                    [persona.personaId]: {
                      ...existing,
                      trainingDelta: result.trainingDelta,
                    },
                  };
                });
              }
              return result?.trainingDelta || null;
            } else if (taskStatus === "error") {
              console.error(
                `Preparation failed for ${labelName}:`,
                statusRes.data.error,
              );
              return null;
            }
          } catch (pollErr: any) {
            if (pollErr.response?.status === 404) {
              console.error(`Preparation task expired for ${labelName}`);
              return null;
            }
          }
        }
      } else if (!storeResponse || !storeResponse.data) {
        console.error(
          `Failed to pull batch chat context for persona label ${labelName}`,
        );
      }
    } catch (err) {
      console.error(
        `Failed to pull batch chat context for persona label ${labelName}:`,
        err,
      );
    }
    return null;
  };

  const updateTrainingStatus = async (
    chatIds: string[],
    persona: Persona,
    incremental?: boolean,
  ) => {
    // Seed at 2% immediately so progress bar appears right away
    setTrainingProgress((prev) => ({
      ...prev,
      [persona.personaId]: {
        personaId: persona.personaId,
        status: "processing_data",
        percentage: 2,
        message: "Analyzing your conversations...",
        trainingMode:
          incremental === true
            ? "warm_start"
            : incremental === false
              ? "cold_start"
              : null,
        startedAt: Date.now(),
      },
    }));

    // Mark persona as training so the card guard doesn't treat the seed as stale
    setPersonas((prev) =>
      prev.map((p) =>
        p.personaId === persona.personaId
          ? { ...p, isTraining: true, isQueued: false }
          : p,
      ),
    );

    // Close dialog right away — the card will show progress
    setIsPersonaTraining(null);

    enqueueSnackbar(`Preparing "${persona.name}" for training...`, {
      variant: "info",
      autoHideDuration: 3000,
    });

    try {
      // Send the incremental flag directly — trainingMode controls synthetic generation
      const delta = await storeMessagesForChats(
        chatIds,
        persona.label,
        persona,
        incremental,
      );

      // Data-prep done: advance to 20% and submit the training job
      setTrainingProgress((prev) => {
        const existing = prev[persona.personaId];
        const curPct = existing?.percentage ?? 0;
        return {
          ...prev,
          [persona.personaId]: {
            ...(existing || {
              personaId: persona.personaId,
              startedAt: Date.now(),
            }),
            status: "started",
            percentage: Math.max(curPct, 20), // data-prep done → at least 20%
            message: "Submitting training job...",
          },
        };
      });

      const trainRes: any = await apihandlerForPersonas("POST", {
        request: "updateTraining",
        personaId: persona.personaId,
        email: localStorage.getItem("LoginEmail"),
        percentageTrained: 100,
        userId: props.currentUserDetails.phoenixUserId,
        incremental,
        trainingDelta: delta,
      });

      // ── Handle training_skipped: server found no new data ──
      if (trainRes?.training_skipped) {
        setInProgressTrainingId(null);
        setTrainingProgress((prev) => {
          const next = { ...prev };
          delete next[persona.personaId];
          return next;
        });
        setPersonas((prev) =>
          prev.map((p) =>
            p.personaId === persona.personaId
              ? { ...p, isTraining: false }
              : p,
          ),
        );
        enqueueSnackbar(
          `"${persona.name}" is already up to date — no new training data found.`,
          { variant: "info", autoHideDuration: 4000 },
        );
        return;
      }

      // Job queued — advance to 22%
      setTrainingProgress((prev) => {
        const existing = prev[persona.personaId];
        return {
          ...prev,
          [persona.personaId]: {
            ...(existing || {
              personaId: persona.personaId,
              startedAt: Date.now(),
            }),
            status: "started",
            percentage: Math.max(existing?.percentage ?? 0, 22),
            message: "Training job queued — worker will start shortly...",
          },
        };
      });

      enqueueSnackbar(
        `"${persona.name}" training ${incremental === false ? "full retrain" : "update"} started!`,
        { variant: "success", autoHideDuration: 3000 },
      );
    } catch (err: any) {
      setInProgressTrainingId(null);
      const errStatus = err.status || err.response?.status;
      const errBody = err.response || err;

      // Clear the seeded progress on error
      setTrainingProgress((prev) => {
        const next = { ...prev };
        delete next[persona.personaId];
        return next;
      });

      if (errStatus === 409) {
        enqueueSnackbar(
          errBody?.message ||
            `"${persona.name}" is already training or queued.`,
          { variant: "info", autoHideDuration: 4000 },
        );
      } else if (errStatus === 429) {
        const hours = errBody?.hoursRemaining || 24;
        setCooldowns((prev) => ({ ...prev, [persona.personaId]: hours }));
        enqueueSnackbar(
          `Training cooldown: "${persona.name}" can be retrained in ${hours}h.`,
          { variant: "warning", autoHideDuration: 5000 },
        );
      } else {
        enqueueSnackbar(err.message || String(err), {
          variant: "warning",
          autoHideDuration: 4000,
        });
      }
    }
  };

  // ── Version label fetching ──
  const fetchVersionLabels = useCallback(
    async (personaList: Persona[]) => {
      // Only fetch for non-default personas that have been trained at least once.
      // New personas (percentageTrained === 0 && no lastTrainedAt) have no adapter
      // versions on the inference server — fetching for them causes unnecessary
      // ENOTFOUND errors when the server URL is unavailable.
      const candidates = personaList.filter(
        (p) => !p.isDefault && (p.percentageTrained > 0 || !!p.lastTrainedAt),
      );
      if (candidates.length === 0) return;

      const labels: Record<string, string> = {};
      await Promise.all(
        candidates.map(async (p) => {
          try {
            const res = await apihandlerForPersonas("GET", {
              request: "getPersonaVersions",
              personaId: p.personaId,
              userId: props.currentUserDetails.phoenixUserId,
            });
            const vData = res.data ?? res;
            if (vData?.active_version) {
              labels[p.personaId] = vData.active_version;
            }
          } catch (_e) {
            // No versions yet — ignore
          }
        }),
      );
      setPersonaVersionLabels((prev) => ({ ...prev, ...labels }));
    },
    [props.currentUserDetails.phoenixUserId],
  );

  const refreshVersionLabel = useCallback(
    async (personaId: string) => {
      try {
        const res = await apihandlerForPersonas("GET", {
          request: "getPersonaVersions",
          personaId,
          userId: props.currentUserDetails.phoenixUserId,
        });
        const vData = res.data ?? res;
        if (vData?.active_version) {
          setPersonaVersionLabels((prev) => ({
            ...prev,
            [personaId]: vData.active_version,
          }));
        }
      } catch (_e) {
        // ignore
      }
    },
    [props.currentUserDetails.phoenixUserId],
  );
  const handleTrainPersona = async (persona: Persona) => {
    const chatCount = labelChatCounts[persona.personaId] || 0;
    if (chatCount < 1) {
      enqueueSnackbar(
        `This persona requires at least 1 labeled chat before training. Currently has ${chatCount} chat(s).`,
        { variant: "warning", autoHideDuration: 4000 },
      );
      return;
    }
    const { personalityQuestions, personalityAnswers } = persona;
    const quesLen = personalityQuestions ? personalityQuestions.length : 0;
    const ansLen = personalityAnswers ? personalityAnswers.length : 0;
    if (!personalityQuestions || !quesLen || !personalityAnswers || !ansLen) {
      enqueueSnackbar(
        `Please complete the persona creation and personality questions before training this persona.`,
        { variant: "warning", autoHideDuration: 3000 },
      );
      return;
    }

    // Skip confirmation dialog — train directly.
    await trainPersona(persona);
  };
  const fetchChatCountForLabel = async (labelName: string) => {
    try {
      const res: any = await apihandlerForPersonas("GET", {
        request: "getChatsByLabel",
        labelName: labelName,
      });
      if (res && res.data && res.data.chatIds) {
        return res.data.chatIds.length;
      }
      return 0;
    } catch (err) {
      console.error(`Error fetching chat count for label ${labelName}:`, err);
      return 0;
    }
  };

  const imageToRender = images.find(
    (item) => item.label === formData.personaImage,
  );
  useEffect(() => {
    // Focus when the step changes
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [step]);

  const fetchAvailableChats = async () => {
    setLoadingChats(true);
    try {
      const res = await apihandlerForPersonas("GET", {
        request: "getAvailableChats",
      });
      if (res && res.data) {
        setAvailableChats(res.data);
      }
    } catch (err: any) {
      console.error("Error fetching available chats:", err);

      if (err && err.message.includes("App not connected")) {
        setErrorMess(err.message);
      }
    } finally {
      setLoadingChats(false);
    }
  };
  const validateDocuments = (files: FileList): string | null => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/json",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/markdown",
      "application/vnd.oasis.opendocument.text",
      "application/vnd.oasis.opendocument.spreadsheet",
      "application/vnd.oasis.opendocument.presentation",
    ];
    const allowedExtensions = [
      ".docx",
      ".pdf",
      ".txt",
      ".csv",
      ".xlsx",
      ".json",
      ".pptx",
      ".md",
      ".odt",
      ".ods",
      ".odp",
    ];

    // MODIFIED: Include existingDocuments.length in the limit check
    const totalCount =
      uploadedDocuments.length + existingDocuments.length + files.length;
    if (totalCount > 10) {
      return `Limit exceeded. You can only have 10 documents total. (Existing: ${existingDocuments.length}, New: ${uploadedDocuments.length}, Attempted: ${files.length})`;
    }

    let totalSize = 0;
    const newDocs = Array.from(files);
    for (const file of newDocs) {
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (
        !allowedTypes.includes(file.type) &&
        !allowedExtensions.includes(ext)
      ) {
        return `File format not supported: ${file.name}`;
      }
      totalSize += file.size;
    }

    const currentSize = uploadedDocuments.reduce(
      (sum, doc) => sum + doc.size,
      0,
    );
    if (currentSize + totalSize > 25 * 1024 * 1024) {
      return "Total size of new files cannot exceed 25MB";
    }
    return null;
  };

  const handleDocumentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploadError("");
    const validationError = validateDocuments(files);
    if (validationError) {
      enqueueSnackbar(validationError, {
        variant: "error",
        autoHideDuration: 5000,
      });
      setUploadError(validationError);
      event.target.value = "";
      return;
    }
    // before accepting new files, compute proposed totals
    const existingSize = getExistingDocumentsSize(existingDocuments); // current existing (after pending deletions)
    const newFilesSize = getFilesSize(uploadedDocuments); // current new files already in state
    const incomingFilesSize = getFilesSize(files); // sizes of files being added now
    const proposedTotalSize =
      existingSize +
      newFilesSize +
      incomingFilesSize +
      getTextDocumentsTotalSize(textDocuments);

    const totalCount =
      existingDocuments.length +
      uploadedDocuments.length +
      files.length +
      textDocuments.length;

    if (proposedTotalSize > MAX_TOTAL_SIZE) {
      enqueueSnackbar(
        `Total size cannot exceed ${formatFileSize(MAX_TOTAL_SIZE)}.`,
        { variant: "error" },
      );
      return;
    }
    if (totalCount > MAX_FILES) {
      enqueueSnackbar(`Maximum ${MAX_FILES} files allowed.`, {
        variant: "error",
      });
      return;
    }

    const newDocs = Array.from(files).map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "." + file.name.split(".").pop(),
    }));
    setUploadedDocuments((prev) => [...prev, ...newDocs]);
    event.target.value = "";
  };
  const handleRemoveDocument = (index: number) => {
    setUploadedDocuments((prev) => prev.filter((_, i) => i !== index));
  };
  const handleRemoveExistingDocument = (index: number) => {
    const docToMark = existingDocuments[index];
    if (!docToMark) return;

    // add to pending deletion list (idempotent)
    setPendingDeletedExisting((prev) =>
      prev.includes(docToMark.fileName) ? prev : [...prev, docToMark.fileName],
    );
  };

  const handleRestoreExistingDocument = (fileName: string) => {
    // find doc
    const doc = existingDocuments.find((d) => d.fileName === fileName);
    if (!doc) return;

    // compute current used size/count excluding pending deletion (doc currently counted as deleted)
    const existingSizeExcl = getExistingDocumentsSize(existingDocuments);
    const newFilesSize = getFilesSize(uploadedDocuments);
    const textSize = getTextDocumentsTotalSize(textDocuments);
    const currentCount = getCurrentTotalCount();

    // size and count if we restore this doc
    const sizeToRestore = doc.size || 0;
    const proposedTotalSize =
      existingSizeExcl + newFilesSize + textSize + sizeToRestore;
    const proposedCount = currentCount + 1; // restoring increases count by 1

    if (proposedCount > MAX_FILES) {
      enqueueSnackbar(
        `Cannot restore '${doc.fileName}': max ${MAX_FILES} files allowed.`,
        { variant: "error" },
      );
      return;
    }

    if (proposedTotalSize > MAX_TOTAL_SIZE) {
      enqueueSnackbar(
        `Cannot restore '${
          doc.fileName
        }': total size would exceed ${formatFileSize(MAX_TOTAL_SIZE)}.`,
        { variant: "error" },
      );
      return;
    }

    // OK — remove from pendingDeletedExisting
    setPendingDeletedExisting((prev) => prev.filter((f) => f !== fileName));
    enqueueSnackbar(`'${doc.fileName}' restored.`, {
      variant: "success",
      autoHideDuration: 2000,
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };
  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    setUploadError("");

    const validationError = validateDocuments(files);
    if (validationError) {
      enqueueSnackbar(validationError, {
        variant: "error",
        autoHideDuration: 5000,
      });
      setUploadError(validationError);
      return;
    }
    const newDocs = Array.from(files).map((file) => ({
      file,
      name: file.name,
      size: file.size,
      type: file.type || "." + file.name.split(".").pop(),
    }));
    setUploadedDocuments((prev) => [...prev, ...newDocs]);
  };

  type Step = number | "form";

  function getHeaderText(
    isEditing: boolean,
    step: Step,
    generatedQuestions: any[] = [],
    isCreatedPersona: boolean = false,
  ): string {
    if (step === 11) return "Anything else you would like us to know?";
    if (isGeneratingBatch) return `Generating deeper questions...`;
    // When loading/preparing, show persona name
    if (isStoringMessages && formData.name) return `Preparing ${formData.name}`;
    if (step === "form")
      return isEditing
        ? "Edit Persona"
        : isCreatedPersona
          ? "Complete Persona Creation"
          : "Create Persona";
    const total = generatedQuestions.length > 0 ? generatedQuestions.length : 5;
    return `Question ${step} / ${total}`;
  }
  const checkIfThisPersonaIsTraining = async (personaId: string) => {
    return (
      personas.find((p: Persona) => p.personaId === personaId)?.isTraining ||
      false
    );
  };
  const getAndSetTrainings = async () => {
    const list = await getActiveTrainings(
      props.currentUserDetails.phoenixUserId,
    );
    setTrainingsFunc(list);
  };

  // BUG FIX 3: Poll Training Queue tab every 8s so BullMQ state transitions
  // (waiting→active→completed) are reflected without needing a socket event.
  useEffect(() => {
    if (value !== 1) {
      if (queuePollRef.current) {
        clearInterval(queuePollRef.current);
        queuePollRef.current = null;
      }
      return;
    }
    // on entering the queue tab, fetch immediately then start interval
    getAndSetTrainings();
    queuePollRef.current = setInterval(() => {
      getAndSetTrainings();
    }, 8000);
    return () => {
      if (queuePollRef.current) {
        clearInterval(queuePollRef.current);
        queuePollRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // BUG FIX 1: Use newValue (the tab BEING ENTERED), not stale value.
  // Previous code checked `value === 2` which is never true (only 2 tabs: 0 & 1)
  // and refreshed the wrong tab on switch.
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    if (newValue === 1) {
      // Switched TO Training Queue — immediate refresh already fired by useEffect above
    } else if (newValue === 0) {
      // Switched TO My Personas — refresh persona list
      getAllPersonas();
    }
  };
  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      "aria-controls": `simple-tabpanel-${index}`,
    };
  }
  const scrollRef = useRef<any>(null);

  const onWheel = (e: any) => {
    // The CSS overscrollBehaviorY: "contain" property handles
    // preventing the scroll chaining to the parent without needing
    // preventDefault, avoiding the passive event listener violation.
  };
  const handleEditCb = useCallback((id: any) => handleEdit(id), [handleEdit]);
  const handleDeleteClickCb = useCallback(
    (id: any) => handleDeleteClick(id),
    [handleDeleteClick],
  );
  const handleTrainPersonaCb = useCallback(
    (p: any) => handleTrainPersona(p),
    [handleTrainPersona],
  );
  const handleAbortTargetPersonaIdCb = useCallback(
    (id: any) => setAbortTargetPersonaId(id),
    [setAbortTargetPersonaId],
  );
  const handleAbortConfirmOpenCb = useCallback(
    (open: any) => setAbortConfirmOpen(open),
    [setAbortConfirmOpen],
  );
  const handleCreatePersonaCb = useCallback(
    (isPartial: any, id: any) => handleCreatePersona(isPartial, id),
    [handleCreatePersona],
  );
  const handlecreationLimitReachedCb = useCallback(
    () => handlecreationLimitReached(),
    [handlecreationLimitReached],
  );

  const stableLabelChatCounts = useMemo(
    () => labelChatCounts,
    [JSON.stringify(labelChatCounts)],
  );

  const openVersionHistoryCb = useCallback(
    (p: any) => setVersionDialogPersona(p),
    [setVersionDialogPersona],
  );
  const stableVersionLabels = useMemo(
    () => personaVersionLabels,
    [JSON.stringify(personaVersionLabels)],
  );

  const handleOpenProTab = () => {
    props.setTab(props.getTabIndex("SUBSCRIPTION")); // switch parent tab
  };

  function CustomTabPanel({
    children,
    value,
    index,
    ...other
  }: {
    children: React.ReactNode;
    value: number;
    index: number;
  }) {
    const hidden = value !== index;

    return (
      <div
        role="tabpanel"
        hidden={hidden}
        aria-hidden={hidden}
        aria-labelledby={`tab-${index}`}
        {...other}
        style={{
          height: "100%",
          overflowY: "auto",
          overflowX: "hidden",
          flex: 1,
        }}
      >
        {/* keep children mounted => only hide visually */}
        <Box sx={{ display: hidden ? "none" : "block", height: "100%" }}>
          {children}
        </Box>
      </div>
    );
  }
  return (
    <>
      <PersonasHeader
        value={value}
        handleChange={handleChange}
        a11yProps={a11yProps}
        errorMess={errorMess}
        enqueueSnackbar={enqueueSnackbar}
        personas={personas}
        handleCreatePersona={handleCreatePersona}
        handlecreationLimitReached={handlecreationLimitReached}
        handleUpgradePlan={handleOpenProTab}
        currentUserDetails={props.currentUserDetails}
        createPersonaDialog={
          <CreatePersonaDialog
            isCreatedPersona={isCreatedPersona}
            currentUserDetails={props.currentUserDetails}
            setFormData={setFormData}
            allSelectedChats={allSelectedChats}
            formErrors={formErrors}
            personaUpdate={personaUpdate}
            isFetchingFollowUp={isFetchingFollowUp}
            personaShowDialog={personaShowDialog}
            toggleDialog={toggleDialog}
            imageToRender={imageToRender}
            isEditing={isEditing}
            step={step}
            formData={formData}
            availableTones={availableTones}
            availableRoles={availableRoles}
            loadingTones={loadingTones}
            loadingRoles={loadingRoles}
            loadingDesc={loadingDesc}
            inputRef={inputRef}
            handleImageSelect={handleImageSelect}
            questionAnswers={questionAnswers}
            setQuestionAnswers={setQuestionAnswers}
            generatedQuestions={generatedQuestions}
            handleDocumentUpload={handleDocumentUpload}
            uploadedDocuments={uploadedDocuments}
            getHeaderText={getHeaderText}
            handleRemoveDocument={handleRemoveDocument}
            existingDocuments={existingDocuments}
            handleRemoveExistingDocument={handleRemoveExistingDocument}
            pendingDeletedExisting={pendingDeletedExisting}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            isDragging={isDragging}
            uploadError={uploadError}
            textDocuments={textDocuments}
            setTextDocuments={setTextDocuments}
            allUnSelectedChats={allUnSelectedChats}
            loadingChats={loadingChats}
            isGeneratingQuestions={isGeneratingQuestions}
            isStoringMessages={isStoringMessages}
            personalAiOptionOrder={personalAiOptionOrder}
            lastFetchParams={lastFetchParams}
            errors={errors}
            setPendingDeletedExisting={setPendingDeletedExisting}
            getAllPersonas={getAllPersonas}
            setAvailableTones={setAvailableTones}
            setAvailableRoles={setAvailableRoles}
            setPersonalAiOptionOrder={setPersonalAiOptionOrder}
            setLoadingTones={setLoadingTones}
            setLoadingRoles={setLoadingRoles}
            setLoadingDesc={setLoadingDesc}
            personas={personas}
            apiCallIdRef={apiCallIdRef}
            setFormErrors={setFormErrors}
            setGeneratedQuestions={setGeneratedQuestions}
            setUploadedDocuments={setUploadedDocuments}
            setIsGeneratingQuestions={setIsGeneratingQuestions}
            fetchPersonalityQuestions={fetchPersonalityQuestions}
            setIsGeneratingBatch={setIsGeneratingBatch}
            setStep={setStep}
            getFilesSize={getFilesSize}
            getTextDocumentsTotalSize={getTextDocumentsTotalSize}
            getExistingDocumentsSize={getExistingDocumentsSize}
            setIsStoringMessages={setIsStoringMessages}
            setPersonalityQuestions={setPersonalityQuestions}
            personalityQuestions={personalityQuestions}
            setErrors={setErrors}
            formatFileSize={formatFileSize}
            handleRestoreExistingDocument={handleRestoreExistingDocument}
            getTextSize={getTextSize}
            getCurrentTotalCount={getCurrentTotalCount}
            MAX_TOTAL_SIZE={MAX_TOTAL_SIZE}
            MAX_FILES={MAX_FILES}
            MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO={MAX_TOTAL_TEXT_SIZE_IN_SINGLE_GO}
            isGeneratingBatch={isGeneratingBatch}
            availableChats={availableChats}
            errorMess={errorMess}
            selectedChats={selectedChats}
            setSelectedChats={setSelectedChats}
            images={images}
            setIsSavePersonaDetails={setIsSavePersonaDetails}
            formInitialRef={formInitialRef}
            selectedChatsInitialRef={selectedChatsInitialRef}
            setLastFetchParams={setLastFetchParams}
            onDismissDuringPrep={handleDismissDuringPrep}
            pendingPrepTask={pendingPrepTask}
            setPendingPrepTask={setPendingPrepTask}
            onPrepProgress={(
              progress: number,
              stage: string,
              qualityPercent?: number,
            ) => {
              // Sync dialog polling updates to the card prepTasksMap in real-time
              const formattedLabel = formData.label
                ?.toLowerCase()
                .replace(/\s+/g, "-");
              const key = formData.personaId || formattedLabel;
              if (key) {
                setPrepTask(key, {
                  ...(prepTasksMap[key] || {
                    taskId: "",
                    label: formattedLabel,
                    personaName: formData.name,
                    startedAt: new Date().toISOString(),
                    formDataSnapshot: { ...formData },
                    selectedChatsSnapshot: [...selectedChats],
                  }),
                  lastProgress: progress,
                  lastStage: stage,
                  // Carry quality forward — only overwrite if BE sent a value
                  ...(qualityPercent != null && {
                    lastQualityPercent: qualityPercent,
                  }),
                });
              }
            }}
            removePrepTask={removePrepTask}
            deepDiveRetryTrigger={deepDiveRetryTrigger}
            onDeepDiveFailed={(snapshot) => {
              // Write a fresh failed entry to prepTasksMap so the card shows
              // "Stage 2: Deep-Dive — Failed" with a working Retry button.
              // sentinel taskId prefixed 'failed_dd_' so it's never polled
              // (background poller already filters failed=true tasks).
              const key = formData.personaId ||
                formData.label.toLowerCase().replace(/\s+/g, "-");
              setPrepTask(key, {
                taskId: `failed_dd_${Date.now()}`,
                label: formData.label.toLowerCase().replace(/\s+/g, "-"),
                personaId: formData.personaId || undefined,
                personaName: formData.name,
                startedAt: new Date().toISOString(),
                formDataSnapshot: { ...formData },
                selectedChatsSnapshot: [...selectedChats],
                prepStage: "deep_dive",
                questionsSnapshot: snapshot.questions,
                answersSnapshot: snapshot.answers,
                personalityQuestionsSnapshot: snapshot.personalityQuestions,
                lastProgress: 0,
                lastStage: "Stage 2: Deep-Dive — Failed",
                failed: true,
              });
            }}
          />
        }
      />
      <AbortOrSaveConfirmDialog
        abortConfirmOpen={abortConfirmOpen}
        IsSavePersonaDetails={IsSavePersonaDetails}
        handleCancelAbort={handleCancelAbort}
        setIsSavePersonaDetails={setIsSavePersonaDetails}
        toggleDialog={toggleDialog}
        handleConfirmAbort={handleConfirmAbort}
        aborting={aborting}
        isFinalAbortStart={isFinalAbortStart}
      />

      <ConfirmDeleteOrTrainDialog
        confirmOpen={confirmOpen}
        isPersonaTraing={isPersonaTraing}
        setConfirmOpen={setConfirmOpen}
        setIsPersonaTraining={setIsPersonaTraining}
        trainButtonText={trainButtonText}
        setTrainButtonText={setTrainButtonText}
        enqueueSnackbar={enqueueSnackbar}
        personas={personas}
        selectedId={selectedId}
        handleConfirmDelete={handleConfirmDelete}
        trainPersona={trainPersona}
        errorMess={errorMess}
        isFinalTrainIngStart={isFinalTrainIngStart}
        // setIsFinalTrainIngStart={setIsFinalTrainIngStart}
      />

      <PersonaLimitDialog
        isPersonaLimitReached={isPersonaLimitReached}
        setIsPersonaLimitReached={setIsPersonaLimitReached}
        onUpgradePlan={() => {
          /* optional: redirect to upgrade flow */
          handleOpenProTab();
        }}
      />

      <LabelLimitDialog
        labelLimitError={labelLimitError}
        setLabelLimitError={setLabelLimitError}
      />

      <PersonaVersionDialog
        open={!!versionDialogPersona}
        persona={versionDialogPersona}
        onClose={() => setVersionDialogPersona(null)}
        onRollback={(version: string) => {
          if (versionDialogPersona) {
            // Update card label directly — no API refetch needed
            setPersonaVersionLabels((prev) => ({
              ...prev,
              [versionDialogPersona.personaId]: version,
            }));
          }
        }}
        onRetrain={(incremental: boolean) => {
          if (versionDialogPersona) {
            trainPersona(versionDialogPersona, incremental);
          }
        }}
        userId={props.currentUserDetails.phoenixUserId}
        enqueueSnackbar={enqueueSnackbar}
        trainings={trainings}
      />

      <CustomTabPanel value={value} index={0}>
        <Box style={{ width: "100%" }}>
          <>
            {/* Personas grid start */}
            <Box
              ref={scrollRef}
              onWheel={onWheel}
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 2,
                p: 1,
                overflowX: "hidden",
                marginTop: "10px",
                width: "100%",
                position: "relative",
                paddingBottom:
                  errorMess && errorMess.length > 2 ? "8rem" : "2rem",
              }}
            >
              {personas.length === 0 &&
                (loader ? (
                  [...Array(2)].map((_, i) => (
                    <Skeleton
                      key={i}
                      variant="rounded"
                      width={250}
                      height={200}
                      animation="wave"
                    />
                  ))
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      py: 6,
                      px: 3,
                      width: "100%",
                      gridColumn: "1 / -1",
                    }}
                  >
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: "16px",
                        background:
                          "linear-gradient(135deg, rgba(74,130,225,0.12) 0%, rgba(118,75,162,0.12) 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        mb: 2,
                        boxShadow: "0 4px 16px rgba(74,130,225,0.12)",
                      }}
                    >
                      <Typography sx={{ fontSize: 26, lineHeight: 1 }}>
                        ✦
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "1rem",
                        color: "var(--rectify-text-primary, #1a1a2e)",
                        mb: 0.5,
                      }}
                    >
                      No personas yet
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.82rem",
                        color: "#999",
                        textAlign: "center",
                        maxWidth: 260,
                        mb: 2,
                      }}
                    >
                      Create an AI persona to get writing suggestions tailored
                      to your style.
                    </Typography>
                  </Box>
                ))}

              {personas.map((persona) => {
                // Look up prep state from the multi-task map
                const prepKey = persona.personaId || persona.label;
                const prepTask =
                  prepTasksMap[prepKey] || prepTasksMap[persona.label];
                const isPrepping = !!prepTask && !prepTask.completedResult;
                const isPrepReady = !!prepTask?.completedResult;

                return (
                  <MemoPersonaCard
                    key={persona.personaId}
                    persona={persona}
                    // imageObj={imageObj}
                    aimodal={aimodal}
                    labelChatCounts={(persona as any).selectedChats ? { [persona.personaId]: (persona as any).selectedChats.length } : stableLabelChatCounts}
                    errorMess={errorMess}
                    imageObj={images.find(
                      (item) =>
                        item.label.toLowerCase() ===
                        persona.personaImage?.toLowerCase(),
                    )}
                    handleEdit={handleEditCb}
                    handleDeleteClick={handleDeleteClickCb}
                    handleTrainPersona={handleTrainPersonaCb}
                    setAbortTargetPersonaId={handleAbortTargetPersonaIdCb}
                    setAbortConfirmOpen={handleAbortConfirmOpenCb}
                    handleCreatePersona={handleCreatePersonaCb}
                    handlecreationLimitReached={handlecreationLimitReachedCb}
                    openVersionHistory={openVersionHistoryCb}
                    activeVersionLabel={stableVersionLabels[persona.personaId]}
                    trainingProgress={trainingProgress[persona.personaId]}
                    cooldownHours={cooldowns[persona.personaId]}
                    isPreparing={isPrepping || isPrepReady}
                    prepProgress={isPrepReady ? 100 : prepTask?.lastProgress}
                    prepStageText={
                      isPrepReady
                        ? "✅ Ready — click to continue"
                        : prepTask?.lastStage
                    }
                    prepQualityPercent={prepTask?.lastQualityPercent}
                    onResumePrep={
                      (isPrepping || isPrepReady)
                        ? () => {
                            // ── FAILED DEEP-DIVE: retry from scratch ──
                            // The old taskId is dead on the server — re-polling it does nothing.
                            // Instead: restore state, navigate to step 6, fire a fresh request.
                            if (prepTask.failed && prepTask.prepStage === "deep_dive") {
                              // Clear the dead task so the card stops showing "Failed"
                              const key = persona.personaId || prepTask.label;
                              removePrepTask(key);
                              removePrepTask(prepTask.label);
                              // Restore form + chat state from the snapshot
                              setFormData(prepTask.formDataSnapshot);
                              setSelectedChats(prepTask.selectedChatsSnapshot);
                              // Restore the first-stage Q&A so deep-dive has context
                              if (prepTask.questionsSnapshot) {
                                setGeneratedQuestions(prepTask.questionsSnapshot);
                                setPersonalityQuestions(
                                  prepTask.personalityQuestionsSnapshot || []
                                );
                                setQuestionAnswers(prepTask.answersSnapshot || []);
                              }
                              setIsEditing(!!prepTask.formDataSnapshot?.personaId);
                              setPersonaShowDialog(true);
                              // Set step=6 + increment trigger in the same React batch.
                              // The dialog's useEffect fires after the render where all
                              // restored Q&A state is committed — no stale-closure risk.
                              setStep(6);
                              setDeepDiveRetryTrigger((n) => n + 1);
                              return;
                            }
                            // ── NORMAL RESUME (in-progress or ready) ──
                            setFormData(prepTask.formDataSnapshot);
                            setSelectedChats(prepTask.selectedChatsSnapshot);
                            setPendingPrepTask(prepTask);
                            setIsStoringMessages(true);
                            setPersonaShowDialog(true);
                          }
                        : undefined
                    }
                  />
                );
              })}
            </Box>
          </>
        </Box>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        {/* Training Queue Dialog */}
        <Box
          sx={{
            p: 2,
            minHeight: 240,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Passing onAbortSuccess to refresh persona list after user cancels a queued job */}
          <TrainingQueue
            trainings={trainings}
            currentUserDetails={props.currentUserDetails}
            personas={personas}
            setTrainingsFunc={setTrainingsFunc}
            checkIfThisPersonaIsTraining={checkIfThisPersonaIsTraining}
            trainingProgress={trainingProgress}
            personaVersionLabels={personaVersionLabels}
          />
        </Box>
      </CustomTabPanel>
    </>
  );
}

// Remove the export statement as the function is not defined
export default UserPersona;
