import { BrowserView } from "electron";
export var remote: any = null; // Setting null so we can check it later
if (window.navigator.userAgent.includes("Electron")) {
  if (window.require) remote = window.require("@electron/remote");
}

export class PlatformHandler {
  /* This function will adjust the size of Platforms when apps are closed by clicking on their respective cancel icons. 
    Works same as "squeezePlatform" function,
    but when we don't have context of which browser view is opened currently we can use this function.
  */
  static adjustSizeOfPlatform = () => {
    let noPlatformIsOpen = true;
    remote
      .getCurrentWindow()
      .getBrowserViews()
      .forEach((browserViewContent: BrowserView) => {
        let viewSize = browserViewContent.getBounds();
        let { height } = viewSize;
        if (height) {
          noPlatformIsOpen = false;
          PlatformHandler.expandPlatform(browserViewContent);
        }
      });
    if (noPlatformIsOpen) PlatformHandler.expandDashboardChat();
  };
  // This function will shrink the size of dashboard whenever an app is opened.
  static squeezeDashboardChat = () => {
    let dashboard = document.getElementById("dashboardId");
    let chatInput = document.getElementById("ChatInputBox");
    let leftMenu = document.getElementById("LeftMenu");
    if (dashboard && leftMenu) {
      dashboard.style.width = "calc(100% - 27.5em)";
    }
    if (chatInput) {
      chatInput.style.width = "calc(100% - 48rem)";
    }
  };
  // This function will expand size of dashboard when an app is closed.
  static expandDashboardChat = () => {
    let dashboard = document.getElementById("dashboardId");
    let chatInput = document.getElementById("ChatInputBox");
    let leftMenu = document.getElementById("LeftMenu");
    if (dashboard && leftMenu) {
      dashboard.style.width = "-webkit-fill-available";
    }
    if (chatInput) {
      chatInput.style.width = "-webkit-fill-available";
    }
  };
  // This function will hide a platform when other platforms are open.
  static minimizePlatform = (browserViewContent: BrowserView) => {
    const { x, y, width } = browserViewContent.getBounds();
    browserViewContent.setBounds({
      x,
      y,
      width,
      height: 0,
    });
  };
  // This function will unhide Platforms
  static maximizePlatform = (browserViewContent: BrowserView) => {
    let mainWinSize = remote.getCurrentWindow().getBounds();
    const { x, y, width } = browserViewContent.getBounds();
    browserViewContent.setBounds({
      x,
      y,
      width,
      height: mainWinSize.height - 30,
    });
  };
  // This function will shrink Browser views accordingly when apps are opened.
  static squeezePlatform = (browserViewContent: BrowserView) => {
    PlatformHandler.squeezeDashboardChat();
    let mainWinSize = remote.getCurrentWindow().getBounds();
    let { x, y, height, width } = mainWinSize;
    browserViewContent.setBounds({
      x: x + x > 82 ? 82 : 82,
      y: y - 25,
      width: width - 452,
      height: height - 30,
    });
  };
  // This function will expand Browser views accordingly when apps are closed.
  static expandPlatform = (browserViewContent: BrowserView) => {
    let mainWinSize = remote.getCurrentWindow().getBounds();
    let { x, y, height, width } = mainWinSize;
    browserViewContent.setBounds({
      x: x + x > 82 ? 82 : 82,
      y: y - 25,
      width: width - 85,
      height: height - 30,
    });
    PlatformHandler.expandDashboardChat();
  };
}
