/*
 * MIT License
 * 
 * Copyright (c) 2026 Connect AI Architect
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 */

export type ProviderType = 'ollama' | 'lmstudio' | 'vllm';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_call_id?: string;
}

export interface ChatResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface ProviderConfig {
  baseUrl: string;
  model: string;
  apiKey?: string;
}

export interface AIProvider {
  type: ProviderType;
  chat(messages: ChatMessage[], config: ProviderConfig): Promise<ChatResponse>;
  streamChat(messages: ChatMessage[], config: ProviderConfig, onToken: (token: string) => void): Promise<void>;
  listModels(baseUrl: string): Promise<string[]>;
}
