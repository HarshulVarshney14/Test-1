import * as React from "react";
import { Box, Typography, Link, Chip } from "@mui/material";
import manifest from "../../../../public/extension-manifest.json";

function InfoRow({
  label,
  value,
  isLink,
}: {
  label: string;
  value: string;
  isLink?: boolean;
}) {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      sx={{
        py: "12px",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
        "&:last-child": { borderBottom: "none" },
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #555)" }}>
        {label}
      </Typography>
      {isLink ? (
        <Link
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            fontSize: "14px",
            fontWeight: 500,
            color: "var(--rectify-text-link, #4a82e1)",
            textDecoration: "none",
            "&:hover": { textDecoration: "underline" },
            fontFamily: "Segoe UI, sans-serif",
          }}
        >
          View Policy
        </Link>
      ) : (
        <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #333)", fontWeight: 500, fontFamily: "Segoe UI, sans-serif" }}>
          {value}
        </Typography>
      )}
    </Box>
  );
}

export default function Aboutus() {
  return (
    <Box sx={{ fontFamily: "Segoe UI, sans-serif", fontSize: "14px", lineHeight: 1.5 }}>
      {/* Info Section */}
      <Box
        sx={{
          background: "rgba(74, 130, 225, 0.03)",
          borderRadius: "14px",
          border: "1px solid rgba(0,0,0,0.04)",
          padding: "12px 20px",
        }}
      >
        <InfoRow label="App Name" value="Rectify Chat" />
        <InfoRow label="Version" value={manifest.version} />
        <InfoRow label="Developed By" value={process.env.REACT_APP_DEVELOPED_BY || "—"} />
        <InfoRow label="Supported In" value={process.env.REACT_APP_SUPPORED_BY || "—"} />
        <InfoRow label="Contact" value={process.env.REACT_APP_CONTACT_EMAIL || "—"} />
        <InfoRow
          label="Privacy Policy"
          value="https://rectifychat.com/privacy-policy.html"
          isLink
        />
      </Box>

      {/* Description Section */}
      <Box
        sx={{
          mt: "20px",
          p: "16px 20px",
          background: "rgba(74, 130, 225, 0.03)",
          borderRadius: "14px",
          border: "1px solid rgba(0,0,0,0.04)",
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "var(--rectify-text-secondary, #555)", mb: "8px" }}>
          Description
        </Typography>
        <Typography sx={{ fontSize: "14px", color: "var(--rectify-text-secondary, #444)", lineHeight: 1.6 }}>
          At Rectify Chat app, we're committed to simplifying B2B communications and enhancing collaboration efficiency.
        </Typography>
      </Box>

      {/* Version Chip */}
      <Box display="flex" justifyContent="center" mt="20px">
        <Chip
          label={`v${manifest.version}`}
          size="small"
          sx={{
            background: "rgba(74, 130, 225, 0.08)",
            color: "var(--rectify-text-link, #4a82e1)",
            fontWeight: 600,
            fontSize: "12px",
            fontFamily: "Segoe UI, sans-serif",
          }}
        />
      </Box>
    </Box>
  );
}