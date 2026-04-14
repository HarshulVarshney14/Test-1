import * as React from "react";
import {
  Box,
  Typography,
  Button,
  Divider,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { apihandlerForPersonas } from "../../../../src/utils/ApiHandler";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSnackbar } from "notistack";
import { useUserDetails } from "../hooks/useUserDetails";
import { normalizePlan } from "../config/planLimits";
import { TelemetryParams } from "../types";

/** Maximum time (ms) to poll Stripe before giving up */
const MAX_POLL_DURATION_MS = 10 * 60 * 1000; // 10 minutes
/** Interval (ms) between poll requests */
const POLL_INTERVAL_MS = 3000;

const PLAN_DESCRIPTION: Record<string, string> = {
  free: "You are currently using the free plan with limited features.",
  pro: "You are currently using the Pro plan with all features unlocked.",
  alpha: "You are currently using the Alpha plan with all features unlocked.",
  enterprise:
    "You are currently using the Enterprise plan with all premium features.",
};

interface SubscriptionProps {
  telemetryCall?: (params: TelemetryParams) => void;
}

export default function Subscription({ telemetryCall }: SubscriptionProps) {
  const { user: userDetails, loading, refresh } = useUserDetails();
  const { enqueueSnackbar } = useSnackbar();
  const [apiloader, setApiloader] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Ref-based stop flag so polling cleanup works even after unmount
  const pollStoppedRef = useRef(false);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The backend auto-downgrades expired plans to "free", so we simply
  // trust the currentPlan value from the API. No manual expiration logic needed.
  const plan = normalizePlan(userDetails?.currentPlan);
  const isPro = plan === "pro" || plan === "enterprise" || plan === "alpha";
  const remainingDays = userDetails?.remainingDays ?? null;

  // Show renewal warning when Pro and <= 7 days remaining
  const showRenewalWarning =
    isPro && remainingDays !== null && remainingDays <= 7;

  // ── Telemetry helper ──────────────────────────────────────────
  const track = useCallback(
    (label: string) => {
      telemetryCall?.({
        type: "track_event",
        eventName: "button_click",
        category: "Subscription",
        label,
        email: localStorage.getItem("LoginEmail"),
      });
    },
    [telemetryCall],
  );

  // ── Cleanup polling on unmount ────────────────────────────────
  useEffect(() => {
    return () => {
      pollStoppedRef.current = true;
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  // ── Recover pending payment on mount ──────────────────────────
  useEffect(() => {
    const pendingSession = sessionStorage.getItem("pending_stripe_session_id");
    if (pendingSession) {
      apihandlerForPersonas("GET", {
        request: "verifyPayment",
        sessionId: pendingSession,
      })
        .then((data) => {
          if (data.payment_status?.toLowerCase() === "paid") {
            enqueueSnackbar(
              "Your pending payment was confirmed! You are now on Pro plan.",
              { variant: "success" },
            );
            refresh();
            track("payment_recovered");
          }
        })
        .catch(() => {
          /* silent — session may have expired */
        })
        .finally(() => {
          sessionStorage.removeItem("pending_stripe_session_id");
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Upgrade Flow ──────────────────────────────────────────────
  const handleUpgradePlan = async () => {
    if (apiloader) return; // prevent double-click
    setApiloader(true);
    track("upgrade_initiated");

    try {
      const result = await apihandlerForPersonas("POST", {
        request: "getUpgradePlanRequest",
        returnUrl: window.location.href,
      });

      if (!result.url || !result.session_id) {
        throw new Error("Stripe URL or session_id missing");
      }

      track("stripe_session_created");

      // Store session for pending-recovery on future mount
      sessionStorage.setItem("pending_stripe_session_id", result.session_id);

      // Open window synchronously to avoid popup blockers
      const stripeTab = window.open(result.url, "_blank");

      if (!stripeTab) {
        enqueueSnackbar(
          "Popup was blocked. Please allow popups for this site and try again.",
          { variant: "warning" },
        );
        setApiloader(false);
        return;
      }

      // ── Payment Polling ─────────────────────────────────────
      pollStoppedRef.current = false;
      const startTime = Date.now();

      const pollPayment = async () => {
        if (pollStoppedRef.current) return;

        // Timeout guard
        if (Date.now() - startTime > MAX_POLL_DURATION_MS) {
          pollStoppedRef.current = true;
          enqueueSnackbar(
            "Payment verification timed out. Please check your email for confirmation.",
            { variant: "info" },
          );
          setApiloader(false);
          sessionStorage.removeItem("pending_stripe_session_id");
          track("payment_timeout");
          return;
        }

        try {
          const data = await apihandlerForPersonas("GET", {
            request: "verifyPayment",
            sessionId: result.session_id,
          });

          if (data.payment_status?.toLowerCase() === "paid") {
            pollStoppedRef.current = true;
            if (stripeTab && !stripeTab.closed) stripeTab.close();

            enqueueSnackbar("Payment completed! You are now on Pro plan.", {
              variant: "success",
            });
            setApiloader(false);
            sessionStorage.removeItem("pending_stripe_session_id");
            refresh();
            track("payment_completed");
          } else if (stripeTab && stripeTab.closed) {
            pollStoppedRef.current = true;
            enqueueSnackbar("Payment tab closed. Payment not confirmed.", {
              variant: "warning",
            });
            setApiloader(false);
            // Keep session ID in storage for recovery on next visit
            refresh();
            track("payment_cancelled");
          } else {
            pollTimerRef.current = setTimeout(pollPayment, POLL_INTERVAL_MS);
          }
        } catch (err) {
          console.error("Error polling payment:", err);
          if (!pollStoppedRef.current) {
            pollTimerRef.current = setTimeout(pollPayment, POLL_INTERVAL_MS);
          }
        }
      };

      pollPayment();
    } catch (err) {
      console.error("Upgrade error:", err);
      enqueueSnackbar("Unable to start payment. Please try again.", {
        variant: "error",
      });
      setApiloader(false);
      track("payment_failed");
    }
  };

  // ── Billing Portal ────────────────────────────────────────────
  const handleBillingInformation = async () => {
    track("billing_portal_opened");
    try {
      const result = await apihandlerForPersonas("POST", {
        request: "billingInfoRequest",
        returnUrl: window.location.href,
      });

      if (result?.url) {
        window.open(result.url, "_blank");
      }
    } catch (error: any) {
      console.error("Billing information error:", error);
      const msg =
        error?.response?.error ||
        "Unable to open billing portal. Please try again.";
      enqueueSnackbar(msg, { variant: "error" });
    }
  };

  // ── Cancel / Downgrade Plan ───────────────────────────────────
  const handleCancelPlan = async () => {
    setCancelling(true);
    track("cancel_plan_initiated");
    try {
      const result = await apihandlerForPersonas("POST", {
        request: "cancelPlan",
      });

      setCancelDialogOpen(false);
      enqueueSnackbar(
        result?.message || "Plan cancelled. You are now on the free plan.",
        { variant: "success" },
      );
      refresh(); // Re-fetch user details to update UI
      track("cancel_plan_completed");
    } catch (error: any) {
      console.error("Cancel plan error:", error);
      const msg =
        error?.response?.error || "Failed to cancel plan. Please try again.";
      enqueueSnackbar(msg, { variant: "error" });
      track("cancel_plan_failed");
    } finally {
      setCancelling(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────
  if (loading || !userDetails) {
    return (
      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          color: "#888",
        }}
      >
        <CircularProgress size={18} />
        <Typography sx={{ fontSize: "0.85rem" }}>
          Loading subscription details...
        </Typography>
      </Box>
    );
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <Box data-testid="subscription-page">
    {/* Renewal warning banner */}
    {showRenewalWarning && (
      <Alert
        severity={remainingDays! <= 3 ? "error" : "warning"}
        sx={{ mb: 2, borderRadius: "12px" }}
        data-testid="renewal-warning"
      >
        {`Your Pro plan expires in ${remainingDays} day${remainingDays === 1 ? "" : "s"}. Renew soon to avoid losing access.`}
      </Alert>
    )}
  
    {/* Current Plan */}
    <Box
      sx={{
        background: "rgba(74, 130, 225, 0.05)",
        borderRadius: "16px",
        border: "1px solid rgba(74,130,225,0.15)",
        padding: "20px",
      }}
    >
      <Typography
        sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #666)", mb: "8px" }}
      >
        Current Plan
      </Typography>
  
      <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Typography
          sx={{ fontWeight: 700, fontSize: "22px", color: "var(--rectify-text-link, #4a82e1)" }}
          data-testid="current-plan-name"
        >
          {isPro ? plan.charAt(0).toUpperCase() + plan.slice(1) : "Free"} Plan
        </Typography>
        {isPro &&
          userDetails.planSource &&
          userDetails.planSource !== "normal" &&
          userDetails.planSource.startsWith("promo:") && (
            <span
              style={{
                backgroundColor: userDetails.planSource.includes("Tester")
                  ? "#7b1fa2"
                  : userDetails.planSource.includes("Dev")
                  ? "#2e7d32"
                  : "#ef6c00",
                color: "var(--rectify-text-primary, #fff)",
                padding: "4px 8px",
                borderRadius: "6px",
                fontSize: "10px",
                fontWeight: 600,
              }}
            >
              {userDetails.planSource.substring(6).trim()}
            </span>
          )}
      </Box>
  
      <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #555)", mt: "8px" }}>
        {PLAN_DESCRIPTION[plan] || PLAN_DESCRIPTION.free}
      </Typography>
  
      {/* Plan expiry info for Pro users */}
      {isPro && userDetails.planExpiryDate && (
        <Typography
          sx={{ fontSize: "12px", color: "var(--rectify-text-secondary, #888)", mt: "8px" }}
          data-testid="plan-expiry-info"
        >
          {remainingDays !== null && remainingDays > 0
            ? `${remainingDays} day${remainingDays === 1 ? "" : "s"} remaining · Expires ${new Date(
                userDetails.planExpiryDate
              ).toLocaleDateString("en-US")}`
            : `Expired on ${new Date(userDetails.planExpiryDate).toLocaleDateString("en-US")}`}
        </Typography>
      )}
    </Box>
  
    {/* Pro users: Benefits */}
    {isPro && (
      <Box
        sx={{
          mt: "24px",
          p: "20px",
          background: "var(--rectify-bg-primary, #fff)",
          borderRadius: "16px",
          border: "1px solid rgba(0,0,0,0.06)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #666)", mb: "8px" }}>
          Your Pro Benefits
        </Typography>
  
        <Box component="ul" sx={{ mt: "8px", pl: "16px", color: "var(--rectify-text-primary, #444)", fontSize: "14px" }}>
          <li>Unlimited Persona creation</li>
          <li>Priority in persona training queues</li>
          <li>Priority support</li>
          <li>Faster response times</li>
          <li>Early access to new features</li>
        </Box>
      </Box>
    )}
  
    {/* Free users: Upgrade CTA */}
    {!isPro && (
      <Box
        sx={{
          mt: "24px",
          p: "20px",
          background: "var(--rectify-bg-primary, #fff)",
          borderRadius: "16px",
          border: "1px solid rgba(0,0,0,0.06)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #666)", mb: "8px" }}>
          Upgrade to Pro
        </Typography>
  
        <Typography sx={{ fontWeight: 700, fontSize: "20px", color: "var(--rectify-text-primary, #111)" }}>Pro Plan</Typography>
  
        <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #555)", mt: "8px" }}>
          Unlock premium features and maximize your productivity.
        </Typography>
  
        <Box component="ul" sx={{ mt: "16px", pl: "16px", color: "var(--rectify-text-primary, #444)", fontSize: "14px" }}>
          <li>Unlimited Persona creation</li>
          <li>Priority in persona training queues</li>
          <li>Priority support</li>
          <li>Faster response times</li>
          <li>Early access to new features</li>
        </Box>
  
        <Divider sx={{ my: "16px" }} />
  
        <Button
          fullWidth
          variant="contained"
          onClick={handleUpgradePlan}
          data-testid="upgrade-plan-btn"
          sx={{
            background: "#4a82e1",
            borderRadius: "10px",
            textTransform: "none",
            fontWeight: 600,
            padding: "10px",
            "&:hover": { background: "#3b6fd1" },
          }}
          disabled={apiloader}
        >
          {apiloader ? (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              <CircularProgress size={16} sx={{ color: "var(--rectify-text-primary, #fff)" }} />
              Processing...
            </Box>
          ) : (
            "Upgrade Plan"
          )}
        </Button>
      </Box>
    )}
  
    {/* Billing & Subscription for Pro */}
    {isPro && (
      <Box
        sx={{
          mt: "24px",
          p: "20px",
          background: "var(--rectify-bg-primary, #fff)",
          borderRadius: "16px",
          border: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #666)", mb: "8px" }}>
          Billing & Subscription
        </Typography>
  
        <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #555)", mb: "16px" }}>
          Manage your invoices, payment methods, and billing history.
        </Typography>
  
        <Button
          variant="outlined"
          fullWidth
          onClick={handleBillingInformation}
          data-testid="billing-portal-btn"
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600, padding: "10px", mb: "8px" }}
        >
          Manage Subscription
        </Button>
  
        <Button
          variant="text"
          fullWidth
          onClick={() => setCancelDialogOpen(true)}
          data-testid="cancel-plan-btn"
          sx={{
            borderRadius: "10px",
            textTransform: "none",
            fontWeight: 500,
            padding: "8px",
            color: "#999",
            fontSize: "12px",
            "&:hover": { color: "#d32f2f", backgroundColor: "rgba(211,47,47,0.04)" },
          }}
        >
          Downgrade to Free
        </Button>
      </Box>
    )}
  
    {/* Cancel Plan Dialog */}
    <Dialog
      open={cancelDialogOpen}
      onClose={() => !cancelling && setCancelDialogOpen(false)}
      PaperProps={{ sx: { borderRadius: "16px", maxWidth: 420 } }}
      data-testid="cancel-plan-dialog"
    >
      <DialogTitle sx={{ fontWeight: 700, fontSize: "18px", pb: "4px" }}>Downgrade to Free?</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #555)", mt: "8px" }}>
          Are you sure you want to downgrade? You'll lose access to:
        </Typography>
        <Box component="ul" sx={{ mt: "8px", pl: "16px", color: "var(--rectify-text-secondary, #666)", fontSize: "14px", lineHeight: 1.8 }}>
          <li>Unlimited persona creation</li>
          <li>Priority training queues</li>
          <li>Priority support</li>
          <li>Faster response times</li>
        </Box>
        <Alert severity="warning" sx={{ mt: "16px", borderRadius: "10px" }}>
          Your existing personas will be kept, but you won't be able to create new ones beyond the free limit (1 persona).
        </Alert>
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "16px", gap: "8px" }}>
        <Button
          onClick={() => setCancelDialogOpen(false)}
          disabled={cancelling}
          variant="contained"
          sx={{ background: "#4a82e1", borderRadius: "10px", textTransform: "none", fontWeight: 600, flex: 1, "&:hover": { background: "#3b6fd1" } }}
        >
          Keep Pro
        </Button>
        <Button
          onClick={handleCancelPlan}
          disabled={cancelling}
          variant="outlined"
          color="error"
          sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600, flex: 1 }}
        >
          {cancelling ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CircularProgress size={14} color="error" />
              Cancelling...
            </Box>
          ) : (
            "Downgrade to Free"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  </Box>
  );
}
