import { GoogleGenAI } from "@google/genai";

const ALLOWED_DEFAULT_MODEL = "gemini-4-hydrogen";

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const model = process.env.GEMINI_MODEL?.trim() || ALLOWED_DEFAULT_MODEL;
  return { apiKey, model };
}

export function createGeminiClient() {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    return null;
  }
  const ai = new GoogleGenAI({ apiKey });
  return { ai, model };
}
