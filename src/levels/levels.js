/**
 * @typedef {'ON'|'OFF'|'UNKNOWN'} NodeStateSeed
 * @typedef {'ACTIVATE'|'REPRESS'} EdgeKind
 * @typedef {{ id:string, label:string, seedState:NodeStateSeed, lock?:boolean, position?:{x:number,y:number}, requiresMultipleInputs?:boolean }} LevelNode
 * @typedef {{ id?:string, source:string, target:string, kind:EdgeKind, fixed?:boolean }} LevelEdge
 * @typedef {'ALL_ON'|'ANY_ON'} WinPolicy
 * @typedef {{ id:string, title:string, description?:string, nodes:LevelNode[], edges:LevelEdge[], inputIds:string[], targetIds:string[], winPolicy?:WinPolicy, edgeBudget:number, maxSteps?:number, allowUnknown?:boolean, layout?:'LR', aiSolution?:LevelEdge[] }} LevelConfig
 */

/**
 * Array of 8 progressive levels teaching gene regulation concepts
 * @type {LevelConfig[]}
 */
export const levels = [
  {
    id: 'level-1',
    title: 'Simple Activation',
    description: 'Connect the input to the target with an activation edge.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 50, y: 150 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 150 } }
    ],
    edges: [],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 1,
    maxSteps: 4,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'target1', kind: 'ACTIVATE' }
    ]
  },
  
  {
    id: 'level-2',
    title: 'Avoid the Repressor',
    description: 'Find a path that avoids the built-in repressor to reach the target.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 50, y: 150 } },
      { id: 'intermediate1', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 100 } },
      { id: 'repressor1', label: 'Gene B', seedState: 'OFF', position: { x: 250, y: 200 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 450, y: 150 } }
    ],
    edges: [
      { id: 'fixed1', source: 'input1', target: 'repressor1', kind: 'ACTIVATE', fixed: true }
    ],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 2,
    maxSteps: 5,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'intermediate1', kind: 'ACTIVATE' },
      { source: 'intermediate1', target: 'target1', kind: 'ACTIVATE' }
    ]
  },
  
  {
    id: 'level-3',
    title: 'Cross-talk',
    description: 'An off-path node represses the target unless you block it.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 100, y: 150 } },
      { id: 'path1', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 150 } },
      { id: 'path2', label: 'Gene B', seedState: 'OFF', position: { x: 250, y: 250 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 200 } }
    ],
    edges: [
      { id: 'fixed1', source: 'path2', target: 'target1', kind: 'REPRESS', fixed: true }
    ],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 2,
    maxSteps: 6,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'path1', kind: 'ACTIVATE' },
      { source: 'path1', target: 'path2', kind: 'REPRESS' }
    ]
  },
  
  {
    id: 'level-4',
    title: 'Feedback Loop',
    description: 'A small cycle is tolerated, but ensure the network remains stable.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 100, y: 200 } },
      { id: 'gene1', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 200 } },
      { id: 'gene2', label: 'Gene B', seedState: 'OFF', position: { x: 400, y: 200 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 550, y: 200 } }
    ],
    edges: [
      { id: 'fixed1', source: 'gene1', target: 'gene2', kind: 'ACTIVATE', fixed: true }
    ],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 3,
    maxSteps: 8,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'gene1', kind: 'ACTIVATE' },
      { source: 'gene2', target: 'target1', kind: 'ACTIVATE' }
    ]
  },
  
  {
    id: 'level-5',
    title: 'Decoy Path',
    description: 'The seemingly correct wiring actually powers a repressor.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 100, y: 150 } },
      { id: 'decoy', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 150 } },
      { id: 'repressor', label: 'Gene B', seedState: 'OFF', position: { x: 250, y: 250 } },
      { id: 'intermediate', label: 'Gene C', seedState: 'OFF', position: { x: 400, y: 150 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 550, y: 200 } }
    ],
    edges: [
      { id: 'fixed1', source: 'decoy', target: 'repressor', kind: 'ACTIVATE', fixed: true },
      { id: 'fixed2', source: 'repressor', target: 'target1', kind: 'REPRESS', fixed: true }
    ],
    inputIds: ['input1'],
    targetIds: ['target1'],
    edgeBudget: 4,
    maxSteps: 8,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'intermediate', kind: 'ACTIVATE' },
      { source: 'intermediate', target: 'target1', kind: 'ACTIVATE' },
      { source: 'input1', target: 'repressor', kind: 'REPRESS' }
    ]
  },
  
  {
    id: 'level-6',
    title: 'Multiple Inputs',
    description: 'Two input seeds must both contribute to activate the target.',
    nodes: [
      { id: 'input1', label: 'Input A', seedState: 'ON', lock: true, position: { x: 100, y: 150 } },
      { id: 'input2', label: 'Input B', seedState: 'ON', lock: true, position: { x: 100, y: 250 } },
      { id: 'intermediate1', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 150 } },
      { id: 'intermediate2', label: 'Gene B', seedState: 'OFF', position: { x: 250, y: 250 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 200 }, requiresMultipleInputs: true }
    ],
    edges: [],
    inputIds: ['input1', 'input2'],
    targetIds: ['target1'],
    edgeBudget: 4,
    maxSteps: 10,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'intermediate1', kind: 'ACTIVATE' },
      { source: 'input2', target: 'intermediate2', kind: 'ACTIVATE' },
      { source: 'intermediate1', target: 'target1', kind: 'ACTIVATE' },
      { source: 'intermediate2', target: 'target1', kind: 'ACTIVATE' }
    ]
  },
  
  {
    id: 'level-7',
    title: 'Dual Input Requirement',
    description: 'The target requires signals from both inputs to activate.',
    nodes: [
      { id: 'input1', label: 'Input A', seedState: 'ON', lock: true, position: { x: 100, y: 150 } },
      { id: 'input2', label: 'Input B', seedState: 'ON', lock: true, position: { x: 100, y: 250 } },
      { id: 'unknown1', label: 'Gene A', seedState: 'UNKNOWN', position: { x: 250, y: 150 } },
      { id: 'unknown2', label: 'Gene B', seedState: 'UNKNOWN', position: { x: 250, y: 250 } },
      { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 200 }, requiresMultipleInputs: true }
    ],
    edges: [
      { id: 'fixed1', source: 'unknown1', target: 'unknown2', kind: 'REPRESS', fixed: true }
    ],
    inputIds: ['input1', 'input2'],
    targetIds: ['target1'],
    edgeBudget: 4,
    maxSteps: 12,
    allowUnknown: true,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'unknown1', kind: 'ACTIVATE' },
      { source: 'input2', target: 'unknown2', kind: 'ACTIVATE' },
      { source: 'unknown1', target: 'target1', kind: 'ACTIVATE' },
      { source: 'unknown2', target: 'target1', kind: 'ACTIVATE' }
    ]
  },
  
  {
    id: 'level-8',
    title: 'Multiple Outputs',
    description: 'Activate ALL target genes to win this final challenge.',
    nodes: [
      { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 100, y: 200 } },
      { id: 'gene1', label: 'Gene A', seedState: 'OFF', position: { x: 250, y: 150 } },
      { id: 'gene2', label: 'Gene B', seedState: 'OFF', position: { x: 250, y: 250 } },
      { id: 'target1', label: 'Target 1', seedState: 'OFF', position: { x: 400, y: 150 } },
      { id: 'target2', label: 'Target 2', seedState: 'OFF', position: { x: 400, y: 250 } }
    ],
    edges: [],
    inputIds: ['input1'],
    targetIds: ['target1', 'target2'],
    winPolicy: 'ALL_ON',
    edgeBudget: 4,
    maxSteps: 12,
    layout: 'LR',
    aiSolution: [
      { source: 'input1', target: 'gene1', kind: 'ACTIVATE' },
      { source: 'input1', target: 'gene2', kind: 'ACTIVATE' },
      { source: 'gene1', target: 'target1', kind: 'ACTIVATE' },
      { source: 'gene2', target: 'target2', kind: 'ACTIVATE' }
    ]
  }
];

/**
 * Get a level by ID
 * @param {string} levelId
 * @returns {LevelConfig|undefined}
 */
export function getLevel(levelId) {
  return levels.find(level => level.id === levelId);
}

/**
 * Get the total number of levels
 * @returns {number}
 */
export function getLevelCount() {
  return levels.length;
}
