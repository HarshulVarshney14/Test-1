import * as React from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

interface AlertProps {
  setIsOpen: any;
  isOpen: boolean;
  isConfirmed: any;
  message: string;
}
export default function AlertDialog({
  setIsOpen,
  isOpen,
  isConfirmed,
  message,
}: AlertProps) {
  const clickHander = (status: boolean) => {
    isConfirmed(status);
    setIsOpen(false);
  };

  return (
    <React.Fragment>
      <Dialog
        open={isOpen}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        PaperProps={{
          sx: {
            backgroundColor: "var(--rectify-bg-primary, #ffffff)",
            color: "var(--rectify-text-primary, #1e293b)",
            borderRadius: "16px",
            border: "1px solid var(--rectify-border, rgba(74,130,225,0.15))",
            boxShadow: "0 8px 32px rgba(0,0,0,0.28)",
            minWidth: "280px",
          },
        }}
      >
        <DialogTitle
          id="alert-dialog-title"
          sx={{
            color: "var(--rectify-text-primary, #1e293b)",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 700,
            fontSize: "1rem",
            pb: 1,
          }}
        >
          {"Confirm"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText
            id="alert-dialog-description"
            sx={{
              color: "var(--rectify-text-secondary, #64748b)",
              fontFamily: "'Inter', sans-serif",
              fontSize: "0.9rem",
            }}
          >
            {message}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 2, gap: "8px" }}>
          <Button
            onClick={() => clickHander(false)}
            variant="outlined"
            sx={{
              color: "var(--rectify-error, #d32f2f)",
              borderColor: "var(--rectify-error, #d32f2f)",
              borderRadius: "10px",
              textTransform: "capitalize",
              fontWeight: 600,
              fontFamily: "'Inter', sans-serif",
              "&:hover": {
                backgroundColor: "rgba(211,47,47,0.06)",
                borderColor: "var(--rectify-error, #d32f2f)",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => clickHander(true)}
            autoFocus
            variant="contained"
            sx={{
              backgroundColor: "var(--rectify-text-link, #4a82e1)",
              color: "#fff",
              borderRadius: "10px",
              textTransform: "capitalize",
              fontWeight: 600,
              fontFamily: "'Inter', sans-serif",
              "&:hover": {
                backgroundColor: "var(--rectify-text-link, #3b6ec2)",
                opacity: 0.9,
              },
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
