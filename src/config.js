const config = {
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY,
  // Use an env override and fall back to a model currently available in v1beta.
  geminiModel: import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash',
  maxTokens: 320,
  temperature: 0.7
};

export default config;