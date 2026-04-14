import jsonStyles from "./styles.json";
import { INSIDE_APP_DOMAIN } from "../ElectronHandler";

const url: any = new URL(window.location.href).hostname;
//Making According To App Theme default index value as "-1"
const accordingToApp = "-1";
const selectedApp = () => {
  switch (url) {
    case "app.slack.com":
      return 0;
    case "teams.cloud.microsoft":
      return 1;
    case "web.whatsapp.com":
      return 4;
    case "mail.google.com":
      return 2;
    case `${process.env.REACT_APP_ROCKET_CHAT_SERVER}`:
      return 6;
    default:
      return 2;
  }
};
const selectedDefaultApp = (chat: string) => {
  switch (chat.toLowerCase()) {
    case "slack":
      return 0;
    case "whatsapp":
      return 4;
    case "teams":
      return 1;
    case "googlechat":
      return 5;
    case "phoenixchat":
    case "allchats":
      return 2;
    case "rocketchat":
      return 6;
  }
};

export default class ThemeManager {
  private static themeIndex: any;

  static getCurrentIndex() {
    return ThemeManager.themeIndex;
  }

  static setDefault(index: number) {
    ThemeManager.themeIndex = index;
  }
  static getCurrentTheme() {
    let localStorageThemeValue = localStorage.getItem("themeIndex")
      ? localStorage.getItem("themeIndex")
      : 2;
    let localStorageSelectedAccordingAppName: string | null | undefined | any =
      localStorage.getItem("Chat");
    let localStorageValueAccordingApp: string | null | undefined | any =
      localStorageThemeValue === accordingToApp
        ? selectedDefaultApp(localStorageSelectedAccordingAppName)
        : localStorageThemeValue;
    let themeIndexValue = INSIDE_APP_DOMAIN
      ? JSON.parse(localStorageValueAccordingApp)
      : selectedApp();
    return jsonStyles.themeItmes[themeIndexValue];
  }
  static getAllThemes() {
    return jsonStyles.themeItmes;
  }
}
