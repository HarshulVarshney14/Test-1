import * as React from "react";
import { Box, Typography, Avatar, CircularProgress } from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { useUserDetails } from "../hooks/useUserDetails";
import Grid from "@mui/material/GridLegacy";
/**
 * Derive badge label and color from currentPlan + planSource.
 */
function getPlanBadgeProps(plan?: string, planSource?: string | null) {
  const isPro = plan === "pro" || plan === "enterprise" || plan === "alpha";
  if (!isPro) return { label: "Free", bg: "#78909c" };

  if (!planSource || planSource === "normal")
    return { label: "Pro", bg: "rgb(25, 118, 210)" };

  if (planSource.startsWith("promo:")) {
    const promoName = planSource.substring(6).trim();
    if (promoName.toLowerCase().includes("tester"))
      return { label: "Pro · Tester", bg: "#b39ddb" };
    if (promoName.toLowerCase().includes("dev"))
      return { label: "Pro · Dev", bg: "#81c78" };
    return { label: "Pro · Promo", bg: "#ffcc80" };
  }

  return { label: "Pro", bg: "rgb(25, 118, 210)" };
}

function PlanBadge({
  plan,
  planSource,
}: {
  plan?: string;
  planSource?: string | null;
}) {
  const { label, bg } = getPlanBadgeProps(plan, planSource);
  return (
    <span
      style={{
        backgroundColor: bg,
        color: "#fff",
        padding: "3px 8px",
        borderRadius: "6px",
        fontSize: "10px",
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      {label}
    </span>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        background: "rgba(74, 130, 225, 0.03)",
        borderRadius: "12px",
        border: "1px solid rgba(0, 0, 0, 0.04)",
        padding: "14px 18px",
        boxSizing: "border-box",
        transition: "all 0.15s ease",
        "&:hover": {
          background: "rgba(74, 130, 225, 0.06)",
          borderColor: "rgba(74, 130, 225, 0.12)",
        },
      }}
    >
      <Typography
        sx={{
          fontSize: "12px",
          fontWeight: 500,
          fontFamily: "Segoe UI, sans-serif",
          color: "#888",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          mb: "4px",
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: "14px",
          fontWeight: 600,
          fontFamily: "Segoe UI, sans-serif",
          color: "var(--rectify-text-primary, #1a1a2e)",
        }}
      >
        {value || "—"}
      </Typography>
    </Box>
  );
}

export default function Accounts(props: any) {
  const { user, loading } = useUserDetails(props.user);
  const username = user?.userName ?? user?.name ?? "";

  if (loading && !user) {
    return (
      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "#888",
          fontFamily: "Segoe UI, sans-serif",
          fontSize: "14px",
          lineHeight: "1.4",
        }}
      >
        <CircularProgress size={18} />
        <Typography
          sx={{ fontSize: "14px", fontFamily: "Segoe UI, sans-serif" }}
        >
          Loading account...
        </Typography>
      </Box>
    );
  }

  if (!user) return null;

  const formatPlanExpiry = () => {
    const expiryDate = user.planExpiryDate;
    if (!expiryDate) return "NA";
    const formatted = new Date(expiryDate).toLocaleDateString("en-US");
    const days = user.remainingDays;
    if (days !== undefined && days !== null) {
      return `${formatted} (${days} day${days === 1 ? "" : "s"} remaining)`;
    }
    return formatted;
  };
  const planeIs =
    user.currentPlan.charAt(0).toUpperCase() + user.currentPlan.slice(1);
  return (
    <Box
      data-testid="accounts-page"
      sx={{
        fontFamily: "Segoe UI, sans-serif",
        fontSize: "14px",
        lineHeight: "1.4",
        boxSizing: "border-box",
      }}
    >
      {/* Profile header */}
      <Box display="flex" alignItems="center" gap="16px" mb="24px" mt="8px">
        <Avatar
          sx={{
            width: 48,
            height: 48,
            background: "linear-gradient(135deg, #4a82e1 0%, #6a9ef5 100%)",
            fontSize: "16px",
            fontWeight: 700,
            fontFamily: "Segoe UI, sans-serif",
          }}
        >
          {user.firstName?.[0]?.toUpperCase() || <PersonOutlineIcon />}
        </Avatar>
        <Box>
          <Box display="flex" alignItems="center" gap="8px">
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: "16px",
                color: "var(--rectify-text-primary, #1a1a2e)",
              }}
            >
              {user.firstName} {user.lastName}
            </Typography>
            <PlanBadge plan={user.currentPlan} planSource={user.planSource} />
          </Box>
          <Typography sx={{ fontSize: "14px", color: "#888" }}>
            {user.email}
          </Typography>
        </Box>
      </Box>

      {/* Info cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="First Name" value={user.firstName} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="Last Name" value={user.lastName} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="Username" value={username} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="Email" value={user.email} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="Current Plan" value={planeIs || "Free"} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <InfoCard label="Plan Expiry" value={formatPlanExpiry()} />
        </Grid>
      </Grid>
    </Box>
  );
}
