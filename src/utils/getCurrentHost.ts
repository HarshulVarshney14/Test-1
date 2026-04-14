const {
  REACT_APP_SLACK_HOST,
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
} = process.env;

export type AppHost =
  | "slack"
  | "rocketChat"
  | "whatsApp"
  | "gChat"
  | "msTeams"
  | "unknown";

export function getCurrentHost(): AppHost {
  const host = window.location.hostname;

  if (host === REACT_APP_SLACK_HOST) return "slack";
  if (host === REACT_APP_ROCKETCHAT_HOST) return "rocketChat";
  if (host === REACT_APP_WHATSAPP_HOST) return "whatsApp";
  if (host === REACT_APP_MS_TEAMS_HOST) return "msTeams";

  if (host.includes("chat.google.com") || host.includes("mail.google.com"))
    return "gChat";

  return "unknown";
}

export const isSlack = () => getCurrentHost() === "slack";
export const isWhatsApp = () => getCurrentHost() === "whatsApp";
export const isGChat = () => getCurrentHost() === "gChat";
export const isMsTeams = () => getCurrentHost() === "msTeams";
