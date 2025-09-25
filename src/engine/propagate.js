/**
 * @typedef {'ON'|'OFF'|'UNKNOWN'} NodeStateSeed
 * @typedef {'ACTIVATE'|'REPRESS'} EdgeKind
 * @typedef {{ id:string, label:string, seedState:NodeStateSeed, lock?:boolean, position?:{x:number,y:number} }} LevelNode
 * @typedef {{ id?:string, source:string, target:string, kind:EdgeKind, fixed?:boolean }} LevelEdge
 * @typedef {'ALL_ON'|'ANY_ON'} WinPolicy
 * @typedef {{ id:string, title:string, description?:string, nodes:LevelNode[], edges:LevelEdge[], inputIds:string[], targetIds:string[], winPolicy?:WinPolicy, edgeBudget:number, maxSteps?:number, allowUnknown?:boolean, layout?:'LR' }} LevelConfig
 */

/**
 * Calculate the next state for a single node based on incoming edges
 * @param {string} nodeId - The ID of the node to calculate state for
 * @param {LevelNode[]} nodes - All nodes in the level
 * @param {LevelEdge[]} edges - All edges (including player edges)
 * @param {Record<string, NodeStateSeed>} currentState - Current state of all nodes
 * @param {string[]} inputIds - List of input node IDs
 * @returns {{ state: NodeStateSeed, inputSourceCount?: number }}
 */
export function nextStateForNode(nodeId, nodes, edges, currentState, inputIds = []) {
  const node = nodes.find(n => n.id === nodeId);
  if (!node) return { state: 'OFF' };
  
  // Locked nodes (inputs) always stay ON
  if (node.lock && node.seedState === 'ON') {
    return { state: 'ON' };
  }
  
  // Get all incoming edges to this node
  const incomingEdges = edges.filter(edge => edge.target === nodeId);
  
  // Check for any active repressors
  const hasActiveRepressor = incomingEdges.some(edge => 
    edge.kind === 'REPRESS' && currentState[edge.source] === 'ON'
  );
  
  if (hasActiveRepressor) {
    return { state: 'OFF' };
  }
  
  // Special logic for nodes that require multiple inputs
  if (node.requiresMultipleInputs) {
    // Find all active activators that trace back to different inputs
    const activeActivators = incomingEdges.filter(edge => 
      edge.kind === 'ACTIVATE' && currentState[edge.source] === 'ON'
    );
    
    // Check if we have activators from at least 2 different input sources
    const inputSources = new Set();
    for (const edge of activeActivators) {
      const sourceInputs = traceToInputs(edge.source, nodes, edges, currentState, inputIds);
      sourceInputs.forEach(inputId => inputSources.add(inputId));
    }
    
    // Return state and input source count
    if (inputSources.size >= 2) {
      return { state: 'ON', inputSourceCount: inputSources.size };
    } else {
      return { state: 'OFF', inputSourceCount: inputSources.size };
    }
  }
  
  // Check for any active activators (normal logic)
  const hasActiveActivator = incomingEdges.some(edge => 
    edge.kind === 'ACTIVATE' && currentState[edge.source] === 'ON'
  );
  
  if (hasActiveActivator) {
    return { state: 'ON' };
  }
  
  // If no incoming edges or no active edges, maintain current state or default to OFF
  return { state: currentState[nodeId] || 'OFF' };
}

/**
 * Trace a node back to its input sources
 * @param {string} nodeId - The node to trace from
 * @param {LevelNode[]} nodes - All nodes in the level
 * @param {LevelEdge[]} edges - All edges
 * @param {Record<string, NodeStateSeed>} currentState - Current state
 * @param {string[]} inputIds - List of input node IDs
 * @returns {string[]} - Array of input IDs that this node traces back to
 */
function traceToInputs(nodeId, nodes, edges, currentState, inputIds) {
  if (inputIds.includes(nodeId)) {
    return [nodeId];
  }
  
  const node = nodes.find(n => n.id === nodeId);
  if (!node || currentState[nodeId] !== 'ON') {
    return [];
  }
  
  // Find all incoming edges that are active
  const incomingEdges = edges.filter(edge => 
    edge.target === nodeId && 
    edge.kind === 'ACTIVATE' && 
    currentState[edge.source] === 'ON'
  );
  
  const inputSources = new Set();
  for (const edge of incomingEdges) {
    const sources = traceToInputs(edge.source, nodes, edges, currentState, inputIds);
    sources.forEach(source => inputSources.add(source));
  }
  
  return Array.from(inputSources);
}

/**
 * Run one step of propagation
 * @param {LevelNode[]} nodes - All nodes in the level
 * @param {LevelEdge[]} edges - All edges (including player edges)
 * @param {Record<string, NodeStateSeed>} currentState - Current state of all nodes
 * @param {string[]} inputIds - List of input node IDs
 * @returns {{ state: Record<string, NodeStateSeed>, inputSourceCounts: Record<string, number> }} - New state and input source counts
 */
export function propagateStep(nodes, edges, currentState, inputIds = []) {
  const newState = { ...currentState };
  const inputSourceCounts = {};
  
  // Calculate new state for each node
  for (const node of nodes) {
    const result = nextStateForNode(node.id, nodes, edges, currentState, inputIds);
    newState[node.id] = result.state;
    if (result.inputSourceCount !== undefined) {
      inputSourceCounts[node.id] = result.inputSourceCount;
    }
  }
  
  return { state: newState, inputSourceCounts };
}

/**
 * Check if two states are equal
 * @param {Record<string, NodeStateSeed>} state1
 * @param {Record<string, NodeStateSeed>} state2
 * @returns {boolean}
 */
export function statesEqual(state1, state2) {
  const keys = new Set([...Object.keys(state1), ...Object.keys(state2)]);
  for (const key of keys) {
    if (state1[key] !== state2[key]) {
      return false;
    }
  }
  return true;
}

/**
 * Run full propagation until convergence or max steps
 * @param {LevelConfig} levelConfig - The level configuration
 * @param {LevelEdge[]} playerEdges - Edges placed by the player
 * @returns {{ steps: Record<string, NodeStateSeed>[], inputSourceCounts: Record<string, number>[], converged: boolean, finalState: Record<string, NodeStateSeed> }}
 */
export function propagate(levelConfig, playerEdges) {
  const { nodes, edges: levelEdges, maxSteps = 10, inputIds = [] } = levelConfig;
  
  // Combine level edges with player edges
  const allEdges = [...levelEdges, ...playerEdges];
  
  // Initialize state from seed states
  const initialState = {};
  for (const node of nodes) {
    initialState[node.id] = node.seedState === 'UNKNOWN' ? 'OFF' : node.seedState;
  }
  
  const steps = [initialState];
  const inputSourceCounts = [{}];
  let currentState = { ...initialState };
  let converged = false;
  
  for (let step = 0; step < maxSteps; step++) {
    const result = propagateStep(nodes, allEdges, currentState, inputIds);
    steps.push(result.state);
    inputSourceCounts.push(result.inputSourceCounts);
    
    if (statesEqual(currentState, result.state)) {
      converged = true;
      break;
    }
    
    currentState = result.state;
  }
  
  return {
    steps,
    inputSourceCounts,
    converged,
    finalState: currentState
  };
}

/**
 * Check if the current state satisfies the win condition
 * @param {Record<string, NodeStateSeed>} state - Current state of all nodes
 * @param {LevelConfig} levelConfig - The level configuration
 * @returns {boolean}
 */
export function isWin(state, levelConfig) {
  const { targetIds, winPolicy = 'ALL_ON' } = levelConfig;
  
  if (winPolicy === 'ALL_ON') {
    return targetIds.every(targetId => state[targetId] === 'ON');
  } else if (winPolicy === 'ANY_ON') {
    return targetIds.some(targetId => state[targetId] === 'ON');
  }
  
  return false;
}

/**
 * Get a summary of the propagation result
 * @param {LevelConfig} levelConfig - The level configuration
 * @param {LevelEdge[]} playerEdges - Edges placed by the player
 * @returns {{ won: boolean, converged: boolean, steps: number, finalState: Record<string, NodeStateSeed>, inputSourceCounts: Record<string, number>[] }}
 */
export function evaluateLevel(levelConfig, playerEdges) {
  const result = propagate(levelConfig, playerEdges);
  const won = isWin(result.finalState, levelConfig);
  
  return {
    won,
    converged: result.converged,
    steps: result.steps.length - 1, // Subtract initial state
    finalState: result.finalState,
    inputSourceCounts: result.inputSourceCounts
  };
}
