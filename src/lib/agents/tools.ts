/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { ToolDefinition } from '../types/agent';
import { GraphifyService } from '../rag/graphify';

const execAsync = promisify(exec);

export const createTools = (projectPath: string, graphify: GraphifyService) => {
  const tools: { definition: ToolDefinition; run: (args: any) => Promise<string> }[] = [];

  // File Read Tool
  tools.push({
    definition: {
      name: 'read_file',
      description: 'Read the content of a file.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Relative path to the file' }
        },
        required: ['path']
      }
    },
    run: async (args: { path: string }) => {
      try {
        const fullPath = path.resolve(projectPath, args.path);
        return await fs.readFile(fullPath, 'utf-8');
      } catch (e: any) {
        return `Error reading file: ${e.message}`;
      }
    }
  });

  // File Write Tool
  tools.push({
    definition: {
      name: 'write_file',
      description: 'Write content to a file.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Relative path to the file' },
          content: { type: 'string', description: 'Content to write' }
        },
        required: ['path', 'content']
      }
    },
    run: async (args: { path: string; content: string }) => {
      try {
        const fullPath = path.resolve(projectPath, args.path);
        await fs.mkdir(path.dirname(fullPath), { recursive: true });
        await fs.writeFile(fullPath, args.content, 'utf-8');
        return `Successfully wrote to ${args.path}`;
      } catch (e: any) {
        return `Error writing file: ${e.message}`;
      }
    }
  });

  // Shell Command Tool
  tools.push({
    definition: {
      name: 'run_command',
      description: 'Run a shell command in the project directory.',
      parameters: {
        type: 'object',
        properties: {
          command: { type: 'string', description: 'The command to execute' }
        },
        required: ['command']
      }
    },
    run: async (args: { command: string }) => {
      try {
        const { stdout, stderr } = await execAsync(args.command, { cwd: projectPath });
        return stdout || stderr || 'Command executed successfully (no output).';
      } catch (e: any) {
        return `Error executing command: ${e.message}`;
      }
    }
  });

  // Graph Search Tool (GraphRAG)
  tools.push({
    definition: {
      name: 'graph_search',
      description: 'Search the codebase knowledge graph for relevant components and relationships.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search query or component name' }
        },
        required: ['query']
      }
    },
    run: async (args: { query: string }) => {
      return await graphify.search(args.query);
    }
  });

  return tools;
};
