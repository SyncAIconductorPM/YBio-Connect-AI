"use strict";
/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrgEngine = void 0;
const local_agent_1 = require("../agents/local-agent");
class OrgEngine {
    constructor(initialData) {
        this.org = {
            name: 'Connect AI Global',
            departments: [],
            roles: [],
            members: []
        };
        this.agents = new Map();
        if (initialData) {
            this.org = initialData;
        }
    }
    addDepartment(dept) {
        this.org.departments.push(dept);
    }
    addRole(role) {
        this.org.roles.push(role);
    }
    assignMember(member, provider, config) {
        this.org.members.push(member);
        if (member.type === 'agent' && provider && config) {
            const agent = new local_agent_1.LocalAgent(provider, config, {
                projectName: member.name,
                cwd: process.cwd()
            });
            this.agents.set(member.id, agent);
        }
    }
    getAgent(memberId) {
        return this.agents.get(memberId);
    }
    getHierarchyData() {
        // Generate a tree structure for UI visualization
        const buildTree = (parentId) => {
            return this.org.roles
                .filter(role => role.reportsTo === parentId)
                .map(role => ({
                ...role,
                member: this.org.members.find(m => m.roleId === role.id),
                subordinates: buildTree(role.id)
            }));
        };
        return buildTree();
    }
    getOrg() {
        return this.org;
    }
}
exports.OrgEngine = OrgEngine;
//# sourceMappingURL=engine.js.map