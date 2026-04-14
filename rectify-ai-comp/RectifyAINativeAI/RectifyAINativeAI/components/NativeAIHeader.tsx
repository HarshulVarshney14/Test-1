import React, { useState } from "react";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import CancelIcon from "@mui/icons-material/Cancel";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import RefreshIcon from "@mui/icons-material/Refresh";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import { Tooltip } from "@mui/material";
import { Classes } from "jss";
import { GlobalState } from "../types";
import { ClearConversationDialog } from "../../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/components/Clearconversationdialog";
import { icons } from "../../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/icons";
import { isMsTeams } from "../../../../src/utils/getCurrentHost";
import AIPickerGlobal from "../../../../src/components/AIPickerGlobal";

// Icon for the header
const SummaryIcon = () => icons.chatSummaryIcon();

interface NativeAIHeaderProps {
  classes: Classes;
  desktopView: boolean;
  closeAIChatModel?: (modelName: string) => void;
  closeChatSummaryModel: () => void;
  globalState?: GlobalState;
  appsDisabled: boolean;
  endOfResponse: boolean;
  handleAbortRequest: () => void;
  onRefresh: () => void;
  onClear: () => void;
  handleClose: () => void;
}

export const NativeAIHeader: React.FC<NativeAIHeaderProps> = ({
  classes,
  desktopView,
  closeChatSummaryModel,
  globalState,
  appsDisabled,
  endOfResponse,
  handleAbortRequest,
  onRefresh,
  onClear,
  handleClose,
}) => {
  const isStreaming = globalState?.isUserManuallyAborted?.isStreaming;
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const HeaderIconSize = isMsTeams() ? "2.2rem" : "1.2rem";
  return (
    <div
      className={classes.headerStyles}
      id="AIChat-summary-Model"
      data-testid="chatSumm-Model"
    >
      {!desktopView && (
        <span onClick={closeChatSummaryModel} data-testid="arrowBack_Icon">
          <ArrowBackIosIcon data-testid="arrowBack_Icon" />
        </span>
      )}
      <div>
        <SummaryIcon />
      </div>

      <span className={classes.botHeading} data-testid="aiChat_header_text">
        Chat Summary
      </span>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginLeft: "auto",
        }}
      >
        <AIPickerGlobal />
        <Tooltip
          placement="bottom"
          title={isStreaming ? "Abort request" : "Regenerate response"}
          arrow
        >
          {isStreaming ? (
            <div
              className={classes.headerActionBtn}
              onClick={handleAbortRequest}
            >
              <StopCircleIcon style={{ fontSize: HeaderIconSize }} />
            </div>
          ) : (
            <div
              className={
                appsDisabled
                  ? classes.updateIconDisabled
                  : classes.headerActionBtn
              }
              onClick={() => {
                if (!endOfResponse && isStreaming) return;
                onRefresh();
              }}
            >
              <RefreshIcon style={{ fontSize: HeaderIconSize }} />
            </div>
          )}
        </Tooltip>

        <Tooltip placement="bottom" title="Clear conversation" arrow>
          <div
            className={
              isStreaming || appsDisabled
                ? classes.updateIconDisabled
                : classes.headerActionBtn
            }
            onClick={() => setClearDialogOpen(true)}
          >
            <DeleteSweepIcon style={{ fontSize: HeaderIconSize }} />
          </div>
        </Tooltip>

        {desktopView && (
          <Tooltip title="Close" arrow>
            <div className={classes.headerActionBtn} onClick={handleClose}>
              <CancelIcon style={{ fontSize: HeaderIconSize }} />
            </div>
          </Tooltip>
        )}
      </div>

      <ClearConversationDialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        onConfirm={onClear}
      />
    </div>
  );
};
