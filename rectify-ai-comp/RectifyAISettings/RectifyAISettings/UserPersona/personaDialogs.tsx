// PersonaDialogs.tsx
import React, { Dispatch, SetStateAction } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
} from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { Persona } from "./userPersonaMain";

const premiumPaper = {
  sx: {
    borderRadius: "16px",
    boxShadow: "var(--rectify-shadow-elevated, 0 24px 48px rgba(0,0,0,0.12))",
    maxWidth: "28rem",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    color: "var(--rectify-text-primary, #1a1a2e)",
  },
};

const btnBase = {
  textTransform: "capitalize" as const,
  fontWeight: 600,
  fontSize: "0.85rem",
  borderRadius: "10px",
  px: "16px",
  py: "6px",
};

const cancelBtn = {
  ...btnBase,
  color: "var(--rectify-text-secondary, #666)",
  "&:hover": { backgroundColor: "var(--rectify-hover-bg, rgba(0,0,0,0.04))" },
};

const dangerBtn = {
  ...btnBase,
  borderColor: "var(--rectify-border, rgba(211,47,47,0.3))",
  color: "var(--rectify-error, #d32f2f)",
  border: "1px solid var(--rectify-border, rgba(211,47,47,0.3))",
  "&:hover": {
    borderColor: "var(--rectify-error, #d32f2f)",
    backgroundColor: "var(--rectify-hover-bg, rgba(211,47,47,0.04))",
  },
  "&.Mui-disabled": {
    borderColor: "var(--rectify-border, rgba(0,0,0,0.1))",
    color: "var(--rectify-text-secondary, rgba(0,0,0,0.3))",
  },
};

const primaryBtn = {
  ...btnBase,
  borderColor: "var(--rectify-border, rgba(74,130,225,0.3))",
  color: "var(--rectify-text-link, #4a82e1)",
  border: "1px solid var(--rectify-border, rgba(74,130,225,0.3))",
  "&:hover": {
    borderColor: "var(--rectify-text-link, #4a82e1)",
    backgroundColor: "var(--rectify-hover-bg, rgba(74,130,225,0.04))",
  },
};

const successBtn = {
  ...btnBase,
  borderColor: "var(--rectify-border, rgba(46,125,50,0.3))",
  color: "var(--rectify-success, #2e7d32)",
  border: "1px solid var(--rectify-border, rgba(46,125,50,0.3))",
  "&:hover": {
    borderColor: "var(--rectify-success, #2e7d32)",
    backgroundColor: "var(--rectify-hover-bg, rgba(46,125,50,0.04))",
  },
  "&.Mui-disabled": {
    borderColor: "var(--rectify-border, rgba(0,0,0,0.1))",
    color: "var(--rectify-text-secondary, rgba(0,0,0,0.3))",
  },
};

const titleSx = {
  fontWeight: 700,
  fontSize: "1.05rem",
  color: "var(--rectify-text-primary, #1a1a2e)",
  pb: "4px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const bodySx = { fontSize: "0.9rem", color: "var(--rectify-text-secondary, #666)", lineHeight: 1.6 };

/**
 * Abort / "Save Persona Details" confirmation dialog
 */
export function AbortOrSaveConfirmDialog({
  abortConfirmOpen,
  IsSavePersonaDetails,
  handleCancelAbort,
  setIsSavePersonaDetails,
  toggleDialog,
  handleConfirmAbort,
  aborting = false,
  isFinalAbortStart,
}: {
  abortConfirmOpen: boolean;
  IsSavePersonaDetails: boolean;
  handleCancelAbort: () => void;
  setIsSavePersonaDetails: (v: boolean) => void;
  toggleDialog: () => void;
  handleConfirmAbort: () => void;
  aborting?: boolean;
  isFinalAbortStart: boolean;
}) {
  return (
    <Dialog
      open={abortConfirmOpen || IsSavePersonaDetails}
      onClose={handleCancelAbort}
      PaperProps={premiumPaper}
      style={{
        display: abortConfirmOpen || IsSavePersonaDetails ? "block" : "none",
      }}
    >
      <DialogTitle sx={titleSx}>
        <WarningAmberRoundedIcon
          sx={{ color: "#ed6c02", fontSize: "1.3rem" }}
        />
        {IsSavePersonaDetails
          ? "Confirm Cancellation"
          : abortConfirmOpen && "Cancel Ongoing Training?"}
      </DialogTitle>
      <DialogContent>
        <Typography sx={bodySx}>
          {IsSavePersonaDetails
            ? "Are you sure you want to cancel this action? Any unsaved changes will be lost."
            : abortConfirmOpen &&
              "If you stop now, you'll need to wait 24 hours before training again."}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px", flexWrap: "wrap", gap: "6px" }}>
        <Button
          onClick={() => {
            if (IsSavePersonaDetails) {
              setIsSavePersonaDetails(false);
            } else {
              handleCancelAbort();
            }
          }}
          sx={primaryBtn}
        >
          No, Keep Going
        </Button>

        <Button
          onClick={IsSavePersonaDetails ? toggleDialog : handleConfirmAbort}
          autoFocus
          disabled={isFinalAbortStart}
          sx={dangerBtn}
        >
          {IsSavePersonaDetails
            ? "Yes, Cancel"
            : aborting
              ? abortConfirmOpen && "Aborting..."
              : abortConfirmOpen && "Abort Training"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Confirm dialog used for either deletion or training confirmation
 */
export function ConfirmDeleteOrTrainDialog({
  confirmOpen,
  isPersonaTraing,
  setConfirmOpen,
  setIsPersonaTraining,
  trainButtonText,
  setTrainButtonText,
  enqueueSnackbar,
  personas,
  selectedId,
  handleConfirmDelete,
  trainPersona,
  errorMess,
  isFinalTrainIngStart,
}: {
  confirmOpen: boolean;
  isPersonaTraing: Persona | null;
  setConfirmOpen: (v: boolean) => void;
  setIsPersonaTraining: Dispatch<SetStateAction<Persona | null>>;
  trainButtonText: string;
  setTrainButtonText: (t: string) => void;
  enqueueSnackbar: (m: string, opts?: any) => void;
  personas: any[];
  selectedId?: string | null;
  handleConfirmDelete: () => void;
  trainPersona: (persona: Persona, incremental?: boolean) => Promise<void>;
  errorMess?: string;
  isFinalTrainIngStart: boolean;
}) {
  const isTrainingMode = Boolean(isPersonaTraing);
  const persona = personas.find((p) => p.personaId === selectedId);
  const wasPreviouslyTrained = !!(
    isPersonaTraing?.lastTrainedAt ||
    (isPersonaTraing?.percentageTrained && isPersonaTraing.percentageTrained >= 100)
  );

  const handleTrain = async (incremental?: boolean) => {
    if (errorMess && errorMess.includes("App not connected")) {
      enqueueSnackbar("Please connect the app first.", {
        variant: "error",
        autoHideDuration: 3000,
      });
      return;
    }
    setTrainButtonText("Preparing to train...");
    isPersonaTraing && (await trainPersona(isPersonaTraing, incremental));
  };

  return (
    <Dialog
      open={confirmOpen || Boolean(isPersonaTraing)}
      onClose={() => {
        if (trainButtonText === "Preparing to train...") return;
        setConfirmOpen(false);
        setIsPersonaTraining(null);
      }}
      PaperProps={premiumPaper}
    >
      <DialogTitle sx={titleSx}>
        <WarningAmberRoundedIcon
          sx={{
            color: isTrainingMode ? "var(--rectify-text-link, #4a82e1)" : "var(--rectify-error, #d32f2f)",
            fontSize: "1.3rem",
          }}
        />
        {isTrainingMode
          ? wasPreviouslyTrained
            ? "Retrain Persona"
            : "Start Training"
          : "Confirm Deletion"}
      </DialogTitle>
      <DialogContent>
        {isTrainingMode ? (
          <Box>
            <Box
              sx={{
                p: "12px 16px",
                borderRadius: "10px",
                background: "var(--rectify-hover-bg, rgba(74,130,225,0.04))",
                border: "1px solid var(--rectify-border, rgba(74,130,225,0.1))",
              }}
            >
              <Typography sx={{ ...bodySx, fontSize: "0.85rem" }}>
                To avoid frequent changes, a persona can be retrained once every
                24 hours.
              </Typography>
            </Box>

            {wasPreviouslyTrained && (
              <Box sx={{ mt: 2 }}>
                <Typography
                  sx={{ fontSize: "0.78rem", color: "var(--rectify-text-secondary, #888)", mb: 0.5 }}
                >
                  <b style={{ color: "var(--rectify-success, #2e7d32)" }}>♻️ Update Training</b> — Faster. Keeps
                  what your persona knows and adds new learning on top.
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: "var(--rectify-text-secondary, #888)" }}>
                  <b style={{ color: "var(--rectify-error, #d32f2f)" }}>🔄 Full Train</b> — Starts
                  from scratch. Use if you want to significantly change its style.
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Typography sx={bodySx}>
            {"Are you sure you want to delete this persona? This action cannot be undone."}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
        <Button
          onClick={() => {
            setConfirmOpen(false);
            setIsPersonaTraining(null);
          }}
          disabled={isFinalTrainIngStart}
          sx={cancelBtn}
        >
          Cancel
        </Button>

        {isTrainingMode ? (
          wasPreviouslyTrained ? (
            <>
              <Button
                disabled={isFinalTrainIngStart}
                onClick={async (e: React.MouseEvent) => {
                  e.stopPropagation();
                  await handleTrain(true);
                }}
                sx={{
                  ...successBtn,
                  backgroundColor: isFinalTrainIngStart
                    ? "var(--rectify-border, rgba(46,125,50,0.3))"
                    : "var(--rectify-success, #2e7d32)",
                  "&:hover": {
                    backgroundColor: "var(--rectify-success, #2e7d32)",
                    opacity: 0.85,
                  },
                }}
              >
                {isFinalTrainIngStart
                  ? "Preparing to train..."
                  : "♻️ Update Training"}
              </Button>
              <Button
                disabled={isFinalTrainIngStart}
                onClick={async (e: React.MouseEvent) => {
                  e.stopPropagation();
                  await handleTrain(false);
                }}
                sx={{
                  ...successBtn,
                  backgroundColor: isFinalTrainIngStart
                    ? "var(--rectify-border, rgba(211,47,47,0.3))"
                    : "var(--rectify-error, #d32f2f)",
                  "&:hover": {
                    backgroundColor: "var(--rectify-error, #d32f2f)",
                    opacity: 0.85,
                  },
                }}
              >
                {isFinalTrainIngStart
                  ? "Preparing to train..."
                  : "🔄 Full Train"}
              </Button>
            </>
          ) : (
            <Button
              disabled={isFinalTrainIngStart}
              onClick={async (e: React.MouseEvent) => {
                e.stopPropagation();
                await handleTrain();
              }}
              sx={successBtn}
            >
              {isFinalTrainIngStart ? "Preparing to train..." : trainButtonText}
            </Button>
          )
        ) : (
          <Button onClick={handleConfirmDelete} sx={dangerBtn}>
            Delete
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

/**
 * Activation / Deactivation confirmation dialog
 */
/**
 * Persona limit reached dialog
 */
export function PersonaLimitDialog({
  isPersonaLimitReached,
  setIsPersonaLimitReached,
  onUpgradePlan,
}: {
  isPersonaLimitReached: boolean;
  setIsPersonaLimitReached: (v: boolean) => void;
  onUpgradePlan?: () => void;
}) {
  return (
    <Dialog
      open={isPersonaLimitReached}
      onClose={() => setIsPersonaLimitReached(false)}
      PaperProps={premiumPaper}
      data-testid="persona-limit-dialog"
    >
      <DialogTitle sx={titleSx}>
        <WarningAmberRoundedIcon
          sx={{ color: "var(--rectify-warning, #ed6c02)", fontSize: "1.3rem" }}
        />
        Persona Limit Reached
      </DialogTitle>
      <DialogContent>
        <Typography sx={bodySx}>
          Free accounts are limited to 5 personas. To create more personas,
          please upgrade to the Pro plan for unlimited persona creation.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
        <Button
          onClick={() => setIsPersonaLimitReached(false)}
          sx={cancelBtn}
          data-testid="persona-limit-cancel-btn"
        >
          Cancel
        </Button>
        <Button
          onClick={() => {
            setIsPersonaLimitReached(false);
            onUpgradePlan?.();
          }}
          sx={primaryBtn}
          data-testid="persona-limit-upgrade-btn"
        >
          Upgrade Plan
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Label limit error dialog
 */
export function LabelLimitDialog({
  labelLimitError,
  setLabelLimitError,
}: {
  labelLimitError?: string | null;
  setLabelLimitError: (v: string | null) => void;
}) {
  return (
    <Dialog
      open={!!labelLimitError}
      onClose={() => setLabelLimitError(null)}
      PaperProps={premiumPaper}
    >
      <DialogTitle sx={titleSx}>
        <WarningAmberRoundedIcon
          sx={{ color: "var(--rectify-warning, #ed6c02)", fontSize: "1.3rem" }}
        />
        Label Limit Reached
      </DialogTitle>
      <DialogContent>
        <Typography sx={bodySx}>{labelLimitError}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
        <Button onClick={() => setLabelLimitError(null)} sx={primaryBtn}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}
