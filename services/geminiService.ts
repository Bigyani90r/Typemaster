import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePracticeLesson = async (weakKeys: string[] = []): Promise<string> => {
  try {
    const focus = weakKeys.length > 0 ? weakKeys.join(', ') : "general typing fluency";
    const prompt = `Generate a single plain text paragraph (approx 30-50 words) for a typing practice lesson. Focus specifically on these keys: [${focus}]. The text should be coherent but repetitive to reinforce muscle memory. Do not include instructions or markdown, just the raw text to type.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "The quick brown fox jumps over the lazy dog.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating lesson. Please check your network connection or API key.";
  }
};
