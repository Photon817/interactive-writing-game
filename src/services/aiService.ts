import { OpenAI } from 'openai';
import { AI_CONFIG } from '../config/ai';

const openai = new OpenAI({
  apiKey: AI_CONFIG.apiKey,
  baseURL: AI_CONFIG.apiBaseUrl,
  dangerouslyAllowBrowser: true,
});

export const aiService = {
  async chatCompletion(messages: OpenAI.Chat.ChatCompletionMessageParam[]): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: AI_CONFIG.model,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('AI request failed:', error);
      throw error;
    }
  },

  async generateText(prompt: string): Promise<string> {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: '你是一个智能编程助手，擅长编写高质量的代码。',
      },
      {
        role: 'user',
        content: prompt,
      },
    ];

    return this.chatCompletion(messages);
  },

  async generateCode(prompt: string): Promise<string> {
    try {
      const response = await openai.completions.create({
        model: AI_CONFIG.model,
        prompt: prompt,
        temperature: 0.5,
        max_tokens: 1024,
        top_p: 1.0,
        frequency_penalty: 0.0,
        presence_penalty: 0.0,
        stop: ['\n\n'],
      });

      return response.choices[0]?.text || '';
    } catch (error) {
      console.error('Code generation failed:', error);
      throw error;
    }
  },
};
