import React from "react";
import {
  ListItemText,
  Paper,
  Typography,
  Popper,
  ClickAwayListener,
  MenuList,
  MenuItem,
  ListItemIcon,
} from "@mui/material";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import TranslateIcon from "@mui/icons-material/Translate";
import GrammarErrorStyle from "./GrammarCheckerStyle";
import { isTranslateEnabled } from "../../utils/common";
import { isMsTeams } from "../../utils/getCurrentHost";

export const TextAction = (props) => {
  let chatMessageDropdown = props.chatMessageDropdown;
  let closeChatMessageDropdown = props.closeChatMessageDropdown;
  let CHAT_MESSAGE_ACTIONS = props.CHAT_MESSAGE_ACTIONS;
  let onOpenSettings = props.onOpenSettings;
  let handleChatMessageAction = props.handleChatMessageAction;

  return (
    <Popper
      open={Boolean(chatMessageDropdown)}
      anchorEl={chatMessageDropdown?.anchorEl}
      placement="bottom-start"
      style={GrammarErrorStyle.grammarSuggestionPopper}
      className="lali-text-action"
    >
      <ClickAwayListener onClickAway={closeChatMessageDropdown}>
        <Paper elevation={8} style={GrammarErrorStyle.grammarSuggestionPaper}>
          <MenuList dense disablePadding className="lali-manu-items">
            <MenuItem
              disabled
              style={GrammarErrorStyle.grammarSuggestionHeader}
              className="doublecat-action-texting-2"
            >
              <Typography
                variant="caption"
                style={GrammarErrorStyle.grammarSuggestionHeaderText}
              >
                Text Actions
              </Typography>
            </MenuItem>
            {[
              {
                key: CHAT_MESSAGE_ACTIONS.COPY,
                value: CHAT_MESSAGE_ACTIONS.COPY,
              },
              ...(CHAT_MESSAGE_ACTIONS.TRANSLATE && isTranslateEnabled()
                ? [
                    {
                      key: CHAT_MESSAGE_ACTIONS.TRANSLATE,
                      value: CHAT_MESSAGE_ACTIONS.TRANSLATE,
                    },
                  ]
                : []),
              ...(CHAT_MESSAGE_ACTIONS.MESSAGEREPLY
                ? [
                    {
                      key: CHAT_MESSAGE_ACTIONS.MESSAGEREPLY,
                      value: CHAT_MESSAGE_ACTIONS.MESSAGEREPLY,
                    },
                  ]
                : []),
            ].map(({ key: actionKey, value: actionValue }, index) => (
              <MenuItem
                key={index}
                onClick={() => {
                  if (actionValue === "Please select a language") {
                    onOpenSettings?.();
                    return;
                  }
                  handleChatMessageAction(
                    actionKey,
                    chatMessageDropdown?.selectedText || "",
                  );
                }}
                sx={{
                  ...GrammarErrorStyle.grammarSuggestionItem,
                  "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.04)" },
                  padding: "4px 12px",
                  fontSize: isMsTeams() ? "12px !important" : "0.875rem",
                  minHeight: "auto",
                  backgroundColor: "transparent",
                }}
              >
                {/* Icons on the left side */}
                {actionKey === CHAT_MESSAGE_ACTIONS.COPY && (
                  <ListItemIcon sx={{ minWidth: "32px" }}>
                    <ContentCopyIcon fontSize="small" />
                  </ListItemIcon>
                )}
                {actionKey === CHAT_MESSAGE_ACTIONS.TRANSLATE && (
                  <ListItemIcon sx={{ minWidth: "32px" }}>
                    <TranslateIcon fontSize="small" />
                  </ListItemIcon>
                )}
                {actionKey === CHAT_MESSAGE_ACTIONS.MESSAGEREPLY && (
                  <ListItemIcon sx={{ minWidth: "32px" }}>
                    <PersonOutlinedIcon fontSize="small" />
                  </ListItemIcon>
                )}

                <ListItemText
                  primary={
                    <span
                      style={
                        actionKey === CHAT_MESSAGE_ACTIONS.TRANSLATE ||
                        CHAT_MESSAGE_ACTIONS.MESSAGEREPLY
                          ? { color: "#757575" }
                          : undefined
                      }
                    >
                      {actionValue}
                    </span>
                  }
                  style={GrammarErrorStyle.grammarSuggestionListText}
                />
              </MenuItem>
            ))}
          </MenuList>
        </Paper>
      </ClickAwayListener>
    </Popper>
  );
};
