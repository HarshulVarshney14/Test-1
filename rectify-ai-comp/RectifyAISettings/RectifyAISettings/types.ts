// No imports needed currently, but keeping file for types.
export interface TelemetryParams {
  type: string;
  eventName: string;
  category: string;
  label: string;
  email: string | null;
}

export interface SettingsProps {
  openSettings: boolean;
  connectedApps: string[];
  callGetConnctedApps: (data: boolean) => Promise<any>;
  currentUserDetails: any;
  phoenixLoggedInUserDetail: any;
  settingsClosed: (showModal: boolean) => void;
  isChatAIExtension?: boolean;
  settingModuleIndex?: number;
  host?: string;
  logout: () => void;
  setConnectedApps: (connectedApps: string[]) => void;
  telemetryCall: (telemetryParams: TelemetryParams) => void;
  classes: any;
  appsState?: any;
}

export interface Chat {
  id: string;
  name: string;
}

export interface WhatsAppConnectionData {
  status: string;
  userId: string;
  currentAccount: string;
}

export type AppName =
  | "slack"
  | "whatsApp"
  | "googleChat"
  | "teams"
  | "googleCalendar"
  | "googleDrive"
  | "rocketChat";

export const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Chinese",
  "Arabic",
  "Portuguese",
  "Russian",
  "Japanese",
  "Turkish",
  "Farsi",
  "Hindi",
  "Marathi",
  "Gujarati",
  "Bengali",
  "Tamil",
];

export const APP_DISPLAY_NAMES: Record<string, string> = {
  slack: "Slack",
  whatsApp: "WhatsApp",
  googleChat: "Google Chat",
  teams: "MS Teams",
  googleCalendar: "Google Calendar",
  googleDrive: "Google Drive",
  rocketChat: "Rocket Chat",
};

export const UPCOMING_PRO_HOSTS = ["Whatsapp", "googleChat", "teams", "rocket"];
