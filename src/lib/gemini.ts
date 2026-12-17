import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-2.5-flash";

export async function generateGeminiJson<T>(
  systemInstruction: string,
  userPrompt: string,
  timeoutMs = 12000
): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const responsePromise = ai.models.generateContent({
      model: MODEL_NAME,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    const timeoutPromise = new Promise<null>((resolve) => {
      controller.signal.addEventListener("abort", () => resolve(null));
    });

    const result = await Promise.race([responsePromise, timeoutPromise]);
    clearTimeout(timer);

    if (!result || typeof result === "object" && !("text" in result)) {
      return null;
    }

    const rawText = result.text?.trim();
    if (!rawText) return null;

    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.warn("[YAUNG NI Gemini fallback]", err);
    return null;
  }
}
