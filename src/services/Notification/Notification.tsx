import { enqueueSnackbar } from "notistack";
import { messaagehandler } from "./errorMesaages";
export const notification = (
  errortype: "default" | "error" | "success" | "warning" | "info",
  messageType: string,
  extraInfo: string = ""
) => {
  let rawMessage = messaagehandler(messageType, extraInfo);
  if (!rawMessage || typeof rawMessage != "string") {
    return;
  }
  const message = capitalize(rawMessage);
  return enqueueSnackbar(`${message}`, {
    variant: errortype,
    autoHideDuration: 3000,
  });
};
const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
