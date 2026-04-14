export type ChatIdStrategy =
  | {
      type: "selector-id-prefix";
      selector: string;
      prefixToRemove?: string;
    }
  | {
      type: "selector-attr-prefix";
      selector: string;
      attr: string;
      prefixToRemove?: string;
    }
  | {
      type: "pathname-regex";
      regex: string; // supports "/.../flags" or "..."
      decode?: boolean;
    }
  | {
      type: "hash-regex";
      regex: string; // supports "/.../flags" or "..."
      decode?: boolean;
    }
  | {
      type: "selected-attr";
      selector: string;
      attr: string;
    }
  | {
      type: "canvas-closest-regex";
      canvasSelector: string;
      closestSelector: string;
      regex: string; // supports "/.../flags" or "..."
      decode?: boolean;
    };

// Alias for backward compatibility or specificity if needed
export type TeamsChatIdStrategy = ChatIdStrategy;
export type GoogleChatIdStrategy = ChatIdStrategy;

export interface WhatsAppExtractorConfig {
  /** Preferred */
  dataIdSelectors?: string[];
  /** Backward compatible with your current JSON */
  dataIdSelector?: string;

  /** default: "data-id" */
  dataIdAttribute?: string;

  /** default: "(\\d+)(?=@(?:g|c)\\.us)" */
  jidRegex?: string;
}

export interface TeamsExtractorConfig {
  /** Preferred */
  channelAvatarSelector?: string;
  /** Backward compatible with your current JSON */
  channelImgSelector?: string;

  /** Preferred */
  channelAvatarSrcIndex?: number;
  /** Backward compatible with your current JSON */
  channelSrcIndex?: number;

  /** Optional (if you want regex extraction from src instead of split/index) */
  channelAvatarSrcRegex?: string;
  /** Backward compatible alias */
  channelSrcRegex?: string;

  activeChatStrategies?: TeamsChatIdStrategy[];
}

export interface GoogleChatExtractorConfig {
  activeChatStrategies?: GoogleChatIdStrategy[];
}

export interface IdExtractorConfig {
  version?: number;
  whatsapp?: WhatsAppExtractorConfig;
  teams?: TeamsExtractorConfig;
  googleChat?: GoogleChatExtractorConfig;
}

/** What the app uses after merging defaults + remote */
export interface CompleteWhatsAppExtractorConfig {
  dataIdSelectors: string[];
  dataIdAttribute: string;
  jidRegex: string;
}

export interface CompleteTeamsExtractorConfig {
  channelAvatarSelector: string;
  channelAvatarSrcIndex: number;
  activeChatStrategies: TeamsChatIdStrategy[];
  channelAvatarSrcRegex?: string;
}

export interface CompleteGoogleChatExtractorConfig {
  activeChatStrategies: GoogleChatIdStrategy[];
}

export interface CompleteIdExtractorConfig {
  version: number;
  whatsapp: CompleteWhatsAppExtractorConfig;
  teams: CompleteTeamsExtractorConfig;
  googleChat: CompleteGoogleChatExtractorConfig;
}
