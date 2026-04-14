import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

interface DisconnectConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  appName: string;
  onConfirm: () => void;
}

export const DisconnectConfirmDialog: React.FC<
  DisconnectConfirmDialogProps
> = ({ open, onClose, appName, onConfirm }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      PaperProps={{
        sx: {
          zIndex: 9999999,
          width: "28rem",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 24px 48px rgba(0,0,0,0.12)",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 700,
          fontSize: "1.05rem",
          color: "var(--rectify-text-primary, #1a1a2e)",
          pb: "8px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <WarningAmberRoundedIcon
          sx={{ color: "#ed6c02", fontSize: "1.4rem" }}
        />
        Disconnect {appName}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: "0.9rem", color: "var(--rectify-text-secondary, #555)", lineHeight: 1.6 }}>
          Are you sure you want to disconnect <strong>{appName}</strong>? This
          will revoke access and you'll need to reconnect to use it again.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", pt: "8px" }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: "capitalize",
            fontWeight: 600,
            fontSize: "0.85rem",
            borderRadius: "10px",
            color: "var(--rectify-text-secondary, #555)",
            px: "20px",
            "&:hover": { backgroundColor: "rgba(0,0,0,0.04)" },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="outlined"
          sx={{
            textTransform: "capitalize",
            fontWeight: 600,
            fontSize: "0.85rem",
            borderRadius: "10px",
            borderColor: "rgba(211,47,47,0.3)",
            color: "#d32f2f",
            px: "20px",
            "&:hover": {
              borderColor: "#d32f2f",
              backgroundColor: "rgba(211,47,47,0.04)",
            },
          }}
        >
          Disconnect
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default React.memo(DisconnectConfirmDialog);
