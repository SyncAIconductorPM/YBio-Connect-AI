/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

export type EntityType = 'agent' | 'human';

export interface Role {
  id: string;
  title: string;
  description: string;
  departmentId: string;
  reportsTo?: string; // ID of the superior role
  permissions: string[];
}

export interface Department {
  id: string;
  name: string;
  description: string;
  parentId?: string;
}

export interface Member {
  id: string;
  name: string;
  type: EntityType;
  roleId: string;
  knowledgeBases: string[]; // Paths to accessible document roots
}

export interface Organization {
  name: string;
  departments: Department[];
  roles: Role[];
  members: Member[];
}
