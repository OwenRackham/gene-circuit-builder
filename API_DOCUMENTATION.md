# API Documentation

## 📁 File Structure & Function Documentation

### 🧬 Core Engine (`src/engine/`)

#### `src/engine/propagate.js`
The heart of the gene regulation simulation engine. Contains all logic for calculating gene states, propagation, and win conditions.

##### **Types & Interfaces**

```javascript
/**
 * @typedef {'ON'|'OFF'|'UNKNOWN'} NodeStateSeed
 * Possible states for a gene node
 */

/**
 * @typedef {'ACTIVATE'|'REPRESS'} EdgeKind
 * Types of regulatory relationships between genes
 */

/**
 * @typedef {Object} LevelNode
 * @property {string} id - Unique identifier for the node
 * @property {string} label - Display name (e.g., "Gene A", "Target")
 * @property {NodeStateSeed} seedState - Initial state of the node
 * @property {boolean} [lock] - If true, node state cannot be changed
 * @property {Object} position - {x: number, y: number} for React Flow positioning
 * @property {boolean} [requiresMultipleInputs] - If true, node needs 2+ input sources to activate
 */

/**
 * @typedef {Object} LevelEdge
 * @property {string} source - Source node ID
 * @property {string} target - Target node ID
 * @property {EdgeKind} kind - Type of regulatory relationship
 */

/**
 * @typedef {Object} LevelConfig
 * @property {string} title - Level name
 * @property {string} description - Level description
 * @property {LevelNode[]} nodes - Array of nodes in the level
 * @property {LevelEdge[]} edges - Array of fixed edges in the level
 * @property {string[]} inputIds - Array of input node IDs
 * @property {string[]} targetIds - Array of target node IDs
 * @property {number} edgeBudget - Maximum number of edges player can place
 * @property {number} maxSteps - Maximum simulation steps before timeout
 * @property {LevelEdge[]} [aiSolution] - Pre-calculated solution for AI hints
 */
```

##### **Core Functions**

```javascript
/**
 * Calculates the next state for a single node based on its inputs
 * @param {string} nodeId - ID of the node to calculate
 * @param {Record<string, NodeStateSeed>} currentState - Current state of all nodes
 * @param {LevelEdge[]} allEdges - All edges (fixed + player edges)
 * @param {string[]} inputIds - Array of input node IDs
 * @param {LevelNode[]} nodes - Array of all nodes in the level
 * @returns {{state: NodeStateSeed, inputSourceCount?: number}} - Next state and input source count
 */
function nextStateForNode(nodeId, currentState, allEdges, inputIds, nodes)
```

**Purpose**: Determines if a node should be ON, OFF, or UNKNOWN based on its regulatory inputs.

**Input**:
- `nodeId`: The node to calculate state for
- `currentState`: Current state of all nodes in the network
- `allEdges`: Combined fixed and player-placed edges
- `inputIds`: List of input nodes that can provide signals
- `nodes`: Full node configuration array

**Output**: Object with:
- `state`: The calculated state (ON/OFF/UNKNOWN)
- `inputSourceCount`: Number of distinct input sources (only for nodes requiring multiple inputs)

**Logic**:
- Input nodes are always ON
- Locked nodes maintain their state
- UNKNOWN nodes become ON if they have any activation input
- UNKNOWN nodes become OFF if they have any repression input
- Nodes requiring multiple inputs need 2+ distinct input sources

---

```javascript
/**
 * Traces active activation paths back to their original input sources
 * @param {string} nodeId - Starting node ID
 * @param {Record<string, NodeStateSeed>} currentState - Current state of all nodes
 * @param {LevelEdge[]} allEdges - All edges in the network
 * @param {string[]} inputIds - Array of input node IDs
 * @param {Set<string>} [visited] - Set of visited nodes (for cycle prevention)
 * @returns {Set<string>} - Set of input node IDs that contribute to this node
 */
function traceToInputs(nodeId, currentState, allEdges, inputIds, visited = new Set())
```

**Purpose**: Recursively traces back through activation paths to find which input nodes contribute to a given node's activation.

**Input**:
- `nodeId`: The node to trace back from
- `currentState`: Current state of all nodes
- `allEdges`: All edges in the network
- `inputIds`: List of input nodes
- `visited`: Set to prevent infinite recursion

**Output**: Set of input node IDs that contribute to the given node's activation.

**Logic**:
- If node is an input, return itself
- If node is OFF or UNKNOWN, return empty set
- If node is ON, trace back through all activation edges
- Combine results from all contributing paths

---

```javascript
/**
 * Performs one step of the propagation simulation
 * @param {Record<string, NodeStateSeed>} currentState - Current state of all nodes
 * @param {LevelEdge[]} allEdges - All edges in the network
 * @param {string[]} inputIds - Array of input node IDs
 * @param {LevelNode[]} nodes - Array of all nodes in the level
 * @returns {{state: Record<string, NodeStateSeed>, inputSourceCounts: Record<string, number>}} - Next state and input source counts
 */
function propagateStep(currentState, allEdges, inputIds, nodes)
```

**Purpose**: Advances the simulation by one step, calculating new states for all nodes.

**Input**:
- `currentState`: Current state of all nodes
- `allEdges`: All edges in the network
- `inputIds`: List of input nodes
- `nodes`: Full node configuration

**Output**: Object with:
- `state`: New state of all nodes after one step
- `inputSourceCounts`: Input source count for each node (for multi-input nodes)

---

```javascript
/**
 * Runs the complete propagation simulation until convergence or max steps
 * @param {LevelConfig} levelConfig - Complete level configuration
 * @param {LevelEdge[]} playerEdges - Edges placed by the player
 * @returns {{won: boolean, finalState: Record<string, NodeStateSeed>, steps: Record<string, NodeStateSeed>[], inputSourceCounts: Record<string, number>[]}} - Simulation results
 */
function propagate(levelConfig, playerEdges)
```

**Purpose**: Runs the complete gene regulation simulation from start to finish.

**Input**:
- `levelConfig`: Complete level configuration object
- `playerEdges`: Array of edges placed by the player

**Output**: Object with:
- `won`: Whether the level was completed successfully
- `finalState`: Final state of all nodes after simulation
- `steps`: Array of states for each simulation step
- `inputSourceCounts`: Array of input source counts for each step

**Logic**:
- Combines fixed and player edges
- Runs propagation steps until convergence or max steps reached
- Checks win condition (all targets ON)
- Returns complete simulation history

---

```javascript
/**
 * Checks if the level has been won (all targets are ON)
 * @param {Record<string, NodeStateSeed>} finalState - Final state of all nodes
 * @param {string[]} targetIds - Array of target node IDs
 * @returns {boolean} - True if all targets are ON
 */
function isWin(finalState, targetIds)
```

**Purpose**: Determines if the player has successfully completed the level.

**Input**:
- `finalState`: Final state of all nodes
- `targetIds`: List of target nodes that must be activated

**Output**: Boolean indicating if all targets are ON.

---

```javascript
/**
 * Main evaluation function that runs simulation and returns results
 * @param {LevelConfig} levelConfig - Complete level configuration
 * @param {LevelEdge[]} playerEdges - Edges placed by the player
 * @returns {{won: boolean, finalState: Record<string, NodeStateSeed>, steps: Record<string, NodeStateSeed>[], inputSourceCounts: Record<string, number>[]}} - Complete evaluation results
 */
function evaluateLevel(levelConfig, playerEdges)
```

**Purpose**: Main entry point for level evaluation. Combines propagation and win checking.

**Input**:
- `levelConfig`: Complete level configuration
- `playerEdges`: Player-placed edges

**Output**: Complete evaluation results including win status, final state, and simulation history.

---

### 🎮 Game State Management (`src/store/`)

#### `src/store/useGameStore.js`
Zustand store for managing all game state, including current level, player progress, and simulation results.

##### **State Structure**

```javascript
/**
 * @typedef {Object} GameState
 * @property {number} currentLevel - Current level number (1-8)
 * @property {number} maxLevelReached - Highest level unlocked
 * @property {Set<number>} completedLevels - Set of completed level numbers
 * @property {LevelEdge[]} playerEdges - Edges placed by the player
 * @property {Object|null} evaluationResult - Results of the last simulation
 * @property {boolean} isRunning - Whether simulation is currently running
 * @property {boolean} isPaused - Whether simulation is paused
 * @property {number} currentStep - Current step in the simulation
 * @property {boolean} aiHintUsed - Whether AI hint has been used this game session
 */
```

##### **Actions**

```javascript
/**
 * Adds a new edge to the player's edge collection
 * @param {LevelEdge} edge - Edge to add
 */
function addPlayerEdge(edge)
```

**Purpose**: Adds a new edge placed by the player.

**Input**: Edge object with `source`, `target`, and `kind` properties.

**Side Effects**: Updates `playerEdges` array in state.

---

```javascript
/**
 * Removes an edge from the player's edge collection
 * @param {string} sourceId - Source node ID of edge to remove
 * @param {string} targetId - Target node ID of edge to remove
 */
function removePlayerEdge(sourceId, targetId)
```

**Purpose**: Removes a specific edge from the player's collection.

**Input**: Source and target node IDs of the edge to remove.

**Side Effects**: Removes matching edge from `playerEdges` array.

---

```javascript
/**
 * Runs the simulation for the current level
 * @param {LevelConfig} levelConfig - Current level configuration
 */
function runSimulation(levelConfig)
```

**Purpose**: Starts the simulation for the current level.

**Input**: Complete level configuration object.

**Side Effects**: 
- Sets `isRunning` to true
- Calculates `evaluationResult`
- Updates `maxLevelReached` and `completedLevels` if won
- Resets `currentStep` to 0

---

```javascript
/**
 * Resets the simulation state
 */
function resetSimulation()
```

**Purpose**: Resets simulation to initial state.

**Side Effects**:
- Sets `isRunning` and `isPaused` to false
- Resets `currentStep` to 0
- Clears `evaluationResult`

---

```javascript
/**
 * Sets the current simulation step
 * @param {number} step - Step number to set
 */
function setCurrentStep(step)
```

**Purpose**: Updates the current simulation step for step-by-step playback.

**Input**: Step number (0-based index).

**Side Effects**: Updates `currentStep` in state.

---

```javascript
/**
 * Toggles simulation pause state
 */
function togglePause()
```

**Purpose**: Pauses or resumes the simulation.

**Side Effects**: Toggles `isPaused` boolean.

---

```javascript
/**
 * Marks the AI hint as used for this game session
 */
function useAiHint()
```

**Purpose**: Records that the AI hint has been used.

**Side Effects**: Sets `aiHintUsed` to true.

---

### 🎯 Level Definitions (`src/levels/`)

#### `src/levels/levels.js`
Contains all level definitions, including nodes, edges, constraints, and AI solutions.

##### **Level Structure**

Each level follows this structure:

```javascript
/**
 * @typedef {Object} Level
 * @property {string} title - Level name
 * @property {string} description - Level description
 * @property {LevelNode[]} nodes - Array of nodes in the level
 * @property {LevelEdge[]} edges - Array of fixed edges
 * @property {string[]} inputIds - Array of input node IDs
 * @property {string[]} targetIds - Array of target node IDs
 * @property {number} edgeBudget - Maximum edges player can place
 * @property {number} maxSteps - Maximum simulation steps
 * @property {LevelEdge[]} aiSolution - Pre-calculated solution
 */
```

##### **Level Examples**

**Level 1 - Simple Activation**:
- **Purpose**: Teach basic activation concept
- **Nodes**: Input (ON, locked) → Target (OFF)
- **Budget**: 1 edge
- **Solution**: Direct activation from input to target

**Level 2 - Avoid the Repressor**:
- **Purpose**: Teach bypassing repression
- **Nodes**: Input → Gene A → Target, Gene B (represses target)
- **Budget**: 2 edges
- **Solution**: Use Gene A to avoid Gene B's repression

**Level 5 - Decoy Path**:
- **Purpose**: Teach avoiding decoy pathways
- **Nodes**: Input → Gene A (decoy) → Target, Gene B (repressor), Gene C (intermediate)
- **Budget**: 4 edges
- **Solution**: Block repressor, use Gene C path

**Level 7 - Dual Input Requirement**:
- **Purpose**: Teach multiple input requirements
- **Nodes**: Input A, Input B → Gene A (UNKNOWN), Gene B (UNKNOWN) → Target (requires 2 inputs)
- **Budget**: 4 edges
- **Solution**: Both inputs must contribute through different paths

---

### 🎨 UI Components (`src/components/`)

#### `src/components/GraphCanvas.jsx`
Main game canvas component that renders the interactive gene network using React Flow.

##### **Props**
- No direct props (uses Zustand store for state)

##### **Key Functions**

```javascript
/**
 * Checks if an edge would violate the left-to-right flow constraint
 * @param {string} sourceId - Source node ID
 * @param {string} targetId - Target node ID
 * @returns {boolean} - True if edge violates flow constraint
 */
function wouldViolateFlow(sourceId, targetId)
```

**Purpose**: Ensures edges only flow from left to right.

**Input**: Source and target node IDs.

**Output**: Boolean indicating if the edge violates the flow constraint.

---

```javascript
/**
 * Checks if an edge would skip non-adjacent nodes
 * @param {string} sourceId - Source node ID
 * @param {string} targetId - Target node ID
 * @returns {boolean} - True if edge skips nodes
 */
function wouldSkipNodes(sourceId, targetId)
```

**Purpose**: Ensures edges only connect adjacent nodes.

**Input**: Source and target node IDs.

**Output**: Boolean indicating if the edge skips non-adjacent nodes.

**Logic**: Sorts nodes by x-coordinate and checks if there are intermediate x-coordinates between source and target.

---

```javascript
/**
 * Checks if an edge would create a cycle in the graph
 * @param {string} sourceId - Source node ID
 * @param {string} targetId - Target node ID
 * @returns {boolean} - True if edge would create a cycle
 */
function wouldCreateCycle(sourceId, targetId)
```

**Purpose**: Ensures the graph remains a DAG (Directed Acyclic Graph).

**Input**: Source and target node IDs.

**Output**: Boolean indicating if the edge would create a cycle.

**Logic**: Uses depth-first search to detect cycles.

---

```javascript
/**
 * Handles node click events for edge placement
 * @param {Event} event - Click event
 * @param {Object} node - Clicked node data
 */
function onNodeClick(event, node)
```

**Purpose**: Handles player interactions with nodes for edge placement.

**Input**: Click event and node data.

**Side Effects**: 
- Validates edge constraints
- Adds valid edges to player collection
- Shows warning messages for invalid edges

---

```javascript
/**
 * Finds and displays the AI solution for the current level
 */
function findAiSolution()
```

**Purpose**: Shows the pre-calculated AI solution as visual hints.

**Side Effects**: 
- Updates `aiSolution` state with level's AI solution
- Marks AI hint as used
- Displays muted green/red arrows

---

#### `src/components/nodeTypes.jsx`
Custom React Flow node component for gene nodes.

##### **Props**

```javascript
/**
 * @typedef {Object} NodeData
 * @property {string} label - Node display name
 * @property {NodeStateSeed} state - Current node state
 * @property {boolean} [isActivating] - Whether node is currently activating
 * @property {boolean} [requiresMultipleInputs] - Whether node requires multiple inputs
 * @property {number} [inputSourceCount] - Current number of input sources
 */
```

##### **Visual Features**

- **State-based styling**: Different colors for ON/OFF/UNKNOWN states
- **Activation animation**: Pulsing effect when node activates
- **Input source indicators**: Purple "2" badge for multi-input requirement, orange badge for current count
- **Handle positioning**: Source handle on right, target handle on left

---

#### `src/components/HUD.jsx`
Game controls and simulation interface.

##### **Props**
- No direct props (uses Zustand store for state)

##### **Key Features**

- **Tool selection**: Toggle between ACTIVATE and REPRESS modes
- **Edge budget display**: Shows remaining edges
- **Simulation controls**: Run, pause, step through simulation
- **Progress bar**: Visual indication of simulation progress
- **Step counter**: Current step / total steps

---

#### `src/components/LevelSummary.jsx`
Post-level completion card.

##### **Props**

```javascript
/**
 * @typedef {Object} LevelSummaryProps
 * @property {boolean} won - Whether the level was completed
 * @property {string} title - Level title
 * @property {string} description - Level description
 * @property {number} currentLevel - Current level number
 * @property {Function} onNext - Callback for next level button
 * @property {Function} onRetry - Callback for retry button
 */
```

##### **Features**

- **Success/failure messaging**: Different content based on win status
- **Navigation buttons**: Next level, retry, or level select
- **Progress indication**: Shows current level and completion status

---

#### `src/components/Hint.jsx`
Hint system component.

##### **Props**

```javascript
/**
 * @typedef {Object} HintProps
 * @property {string} hint - Hint text to display
 * @property {boolean} [show] - Whether to show the hint
 */
```

##### **Features**

- **Conditional display**: Only shows when hint is available
- **Styled presentation**: Consistent with game design

---

#### `src/components/LevelSelect.jsx`
Level selection interface.

##### **Props**
- No direct props (uses Zustand store for state)

##### **Features**

- **Level grid**: Visual grid of all 8 levels
- **Progress indication**: Shows completed and unlocked levels
- **Level preview**: Shows level title and description
- **Navigation**: Click to select level

---

### 📄 Pages (`src/pages/`)

#### `src/pages/LandingPage.jsx`
Main landing page component.

##### **Props**
- No direct props (uses Zustand store for state)

##### **Features**

- **Game title**: "Gene Circuit Builder"
- **Continue button**: Proceeds to current level
- **Level select**: Access to level selection
- **Progress display**: Shows current progress

---

#### `src/pages/GamePage.jsx`
Main game interface page.

##### **Props**
- No direct props (uses Zustand store for state)

##### **Features**

- **Graph canvas**: Main game area
- **HUD**: Game controls and simulation interface
- **Level summary**: Post-completion card
- **Hint system**: Contextual hints
- **Level select**: Access to level selection

---

### 🎨 Styling (`src/styles/`)

#### `src/styles/index.css`
Main stylesheet with Tailwind CSS and custom animations.

##### **Custom Animations**

```css
/* Scrolling dashed line animation for edges */
@keyframes dash {
  to { stroke-dashoffset: -15px; }
}

/* Liquid flow effect for edges during simulation */
@keyframes liquidFlow {
  0% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 15px; }
}

/* Node activation pulse effect */
@keyframes nodeActivation {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}
```

##### **Custom Classes**

- `.liquid-flow`: Applies liquid flow animation to edges
- `.node-activating`: Applies activation pulse to nodes
- `.dash-animation`: Applies scrolling dashed line to edges

---

### 🚀 Main Application (`src/`)

#### `src/App.jsx`
Main application component with routing.

##### **Features**

- **Route management**: Switches between landing and game pages
- **State initialization**: Sets up initial game state
- **Error boundaries**: Handles component errors gracefully

---

#### `src/main.jsx`
React application entry point.

##### **Features**

- **React rendering**: Renders the main App component
- **DOM mounting**: Attaches to root DOM element
- **Development mode**: Enables React DevTools in development

---

## 🔧 Configuration Files

### `package.json`
Project configuration and dependencies.

**Key Dependencies**:
- `react`: UI framework
- `react-dom`: DOM rendering
- `reactflow`: Graph visualization
- `zustand`: State management
- `tailwindcss`: CSS framework
- `vite`: Build tool

**Scripts**:
- `dev`: Start development server
- `build`: Build for production
- `preview`: Preview production build
- `test`: Run unit tests
- `lint`: Run ESLint
- `format`: Format code with Prettier

### `vite.config.js`
Vite build configuration.

**Features**:
- React plugin integration
- Development server configuration
- Build optimization settings

### `tailwind.config.js`
Tailwind CSS configuration.

**Features**:
- Content paths for purging unused styles
- Custom theme extensions
- Plugin configurations

### `postcss.config.js`
PostCSS configuration.

**Features**:
- Tailwind CSS integration
- Autoprefixer for browser compatibility

---

## 🧪 Testing (`src/engine/__tests__/`)

#### `src/engine/__tests__/propagate.test.js`
Unit tests for the propagation engine.

##### **Test Coverage**

- **Basic activation**: Tests simple activation pathways
- **Repression logic**: Tests repression mechanisms
- **Win conditions**: Tests level completion logic
- **Edge cases**: Tests boundary conditions
- **Multiple inputs**: Tests dual input requirement logic

##### **Test Structure**

```javascript
/**
 * Test suite for propagation engine
 * @param {string} description - Test description
 * @param {Function} testFn - Test function
 */
describe('Propagation Engine', () => {
  // Test cases
});
```

---

## 📊 Data Flow

### **State Flow**
1. **Player Action** → `GraphCanvas.onNodeClick()`
2. **Validation** → Constraint checking functions
3. **State Update** → `useGameStore.addPlayerEdge()`
4. **Simulation** → `useGameStore.runSimulation()`
5. **Propagation** → `propagate()` function
6. **UI Update** → React re-render with new state

### **Simulation Flow**
1. **Start** → `runSimulation()` called
2. **Setup** → Combine fixed and player edges
3. **Propagation** → `propagate()` runs simulation
4. **Step-by-step** → `setCurrentStep()` updates UI
5. **Completion** → `evaluateLevel()` checks win condition
6. **Update** → Progress and completion state updated

### **Visual Feedback Flow**
1. **Simulation Step** → `currentStep` updated
2. **Node Update** → `GraphCanvas` updates node states
3. **Edge Animation** → CSS classes applied to edges
4. **Input Count** → Multi-input nodes show source count
5. **Completion** → Level summary displayed

---

This documentation provides a complete reference for understanding and extending the Gene Circuit Builder game. Each function, component, and data structure is documented with its purpose, inputs, outputs, and side effects.
