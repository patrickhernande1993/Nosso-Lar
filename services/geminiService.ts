import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptAnalysis } from "../types";

// Safe API Key retrieval (prevents crash if process is undefined in browser)
const getApiKey = () => {
  try {
    return process.env.API_KEY || '';
  } catch {
    return '';
  }
};

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: getApiKey() });

export const analyzeReceiptImage = async (base64Image: string): Promise<ReceiptAnalysis> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      console.warn("Gemini API Key not found. Skipping analysis.");
      return {};
    }

    // Remove data URL prefix if present for the API call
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