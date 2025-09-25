import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from 'reactflow';
import { useGameStore } from '../store/useGameStore.js';
import { propagate, evaluateLevel } from '../engine/propagate.js';
import { GeneNode } from './nodeTypes.jsx';


export default function GraphCanvas() {
  const {
    currentLevelId,
    playerEdges,
    selectedTool,
    evaluationResult,
    currentStep,
    isRunning,
    isPaused,
    aiHintUsed,
    addPlayerEdge,
    removePlayerEdge,
    getCurrentLevel,
    canAddEdge,
    useAiHint
  } = useGameStore();

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [cycleWarning, setCycleWarning] = useState('');
  const [aiSolution, setAiSolution] = useState(null);

  // Create nodeTypes with ref to ensure stability
  const nodeTypesRef = useRef({
    geneNode: GeneNode,
  });

  const currentLevel = getCurrentLevel();

  // Convert level data to React Flow format
  const { flowNodes, flowEdges } = useMemo(() => {
    if (!currentLevel) return { flowNodes: [], flowEdges: [] };

    // Create nodes with proper positioning
    const nodes = currentLevel.nodes.map(node => ({
      id: node.id,
      type: 'geneNode',
      position: node.position || { x: 100, y: 100 },
      data: {
        label: node.label,
        state: node.seedState,
        locked: node.lock || false,
        isTarget: currentLevel.targetIds.includes(node.id),
        requiresMultipleInputs: node.requiresMultipleInputs || false
      }
    }));

    // Create edges - simplified for debugging
    const edges = [
      // Level edges (fixed)
      ...currentLevel.edges.map(edge => ({
        id: edge.id || `level-${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: edge.kind === 'ACTIVATE' ? '#10b981' : '#ef4444',
          strokeWidth: 3,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edge.kind === 'ACTIVATE' ? '#10b981' : '#ef4444',
        }
      })),
      // Player edges
      ...playerEdges.map(edge => ({
        id: edge.id || `player-${edge.source}-${edge.target}`,
        source: edge.source,
        target: edge.target,
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: edge.kind === 'ACTIVATE' ? '#10b981' : '#ef4444',
          strokeWidth: 3,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edge.kind === 'ACTIVATE' ? '#10b981' : '#ef4444',
        }
      })),
      // AI Solution edges (muted colors)
      ...(aiSolution || []).map((edge, index) => ({
        id: `ai-${edge.source}-${edge.target}-${index}`,
        source: edge.source,
        target: edge.target,
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: edge.kind === 'ACTIVATE' ? '#86efac' : '#fca5a5', // Muted green/red
          strokeWidth: 2,
          strokeDasharray: '5,5', // Dashed line
          opacity: 0.6
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: edge.kind === 'ACTIVATE' ? '#86efac' : '#fca5a5',
        }
      }))
    ];

    return { flowNodes: nodes, flowEdges: edges };
  }, [currentLevel, playerEdges, aiSolution]);

  // Use manual positioning from level definitions
  const layoutedElements = useMemo(() => {
    if (flowNodes.length === 0) return { nodes: [], edges: flowEdges };

    // Use the positions defined in the level, don't auto-layout
    const positionedNodes = flowNodes.map(node => ({
      ...node,
      position: node.position || { x: 100, y: 100 },
      draggable: false, // Prevent manual dragging
    }));

    return { nodes: positionedNodes, edges: flowEdges };
  }, [flowNodes, flowEdges]);

  // Update nodes and edges when layout changes
  useEffect(() => {
    setNodes(layoutedElements.nodes);
    setEdges(layoutedElements.edges);
  }, [layoutedElements, setNodes, setEdges]);

  // Update node states and edge animations during simulation
  useEffect(() => {
    if (evaluationResult && evaluationResult.steps && evaluationResult.steps.length > currentStep) {
      const stepData = evaluationResult.steps[currentStep];
      const prevStepData = currentStep > 0 ? evaluationResult.steps[currentStep - 1] : null;
      
      if (stepData) {
        // Find nodes that changed state
        const changedNodes = [];
        Object.keys(stepData).forEach(nodeId => {
          if (!prevStepData || stepData[nodeId] !== prevStepData[nodeId]) {
            changedNodes.push(nodeId);
          }
        });

        setNodes(prevNodes => 
          prevNodes.map(node => {
            const isActivating = changedNodes.includes(node.id);
            if (isActivating) {
              console.log('Node activating:', node.id, 'new state:', stepData[node.id]);
            }
            
            // Get input source count for this step
            const inputSourceCount = evaluationResult.inputSourceCounts && 
                                   evaluationResult.inputSourceCounts[currentStep] && 
                                   evaluationResult.inputSourceCounts[currentStep][node.id];
            
            return {
              ...node,
              data: {
                ...node.data,
                state: stepData[node.id] || node.data.state,
                isActivating: isActivating,
                inputSourceCount: inputSourceCount
              }
            };
          })
        );
        
        // Apply liquid flow animation to edges
        setEdges(prevEdges => 
          prevEdges.map(edge => {
            const sourceChanged = changedNodes.includes(edge.source);
            const targetChanged = changedNodes.includes(edge.target);
            const shouldAnimate = sourceChanged || targetChanged;
            
            if (shouldAnimate) {
              console.log('Animating edge:', edge.id, 'source changed:', sourceChanged, 'target changed:', targetChanged);
            }
            
            return {
              ...edge,
              animated: shouldAnimate,
              style: {
                ...edge.style,
                strokeWidth: shouldAnimate ? 5 : 3,
                strokeDasharray: shouldAnimate ? '10,5' : 'none',
                strokeDashoffset: shouldAnimate ? '0' : '0'
              },
              className: shouldAnimate ? 'liquid-flow' : ''
            };
          })
        );
      }
    } else if (evaluationResult && evaluationResult.finalState) {
      // Use final state if no step data
      setNodes(prevNodes => 
        prevNodes.map(node => {
          // Get final input source count
          const finalInputSourceCount = evaluationResult.inputSourceCounts && 
                                       evaluationResult.inputSourceCounts[evaluationResult.inputSourceCounts.length - 1] && 
                                       evaluationResult.inputSourceCounts[evaluationResult.inputSourceCounts.length - 1][node.id];
          
          return {
            ...node,
            data: {
              ...node.data,
              state: evaluationResult.finalState[node.id] || node.data.state,
              isActivating: false,
              inputSourceCount: finalInputSourceCount
            }
          };
        })
      );
      
      // Stop edge animation when simulation ends - return to solid
      setEdges(prevEdges => 
        prevEdges.map(edge => ({
          ...edge,
          animated: false,
          style: {
            ...edge.style,
            strokeWidth: 3,
            strokeDasharray: 'none',
            strokeDashoffset: '0'
          },
          className: ''
        }))
      );
    }
  }, [evaluationResult, currentStep, setNodes, setEdges]);

  // Check if adding an edge would violate left-to-right flow
  const wouldViolateFlow = useCallback((sourceId, targetId) => {
    const sourceNode = currentLevel.nodes.find(n => n.id === sourceId);
    const targetNode = currentLevel.nodes.find(n => n.id === targetId);
    
    if (!sourceNode || !targetNode) return false;
    
    // Check if source is to the right of target (backwards flow)
    return sourceNode.position.x > targetNode.position.x;
  }, [currentLevel.nodes]);

  // Check if adding an edge would skip intermediate nodes (non-adjacent connection)
  const wouldSkipNodes = useCallback((sourceId, targetId) => {
    const sourceNode = currentLevel.nodes.find(n => n.id === sourceId);
    const targetNode = currentLevel.nodes.find(n => n.id === targetId);
    
    if (!sourceNode || !targetNode) return false;
    
    // Get unique x-coordinates and sort them
    const uniqueXCoords = [...new Set(currentLevel.nodes.map(n => n.position.x))].sort((a, b) => a - b);
    const sourceX = sourceNode.position.x;
    const targetX = targetNode.position.x;
    
    const sourceXIndex = uniqueXCoords.indexOf(sourceX);
    const targetXIndex = uniqueXCoords.indexOf(targetX);
    
    // Check if there are any x-coordinates between source and target
    if (Math.abs(targetXIndex - sourceXIndex) > 1) {
      return true; // There are intermediate x-coordinates
    }
    
    return false;
  }, [currentLevel.nodes]);

  // Check if adding an edge would create a cycle (DAG validation)
  const wouldCreateCycle = useCallback((sourceId, targetId) => {
    // Create a combined graph with existing edges and the new edge
    const allEdges = [
      ...currentLevel.edges,
      ...playerEdges,
      { source: sourceId, target: targetId }
    ];
    
    // Build adjacency list
    const graph = {};
    allEdges.forEach(edge => {
      if (!graph[edge.source]) graph[edge.source] = [];
      graph[edge.source].push(edge.target);
    });
    
    // DFS to detect cycles
    const visited = new Set();
    const recursionStack = new Set();
    
    const hasCycleDFS = (nodeId) => {
      if (recursionStack.has(nodeId)) return true; // Back edge found
      if (visited.has(nodeId)) return false;
      
      visited.add(nodeId);
      recursionStack.add(nodeId);
      
      const neighbors = graph[nodeId] || [];
      for (const neighbor of neighbors) {
        if (hasCycleDFS(neighbor)) return true;
      }
      
      recursionStack.delete(nodeId);
      return false;
    };
    
    // Check all nodes for cycles
    for (const nodeId of Object.keys(graph)) {
      if (!visited.has(nodeId)) {
        if (hasCycleDFS(nodeId)) return true;
      }
    }
    
    return false;
  }, [currentLevel.edges, playerEdges]);

  // AI Solver - uses pre-calculated solutions from level data
  const findAiSolution = useCallback(() => {
    if (currentLevel.aiSolution) {
      setAiSolution(currentLevel.aiSolution);
      return currentLevel.aiSolution;
    } else {
      // Fallback: no solution available
      setAiSolution([]);
      return [];
    }
  }, [currentLevel]);

  // Handle node clicks for edge placement
  const onNodeClick = useCallback((event, node) => {
    if (selectedTool === 'ERASE') {
      // Remove any player edges connected to this node
      const edgesToRemove = playerEdges.filter(edge => 
        edge.source === node.id || edge.target === node.id
      );
      edgesToRemove.forEach(edge => removePlayerEdge(edge.id));
      return;
    }

    if (selectedNode === null) {
      // First node selected
      setSelectedNode(node.id);
    } else if (selectedNode === node.id) {
      // Same node clicked, deselect
      setSelectedNode(null);
    } else {
      // Second node selected, create edge
      if (canAddEdge() && selectedTool !== 'ERASE') {
        // Check if adding this edge would violate left-to-right flow
        if (wouldViolateFlow(selectedNode, node.id)) {
          setCycleWarning('Cannot add edge: must flow left to right');
          setTimeout(() => setCycleWarning(''), 3000); // Clear after 3 seconds
        }
        // Check if adding this edge would skip intermediate nodes
        else if (wouldSkipNodes(selectedNode, node.id)) {
          setCycleWarning('Cannot add edge: must connect to adjacent nodes only');
          setTimeout(() => setCycleWarning(''), 3000); // Clear after 3 seconds
        }
        // Check if adding this edge would create a cycle
        else if (wouldCreateCycle(selectedNode, node.id)) {
          setCycleWarning('Cannot add edge: would create a cycle (DAG violation)');
          setTimeout(() => setCycleWarning(''), 3000); // Clear after 3 seconds
        } else {
          addPlayerEdge(selectedNode, node.id, selectedTool);
        }
      }
      setSelectedNode(null);
    }
  }, [selectedNode, selectedTool, playerEdges, canAddEdge, addPlayerEdge, removePlayerEdge, wouldViolateFlow, wouldSkipNodes, wouldCreateCycle]);

  // Handle edge clicks for removal
  const onEdgeClick = useCallback((event, edge) => {
    if (selectedTool === 'ERASE' && !edge.data.fixed) {
      removePlayerEdge(edge.id);
    }
  }, [selectedTool, removePlayerEdge]);

  // Handle pane clicks to deselect
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Use default edge types

  return (
    <div className="w-full h-full relative">
      {cycleWarning && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
          {cycleWarning}
        </div>
      )}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => {
            if (!aiHintUsed) {
              findAiSolution();
              useAiHint();
            }
          }}
          disabled={aiHintUsed}
          className={`px-4 py-2 rounded-lg shadow-lg text-sm font-medium ${
            aiHintUsed 
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          🤖 AI Hint {aiHintUsed ? '(Used)' : ''}
        </button>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypesRef.current}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        attributionPosition="bottom-left"
      >
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            if (node.data.state === 'ON') return '#10b981';
            if (node.data.state === 'OFF') return '#6b7280';
            if (node.data.state === 'UNKNOWN') return '#f59e0b';
            return '#d1d5db';
          }}
        />
        <Background variant="dots" gap={20} size={1} />
      </ReactFlow>
      
      {/* Selection indicator */}
      {selectedNode && (
        <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-2 rounded-lg shadow-lg">
          <div className="text-sm font-medium">
            {selectedTool === 'ACTIVATE' ? '→' : selectedTool === 'REPRESS' ? '⊣' : '🗑️'} 
            {' '}Click another node to connect
          </div>
        </div>
      )}
    </div>
  );
}
