import React, { useMemo } from "react";
import {
  Box,
  Select,
  MenuItem,
  Switch,
  Divider,
  Tooltip,
  LinearProgress,
  Button,
} from "@mui/material";
import ChatGptStyle from "../RectifyAIRag/RightPaneStyles";
import moreIdeas from "../RectifyAIRag/moreIdeas.json";

export default function MoreIdeaPage({ propsForMoreIdeapage }: any) {
  const {
    isLoading,
    isStreaming,
    selectedIdea,
    handleIdeaChange,
    isMemoryEnabled,
    handleMemoryToggle,
    currentErrorMess,
    tooltipEnable,
    loader,
    isAborted,
    currentResponse,
    cachedResponse,
    showAbortMessage,
    rightPaneCall,
    feedbackIcons,
    showFeedbackBox,
    handleFormatting,
    endOfResponse,
    globalStateProps,
    skeletonLoader,
    insertResponseIntoInputField,
    classes,
  } = propsForMoreIdeapage;

  // ✅ Derive response dynamically, like original code
  const response = useMemo(() => {
    if (isStreaming) return currentResponse || "";
    if (!isLoading) return currentResponse || cachedResponse || "";
    return "";
  }, [isStreaming, isLoading, currentResponse, cachedResponse]);
  const hasValidResponse = response?.trim().length > 0;
  const shouldShowScrollArea =skeletonLoader || isStreaming || hasValidResponse;
  const selectSeprateStyle = (): any => ({
    PaperProps: {
      style: {
        width: "16.5rem",
        height: "fit-content",
        borderRadius: "8px",
        overflowY: "auto",
        "&::-webkit-scrollbar": { display: "none" },
      },
    },
  });

  return (
    <>
      {/* Role / Idea selector */}
      <Box className={classes.msgReplyAsText}>
        <form>
          <Select
            disabled={isLoading || isStreaming}
            name="role"
            id="roles"
            value={selectedIdea}
            onChange={handleIdeaChange}
            onClick={(e) => e.stopPropagation()}
            className={classes.selectOptionStyle}
            displayEmpty
            MenuProps={selectSeprateStyle()}
          >
            {moreIdeas.map((idea: any, idx: any) => (
              <MenuItem key={idx} value={idea.value}>
                <span dangerouslySetInnerHTML={{ __html: idea.emojiIcon }} />
                <span style={{ marginLeft: "0.5rem" }}>{idea.label}</span>
              </MenuItem>
            ))}
          </Select>
        </form>
      </Box>

      {/* Memory Toggle */}
      <div className={classes.memoryButtonContainer}>
        <Box className={classes.memoryLabel}>Chat History Context</Box>
        <Switch
          checked={isMemoryEnabled}
          onChange={handleMemoryToggle}
          sx={ChatGptStyle.switchStyles}
          disabled={isLoading}
        />
      </div>

      <Divider className={classes.dividerStyle} />

      {/* Error display if memory enabled */}
      {isMemoryEnabled && currentErrorMess?.length > 2 ? (
        <div className={classes.connectServerErr}>
          <div className={classes.errorMsg}>
            <div className={classes.noMeetingTextRightPane}>
              {currentErrorMess}
            </div>
            <Tooltip
              title={
                tooltipEnable ? "Feature is enabled" : "Feature is disabled"
              }
            >
              <Switch
                onChange={handleMemoryToggle}
                sx={ChatGptStyle.switchStyles}
              />
            </Tooltip>
          </div>
        </div>
      ) : (
        <div>
          {/* Abort message */}
          {isAborted && !currentResponse?.length && (
            <Box sx={{ mb: 1 }}>
              {showAbortMessage(globalStateProps, classes)}
            </Box>
          )}

          {/* Response area */}
          {shouldShowScrollArea ? (
            <Box
              className={classes.scrollArea}
              style={{ height: "74%", overflow: "hidden" }}
            >
              <Box
                className={classes.responseContainer}
                data-testid="AIResponse"
              >
                <Box className={classes.responseHeader}>
                  {feedbackIcons(response)}
                </Box>

                <Box
                  className={classes.responseBody}
                  style={{ display: showFeedbackBox ? "none" : "block" }}
                >
                  {/* 1️⃣ Skeleton loader */}
                  {skeletonLoader && loader()}

                  {/* 2️⃣ Linear progress while streaming or response not fully ended */}
                  {!skeletonLoader &&
                    (isStreaming || (!endOfResponse && !isAborted)) && (
                      <LinearProgress
                        color="primary"
                        style={{
                          borderRadius: "10px",
                          marginBottom: "10px",
                          height: "4px",
                        }}
                      />
                    )}

                  {/* 3️⃣ Response content */}
                  {!skeletonLoader &&
                    response?.length > 0 &&
                    handleFormatting(response)}

                  {/* 4️⃣ Empty state prompt */}
                  {!skeletonLoader &&
                    !isStreaming &&
                    !response?.length &&
                    !isAborted &&
                    !endOfResponse && (
                      <div className={classes.noMeetingTextRightPane}>
                        Please select idea to generate the content...
                      </div>
                    )}
                </Box>

                {/* 4️⃣ Footer Insert button */}
                {endOfResponse && !showFeedbackBox && response?.length > 0 && (
                  <Box className={classes.responseFooter}>
                    <div className={classes.newChatContainer}>
                      <Button
                        onClick={() =>
                          insertResponseIntoInputField(
                            globalStateProps?.getCleanText(response) || ""
                          )
                        }
                        className={classes.optionsButton}
                        variant="contained"
                        color="primary"
                      >
                        Insert
                      </Button>
                    </div>
                  </Box>
                )}
              </Box>
            </Box>
          ) : (
            // Prompt if no response
            !isLoading &&
            !isStreaming &&
            !isAborted && (
              <div className={classes.noMeetingTextRightPane}>
                Please select idea to generate the content...
              </div>
            )
          )}
        </div>
      )}
    </>
  );
}
