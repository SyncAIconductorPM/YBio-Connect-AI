/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

export interface GraphNode {
  id: string;
  type: string;
  label: string;
  properties: any;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export class GraphifyService {
  private graphData: GraphData = { nodes: [], edges: [] };
  private projectPaths: { path: string; label: string }[] = [];

  constructor(initialPath: string, label: string = 'Personal') {
    this.projectPaths.push({ path: initialPath, label });
  }

  addWorkspace(path: string, label: string) {
    this.projectPaths.push({ path, label });
  }

  async index(): Promise<void> {
    const mergedGraph: GraphData = { nodes: [], edges: [] };

    for (const workspace of this.projectPaths) {
      try {
        await execAsync('graphify .', { cwd: workspace.path });
        
        const outPath = path.join(workspace.path, 'graphify-out', 'graph.json');
        const data = await fs.readFile(outPath, 'utf-8');
        const graph: GraphData = JSON.parse(data);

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
      } catch (e) {
        console.error(`Graphify indexing failed for ${workspace.label}:`, e);
      }
    }

    this.graphData = mergedGraph;
  }

  async search(query: string, filterWorkspace?: string): Promise<string> {
    if (this.graphData.nodes.length === 0) return "Graph not indexed or empty.";

    let nodesToSearch = this.graphData.nodes;
    if (filterWorkspace) {
      nodesToSearch = nodesToSearch.filter(n => n.properties.workspace === filterWorkspace);
    }

    const relevantNodes = nodesToSearch.filter(node => 
      node.label.toLowerCase().includes(query.toLowerCase()) ||
      JSON.stringify(node.properties).toLowerCase().includes(query.toLowerCase())
    ).slice(0, 10);

    if (relevantNodes.length === 0) return "No relevant structures found.";

    let result = `Search results for "${query}"${filterWorkspace ? ` in ${filterWorkspace}` : ''}:\n`;
    for (const node of relevantNodes) {
      result += `- [${node.properties.workspace}] [${node.type}] ${node.label}\n`;
    }

    return result;
  }

  getGraph(): GraphData | null {
    return this.graphData;
  }
}
