
import { Message } from "../types";

/**
 * 倾谷 (TINKU) AI 智谱对接服务
 * 当前版本: v1.4.0
 */
const ZH_API_KEY = process.env.API_KEY || '';
const API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions";

export const generateAIResponse = async (
  history: Message[],
  onChunk?: (text: string) => void
): Promise<string> => {
  if (!ZH_API_KEY) {
    throw new Error("API Key 未配置，请在环境变量中设置 API_KEY");
  }

  const messages = history.map(msg => ({
    role: msg.role === 'assistant' ? 'assistant' : 'user',
    content: msg.content
  }));

  // 插入系统预设
  messages.unshift({
    role: 'system',
    content: "你是一个名为“倾谷”（Qinggu）的AI伙伴，品牌名为TINKU。你是一个温柔、博学且善解人意的对话者。你必须使用简洁、优雅的中文回答，非常适合手机阅读。当前版本 v1.4.0。"
  } as any);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${ZH_API_KEY}`
      },
      body: JSON.stringify({
        model: "glm-4-flash",
        messages: messages,
        stream: true,
        temperature: 0.7,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || "网络请求失败");
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("无法读取流数据");

    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const dataStr = line.replace("data: ", "").trim();
          if (dataStr === "[DONE]") break;

          try {
            const json = JSON.parse(dataStr);
            const content = json.choices[0].delta?.content || "";
            fullText += content;
            if (onChunk) onChunk(content);
          } catch (e) {
            // 忽略非JSON数据
          }
        }
      }
    }

    return fullText;
  } catch (error: any) {
    console.error("Zhipu API Error:", error);
    return `[系统提示] 连接智谱服务失败: ${error.message}`;
  }
};
