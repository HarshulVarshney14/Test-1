import React from "react";
import { Alert } from "@mui/material";

function AiChatSuggestionAlert(props: any) {
  return (
    <Alert severity={props.info} className={props.className}>
      {props.msg}
    </Alert>
  );
}
export default AiChatSuggestionAlert;
