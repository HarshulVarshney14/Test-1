import { useState, useCallback, useRef, useEffect } from "react";
import { enqueueSnackbar } from "notistack";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import { apihandlerForAccountOperations } from "../../../../src/utils/ApiHandler";

export const useDeleteAccount = (
  phoenixUserId: string | undefined,
  logout: () => void,
  handleClose: () => void,
) => {
  const [deleteDataDialogOpen, setDeleteDataDialogOpen] = useState(false);
  const [deleteAccountDialogOpen, setDeleteAccountDialogOpen] = useState(false);
  const [processingDelete, setProcessingDelete] = useState(false);

  const [deleteDataCountdown, setDeleteDataCountdown] = useState(0);
  const [deleteDataRunning, setDeleteDataRunning] = useState(false);

  const [deleteAccountCountdown, setDeleteAccountCountdown] = useState(0);
  const [deleteAccountRunning, setDeleteAccountRunning] = useState(false);

  const [logoutInsteadCountdown, setLogoutInsteadCountdown] = useState(0);
  const [logoutInsteadRunning, setLogoutInsteadRunning] = useState(false);

  const deleteDataTimerRef = useRef<number | null>(null);
  const deleteAccountTimerRef = useRef<number | null>(null);

  const clearTimer = (ref: React.MutableRefObject<number | null>) => {
    if (ref.current) {
      window.clearInterval(ref.current);
      ref.current = null;
    }
  };

  const removeLocalData = useCallback((action = "") => {
    const keys = [
      "isActivePersonaChange",
      "LTR_ROLE_TYPE",
      "chatBasedRoleState",
      "fetchedUpgradedChat",
      "grammarCheckEnabled",
      "initialUser",
      "isNewUser",
      "memoryEnabled",
      "translateEnabled",
      "translateLanguage",
      "selected_aiModel",
      "active_persona_id",
    ];
    keys.forEach((k) => localStorage.removeItem(k));

    if (action === "DELETE_ACCOUNT") {
      [
        "phoenixLoginToken",
        "LoginEmail",
        "loginUserName",
        "rectifyAILastActiveAt",
        "rectifyAILastRefreshAt",
      ].forEach((k) => localStorage.removeItem(k));
    }

    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("phoenix_") || key.startsWith("rectify_ai_"))) {
        localStorage.removeItem(key);
      }
    }

    setTimeout(() => window.location.reload(), 1000);
  }, []);

  const openDeleteDataDialog = useCallback(() => {
    clearTimer(deleteDataTimerRef);
    setDeleteDataDialogOpen(true);
    setDeleteDataCountdown(5);
    setDeleteDataRunning(true);

    deleteDataTimerRef.current = window.setInterval(() => {
      setDeleteDataCountdown((prev) => {
        if (prev <= 1) {
          clearTimer(deleteDataTimerRef);
          setDeleteDataRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const closeDeleteDataDialog = useCallback(() => {
    clearTimer(deleteDataTimerRef);
    setDeleteDataDialogOpen(false);
    setDeleteDataCountdown(0);
    setDeleteDataRunning(false);
  }, []);

  const openDeleteAccountDialog = useCallback(() => {
    clearTimer(deleteAccountTimerRef);
    setDeleteAccountDialogOpen(true);
    setDeleteAccountCountdown(5);
    setDeleteAccountRunning(true);

    deleteAccountTimerRef.current = window.setInterval(() => {
      setDeleteAccountCountdown((prev) => {
        if (prev <= 1) {
          clearTimer(deleteAccountTimerRef);
          setDeleteAccountRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const closeDeleteAccountDialog = useCallback(() => {
    clearTimer(deleteAccountTimerRef);
    setDeleteAccountDialogOpen(false);
    setDeleteAccountCountdown(0);
    setDeleteAccountRunning(false);
    setLogoutInsteadCountdown(0);
    setLogoutInsteadRunning(false);
  }, []);

  const performDeleteUserData = useCallback(async () => {
    if (deleteDataRunning || processingDelete) return;
    setProcessingDelete(true);
    clearTimer(deleteDataTimerRef);

    try {
      await apihandlerForAccountOperations("POST", {
        request: "deleteUserData",
        userId: phoenixUserId,
        whatsappUserId: await getWhatsAppUserId(),
      });
      setProcessingDelete(false);
      setDeleteDataDialogOpen(false);
      enqueueSnackbar("Your data is deleted", {
        variant: "success",
        autoHideDuration: 3000,
      });
      handleClose();
      removeLocalData();
    } catch (err) {
      enqueueSnackbar("Error occured while deleting data", {
        variant: "error",
      });
      setProcessingDelete(false);
    }
  }, [
    deleteDataRunning,
    processingDelete,
    phoenixUserId,
    handleClose,
    removeLocalData,
  ]);

  const performDeleteAccount = useCallback(async () => {
    if (deleteAccountRunning || logoutInsteadRunning || processingDelete)
      return;
    setProcessingDelete(true);
    clearTimer(deleteAccountTimerRef);

    try {
      await apihandlerForAccountOperations("DELETE", {
        request: "deleteAccount",
        userId: phoenixUserId,
        whatsappUserId: await getWhatsAppUserId(),
        confirm: "DELETE_ACCOUNT",
        logout,
      });
      setProcessingDelete(false);
      setDeleteAccountDialogOpen(false);
      removeLocalData("DELETE_ACCOUNT");
    } catch (err) {
      setProcessingDelete(false);
      enqueueSnackbar("Error occured while deleting account", {
        variant: "error",
      });
    }
  }, [
    deleteAccountRunning,
    logoutInsteadRunning,
    processingDelete,
    phoenixUserId,
    logout,
    removeLocalData,
  ]);

  const handleLogoutInstead = useCallback(() => {
    if (logoutInsteadRunning) return;
    logout();
    setLogoutInsteadRunning(true);
    setTimeout(() => {
      setLogoutInsteadRunning(false);
      setDeleteAccountDialogOpen(false);
    }, 5000); // Wait 5s to follow original logic (though logout usually reloads)
  }, [logout, logoutInsteadRunning]);

  useEffect(() => {
    return () => {
      clearTimer(deleteDataTimerRef);
      clearTimer(deleteAccountTimerRef);
    };
  }, []);

  return {
    deleteDataDialogOpen,
    deleteAccountDialogOpen,
    processingDelete,
    deleteDataCountdown,
    deleteDataRunning,
    deleteAccountCountdown,
    deleteAccountRunning,
    logoutInsteadCountdown,
    logoutInsteadRunning,
    openDeleteDataDialog,
    closeDeleteDataDialog,
    openDeleteAccountDialog,
    closeDeleteAccountDialog,
    performDeleteUserData,
    performDeleteAccount,
    handleLogoutInstead,
  };
};
