/*
 * MIT License
 * Copyright (c) 2026 Connect AI Architect
 */

'use client';

import { useState, useEffect } from 'react';
import { ProviderType } from '@/lib/types/provider';

export default function AgentPage() {
  const [messages, setMessages] = useState<{ role: string; content: string; type?: string }[]>([]);
  const [input, setInput] = useState('');
  const [provider, setProvider] = useState<ProviderType>('ollama');
  const [model, setModel] = useState('');
  const [isIndexing, setIsIndexing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  // Mocking the backend call for now since we are in a static frontend component
  // In a real app, this would call a Next.js API route that uses the LocalAgent class
  const handleSendMessage = async () => {
    if (!input.trim() || isRunning) return;
    
    const newUserMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, newUserMessage]);
    setInput('');
    setIsRunning(true);

    // Simulated Agent Loop
    setMessages(prev => [...prev, { role: 'assistant', content: 'Thinking...', type: 'thought' }]);
    
    // In actual implementation, we would call an API route here
    setTimeout(() => {
      setMessages(prev => [...prev.slice(0, -1), { role: 'assistant', content: 'I should check the project structure using Graphify.', type: 'thought' }]);
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: '{"tool": "graph_search", "args": {"query": "src"}}', type: 'action' }]);
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'assistant', content: 'Observation: Found src/app, src/lib/providers, src/lib/agents.', type: 'observation' }]);
          setTimeout(() => {
            setMessages(prev => [...prev, { role: 'assistant', content: 'The project is correctly initialized with the requested architecture. How else can I help you today?' }]);
            setIsRunning(false);
          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleIndex = async () => {
    setIsIndexing(true);
    // Simulate Graphify indexing
    setTimeout(() => {
      setIsIndexing(false);
      alert('Codebase indexed successfully with Graphify!');
    }, 2000);
  };

  return (
    <div className="container" style={{ paddingTop: '100px', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <select 
          value={provider} 
          onChange={(e) => setProvider(e.target.value as ProviderType)}
          className="btn btn-secondary"
          style={{ background: 'var(--background)' }}
        >
          <option value="ollama">Ollama</option>
          <option value="lmstudio">LM Studio</option>
          <option value="vllm">vLLM</option>
        </select>
        <input 
          placeholder="Model Name (e.g. llama3)" 
          value={model}
          onChange={(e) => setModel(e.target.value)}
          style={{ flex: 1, padding: '0.5rem', borderRadius: '0.5rem', background: 'var(--card-bg)', border: '1px solid var(--card-border)', color: 'white' }}
        />
        <button onClick={handleIndex} disabled={isIndexing} className="btn btn-secondary">
          {isIndexing ? 'Indexing...' : 'Index with Graphify'}
        </button>
      </div>

      <div className="glass" style={{ flex: 1, marginBottom: '1.5rem', padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ 
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            padding: '1rem',
            borderRadius: '1rem',
            background: m.role === 'user' ? 'var(--primary)' : 'var(--card-bg)',
            border: m.role === 'user' ? 'none' : '1px solid var(--card-border)',
            fontSize: '0.9rem',
            opacity: m.type === 'thought' ? 0.7 : 1,
            fontStyle: m.type === 'thought' ? 'italic' : 'normal',
            borderLeft: m.type === 'action' ? '4px solid var(--accent)' : m.type === 'observation' ? '4px solid var(--secondary)' : undefined
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '0.25rem', fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.8 }}>
              {m.type || m.role}
            </div>
            {m.content}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '1rem', paddingBottom: '2rem' }}>
        <input 
          className="glass"
          style={{ flex: 1, padding: '1rem', color: 'white' }}
          placeholder="Ask the local agent to do something..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <button className="btn btn-primary" onClick={handleSendMessage} disabled={isRunning}>
          Run Agent
        </button>
      </div>
    </div>
  );
}
