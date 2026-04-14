import type { CompleteIdExtractorConfig } from "./types";

export const DEFAULT_ID_EXTRACTOR_CONFIG: CompleteIdExtractorConfig = {
  version: 1,
  whatsapp: {
    dataIdSelectors: ["[data-id]"],
    dataIdAttribute: "data-id",
    jidRegex: "(\\d+)(?=@(?:g|c)\\.us)",
  },
  teams: {
    channelAvatarSelector: 'span[data-tid="channel-title-avatar"] img',
    channelAvatarSrcIndex: 12,
    activeChatStrategies: [
      {
        type: "selector-id-prefix",
        selector: "[id^='chat-header-19:']",
        prefixToRemove: "chat-header-",
      },
      {
        type: "selector-attr-prefix",
        selector: ".ferormf",
        attr: "data-testid",
        prefixToRemove: "sc-channel-list-item-",
      },
      { type: "pathname-regex", regex: "/\\/conversations\\/([^\\/]+)/" },
      {
        type: "selected-attr",
        selector: '[aria-selected="true"][data-tid]',
        attr: "data-tid",
      },
      {
        type: "canvas-closest-regex",
        canvasSelector: '[data-tid="chat-canvas"]',
        closestSelector: '[id*="19:"]',
        regex: "/(19:[^-]+)/",
      },
      {
        type: "hash-regex",
        regex: "/\\/conversations\\/([^\\/\\?]+)/",
        decode: true,
      },
    ],
  },
  googleChat: {
    activeChatStrategies: [
      {
        type: "selected-attr",
        selector: '[data-soft-view-current="true"]',
        attr: "data-soft-view-id",
      },
    ],
  },
};
