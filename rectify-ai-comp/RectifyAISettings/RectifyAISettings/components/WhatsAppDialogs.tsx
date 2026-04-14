import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";

interface WhatsAppDialogsProps {
  openQrModal: boolean;
  onCloseQrModal: () => void;
  qrCode: string;
  accountMismatchDialog: boolean;
  onCloseMismatchDialog: () => void;
  onTryMismatchAgain: () => void;
  currentWhatsAppAccount: string;
}

export const WhatsAppDialogs: React.FC<WhatsAppDialogsProps> = ({
  openQrModal,
  onCloseQrModal,
  qrCode,
  accountMismatchDialog,
  onCloseMismatchDialog,
  onTryMismatchAgain,
}) => {
  const settingDialogStyle = {
    width: "53rem",
    maxWidth: "none",
    height: "25rem",
  };

  return (
    <>
      {/* QR Code Dialog */}
      <Dialog
        open={openQrModal}
        onClose={onCloseQrModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{ style: { ...settingDialogStyle, zIndex: 9999999 } }}
      >
        <DialogTitle>Scan to Connect WhatsApp</DialogTitle>
        <DialogContent style={{ textAlign: "center" }}>
          {qrCode ? (
            <canvas id="qrcode" />
          ) : (
            <Typography>Waiting for QR code...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onCloseQrModal}  sx={{ backgroundColor: "red" ,color:"#ffff", textTransform:"capitalize"}}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Account Mismatch Dialog */}
      <Dialog
        open={accountMismatchDialog}
        onClose={onCloseMismatchDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{ style: { ...settingDialogStyle, zIndex: 9999999 } }}
      >
        <DialogTitle sx={{ color: "error.main" }}>
          WhatsApp Account Mismatch
        </DialogTitle>
        <DialogContent>
          <Typography paragraph>
            You're trying to connect with a different WhatsApp account.
          </Typography>
          <Typography paragraph style={{ marginTop: "16px" }}>
            To continue, please:
          </Typography>
          <ul>
            <li>
              <b>Scan the QR code with your current WhatsApp account.</b>
            </li>
          </ul>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={onTryMismatchAgain}
            variant="contained"
            color="primary"
          >
            Try Again
          </Button>
          <Button
            onClick={onCloseMismatchDialog}
            variant="contained"
            color="error"
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default React.memo(WhatsAppDialogs);
