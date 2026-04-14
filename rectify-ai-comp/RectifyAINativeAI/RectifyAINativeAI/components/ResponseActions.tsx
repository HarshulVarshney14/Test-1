import React from "react";
import { Tooltip } from "@mui/material";
import { Classes } from "jss";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Feedback } from "../../../RectifyAIRag/RectifyAIRag/Feedback";
import { GlobalState } from "../types";

interface ResponseActionsProps {
  classes: Classes;
  thinkText?: string;
  isThinkDropdownOpen: boolean;
  toggleThinkDropdown: () => void;
  endOfResponse: boolean;
  showFeedbackBox: boolean;
  setShowFeedbackBox: (show: boolean) => void;
  finalAiResponse: string;
  globalState?: GlobalState;
  handleFeedbackResponseCall: (userFeedback: object) => void;
  handleFeedback: (rating: number) => void;
  selectedFeedback: number | null;
}

export const ResponseActions: React.FC<ResponseActionsProps> = ({
  classes,
  thinkText,
  isThinkDropdownOpen,
  toggleThinkDropdown,
  endOfResponse,
  showFeedbackBox,
  setShowFeedbackBox,
  finalAiResponse,
  globalState,
  handleFeedbackResponseCall,
  handleFeedback,
  selectedFeedback,
}) => {
  return (
    <div
      style={{
        justifyContent: thinkText ? "space-between" : "flex-end",
        marginBottom: showFeedbackBox ? "0px" : "2.5rem",
      }}
    >
      {thinkText && (
        <Tooltip title="View thought process" placement="bottom-start">
          <div
            onClick={toggleThinkDropdown}
            className={classes.thinkToggle}
            data-testid="think-dropdown-toggle"
          >
            <PsychologyIcon className={classes.iconMarginRight} />
            <span style={{ whiteSpace: "nowrap" }}>Thought Process</span>
            {isThinkDropdownOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </div>
        </Tooltip>
      )}

      {/* Copy + Feedback */}
      {endOfResponse && showFeedbackBox ? (
        <Feedback
          aiResponse={finalAiResponse}
          setShowFeedbackBox={() => setShowFeedbackBox(!showFeedbackBox)} // Feedback component expects toggle-like function if it takes setstateaction boolean, let's verify props. The original code passed `this.setShowFeedbackBox`.
          handleFeedbackResponseCall={handleFeedbackResponseCall}
        />
      ) : null}

      <div
        className={classes.iconGroup}
        style={{
          display: "flex",
          flexDirection: showFeedbackBox ? "column" : "row",
          justifyContent: showFeedbackBox ? "flex-start" : "space-between",
          alignItems: "center",
          gap: showFeedbackBox ? "0" : "8px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: showFeedbackBox ? "column" : "row",
          }}
        >
          {/* Edit icon */}
          {!endOfResponse &&
          !globalState?.isSuggestionModalClick.isModalStream ? null : (
            <Tooltip title="Edit Response" placement="bottom-start">
              <div
                onClick={() => setShowFeedbackBox(!showFeedbackBox)}
                style={{
                  display: showFeedbackBox ? "none" : "block",
                  cursor: "pointer",
                }}
              >
                <EditOutlinedIcon
                  style={{ fontSize: "20px" }}
                  color="primary"
                />
              </div>
            </Tooltip>
          )}
        </div>

        {/* Feedback icons */}
        {!showFeedbackBox && (
          <div className={classes.iconGroupmain}>
            <Tooltip title="Good response" placement="bottom-start">
              <div
                onClick={() => handleFeedback(+1)}
                style={{ cursor: "pointer" }}
                className={`${classes.iconWrapper} ${classes.feedbackIcon} ${
                  selectedFeedback === 1 ? classes.selected : ""
                }`}
              >
                {selectedFeedback === 1 ? (
                  <ThumbUpIcon fontSize="small" color="primary" />
                ) : (
                  <ThumbUpOutlinedIcon fontSize="small" color="primary" />
                )}
              </div>
            </Tooltip>

            <Tooltip title="Bad response" placement="bottom-start">
              <div
                onClick={() => handleFeedback(-1)}
                style={{ cursor: "pointer" }}
                className={`${classes.iconWrapper} ${classes.feedbackIcon} ${
                  selectedFeedback === -1 ? classes.selected : ""
                }`}
              >
                {selectedFeedback === -1 ? (
                  <ThumbDownIcon fontSize="small" color="primary" />
                ) : (
                  <ThumbDownOutlinedIcon fontSize="small" color="primary" />
                )}
              </div>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );
};
