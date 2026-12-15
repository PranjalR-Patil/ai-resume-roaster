import { GoogleGenAI } from "@google/genai";

// Backup AI: Google Gemini. Used only if Claude is not configured or fails.
export function geminiIsConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export const geminiModels = () =>
  [process.env.GEMINI_MODEL || "gemini-3.8-flash", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash"].filter(
    (m, i, all) => all.indexOf(m) === i
  );

export async function generateWithGemini(prompt, model) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    // Gemini counts its internal "thinking" toward this limit, so keep it generous.
    config: { maxOutputTokens: 8192, responseMimeType: "application/json" },
  });
  return response.text || "";
}
