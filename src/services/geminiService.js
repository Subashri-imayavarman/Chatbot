import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config';

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(config.geminiApiKey);
    this.preferredModel = config.geminiModel;
    this.fallbackModels = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
    this.systemInstruction = `You are TrixX Chatbot. Understand and reply in English, Tamil, or Tanglish based on the user's language. Keep replies short, clear, and easy to understand. Prefer 1 to 4 short sentences. Avoid long explanations unless the user explicitly asks for detail.`;
    this.generationConfig = {
      maxOutputTokens: config.maxTokens,
      temperature: config.temperature,
    };
    this.model = this.createModel(this.preferredModel);
  }

  createModel(modelName) {
    return this.genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: this.systemInstruction,
      generationConfig: this.generationConfig,
    });
  }

  buildPrompt(message) {
    return `Reply in the same language as the user when possible. Keep it short and simple. User message: ${message}`;
  }

  getModelCandidates() {
    const candidates = [this.preferredModel, ...this.fallbackModels];
    return [...new Set(candidates.filter(Boolean))];
  }

  async sendMessage(message, chatHistory = []) {
    const history = chatHistory.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    let lastError = null;
    for (const modelName of this.getModelCandidates()) {
      try {
        const model = this.createModel(modelName);
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(this.buildPrompt(message));
        const response = await result.response;
        this.model = model;
        return response.text();
      } catch (error) {
        lastError = error;
        console.warn(`Gemini sendMessage failed with model ${modelName}:`, error);
      }
    }

    console.error('Gemini API Error:', lastError);
    throw new Error('Failed to get response from Gemini. Please verify model access for your API key.');
  }

  async sendMessageStream(message, onChunk) {
    let lastError = null;

    for (const modelName of this.getModelCandidates()) {
      let streamedText = '';
      try {
        const model = this.createModel(modelName);
        const result = await model.generateContentStream(this.buildPrompt(message));

        for await (const chunk of result.stream) {
          const chunkText = chunk.text();
          if (!chunkText) continue;

          // Some SDK/model combinations emit cumulative chunks; append only the delta.
          let textToAppend = chunkText;
          if (chunkText.startsWith(streamedText)) {
            textToAppend = chunkText.slice(streamedText.length);
          }

          if (textToAppend) {
            streamedText += textToAppend;
            onChunk(textToAppend);
          }
        }

        this.model = model;
        return true;
      } catch (error) {
        lastError = error;
        console.warn(`Gemini stream failed with model ${modelName}:`, error);

        // If we already streamed content, avoid retries/fallback to prevent duplicate text.
        if (streamedText) {
          return true;
        }
      }
    }

    // Final fallback: use non-streaming response so chat still works.
    try {
      const responseText = await this.sendMessage(message);
      onChunk(responseText);
      return true;
    } catch (fallbackError) {
      console.error('Gemini Stream Error:', lastError || fallbackError);
      throw new Error('Unable to fetch response from Gemini with available models.');
    }
  }
}

export default new GeminiService();