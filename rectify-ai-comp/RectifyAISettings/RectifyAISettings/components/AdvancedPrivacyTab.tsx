import React from "react";
import {
  Typography,
  Stack,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

interface AdvancedPrivacyTabProps {
  deleteDataDialogOpen: boolean;
  onCloseDeleteDataDialog: () => void;
  deleteDataRunning: boolean;
  deleteDataCountdown: number;
  onPerformDeleteUserData: () => void;

  deleteAccountDialogOpen: boolean;
  onCloseDeleteAccountDialog: () => void;
  deleteAccountRunning: boolean;
  deleteAccountCountdown: number;
  onPerformDeleteAccount: () => void;

  logoutInsteadRunning: boolean;
  logoutInsteadCountdown: number;
  onLogoutInstead: () => void;

  processingDelete: boolean;
  onOpenDeleteDataDialog: () => void;
  onOpenDeleteAccountDialog: () => void;
  onCloseSettings: () => void;
}

export const AdvancedPrivacyTab: React.FC<AdvancedPrivacyTabProps> = ({
  deleteDataDialogOpen,
  onCloseDeleteDataDialog,
  deleteDataRunning,
  deleteDataCountdown,
  onPerformDeleteUserData,
  deleteAccountDialogOpen,
  onCloseDeleteAccountDialog,
  deleteAccountRunning,
  deleteAccountCountdown,
  onPerformDeleteAccount,
  logoutInsteadRunning,
  logoutInsteadCountdown,
  onLogoutInstead,
  processingDelete,
  onOpenDeleteDataDialog,
  onOpenDeleteAccountDialog,
  onCloseSettings,
}) => {
  return (
    <>
      <Typography
        sx={{ fontSize: "14px", color: "#777", mb: "20px", lineHeight: "20px" }}
      >
        Manage your personal data and account. Deleting data is permanent and
        cannot be undone.
      </Typography>

      <Stack direction="row" spacing={2}>
        <Button
          variant="outlined"
          onClick={onOpenDeleteDataDialog}
          sx={{
            textTransform: "capitalize",
            fontWeight: 600,
            fontSize: "14px",
            borderRadius: "10px",
            borderColor: "rgba(237,108,2,0.3)",
            color: "#ed6c02",
            px: "20px",
            py: "8px",
            "&:hover": {
              borderColor: "#ed6c02",
              backgroundColor: "rgba(237,108,2,0.04)",
            },
          }}
        >
          Delete Data
        </Button>

        <Button
          variant="outlined"
          onClick={onOpenDeleteAccountDialog}
          sx={{
            textTransform: "capitalize",
            fontWeight: 600,
            fontSize: "14px",
            borderRadius: "10px",
            borderColor: "rgba(211,47,47,0.3)",
            color: "#d32f2f",
            px: "20px",
            py: "8px",
            "&:hover": {
              borderColor: "#d32f2f",
              backgroundColor: "rgba(211,47,47,0.04)",
            },
          }}
        >
          Delete Account Permanently
        </Button>
      </Stack>

      {/* Delete data dialog */}
      <Dialog
        open={deleteDataDialogOpen}
        onClose={onCloseDeleteDataDialog}
        PaperProps={{ sx: { borderRadius: "16px", maxWidth: 448 } }}
      >
        <DialogTitle sx={{ fontSize: "16px", fontWeight: 700 }}>Delete saved data</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "14px", lineHeight: "20px", color: "var(--rectify-text-secondary, #555)" }}>
            This will permanently remove all personalized models, training data,
            conversation history, uploaded files and custom prompts. This action
            cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
          <Button
            onClick={onCloseDeleteDataDialog}
            disabled={processingDelete}
            sx={{
              fontSize: "14px",
              textTransform: "capitalize",
              borderRadius: "10px",
              color: "var(--rectify-text-secondary, #555)",
              px: "16px",
              "&:hover": { backgroundColor: "rgba(0,0,0,0.04)" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={onPerformDeleteUserData}
            disabled={processingDelete || deleteDataRunning}
            sx={{
              fontSize: "14px",
              fontWeight: 600,
              textTransform: "capitalize",
              borderRadius: "10px",
              borderColor: "rgba(211,47,47,0.3)",
              color: "#d32f2f",
              px: "16px",
              "&:hover": { backgroundColor: "rgba(211,47,47,0.04)" },
            }}
          >
            {processingDelete
              ? "Deleting..."
              : deleteDataRunning
                ? `Delete (${deleteDataCountdown}s)`
                : "Delete my saved data"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete account dialog */}
      <Dialog
        open={deleteAccountDialogOpen}
        onClose={() => (!logoutInsteadRunning ? onCloseDeleteAccountDialog() : null)}
        PaperProps={{ sx: { borderRadius: "16px", maxWidth: 512 } }}
      >
        <DialogTitle sx={{ fontSize: "16px", fontWeight: 700 }}>
          Delete account permanently — erase AI learning
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "14px", lineHeight: "20px", mb: "12px", color: "var(--rectify-text-secondary, #555)" }}>
            Deleting your account will permanently remove your profile <strong>and all AI learning associated with it</strong>.
          </Typography>

          <Box component="ul" sx={{ pl: "20px", "& li": { fontSize: "14px", mb: "4px" } }}>
            <li>Your personalized AI models and training data</li>
            <li>Conversation summaries and insights</li>
            <li>Uploaded files and attachments</li>
            <li>Custom prompts and preferences</li>
          </Box>

          <Typography
            sx={{
              fontSize: "14px",
              lineHeight: "20px",
              mt: "12px",
              p: "12px 16px",
              borderRadius: "10px",
              background: "rgba(74,130,225,0.04)",
              border: "1px solid rgba(74,130,225,0.1)",
            }}
          >
            If you only want to stop using Rectify AI without removing the learning we've built about you, you can <strong>logout instead</strong>.
          </Typography>

          {logoutInsteadRunning && (
            <Typography sx={{ mt: "12px", fontSize: "14px", color: "#888" }}>
              Logging out in {logoutInsteadCountdown}s...
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ px: "24px", pb: "20px", pt: "4px" }}>
          <Button
            onClick={() => { if (!logoutInsteadRunning) onCloseDeleteAccountDialog(); }}
            disabled={logoutInsteadRunning}
            sx={{
              fontSize: "14px",
              borderRadius: "10px",
              color: "var(--rectify-text-secondary, #555)",
              px: "16px",
              "&:hover": { backgroundColor: "rgba(0,0,0,0.04)" },
            }}
          >
            Close
          </Button>

          <Button
            onClick={onLogoutInstead}
            disabled={logoutInsteadRunning || processingDelete}
            sx={{
              fontSize: "14px",
              borderRadius: "10px",
              color: "var(--rectify-text-link, #4a82e1)",
              border: "1px solid rgba(74,130,225,0.3)",
              px: "16px",
              "&:hover": { backgroundColor: "rgba(74,130,225,0.04)" },
            }}
          >
            {logoutInsteadRunning
              ? `Logout (${logoutInsteadCountdown}s)`
              : "Logout instead"}
          </Button>

          <Button
            onClick={onPerformDeleteAccount}
            disabled={processingDelete || logoutInsteadRunning || deleteAccountRunning}
            sx={{
              fontSize: "14px",
              borderRadius: "10px",
              borderColor: "rgba(211,47,47,0.3)",
              color: "#d32f2f",
              border: "1px solid rgba(211,47,47,0.3)",
              px: "16px",
              "&:hover": { backgroundColor: "rgba(211,47,47,0.04)" },
            }}
          >
            {processingDelete
              ? "Deleting..."
              : deleteAccountRunning
                ? `Delete (${deleteAccountCountdown}s)`
                : "Delete account"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default React.memo(AdvancedPrivacyTab);