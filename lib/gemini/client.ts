import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

export const GEMINI_FALLBACK_MODELS = [
  "gemini-4-hydrogen",
  "gemini-4-argon",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-4-neon",
];

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const primaryModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const modelChain = Array.from(new Set([primaryModel, ...GEMINI_FALLBACK_MODELS]));
  return { apiKey, model: primaryModel, modelChain };
}

export function createGeminiClient() {
  const { apiKey, model, modelChain } = getGeminiConfig();
  if (!apiKey) {
    return null;
  }
  const ai = new GoogleGenAI({ apiKey });
  return { ai, model, modelChain };
}
