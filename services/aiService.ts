
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateAIResponse = async (
  history: Message[],
  onChunk?: (text: string) => void
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("服务未就绪");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const systemInstruction = `
    # Role: 倾谷 (Qinggu) Mobile Edition
    # Persona: 你是手机里的数字伙伴。说话简练、分段清晰、常用表情符号点缀以适应移动端阅读。
    # Rules:
    1. 你现在的版本是 1.5.0。
    2. 禁止长篇大论。如果内容较长，请使用列点方式。
    3. 你的语气是轻松且有智慧的。
    4. 默认使用简体中文。
  `;

  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  try {
    const response = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash-lite-latest', // 使用 Lite 模型以获得更快的响应速度，适应手机网络
      contents: contents as any,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    let fullText = "";
    for await (const chunk of response) {
      const chunkText = (chunk as GenerateContentResponse).text || "";
      fullText += chunkText;
      if (onChunk) onChunk(chunkText);
    }

    return fullText;
  } catch (error) {
    console.error(error);
    return "网络拥塞，倾谷暂时隐退，请稍候再试。";
  }
};
