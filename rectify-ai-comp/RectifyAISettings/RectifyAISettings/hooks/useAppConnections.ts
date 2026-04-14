import { useState, useCallback } from "react";
import axios from "axios";
import { AppName, TelemetryParams } from "../types";
import { TeamsAuth } from "../chatsAuthentication";

export const useAppConnections = (
  isChatAIExtension: boolean | undefined,
  callGetConnctedApps: (data: boolean) => Promise<any>,
  telemetryCall: (params: TelemetryParams) => void,
  waSocket: any,
  sessionId: string | null,
) => {
  const [isUserConnecting, setIsUserConnecting] = useState(false);
  const [confirmDisconnectDialog, setConfirmDisconnectDialog] = useState(false);
  const [appToDisconnect, setAppToDisconnect] = useState<AppName | null>(null);
  const [statusUpdate, setStatusUpdate] = useState("");
  const [disableConnect, setDisableConnect] = useState(false);

  const connectApiErrorHandler = useCallback((err: any) => {
    const status = err.response?.status;
    const data = err.response?.data;
    let message = "Something went wrong!";

    if (status === 500 || status === 403) message = data?.data;
    else if (status === 400) message = data?.data.errors[0].msg;
    else if (status === 504) message = "Node js server seems down";
    else if (status === 401) message = "Session expired, Please login again!";

    setStatusUpdate(message);
    setTimeout(() => setStatusUpdate(""), 3000);
  }, []);

  const revokeAccess = useCallback(
    async (provider: string, proxy: string = "api3") => {
      if (provider === "whatsApp" && waSocket && sessionId) {
        waSocket.emit("disconnectWhatsApp", {
          sessionId,
          token: localStorage.getItem("phoenixLoginToken"),
        });
      }

      try {
        const resp = await axios.post(
          `${process.env.REACT_APP_SERVER}/${proxy}/app/disconnect`,
          {
            email: localStorage.getItem("LoginEmail"),
            provider,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
            },
          },
        );
        return resp.status;
      } catch (err) {
        console.error("Disconnect failed", err);
        return 500;
      }
    },
    [waSocket, sessionId],
  );

  const disconnectApp = useCallback(
    async (app: AppName) => {
      const proxy = isChatAIExtension ? "api10/user" : "api3";
      await revokeAccess(app, proxy);
      await callGetConnctedApps(true);
    },
    [isChatAIExtension, revokeAccess, callGetConnctedApps],
  );

  const appConnect = useCallback(
    async (app: string) => {
      const email = localStorage.getItem("LoginEmail");
      const token = localStorage.getItem("phoenixLoginToken");

      try {
        await fetch(`${process.env.REACT_APP_SERVER}/api10/user/app/connect`, {
          method: "POST",
          body: JSON.stringify({ app, email }),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        telemetryCall({
          type: "track_event",
          eventName: "button_click",
          category: "User Interaction",
          label: `Connected ${app}`,
          email,
        });

        await callGetConnctedApps(true);
      } catch (err) {
        console.error(`Failed to connect ${app}`, err);
      }
    },
    [telemetryCall, callGetConnctedApps],
  );

  const connectRocketChat = useCallback(
    async (rocketChatEmail: string | null, rocketChatPassword: string) => {
      setDisableConnect(true);
      setStatusUpdate("Connecting...");

      try {
        await axios.post(
          `${process.env.REACT_APP_SERVER}/api3/app/connect`,
          {
            app: "rocketChat",
            email: localStorage.getItem("LoginEmail"),
            parameters: { user: rocketChatEmail, password: rocketChatPassword },
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
            },
          },
        );
        await callGetConnctedApps(true);
        setDisableConnect(false);
        setStatusUpdate("");
        return true;
      } catch (err) {
        connectApiErrorHandler(err);
        setDisableConnect(false);
        return false;
      }
    },
    [callGetConnctedApps, connectApiErrorHandler],
  );

  const appPermissionHandler = useCallback(
    (conectionMethod: string, self: any) => {
      const purchaseUrl = "https://www.rectifychat.com/index.html#purchase";

      if (conectionMethod === "slack") {
        appConnect("slack");
      } else if (conectionMethod === "teams") {
        if (
          process.env.REACT_APP_SERVER === "https://phoenix-local.lalitech.com"
        ) {
          return TeamsAuth(self);
        }
        window.open(purchaseUrl, "_blank");
      } else if (conectionMethod === "rocket") {
        window.open(purchaseUrl, "_blank");
      } else if (conectionMethod === "googleChat") {
        const authUrl = process.env.REACT_APP_GOOGLE_CHAT_CONNECT!;
        const popup = window.open(
          authUrl,
          "_GoogleChatConnect",
          "width=600,height=600",
        );
        setIsUserConnecting(true);

        let isSuccess = false;
        const interval = setInterval(async () => {
          try {
            let url;
            try {
              url = popup?.location.href;
            } catch {}

            if (url && url.includes("code=")) {
              const params = new URLSearchParams(new URL(url).search);
              const code = params.get("code");
              if (code) {
                isSuccess = true;
                popup?.close();
                clearInterval(interval);

                const email = localStorage.getItem("LoginEmail");
                const token = localStorage.getItem("phoenixLoginToken");

                await fetch(
                  `${process.env.REACT_APP_SERVER}/api10/user/app/connect/googleChat`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ email, parameters: { code } }),
                  },
                );

                setIsUserConnecting(false);
                callGetConnctedApps(true);
              }
            }
            if (popup?.closed) {
              clearInterval(interval);
              setTimeout(() => {
                if (!isSuccess) setIsUserConnecting(false);
              }, 1200);
            }
          } catch (err) {
            /* ignore cross-origin */
          }
        }, 400);
      }
    },
    [appConnect, callGetConnctedApps],
  );

  const openGoogleDrive = useCallback(() => {
    const href = process.env.REACT_APP_GOOGLE_DRIVE_CONNECT!;
    window.open(href, "_GoogleLogin", "width=600,height=600");
  }, []);

  const connectZoom = useCallback((app: string) => {
    if (app === "zoom") {
      const href = `https://zoom.us/oauth/authorize?response_type=code&client_id=${process.env.REACT_APP_ZOOM_CLIENT_ID}&redirect_uri=${process.env.REACT_APP_ZOOM_REDIRECT}&state=ZOOM_CONNECT`;
      window.open(href, "_ZoomLogin", "width=600,height=600");
    } else if (app === "googleCalendar") {
      const href = process.env.REACT_APP_GOOGLE_CAL_CONNECT!;
      window.open(href, "_GoogleLogin", "width=600,height=600");
    }
  }, []);

  const showDisconnectConfirmation = useCallback((appName: AppName) => {
    setAppToDisconnect(appName);
    setConfirmDisconnectDialog(true);
  }, []);

  const handleConfirmDisconnect = useCallback(async () => {
    setIsUserConnecting(false);
    if (appToDisconnect) {
      await disconnectApp(appToDisconnect);
      setConfirmDisconnectDialog(false);
      setAppToDisconnect(null);
    }
  }, [appToDisconnect, disconnectApp]);

  const handleCancelDisconnect = useCallback(() => {
    setConfirmDisconnectDialog(false);
    setAppToDisconnect(null);
  }, []);

  return {
    isUserConnecting,
    confirmDisconnectDialog,
    appToDisconnect,
    statusUpdate,
    disableConnect,
    appPermissionHandler,
    connectRocketChat,
    openGoogleDrive,
    connectZoom,
    showDisconnectConfirmation,
    handleConfirmDisconnect,
    handleCancelDisconnect,
    disconnectApp,
    setStatusUpdate,
  };
};
