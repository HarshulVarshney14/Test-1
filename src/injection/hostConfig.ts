export const {
  REACT_APP_SLACK_HOST,
  REACT_APP_ROCKETCHAT_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
} = process.env as Record<string, string | undefined>;

export const SLACK_TOOLBAR_SELECTOR =
  'div[role="toolbar"][aria-orientation="horizontal"][aria-label="Formatting"]';

export const WHATSAPP_TOOLBAR_SELECTOR_NEW =
  "x9f619 x12lumcd x1qrby5j xeuugli x6prxxf x1fcty0u x1fc57z9 xk7ee7b x1716072 x1ygal6x x89wmna x1rbbhm9 x13fuv20 x18b5jzi x1q0q8m5 x1t7ytsu x178xt8z x1lun4ml xso031l xpilrb4 x1a2a7pz x13w7htt x78zum5 x123j3cw x1gabggj xs9asl8 xaso8d8 x1diwwjn xbmvrgn xod5an3 x1wiwyrm xt7dq6l x17m9png x91sizk x1vva9xg x1jfkl46 x6s0dn4 xkfubxc x1p0mfcu";

export const WHATSAPP_TOOLBAR_SELECTOR_OLD =
  "x9f619 x12lumcd x1qrby5j xeuugli x6prxxf x1fcty0u x1fc57z9 xe7vic5 x1716072 x1ygal6x x89wmna x1rbbhm9 x13fuv20 x18b5jzi x1q0q8m5 x1t7ytsu x178xt8z x1lun4ml xso031l xpilrb4 x1a2a7pz x13w7htt x78zum5 x123j3cw x1gabggj xs9asl8 xaso8d8 x1diwwjn xbmvrgn xod5an3 x1wiwyrm xt7dq6l x17m9png x91sizk x1vva9xg x1jfkl46 x6s0dn4 xkfubxc x1p0mfcu";

export const GOOGLE_CHAT_INPUT_SELECTOR = ".tAVIoc.I9OJHe";

export const MS_TEAMS_TOOLBAR_SELECTOR =
  ".fui-Flex.___10wyf2a.f22iagw.f122n59.f1869bpl";

export const HOSTNAME = window.location.hostname;

export const IS_GOOGLE =
  HOSTNAME === "chat.google.com" ||
  HOSTNAME === "mail.google.com" ||
  (REACT_APP_GCHAT_HOST ? HOSTNAME === REACT_APP_GCHAT_HOST : false);

export const IS_SUPPORTED_HOST =
  (REACT_APP_SLACK_HOST ? HOSTNAME === REACT_APP_SLACK_HOST : false) ||
  (REACT_APP_WHATSAPP_HOST ? HOSTNAME === REACT_APP_WHATSAPP_HOST : false) ||
  (REACT_APP_MS_TEAMS_HOST ? HOSTNAME === REACT_APP_MS_TEAMS_HOST : false) ||
  IS_GOOGLE ||
  (REACT_APP_ROCKETCHAT_HOST ? HOSTNAME === REACT_APP_ROCKETCHAT_HOST : false);

export function getSelectorForHost(hostname: string): string | null {
  if (REACT_APP_SLACK_HOST && hostname === REACT_APP_SLACK_HOST)
    return SLACK_TOOLBAR_SELECTOR;
  if (REACT_APP_WHATSAPP_HOST && hostname === REACT_APP_WHATSAPP_HOST)
    return WHATSAPP_TOOLBAR_SELECTOR_NEW;
  if (REACT_APP_MS_TEAMS_HOST && hostname === REACT_APP_MS_TEAMS_HOST)
    return MS_TEAMS_TOOLBAR_SELECTOR;
  if (
    hostname === "chat.google.com" ||
    hostname === "mail.google.com" ||
    (REACT_APP_GCHAT_HOST && hostname === REACT_APP_GCHAT_HOST)
  ) {
    return GOOGLE_CHAT_INPUT_SELECTOR;
  }
  return null;
}

export function getAppName(hostname: string = window.location.hostname) {
  switch (hostname) {
    case REACT_APP_SLACK_HOST:
      return "slack";
    case REACT_APP_ROCKETCHAT_HOST:
      return "rocketChat";
    case REACT_APP_WHATSAPP_HOST:
      return "whatsApp";
    case REACT_APP_MS_TEAMS_HOST:
      return "msTeams";
    case "chat.google.com":
    case "mail.google.com":
    case REACT_APP_GCHAT_HOST:
      return "gChat";
    default:
      return undefined;
  }
}
