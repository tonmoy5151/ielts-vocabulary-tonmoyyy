import { GoogleGenAI, Type } from "@google/genai";
import { MisspelledWord } from "../types";

export async function processPastedWords(text: string): Promise<MisspelledWord[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Gemini API key is missing");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3-flash-preview";

  const response = await ai.models.generateContent({
    model,
    contents: `Extract the English words from the following text and for each word, provide its English meaning, Bangla meaning, and a short example sentence. 
    Text: ${text}
    
    Return the data as a JSON array of objects with the following structure:
    {
      "word": "string",
      "meaningEn": "string",
      "meaningBn": "string",
      "example": "string"
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            meaningEn: { type: Type.STRING },
            meaningBn: { type: Type.STRING },
            example: { type: Type.STRING }
          },
          required: ["word", "meaningEn", "meaningBn", "example"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text || "[]");
    return data;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
}
