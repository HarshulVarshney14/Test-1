const messages = {
  coustomRoleUpdate: "coustomRole 'info' Update successfully",
  personaDelete: "Persona role 'info' deleted successfully.",
  trainProNotDelete: "Cannot delete persona while training is in progress",
  trainProNotEdit: "Cannot edit persona while training is in progress",
  personaUpdate: "Persona role 'info'  updated successfully",
  personaCreate: "Persona role 'info' created successfully",
  personaCreForlabel: "Persona automatically created for label:",
  trainAborted: "Training for persona 'info' was aborted.",
  trainComplete: "Training for persona 'info' was completed.",
  noChangeDetect: "No changes detected options are already up to date.",
  failedToStore: "Failed to store messages. Please try again.",
  messStore: "Context pulled successfully for selected chats",
  appNotConnected: "Please connect the app first.",
  errorFetchTones: "We couldn’t load the available tones. Please try again.",
  errorFetchCategory:
    "We couldn’t load the available categories. Please try again.",
  errorFetchDescription:
    "We couldn’t load the available decription. Please try again.",
  defaultPersonalAioption:
    "Personal AI options could not be retrieved, showing default options.",
  errorFetch: "Something went wrong please try again",
};

export const messaagehandler = (messageType: string, info: string) => {
  let messageTemplate;
  if (messages[messageType] == undefined || !messages[messageType]) {
    messageTemplate = messageType;
    return messageTemplate;
  } else if (typeof messageType != "string") {
    messageTemplate = "Unable to fetch data";
    return messageTemplate;
  } else {
    messageTemplate = messages[messageType];
    if (info.length > 0) {
      return messageTemplate.replace("'info'", info);
    } else {
      return messageTemplate;
    }
  }
};
const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
