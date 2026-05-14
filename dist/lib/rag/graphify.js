"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GraphifyService = void 0;
const child_process_1 = require("child_process");
const util_1 = require("util");
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const execAsync = (0, util_1.promisify)(child_process_1.exec);
class GraphifyService {
    constructor(initialPath, label = 'Personal') {
        this.graphData = { nodes: [], edges: [] };
        this.projectPaths = [];
        this.projectPaths.push({ path: initialPath, label });
    }
    addWorkspace(path, label) {
        this.projectPaths.push({ path, label });
    }
    async index() {
        const mergedGraph = { nodes: [], edges: [] };
        for (const workspace of this.projectPaths) {
            try {
                await execAsync('graphify .', { cwd: workspace.path });
                const outPath = path_1.default.join(workspace.path, 'graphify-out', 'graph.json');
                const data = await promises_1.default.readFile(outPath, 'utf-8');
                const graph = JSON.parse(data);
                // Add source metadata to nodes
                const nodesWithMeta = graph.nodes.map(node => ({
                    ...node,
                    id: `${workspace.label}:${node.id}`,
                    properties: { ...node.properties, workspace: workspace.label }
                }));
                const edgesWithMeta = graph.edges.map(edge => ({
                    ...edge,
                    source: `${workspace.label}:${edge.source}`,
                    target: `${workspace.label}:${edge.target}`
                }));
                mergedGraph.nodes.push(...nodesWithMeta);
                mergedGraph.edges.push(...edgesWithMeta);
            }
            catch (e) {
                console.error(`Graphify indexing failed for ${workspace.label}:`, e);
            }
        }
        this.graphData = mergedGraph;
    }
    async search(query, filterWorkspace) {
        if (this.graphData.nodes.length === 0)
            return "Graph not indexed or empty.";
        let nodesToSearch = this.graphData.nodes;
        if (filterWorkspace) {
            nodesToSearch = nodesToSearch.filter(n => n.properties.workspace === filterWorkspace);
        }
        const relevantNodes = nodesToSearch.filter(node => node.label.toLowerCase().includes(query.toLowerCase()) ||
            JSON.stringify(node.properties).toLowerCase().includes(query.toLowerCase())).slice(0, 10);
        if (relevantNodes.length === 0)
            return "No relevant structures found.";
        let result = `Search results for "${query}"${filterWorkspace ? ` in ${filterWorkspace}` : ''}:\n`;
        for (const node of relevantNodes) {
            result += `- [${node.properties.workspace}] [${node.type}] ${node.label}\n`;
        }
        return result;
    }
    getGraph() {
        return this.graphData;
    }
}
exports.GraphifyService = GraphifyService;
//# sourceMappingURL=graphify.js.map