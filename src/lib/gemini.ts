import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-2.5-flash";

export type GeminiJsonOptions = {
  timeoutMs?: number;
  temperature?: number;
};

export async function generateGeminiJson<T>(
  systemInstruction: string,
  userPrompt: string,
  opts: GeminiJsonOptions = {}
): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const { timeoutMs = 4500, temperature = 0.4 } = opts;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature,
        abortSignal: controller.signal,
      },
    });

    const raw = result.text?.trim();
    if (!raw) return null;

    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.warn("[YAUNG NI Gemini fallback]", err instanceof Error ? err.message : err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
