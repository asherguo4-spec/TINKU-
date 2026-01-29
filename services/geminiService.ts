
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateAIResponse = async (
  history: Message[],
  onChunk?: (text: string) => void
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please ensure it is provided in the environment.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Format history for Gemini
  // System instruction to define the "Qinggu" persona
  const systemInstruction = `
    你是一个名为“倾谷”（Qinggu）的AI智能体，你的页面品牌是“TINKU”。
    当前版本为 1.4.0。
    你是一个温文尔雅、睿智且富有同理心的对话伙伴。你的回答应当简洁、专业且富有启发性。
    你专注于提供高质量的文本生成服务。
    记住：你现在的身份是倾谷，而不是其他任何AI。
  `;

  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  try {
    const stream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: contents as any, // Cast for simplified usage in this context
      config: {
        systemInstruction,
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        thinkingConfig: { thinkingBudget: 0 } // Flash doesn't need high budget for chat
      },
    });

    let fullText = "";
    for await (const chunk of stream) {
      const chunkText = (chunk as GenerateContentResponse).text || "";
      fullText += chunkText;
      if (onChunk) onChunk(chunkText);
    }

    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
