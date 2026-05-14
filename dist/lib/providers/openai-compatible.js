"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.VllmProvider = exports.LMStudioProvider = exports.OpenAICompatibleProvider = void 0;
class OpenAICompatibleProvider {
    constructor(type) {
        this.type = type;
    }
    async chat(messages, config) {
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
        const data = await response.json();
        return {
            content: data.choices[0].message.content,
            usage: data.usage
        };
    }
    async streamChat(messages, config, onToken) {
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
        if (!reader)
            return;
        const decoder = new TextDecoder();
        while (true) {
            const { done, value } = await reader.read();
            if (done)
                break;
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            for (const line of lines) {
                const cleanedLine = line.replace(/^data: /, '').trim();
                if (!cleanedLine || cleanedLine === '[DONE]')
                    continue;
                try {
                    const data = JSON.parse(cleanedLine);
                    const token = data.choices[0]?.delta?.content;
                    if (token) {
                        onToken(token);
                    }
                }
                catch (e) {
                    // Some chunks might be incomplete
                }
            }
        }
    }
    async listModels(baseUrl) {
        try {
            const response = await fetch(`${baseUrl}/v1/models`);
            if (!response.ok)
                return [];
            const data = await response.json();
            return data.data.map((m) => m.id);
        }
        catch {
            return [];
        }
    }
}
exports.OpenAICompatibleProvider = OpenAICompatibleProvider;
class LMStudioProvider extends OpenAICompatibleProvider {
    constructor() {
        super('lmstudio');
    }
}
exports.LMStudioProvider = LMStudioProvider;
class VllmProvider extends OpenAICompatibleProvider {
    constructor() {
        super('vllm');
    }
}
exports.VllmProvider = VllmProvider;
//# sourceMappingURL=openai-compatible.js.map