"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalAgent = void 0;
class LocalAgent {
    constructor(provider, config, context) {
        this.provider = provider;
        this.config = config;
        this.context = context;
        this.messages = [];
        this.tools = new Map();
        this.messages.push({
            role: 'system',
            content: this.getSystemPrompt()
        });
    }
    registerTool(definition, run) {
        this.tools.set(definition.name, { definition, run });
    }
    getSystemPrompt() {
        const toolsDescription = Array.from(this.tools.values())
            .map(t => `- ${t.definition.name}: ${t.definition.description}\n  Args: ${JSON.stringify(t.definition.parameters.properties)}`)
            .join('\n');
        return `You are an autonomous AI Agent named Connect AI. 
You work in a local environment in the project "${this.context.projectName}".
Current working directory: ${this.context.cwd}

Role: ${this.context.role?.title || 'General Assistant'}
Department: ${this.context.role?.departmentId || 'Unassigned'}
Permissions: ${this.context.role?.permissions.join(', ') || 'Standard'}

You follow a ReAct pattern:
1. **Thought**: Analyze the task and decide what to do next.
2. **Action**: Choose a tool to run if needed. Format: \`{"tool": "tool_name", "args": {...}}\`
3. **Observation**: You will receive the output of the tool.
4. **Final Answer**: Once the task is complete, provide a final response.

Available Tools:
${toolsDescription}

Rules:
- Only use the available tools.
- Respond with a JSON action if you need to use a tool.
- Consider your Role and Department when searching for information.
- You have access to both Personal and Team shared knowledge bases via GraphSearch.`;
    }
    async run(userInput, onUpdate) {
        this.messages.push({ role: 'user', content: userInput });
        let iterations = 0;
        const maxIterations = 10;
        while (iterations < maxIterations) {
            iterations++;
            const response = await this.provider.chat(this.messages, this.config);
            const content = response.content;
            // Try to parse action
            const actionMatch = content.match(/\{"tool":\s*".*?",\s*"args":\s*\{.*?\}\}/s);
            if (actionMatch) {
                const actionStr = actionMatch[0];
                onUpdate('thought', content.replace(actionStr, '').trim());
                onUpdate('action', actionStr);
                try {
                    const action = JSON.parse(actionStr);
                    const tool = this.tools.get(action.tool);
                    if (tool) {
                        const observation = await tool.run(action.args);
                        onUpdate('observation', observation);
                        this.messages.push({ role: 'assistant', content: content });
                        this.messages.push({ role: 'user', content: `Observation: ${observation}` });
                    }
                    else {
                        const error = `Tool "${action.tool}" not found.`;
                        onUpdate('observation', error);
                        this.messages.push({ role: 'user', content: `Error: ${error}` });
                    }
                }
                catch (e) {
                    const error = `Failed to parse action: ${e.message}`;
                    onUpdate('observation', error);
                    this.messages.push({ role: 'user', content: `Error: ${error}` });
                }
            }
            else {
                onUpdate('answer', content);
                this.messages.push({ role: 'assistant', content: content });
                return content;
            }
        }
        return "Max iterations reached without a final answer.";
    }
}
exports.LocalAgent = LocalAgent;
//# sourceMappingURL=local-agent.js.map