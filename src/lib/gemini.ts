import { GoogleGenAI } from '@google/genai';

export function getGeminiClient() {
  let apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    try {
      // @ts-ignore
      apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    } catch (e) {
      // ignore
    }
  }
  
  return new GoogleGenAI({ apiKey: apiKey || '' });
}
