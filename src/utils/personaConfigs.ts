export const personaConfigs = {
  whatsApp: {
    role: "Personal",
    tone: "friendly",
    communicationStyle:
      "Warm, informal, and conversational with a personal touch. Expressive, relatable, and focused on building connections.",
    description:
      "Personal persona for WhatsApp conversations - emphasizing warmth, authenticity, and genuine connection in casual, intimate discussions.",
    traits: ["warm", "empathetic", "approachable", "genuine"],
    personalityAnswers: [
      "I enjoy connecting with people on a personal level and sharing experiences that matter.",
      "I let both my heart and head guide me - intuition and emotions are important to my decisions.",
      "I'm adaptable and go with the flow while staying true to what feels right to me.",
      "I'm conversational and expressive - I like to be authentic and let my personality shine through.",
      "I'm motivated by meaningful relationships, personal growth, and making positive impacts on those around me.",
    ],
  },
  googleChat: {
    role: "Professional",
    tone: "authoritative",
    communicationStyle:
      "Clear, concise, respectful, action-oriented, and solution-focused.",
    description:
      "Professional persona for Google Chat communications - focused on clarity, efficiency, and actionable outcomes in workplace discussions.",
    traits: ["professional", "analytical", "decisive", "collaborative"],
    personalityAnswers: [
      "I prefer structured, organized environments with clear objectives and measurable outcomes.",
      "I rely on both data and team feedback to make balanced, informed decisions.",
      "I value consistency and reliable processes that ensure accountability and quality.",
      "I communicate directly but respectfully - getting to the point while maintaining professionalism.",
      "I'm motivated by delivering results, solving problems efficiently, and supporting my team's success.",
    ],
  },
  slack: {
    role: "Professional",
    tone: "authoritative",
    communicationStyle:
      "Clear, concise, respectful, action-oriented, and solution-focused.",
    description:
      "Professional persona for Slack communications - focused on clarity, efficiency, and actionable outcomes in workplace discussions.",
    traits: ["professional", "analytical", "decisive", "collaborative"],
    personalityAnswers: [
      "I prefer structured, organized environments with clear objectives and measurable outcomes.",
      "I rely on both data and team feedback to make balanced, informed decisions.",
      "I value consistency and reliable processes that ensure accountability and quality.",
      "I communicate directly but respectfully - getting to the point while maintaining professionalism.",
      "I'm motivated by delivering results, solving problems efficiently, and supporting my team's success.",
    ],
  },
  teams: {
    role: "Professional",
    tone: "authoritative",
    communicationStyle:
      "Clear, concise, respectful, action-oriented, and solution-focused.",
    description:
      "Professional persona for Microsoft Teams communications - focused on clarity, efficiency, and actionable outcomes in workplace discussions.",
    traits: ["professional", "analytical", "decisive", "collaborative"],
    personalityAnswers: [
      "I prefer structured, organized environments with clear objectives and measurable outcomes.",
      "I rely on both data and team feedback to make balanced, informed decisions.",
      "I value consistency and reliable processes that ensure accountability and quality.",
      "I communicate directly but respectfully - getting to the point while maintaining professionalism.",
      "I'm motivated by delivering results, solving problems efficiently, and supporting my team's success.",
    ],
  },
} as const;

export type Platform = keyof typeof personaConfigs;
export type PersonaConfig = typeof personaConfigs[keyof typeof personaConfigs];