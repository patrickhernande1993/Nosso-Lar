import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptAnalysis } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeReceiptImage = async (base64Image: string): Promise<ReceiptAnalysis> => {
  try {
    // Remove data URL prefix if present for the API call (though the new SDK handles generic parts well, usually raw base64 or complete URI)
    // The SDK expects base64 data.
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    const mimeType = base64Image.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          },
          {
            text: "Analise este comprovante de pagamento ou boleto. Extraia o valor total (amount) e a data de vencimento ou pagamento (date) no formato YYYY-MM-DD. Se encontrar informação sobre o que se trata, sugira uma descrição curta."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            date: { type: Type.STRING, description: "YYYY-MM-DD" },
            description: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return {};
    
    return JSON.parse(text) as ReceiptAnalysis;

  } catch (error) {
    console.error("Error analyzing receipt with Gemini:", error);
    return {};
  }
};
