import React from "react";
import { Button, Box, Typography, IconButton } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { AppName } from "../types";

interface AppPermissionRowProps {
  appName: AppName;
  displayName: string;
  Icon: React.ElementType;
  isConnected: boolean;
  isConnecting?: boolean;
  onConnect: () => void;
  onDisconnect: (appName: AppName) => void;
  classes: any;
  endIcon?: React.ReactNode;
  testIdSuffix?: string;
  hideDisconnectOnConnected?: boolean;
}

const AppPermissionRow: React.FC<AppPermissionRowProps> = ({
  appName,
  displayName,
  Icon,
  isConnected,
  isConnecting,
  onConnect,
  onDisconnect,
  classes,
  endIcon,
  testIdSuffix = "",
  hideDisconnectOnConnected = false,
}) => {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        py: "14px",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
        "&:last-child": { borderBottom: "none" },
      }}
    >
      {/* Left: Icon + Name */}
      <Box display="flex" alignItems="center" gap="12px" minWidth={0}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 36,
            height: 36,
            borderRadius: "10px",
            background: "rgba(74, 130, 225, 0.06)",
            flexShrink: 0,
          }}
        >
          <Icon style={{ fontSize: "20px" }} />
        </Box>
        <Typography
          sx={{
            fontWeight: 500,
            fontSize: "0.95rem",
            color: "var(--rectify-text-primary, #333)",
            whiteSpace: "nowrap",
          }}
        >
          {displayName}
        </Typography>
      </Box>

      {/* Right: Action */}
      {!isConnected ? (
        <Button
          variant="contained"
          size="small"
          onClick={onConnect}
          endIcon={endIcon}
          data-testid={`${appName}${testIdSuffix}-connection-text`}
          sx={{
            minWidth: "90px",
            height: "34px",
            textTransform: "capitalize",
            backgroundColor: "#4a82e1",
            borderRadius: "8px",
            fontSize: "0.85rem",
            fontWeight: 600,
            boxShadow: "none",
            flexShrink: 0,
            ml: 2,
            "&:hover": {
              backgroundColor: "#356cc5",
              boxShadow: "0 2px 8px rgba(74,130,225,0.25)",
            },
          }}
        >
          {isConnecting ? "Connecting..." : "Connect"}
        </Button>
      ) : (
        <Box
          display="flex"
          alignItems="center"
          gap="6px"
          sx={{
            flexShrink: 0,
            ml: 2,
            px: "10px",
            py: "5px",
            borderRadius: "8px",
            border: "1px solid rgba(76, 175, 80, 0.2)",
            background: "rgba(76, 175, 80, 0.04)",
            transition: "all 0.15s ease",
            "&:hover": {
              background: "rgba(76, 175, 80, 0.08)",
            },
          }}
        >
          <CheckCircleIcon sx={{ color: "#4caf50", fontSize: "18px" }} />
          <Typography
            sx={{
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "#2e7d32",
              lineHeight: 1,
            }}
            data-testid={`${appName}${testIdSuffix}Connectbtn`}
          >
            Connected
          </Typography>
          {!hideDisconnectOnConnected && (
            <IconButton
              size="small"
              onClick={() => onDisconnect(appName)}
              data-testid={`${appName}${testIdSuffix}Cancelbtn`}
              sx={{
                padding: "3px",
                ml: "4px",
                borderRadius: "4px",
                color: "#999",
                transition: "all 0.15s ease",
                "&:hover": {
                  color: "#d32f2f",
                  backgroundColor: "rgba(211,47,47,0.08)",
                },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: "16px" }} />
            </IconButton>
          )}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(AppPermissionRow);
