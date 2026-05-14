/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import { AIProvider, ChatMessage, ChatResponse, ProviderConfig, ProviderType } from "../types/provider";

export class OllamaProvider implements AIProvider {
  type: ProviderType = 'ollama';

  async chat(messages: ChatMessage[], config: ProviderConfig): Promise<ChatResponse> {
    const response = await fetch(`${config.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.statusText}`);
    }

    const data: any = await response.json();

    return {
      content: data.message.content,
      usage: {
        prompt_tokens: data.prompt_eval_count || 0,
        completion_tokens: data.eval_count || 0,
        total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
      }
    };
  }

  async streamChat(messages: ChatMessage[], config: ProviderConfig, onToken: (token: string) => void): Promise<void> {
    const response = await fetch(`${config.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const data = JSON.parse(line);
          if (data.message?.content) {
            onToken(data.message.content);
          }
        } catch (e) {
          console.error('Error parsing Ollama stream chunk', e);
        }
      }
    }
  }

  async listModels(baseUrl: string): Promise<string[]> {
    const response = await fetch(`${baseUrl}/api/tags`);
    if (!response.ok) return [];
    const data: any = await response.json();
    return data.models.map((m: any) => m.name);
  }
}
