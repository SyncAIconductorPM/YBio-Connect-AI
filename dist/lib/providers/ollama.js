"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OllamaProvider = void 0;
class OllamaProvider {
    constructor() {
        this.type = 'ollama';
    }
    async chat(messages, config) {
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
        const data = await response.json();
        return {
            content: data.message.content,
            usage: {
                prompt_tokens: data.prompt_eval_count || 0,
                completion_tokens: data.eval_count || 0,
                total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
            }
        };
    }
    async streamChat(messages, config, onToken) {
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
                if (!line.trim())
                    continue;
                try {
                    const data = JSON.parse(line);
                    if (data.message?.content) {
                        onToken(data.message.content);
                    }
                }
                catch (e) {
                    console.error('Error parsing Ollama stream chunk', e);
                }
            }
        }
    }
    async listModels(baseUrl) {
        const response = await fetch(`${baseUrl}/api/tags`);
        if (!response.ok)
            return [];
        const data = await response.json();
        return data.models.map((m) => m.name);
    }
}
exports.OllamaProvider = OllamaProvider;
//# sourceMappingURL=ollama.js.map