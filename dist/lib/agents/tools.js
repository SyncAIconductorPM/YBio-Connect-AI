"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTools = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const child_process_1 = require("child_process");
const util_1 = require("util");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
const createTools = (projectPath, graphify) => {
    const tools = [];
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
        run: async (args) => {
            try {
                const fullPath = path_1.default.resolve(projectPath, args.path);
                return await promises_1.default.readFile(fullPath, 'utf-8');
            }
            catch (e) {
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
        run: async (args) => {
            try {
                const fullPath = path_1.default.resolve(projectPath, args.path);
                await promises_1.default.mkdir(path_1.default.dirname(fullPath), { recursive: true });
                await promises_1.default.writeFile(fullPath, args.content, 'utf-8');
                return `Successfully wrote to ${args.path}`;
            }
            catch (e) {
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
        run: async (args) => {
            try {
                const { stdout, stderr } = await execAsync(args.command, { cwd: projectPath });
                return stdout || stderr || 'Command executed successfully (no output).';
            }
            catch (e) {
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
        run: async (args) => {
            return await graphify.search(args.query);
        }
    });
    return tools;
};
exports.createTools = createTools;
//# sourceMappingURL=tools.js.map