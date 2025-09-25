import { describe, it, expect } from 'vitest';
import { propagate, isWin, nextStateForNode } from '../propagate.js';

describe('Propagation Engine', () => {
  const simpleLevel = {
    id: 'test-level',
    title: 'Test Level',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true },
      { id: 'target1', label: 'Target', seedState: 'OFF' }
    ],
    edges: [],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 1,
    maxSteps: 4
  };

  it('should propagate simple activation', () => {
    const playerEdges = [
      { source: 'input1', target: 'target1', kind: 'ACTIVATE' }
    ];

    const result = propagate(simpleLevel, playerEdges);
    
    expect(result.converged).toBe(true);
    expect(result.finalState.target1).toBe('ON');
    expect(result.finalState.input1).toBe('ON'); // Locked input stays ON
  });

  it('should handle repression correctly', () => {
    const levelWithRepression = {
      ...simpleLevel,
      nodes: [
        { id: 'input1', label: 'Input', seedState: 'ON', lock: true },
        { id: 'repressor', label: 'Repressor', seedState: 'OFF' },
        { id: 'target1', label: 'Target', seedState: 'OFF' }
      ],
      edges: [
        { source: 'input1', target: 'repressor', kind: 'ACTIVATE', fixed: true }
      ]
    };

    const playerEdges = [
      { source: 'input1', target: 'target1', kind: 'ACTIVATE' },
      { source: 'repressor', target: 'target1', kind: 'REPRESS' }
    ];

    const result = propagate(levelWithRepression, playerEdges);
    
    expect(result.converged).toBe(true);
    expect(result.finalState.target1).toBe('OFF'); // Repressed
    expect(result.finalState.repressor).toBe('ON'); // Activated by input
  });

  it('should detect win condition', () => {
    const finalState = { target1: 'ON', input1: 'ON' };
    const won = isWin(finalState, simpleLevel);
    expect(won).toBe(true);
  });

  it('should detect loss condition', () => {
    const finalState = { target1: 'OFF', input1: 'ON' };
    const won = isWin(finalState, simpleLevel);
    expect(won).toBe(false);
  });

  it('should calculate next state for node correctly', () => {
    const nodes = simpleLevel.nodes;
    const edges = [{ source: 'input1', target: 'target1', kind: 'ACTIVATE' }];
    const currentState = { input1: 'ON', target1: 'OFF' };

    const nextState = nextStateForNode('target1', nodes, edges, currentState);
    expect(nextState).toBe('ON');
  });

  it('should respect locked nodes', () => {
    const nodes = simpleLevel.nodes;
    const edges = [];
    const currentState = { input1: 'ON', target1: 'OFF' };

    const nextState = nextStateForNode('input1', nodes, edges, currentState);
    expect(nextState).toBe('ON'); // Locked input stays ON
  });
});
