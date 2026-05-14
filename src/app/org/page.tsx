/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

'use client';

import { useState } from 'react';

const MOCK_ORG = {
  name: 'Connect AI Labs',
  hierarchy: [
    {
      id: 'r1',
      title: 'CEO',
      member: { name: 'Local Agent CEO', type: 'agent' },
      subordinates: [
        {
          id: 'r2',
          title: 'CTO',
          member: { name: 'Local Agent CTO', type: 'agent' },
          subordinates: [
            {
              id: 'r4',
              title: 'Lead Architect',
              member: { name: 'User (You)', type: 'human' },
              subordinates: []
            }
          ]
        },
        {
          id: 'r3',
          title: 'Research Lead',
          member: { name: 'Agent Researcher', type: 'agent' },
          subordinates: []
        }
      ]
    }
  ]
};

export default function OrgPage() {
  const [selectedRole, setSelectedRole] = useState<any>(null);

  const renderRole = (role: any) => (
    <div key={role.id} style={{ marginLeft: '2rem', borderLeft: '1px solid var(--card-border)', paddingLeft: '1rem' }}>
      <div 
        className="glass" 
        style={{ 
          padding: '1rem', 
          marginBottom: '1rem', 
          cursor: 'pointer',
          border: selectedRole?.id === role.id ? '1px solid var(--primary)' : undefined,
          background: role.member.type === 'human' ? 'rgba(var(--primary-rgb), 0.1)' : undefined
        }}
        onClick={() => setSelectedRole(role)}
      >
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.6 }}>{role.title}</div>
        <div style={{ fontWeight: 'bold' }}>{role.member.name}</div>
        <div style={{ fontSize: '0.7rem', marginTop: '0.5rem' }}>{role.member.type === 'agent' ? '🤖 AI Agent' : '👤 Human'}</div>
      </div>
      {role.subordinates.map((sub: any) => renderRole(sub))}
    </div>
  );

  return (
    <div className="container" style={{ paddingTop: '100px', display: 'flex', gap: '2rem' }}>
      <div style={{ flex: 1 }}>
        <h2 style={{ marginBottom: '2rem' }}>Organization Chart (Paperclip Engine)</h2>
        {MOCK_ORG.hierarchy.map(role => renderRole(role))}
      </div>

      <div className="glass" style={{ flex: 1, padding: '2rem', height: 'fit-content', position: 'sticky', top: '100px' }}>
        {selectedRole ? (
          <div>
            <h3>{selectedRole.title} Details</h3>
            <p style={{ opacity: 0.8, marginBottom: '2rem' }}>Assigned to: {selectedRole.member.name}</p>
            
            <h4>Knowledge Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div className="btn btn-secondary" style={{ textAlign: 'left', background: 'rgba(255,255,255,0.05)' }}>
                📄 Personal Admin Docs (/local/admin)
              </div>
              <div className="btn btn-secondary" style={{ textAlign: 'left', background: 'rgba(var(--primary-rgb), 0.1)' }}>
                📁 Team Shared Repo (Connect-AI-Shared)
              </div>
              <div className="btn btn-secondary" style={{ textAlign: 'left', background: 'rgba(255,255,255,0.05)' }}>
                🔬 Research Reports (Q2-Project-X)
              </div>
            </div>

            <h4 style={{ marginTop: '2rem' }}>Action</h4>
            <button className="btn btn-primary" style={{ width: '100%' }}>
              Invoke Agent for this Role
            </button>
          </div>
        ) : (
          <div style={{ textAlign: 'center', opacity: 0.5, paddingTop: '100px' }}>
            Select a role to view its connections and knowledge.
          </div>
        )}
      </div>
    </div>
  );
}
