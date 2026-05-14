/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}

export interface ToolResult {
  tool_call_id: string;
  output: string;
  error?: string;
}

import { Role } from './org';

export interface AgentContext {
  cwd: string;
  projectName: string;
  role?: Role;
}
