import React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

interface ClearConversationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ClearConversationDialog: React.FC<
  ClearConversationDialogProps
> = ({ open, onClose, onConfirm }) => {
  const handleConfirm = () => {
    onConfirm();
    onClose(); 
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="clear-conversation-dialog-title"
      aria-describedby="clear-conversation-dialog-description"
      PaperProps={{
        style: {
          borderRadius: "20px",
          padding: "12px 8px",
          minWidth: "300px",
          background: "var(--rectify-bg-secondary, #edf2fb)",
          border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.15))",
          boxShadow:
            "0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(74,130,225,0.08)",
          fontFamily: "'Inter', sans-serif",
        },
      }}
      BackdropProps={{
        style: {
          backgroundColor: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(4px)",
        },
      }}
    >
      <DialogTitle
        id="clear-conversation-dialog-title"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          fontSize: "15px",
          fontWeight: 600,
          color: "var(--rectify-text-primary, #1a2b4a)",
          padding: "12px 20px 8px",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
            background: "var(--rectify-hover-bg, rgba(234, 67, 53, 0.10))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <DeleteSweepIcon style={{ color: "var(--rectify-error, #ea4335)", fontSize: "16px" }} />
        </div>
        Clear Conversation
      </DialogTitle>
      <DialogContent style={{ padding: "4px 20px 12px" }}>
        <DialogContentText
          id="clear-conversation-dialog-description"
          style={{
            fontSize: "12.5px",
            color: "var(--rectify-text-secondary, #6b7a90)",
            lineHeight: 1.5,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Are you sure you want to clear this conversation? This action cannot
          be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions style={{ padding: "4px 16px 12px", gap: "8px" }}>
        <Button
          onClick={onClose}
          size="small"
          style={{
            borderRadius: "18px",
            padding: "5px 16px",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "none",
            color: "var(--rectify-text-secondary, #6b7a90)",
            border: "1px solid var(--rectify-border, rgba(74, 130, 225, 0.18))",
            background: "var(--rectify-bg-primary, #ffffff)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          size="small"
          startIcon={<DeleteSweepIcon style={{ fontSize: "14px" }} />}
          autoFocus
          style={{
            borderRadius: "18px",
            padding: "5px 16px",
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "none",
            color: "#ffffff",
            background: "linear-gradient(135deg, var(--rectify-error, #ea4335), var(--rectify-error-hover, #c5221f))",
            boxShadow: "0 2px 6px rgba(234, 67, 53, 0.2)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Clear
        </Button>
      </DialogActions>
    </Dialog>
  );
};
