import React from "react";
import {
  ListItemText,
  Paper,
  Typography,
  Popover,
  List,
  ListItem,
  ListItemButton,
} from "@mui/material";

import GrammarErrorStyle from "./GrammarCheckerStyle";

export const GrammerCorrection = (props: any) => {
  let popoverAnchor = props.popoverAnchor;
  let selectedError = props.selectedError;
  let setPopoverAnchor = props.setPopoverAnchor;
  let setSelectedError = props.setSelectedError;
  let applySuggestion = props.applySuggestion;

  return (
    <Popover
      open={Boolean(popoverAnchor && selectedError)}
      anchorEl={popoverAnchor}
      onClose={() => {
        setPopoverAnchor(null);
        setSelectedError(null);
      }}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      transformOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Paper style={GrammarErrorStyle.grammarPopoverPaper}>
        {selectedError && (
          <>
            <Typography
              variant="body2"
              style={GrammarErrorStyle.grammarPopoverTitle}
            >
              {selectedError.error.shortMessage || selectedError.error.message}
            </Typography>
            <Typography
              variant="caption"
              style={GrammarErrorStyle.grammarPopoverMessage}
            >
              {selectedError.error.message}
            </Typography>
            {selectedError.error.replacements.length > 0 && (
              <List dense disablePadding>
                {selectedError.error.replacements
                  .slice(0, 3)
                  .map((replacement: any, index: number) => (
                    <ListItem key={index} disablePadding>
                      <ListItemButton
                        onClick={() => applySuggestion(replacement.value)}
                        style={GrammarErrorStyle.grammarPopoverListItem}
                      >
                        <ListItemText
                          primary={replacement.value}
                          style={GrammarErrorStyle.grammarPopoverListText}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
              </List>
            )}
          </>
        )}
      </Paper>
    </Popover>
  );
};
