import React, { ReactNode } from "react";
import { Box, Divider, Typography } from "@mui/material";

interface TabPanelProps {
  children?: ReactNode;
  index: number;
  value: number;
  title?: string;
  style?: React.CSSProperties;
  className?: string;
}

const TabPanel: React.FC<TabPanelProps> = ({
  children,
  value,
  index,
  title,
  style,
  className,
  ...other
}) => {
  return (
    <div
      style={{
        flex: 1,
        display: value === index ? "flex" : "none",
        flexDirection: "column",
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
        ...style,
      }}
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      className={className}
      {...other}
    >
      {value === index && (
        <>
          {/* Sticky header area — never scrolls */}
          {title && (
            <Box
              sx={{
                flexShrink: 0,
                px: "28px",
                pt: "24px",
                pb: 0,
                background: "var(--rectify-bg-primary, #fff)",
                zIndex: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "18px",
                  color: "var(--rectify-text-primary, #1a1a2e)",
                  letterSpacing: "-0.01em",
                }}
              >
                {title}
              </Typography>
              <Divider
                sx={{
                  mt: "12px",
                  borderColor: "var(--rectify-border, rgba(0,0,0,0.06))",
                }}
              />
            </Box>
          )}

          {/* Scrollable content area */}
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              px: "28px",
              py: "16px",
            }}
          >
            {children}
          </Box>
        </>
      )}
    </div>
  );
};

export default React.memo(TabPanel);
