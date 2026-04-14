import React, { JSX, useEffect, useState } from "react";
import { Tabs, Tab, Box } from "@mui/material";

interface TabViewProps {
  optionForTypedMsg: () => JSX.Element;
  initialSuggestion: () => JSX.Element;
  message?: string[];
  aiUserPrompt?: string;
  classes: {
    suggMainDiv: string;
  };
  onTabChange?: (index: number) => void;
}

export default function TabViewComponent({
  optionForTypedMsg,
  initialSuggestion,
  message,
  aiUserPrompt,
  classes,
  onTabChange,
}: TabViewProps) {
  const initialTab = message?.length >= 3 || aiUserPrompt ? 1 : 0;
  const [tabIndex, setTabIndex] = useState(initialTab);
  const msTeams =
    window.location.hostname === process.env.REACT_APP_MS_TEAMS_HOST;

  const handleTabChange = (_event: React.SyntheticEvent, newIndex: number) => {
    setTabIndex(newIndex);
    onTabChange?.(newIndex);
  };

  useEffect(() => {
    const storedValue = localStorage.getItem("isUsertabChangeActive");
    if (!JSON.parse(storedValue)) return;
    if (message?.length >= 3 || aiUserPrompt) {
      setTabIndex(1);
      onTabChange?.(1);
    }else if(message?.length < 3 && !aiUserPrompt){
      setTabIndex(0);
      onTabChange?.(0);
    }
  }, [message, aiUserPrompt]);

  return (
    <div>
      <Tabs
        value={tabIndex}
        onChange={handleTabChange}
        variant="fullWidth"
        textColor="primary"
        indicatorColor="primary"
        sx={{
          borderBottom: "1px solid rgba(0,0,0,0.07)",
          minHeight: "40px",
          "& .MuiTab-root": {
            textTransform: "capitalize",
            fontWeight: 600,
            fontSize: msTeams ? "14px" : "0.88rem",
            minHeight: "40px",
            color: "#999",
            letterSpacing: "0.01em",
            transition: "color 0.2s ease",
            padding: "6px 16px",
          },
          "& .Mui-selected": {
            color: "#4a82e1 !important",
          },
          "& .MuiTabs-indicator": {
            height: "2.5px",
            borderRadius: "2px 2px 0 0",
            background: "linear-gradient(90deg, #3a6fd8, #5d96f5)",
          },
        }}
      >
        <Tab
          label="Insights"
          sx={{
            fontSize: "14px",
            "& .MuiTab-root": {
              fontSize: "14px",
            },
            fontFamily: "Segoe UI, sans-serif",
          }}
        />
        <Tab
          label="Rewrites"
          sx={{
            fontSize: "14px",
            "& .MuiTab-root": {
              fontSize: "14px",
            },
            fontFamily: "Segoe UI, sans-serif",
          }}
        />
      </Tabs>

      {/*
        Both panels are always position:absolute within a fixed-height container.
        This means the container never resizes between tabs — no height jump.
        The slide is purely visual (translateX), container height stays locked.
      */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          height: msTeams ? "24rem" : "16rem",
        }}
      >
        {/* Insights panel */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            transform: tabIndex === 0 ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
            pointerEvents: tabIndex === 0 ? "auto" : "none",
          }}
        >
          <div
            className={classes.suggMainDiv}
            style={{
              height: "100%",
              overflowY: "auto",
              overflowX: "hidden",
              scrollbarWidth: "none",
            }}
          >
            {initialSuggestion()}
          </div>
        </Box>

        {/* Rewrites panel */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            transform: tabIndex === 1 ? "translateX(0)" : "translateX(100%)",
            transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
            pointerEvents: tabIndex === 1 ? "auto" : "none",
            overflowY: "auto",
            overflowX: "hidden",
            scrollbarWidth: "none",
            fontFamily: "Segoe UI, sans-serif",
            fontSize: "14px",
            lineHeight: "1.4",
          }}
        >
          {optionForTypedMsg()}
        </Box>
      </Box>
    </div>
  );
}
