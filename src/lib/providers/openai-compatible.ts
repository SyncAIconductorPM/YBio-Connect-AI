/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import { AIProvider, ChatMessage, ChatResponse, ProviderConfig, ProviderType } from "../types/provider";

export class OpenAICompatibleProvider implements AIProvider {
  constructor(public type: ProviderType) {}

  async chat(messages: ChatMessage[], config: ProviderConfig): Promise<ChatResponse> {
    const response = await fetch(`${config.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...(config.apiKey ? { 'Authorization': `Bearer ${config.apiKey}` } : {})
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`${this.type} error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return {
      content: data.choices[0].message.content,
      usage: data.usage
    };
  }

  async streamChat(messages: ChatMessage[], config: ProviderConfig, onToken: (token: string) => void): Promise<void> {
    const response = await fetch(`${config.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...(config.apiKey ? { 'Authorization': `Bearer ${config.apiKey}` } : {})
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`${this.type} error: ${response.statusText}`);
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
        const cleanedLine = line.replace(/^data: /, '').trim();
        if (!cleanedLine || cleanedLine === '[DONE]') continue;
        
        try {
          const data = JSON.parse(cleanedLine);
          const token = data.choices[0]?.delta?.content;
          if (token) {
            onToken(token);
          }
        } catch (e) {
          // Some chunks might be incomplete
        }
      }
    }
  }

  async listModels(baseUrl: string): Promise<string[]> {
    try {
      const response = await fetch(`${baseUrl}/v1/models`);
      if (!response.ok) return [];
      const data: any = await response.json();
      return data.data.map((m: any) => m.id);
    } catch {
      return [];
    }
  }
}

export class LMStudioProvider extends OpenAICompatibleProvider {
  constructor() {
    super('lmstudio');
  }
}

export class VllmProvider extends OpenAICompatibleProvider {
  constructor() {
    super('vllm');
  }
}
