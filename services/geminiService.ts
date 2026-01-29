
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

// Always rely on process.env.API_KEY for the API key as per guidelines

export const generateAIResponse = async (
  history: Message[],
  onChunk?: (text: string) => void
): Promise<string> => {
  // Ensure the API key is available
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please ensure it is provided in the environment.");
  }

  // Initialize client with named parameter apiKey and ensure a new instance is created for the request
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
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
    // Using gemini-3-flash-preview for high responsiveness in chat
    const stream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: contents as any,
      config: {
        systemInstruction,
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        // Disable thinking budget for chat latency optimization
        thinkingConfig: { thinkingBudget: 0 }
      },
    });

    let fullText = "";
    for await (const chunk of stream) {
      // Access the .text property directly from GenerateContentResponse (do not use text() method)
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
