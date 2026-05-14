/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

import { Organization, Department, Role, Member } from '../types/org';
import { LocalAgent } from '../agents/local-agent';
import { AIProvider, ProviderConfig } from '../types/provider';

export class OrgEngine {
  private org: Organization = {
    name: 'Connect AI Global',
    departments: [],
    roles: [],
    members: []
  };

  private agents: Map<string, LocalAgent> = new Map();

  constructor(initialData?: Organization) {
    if (initialData) {
      this.org = initialData;
    }
  }

  addDepartment(dept: Department) {
    this.org.departments.push(dept);
  }

  addRole(role: Role) {
    this.org.roles.push(role);
  }

  assignMember(member: Member, provider?: AIProvider, config?: ProviderConfig) {
    this.org.members.push(member);
    
    if (member.type === 'agent' && provider && config) {
      const agent = new LocalAgent(provider, config, {
        projectName: member.name,
        cwd: process.cwd()
      });
      this.agents.set(member.id, agent);
    }
  }

  getAgent(memberId: string): LocalAgent | undefined {
    return this.agents.get(memberId);
  }

  getHierarchyData() {
    // Generate a tree structure for UI visualization
    const buildTree = (parentId?: string): any[] => {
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
