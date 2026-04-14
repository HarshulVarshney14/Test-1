import { Alert } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import React from "react";
import CancelIcon from "@mui/icons-material/Cancel";
import RagStyle from "./RightPaneStyles";
import SendIcon from "@mui/icons-material/Send";
import Skeleton from "@mui/material/Skeleton";
import withStyles from "react-jss";
import LinearProgress from "@mui/material/LinearProgress";
import {
  PlatformHandler,
  INSIDE_APP_DOMAIN,
} from "@rectify-ai/rectify-ai-utilities";
import RightPaneForApps from "./RightPaneForApps";
import ReactMarkdown from "react-markdown";
import {
  handleCopyEvent,
  handleKeyDownCopy,
} from "../../RectifyAIRag/RectifyAIRag/RightPaneForApps";
// @ts-ignore: ignore missing image module type declarations
import attachmentIcon from "./assets/attachment-icon1.png";
// @ts-ignore: ignore missing image module type declarations
import ragAIIcon from "./assets/rag_ai_icon.png";
// @ts-ignore: ignore missing image module type declarations
import senderImage from "./assets/senderImage.jpeg";
import { useGlobalState } from "../../../src/contexts/GlobalStateContext";
import { AIModelType } from "../../../src/utils/aiModelsConfig";

interface RagProps {
  currentUserDetails: any;
  appsAIResponse: any;
  isRagOpen: boolean;
  profileImage?: any;
  desktopView: boolean;
  closeChatBotApp: any;
  appsState: any;
  openChatId: any;
  toggleApps: (app: string) => void;
  openSettingModule?: any;
  connectedApps: string[];
  setAppsAIResponse: (newResp: string, openChatId: string) => void;
  telemetryCall?: (telemetryParams: TelemetryParams) => void;
  skeletonLoader: boolean;
  setSkeletonLoader: (skeletonLoader: boolean) => void;
  setDisabledApps: (disabled: boolean) => void;
  responseLoadingText: string;
  todoOrMeetError: string;
  appsDisabled: boolean;
  setChatBasedRoleState: (chatBasedRoleState: any) => void;
  insertResponseIntoInputField: (response: string) => void;
  chatBasedRoleState: any;
  thinkContent?: any;
  endOfResponse: boolean;
  selectedFeedback: number | null; // 1 | -1 | null
  feedbackId: string | null;
  messageId: string; // Unique ID for the message
  handleFeedback: (rating: number | null, messageKey?: string) => void;
  clearFeedback: () => void;
  clearMessageId: () => void;
  setMessageId: () => void;
  openChatAISummModel: boolean;
}
interface TelemetryParams {
  type: string;
  eventName: string;
  category: string;
  label: string;
  email: string | null;
}
const Rag = (ragProps: RagProps) => {
  const { selectedAIModel } = useGlobalState();
  const [chatBotMessage, setchatBotMessage] = React.useState("");
  const { classes }: any = ragProps;
  const [errorMessage, seterrorMessage] = React.useState("");
  const [fileUploadStatus, setFileUploadStatus] = React.useState({
    info: "",
    msg: "",
  });
  const [ragAIMessages, setRagAIMessages] = React.useState([]);
  const [ragFileUploadPogress, setRagFileUploadPogress] = React.useState(false);
  const [skeleton, setSkeleton] = React.useState(false);
  const [showError, setShowError] = React.useState(false);
  const [uploadFileImage, setUploadFileImage] = React.useState(false);
  const fileInputRef: any = React.useRef(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const getImage = () => {
    if (INSIDE_APP_DOMAIN) {
      const loginUserId: any = localStorage.getItem("loginUserId");
      return ragProps.profileImage[loginUserId];
    } else {
      return `${senderImage}`;
    }
  };

  const userToken = () => {
    return localStorage.getItem("phoenixLoginToken");
  };

  const scrollMessages = () => {
    var scrollAction = document.getElementById("ChatBotDiv");
    if (scrollAction) {
      scrollAction.scrollTop = scrollAction.scrollHeight;
    }
  };

  const sendMessageToChatBot = (e: any) => {
    e.stopPropagation();
    e.preventDefault();
    setShowError(false);
    setchatBotMessage(e.target.value);
  };

  const removeEmptySpace = (message: string) => {
    let messageFromRag = message?.trim();
    return (
      <div
        className={classes.manageTextFontStyle}
        style={{
          userSelect: "text",
          whiteSpace: "pre-wrap",
        }}
        tabIndex={0}
        contentEditable={true}
        onKeyDown={handleKeyDownCopy}
        onCopy={handleCopyEvent}
      >
        <ReactMarkdown>{messageFromRag}</ReactMarkdown>
      </div>
    );
  };

  const aiModelResponse = (modelResponse: any) => {
    return modelResponse.map((message: any, index: number) => (
      <div data-testid="model_response" key={index}>
        {message.fromUser ? (
          <div className={classes.user_image}>
            <div>{message.fromImage}</div>
            <div className={`${classes.userMessageToBot}`}>
              {message.fromUser}
            </div>
          </div>
        ) : (
          ""
        )}
        {message.fromRag ? (
          <div className={classes.BotImage}>
            <div>{message.fromImage}</div>
            <div className={classes.userMessage} data-testid="res_from_aiModel">
              {removeEmptySpace(message.fromRag)}
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    ));
  };

  const setAlertMsg = (info: string, msg: string) => {
    setFileUploadStatus({
      info,
      msg,
    });
    setTimeout(() => {
      setFileUploadStatus({ info: "", msg: "" });
    }, 3000);
  };
  /* 
    This function is used to upload file on server for RAG.
   */
  const uploadFilesOnServer = async (event: any) => {
    const file = event.target.files;
    if (event.target.files.length >= 5) {
      setAlertMsg("warning", "You can only upload a maximum of 5 files.");
      event.target.value = "";
      event.preventDefault(); // Prevent opening the file selection dialog
      return;
    }
    if (file) {
      if (ragProps.telemetryCall) {
        ragProps.telemetryCall({
          type: "track_event",
          eventName: "button_click",
          category: "User Interaction",
          label: `RAG file upload`,
          email: localStorage.getItem("LoginEmail"),
        });
      }
      uploadFileOnRagServer(file);
    } else {
      setAlertMsg("info", "Please select a file before uploading.");
      return;
    }
  };
  const handleImageClick = () => {
    fileInputRef.current.value = null;
    fileInputRef.current.click();
  };

  const uploadFileOnRagServer = async (file: any) => {
    if (file.length >= 1) {
      setUploadFileImage(true);
    }
    const formData = new FormData();
    for (let selectedfile of file) {
      if (
        selectedfile.name.endsWith(".pdf") ||
        selectedfile.name.endsWith(".txt") ||
        selectedfile.name.endsWith(".json")
      ) {
        formData.append("files[]", selectedfile);
      }
    }
    try {
      setShowError(false);
      setRagFileUploadPogress(true);
      const response = await fetch(
        `${process.env.REACT_APP_SERVER}/api8/upload_folder`,
        {
          headers: {
            Authorization: `Bearer ${userToken()}`,
          },
          method: "POST",
          body: formData,
        },
      );
      const result = await response.json();
      if (!response.ok) {
        seterrorMessage(result.error);
        setShowError(true);
        return;
      } else {
        setAlertMsg("success", `${result.message}`);
      }
    } catch (error: any) {
      console.error("Error:", error);
      setAlertMsg(
        "error",
        `${error.message} || "An unexpected error occurred."`,
      );
    } finally {
      setRagFileUploadPogress(false);
      setUploadFileImage(false);
    }
  };

  /* 
    This function is used to call RAG query AI
  */
  async function ragQueryApiCaller() {
    if (!skeleton && chatBotMessage?.trim().length) {
      const userQuery = {
        fromUser: chatBotMessage,
        fromImage: <img src={getImage()} alt="Rag" />,
      };
      const existingUserdata: any = [...ragAIMessages, userQuery];
      setRagAIMessages(existingUserdata);
      setSkeleton(true);
      setchatBotMessage("");
      const message = chatBotMessage?.trim();
      if (message) {
        try {
          const response = await fetch(
            `${process.env.REACT_APP_SERVER}/api8/query`,
            {
              headers: {
                "content-type": "application/json",
                Authorization: `Bearer ${userToken()}`,
              },
              method: "POST",
              body: JSON.stringify({
                query: message,
                aiModel: (() => {
                  let model = localStorage.getItem("selected_aiModel");
                  let personaId = localStorage.getItem("active_persona_id");
                  if (model === AIModelType.PERSONALIZED_AI && !personaId)
                    return "arcee-ai/trinity-mini:free";
                  return model;
                })(),
                personaId:
                  localStorage.getItem("active_persona_id") || undefined,
              }),
            },
          );
          const result = await response.json();
          if (!response.ok) {
            seterrorMessage(result.error);
            setShowError(true);
            return;
          } else {
            const chatUserMessage = {
              fromUser: chatBotMessage,
              fromImage: <img src={getImage()} alt="" />,
            };
            const nativeAIResponse = {
              fromRag: result.response,
              fromImage: (
                <img
                  src={ragAIIcon}
                  className={classes.ragAI_Icon}
                  alt="header_rag"
                />
              ),
            };
            const ragRepliedMessages: any = [
              ...ragAIMessages,
              chatUserMessage,
              nativeAIResponse,
            ];
            setRagAIMessages(ragRepliedMessages);
            scrollMessages();
          }
        } catch (error) {
          console.error("Error inside catch block when sending query:", error);
          setShowError(true);
        } finally {
          setSkeleton(false);
        }
      }
    }
  }
  // This function is used to show the error to the user.
  const showServerError = () => {
    const defaultErrorMsg = "There was a problem connecting to server.";
    return (
      <div className={classes.errorMsg}>
        {errorMessage?.length ? (
          <div className={classes.serverErrMsg}>{errorMessage}</div>
        ) : (
          <div>
            <div className={classes.errorBoldtext}>
              Oops, something went wrong
            </div>
            <div className={classes.cnntServerErr}>{defaultErrorMsg}</div>
          </div>
        )}
      </div>
    );
  };

  const closeRagModel = () => {
    if (ragProps.desktopView) {
      ragProps.closeChatBotApp("Rag");
    }
    window.navigator.userAgent.includes("Electron") &&
      PlatformHandler.adjustSizeOfPlatform();
  };
  const showRagAndNativeAIHeaderSection = () => {
    return (
      <div className={classes.headerStyles}>
        <span onClick={closeRagModel} data-testid="arrowBackBot_Icon">
          {!ragProps.desktopView ? (
            <ArrowBackIosIcon data-testid="arrowBackBot_Icon" />
          ) : (
            ""
          )}
        </span>
        <svg
          width="35px"
          height="35px"
          viewBox="-4.08 -4.08 32.16 32.16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "auto" }}
        >
          <g id="SVGRepo_bgCarrier" stroke-width="0">
            <rect
              x="-4.08"
              y="-4.08"
              width="32.16"
              height="32.16"
              rx="16.08"
              fill="#4a82e1"
              strokeWidth="0"
            ></rect>
          </g>
          <g
            id="SVGRepo_tracerCarrier"
            stroke-linecap="round"
            stroke-linejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            {" "}
            <g id="File / File_Upload">
              {" "}
              <path
                id="Vector"
                d="M12 18V12M12 12L9 14M12 12L15 14M13 3.00087C12.9045 3 12.7973 3 12.6747 3H8.2002C7.08009 3 6.51962 3 6.0918 3.21799C5.71547 3.40973 5.40973 3.71547 5.21799 4.0918C5 4.51962 5 5.08009 5 6.2002V17.8002C5 18.9203 5 19.4801 5.21799 19.9079C5.40973 20.2842 5.71547 20.5905 6.0918 20.7822C6.51921 21 7.079 21 8.19694 21L15.8031 21C16.921 21 17.48 21 17.9074 20.7822C18.2837 20.5905 18.5905 20.2842 18.7822 19.9079C19 19.4805 19 18.9215 19 17.8036V9.32568C19 9.20296 19 9.09561 18.9991 9M13 3.00087C13.2856 3.00347 13.4663 3.01385 13.6388 3.05526C13.8429 3.10425 14.0379 3.18526 14.2168 3.29492C14.4186 3.41857 14.5918 3.59182 14.9375 3.9375L18.063 7.06298C18.4089 7.40889 18.5809 7.58136 18.7046 7.78319C18.8142 7.96214 18.8953 8.15726 18.9443 8.36133C18.9857 8.53376 18.9963 8.71451 18.9991 9M13 3.00087V5.8C13 6.9201 13 7.47977 13.218 7.90759C13.4097 8.28392 13.7155 8.59048 14.0918 8.78223C14.5192 9 15.079 9 16.1969 9H18.9991M18.9991 9H19.0002"
                stroke="#ffffff"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>{" "}
            </g>{" "}
          </g>
        </svg>
        <span className={classes.botHeading} data-testid="Rag_header">
          RAG
        </span>
        <span className={classes.miniMizeIcon}>
          {ragProps.desktopView ? (
            <CancelIcon
              data-testid="botCloseIcon"
              onClick={() => {
                ragProps.closeChatBotApp("Rag");
                window.navigator.userAgent.includes("Electron") &&
                  PlatformHandler.adjustSizeOfPlatform();
              }}
            />
          ) : (
            ""
          )}
        </span>
      </div>
    );
  };

  const NativeAIAndRagBodyConetnt = () => {
    return (
      <div className={classes.chatBoxData} id="ChatBotDiv">
        {aiModelResponse(ragAIMessages)}
        {skeleton ? (
          <Skeleton
            animation="wave"
            variant="rounded"
            className={classes.skeleton}
          />
        ) : (
          <div data-testid="messageLoader"></div>
        )}
      </div>
    );
  };
  const handleSubmitClicked = (e: any) => {
    setShowError(false);
    e.preventDefault();
    ragQueryApiCaller();
  };
  const alertSeverity = (
    info: any,
  ): "error" | "warning" | "info" | "success" => {
    return info;
  };
  const reapplyFocus = () => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus(); // Reapply focus
      }
    }, 0); // Delay ensures Slack's focus event is overridden
  };
  const mainRagRenderer = () => {
    return (
      <>
        {showRagAndNativeAIHeaderSection()}
        {ragFileUploadPogress ? (
          <LinearProgress className={classes.ragProgresbar} />
        ) : (
          showError && showServerError()
        )}
        {fileUploadStatus.msg && (
          <Alert
            severity={alertSeverity(fileUploadStatus.info)}
            className={classes.flieUploadStatusAlert}
          >
            {fileUploadStatus.msg}
          </Alert>
        )}
        {!showError ? NativeAIAndRagBodyConetnt() : ""}
        <div className={classes.textField}>
          <form onSubmit={(e) => handleSubmitClicked(e)}>
            <div className={classes.attachmentAndInput}>
              <span>
                <img
                  src={attachmentIcon}
                  className={classes.attachment_icon}
                  onClick={handleImageClick}
                  style={{
                    cursor: uploadFileImage ? "not-allowed" : "pointer",
                    opacity: uploadFileImage ? 0.5 : 1,
                  }}
                  alt="attachment_icon"
                />
                <input
                  type="file"
                  accept=".pdf,.txt,.json"
                  id="file-upload"
                  ref={fileInputRef}
                  disabled={uploadFileImage ? true : false}
                  style={{ display: "none" }}
                  multiple
                  onChange={(event) => uploadFilesOnServer(event)}
                />
              </span>
              <input
                ref={inputRef}
                type="text"
                onChange={sendMessageToChatBot}
                value={chatBotMessage}
                placeholder="Type Your Message ..."
                data-testid="PhnxBotInputBox"
                onBlur={reapplyFocus}
                className={classes.botMessageField}
              />
              <SendIcon
                style={{ color: "var(--rectify-text-link, #4a82e1)" }}
                data-testid="chatbot_sendIcn"
                className={classes.chatBotSentIcon}
                onClick={(e: any) => handleSubmitClicked(e)}
              />
            </div>
          </form>
        </div>
      </>
    );
  };
  const openSettingModuleForAIExtension = (index: number) => {
    ragProps.openSettingModule(index);
  };
  return (
    <>
      {ragProps.isRagOpen && (
        <div
          style={{ color: "black" }}
          className={classes.chatBotBlock}
          id="CHATBOT_PARENT"
          data-testid="rectifyChat_AI"
        >
          {mainRagRenderer()}
        </div>
      )}

      <RightPaneForApps
        key={ragProps.openChatId}
        selectedFeedback={ragProps.selectedFeedback}
        feedbackId={ragProps.feedbackId}
        handleFeedback={ragProps.handleFeedback}
        setMessageId={ragProps.setMessageId}
        clearFeedback={ragProps.clearFeedback}
        clearMessageId={ragProps.clearMessageId}
        insertResponseIntoInputField={ragProps.insertResponseIntoInputField}
        endOfResponse={ragProps.endOfResponse}
        setChatBasedRoleState={ragProps.setChatBasedRoleState}
        chatBasedRoleState={ragProps.chatBasedRoleState}
        appsDisabled={ragProps.appsDisabled}
        responseLoadingText={ragProps.responseLoadingText}
        setDisabledApps={ragProps.setDisabledApps}
        skeletonLoader={ragProps.skeletonLoader}
        setSkeletonLoader={ragProps.setSkeletonLoader}
        appsState={ragProps.appsState}
        connectedApps={ragProps.connectedApps}
        openChatId={ragProps.openChatId}
        toggleApps={ragProps.toggleApps}
        openSettingModule={openSettingModuleForAIExtension}
        currentUserDetails={ragProps.currentUserDetails}
        appsAIResponse={ragProps.appsAIResponse}
        setAppsAIResponse={ragProps.setAppsAIResponse}
        todoOrMeetError={ragProps.todoOrMeetError}
        thinkContent={ragProps.thinkContent}
        openChatAISummModel={ragProps.openChatAISummModel}
      />
    </>
  );
};

export default withStyles(RagStyle)(Rag);
