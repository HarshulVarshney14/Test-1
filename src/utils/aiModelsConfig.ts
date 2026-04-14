export enum AIModelType {
  QUICK_RESPONSES = "quick_responses",
  BALANCED_THINKING = "balanced_thinking",
  DEPTH_ANSWERING = "depth_answering",
  PERSONALIZED_AI = "personalized_ai", // kept for type-compat; not shown in picker
  ADVANCED_REASONING = "advanced_reasoning",
}

export const AI_MODELS = [
  {
    modelType: AIModelType.QUICK_RESPONSES,
    title: "Quick Responses",
    description: "Fast and concise responses",
    subscriptionType: "free",
    emoji: "⚡",
    disabled: true,
  },
  {
    modelType: AIModelType.BALANCED_THINKING,
    title: "Think a bit",
    description: "Balanced thinking with quick answers",
    subscriptionType: "free",
    emoji: "💡",
    disabled: false,
  },
  {
    modelType: AIModelType.DEPTH_ANSWERING,
    title: "Answer in depth",
    description: "Detailed and thoughtful explanations",
    subscriptionType: "free",
    emoji: "📚",
    disabled: true,
  },

  {
    modelType: AIModelType.ADVANCED_REASONING,
    title: "Advanced Reasoning",
    description: "Thinks deeply, responds wisely",
    subscriptionType: "free",
    emoji: "🧠",
  },
];
