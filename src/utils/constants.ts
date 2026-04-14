export const SUMMARY_PROMPTS = {
  sentiment: `Analyze ONLY the emotional tone and sentiment of the following conversation. 
Do NOT summarize the events or content of the chat. 
Instead, provide a 1-2 sentence assessment of the overall mood (e.g., tense, positive, frustrated, cooperative). 
Focus on HOW people are speaking to each other rather than WHAT they are talking about.
The mood of the conversation is: `,

  shorter: `
Provide a concise summary of the conversation in 5–6 clear sentences.
Keep it factual and avoid interpretation or added information.
`,

  descriptive:`Generate a detailed summary of the conversation in 10–15 sentences.
Include context, key points, issues, decisions, and actions. Highlight the most important information.
Do not invent any details; rely only on the chat content.
`,
  defaultPrompt:`Give a summary of the following conversation. IMPORTANT:- The summary must be written entirely in the selected language . `,};
export const languageConverterPrompt = `IMPORTANT:- Do not use any other language- The entire output must be in the selected language  `;
