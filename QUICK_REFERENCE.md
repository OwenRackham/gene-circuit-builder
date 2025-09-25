# Quick Reference Guide

## 🚀 Getting Started

### **Start Development**
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm test            # Run tests
npm run lint        # Check code quality
```

### **Key URLs**
- **Development**: http://localhost:3000
- **Production Build**: `npm run preview`

---

## 🧬 Core Concepts

### **Node States**
- `'ON'` - Gene is active/expressed
- `'OFF'` - Gene is inactive/repressed  
- `'UNKNOWN'` - Gene state is undetermined

### **Edge Types**
- `'ACTIVATE'` - Green arrow, promotes gene expression
- `'REPRESS'` - Red arrow, inhibits gene expression

### **Node Types**
- **Input Nodes**: Always ON, locked, provide signals
- **Target Nodes**: Goal nodes that must be activated
- **Intermediate Nodes**: Can be ON/OFF/UNKNOWN, process signals

---

## 🎯 Level Structure

### **Basic Level Template**
```javascript
{
  title: "Level Name",
  description: "What this level teaches",
  nodes: [
    { id: 'input1', label: 'Input', seedState: 'ON', lock: true, position: { x: 100, y: 200 } },
    { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 200 } }
  ],
  edges: [], // Fixed edges (usually empty)
  inputIds: ['input1'],
  targetIds: ['target1'],
  edgeBudget: 1,
  maxSteps: 10,
  aiSolution: [
    { source: 'input1', target: 'target1', kind: 'ACTIVATE' }
  ]
}
```

### **Multi-Input Level Template**
```javascript
{
  // ... basic structure
  nodes: [
    { id: 'input1', label: 'Input A', seedState: 'ON', lock: true, position: { x: 100, y: 150 } },
    { id: 'input2', label: 'Input B', seedState: 'ON', lock: true, position: { x: 100, y: 250 } },
    { id: 'target1', label: 'Target', seedState: 'OFF', position: { x: 400, y: 200 }, requiresMultipleInputs: true }
  ],
  inputIds: ['input1', 'input2'],
  // ... rest of structure
}
```

---

## 🔧 Common Development Tasks

### **Add a New Level**
1. **Add to `src/levels/levels.js`**:
   ```javascript
   export const levels = [
     // ... existing levels
     {
       title: "New Level",
       description: "What it teaches",
       nodes: [/* node definitions */],
       edges: [/* fixed edges */],
       inputIds: ['input1'],
       targetIds: ['target1'],
       edgeBudget: 2,
       maxSteps: 10,
       aiSolution: [/* solution edges */]
     }
   ];
   ```

2. **Test the level**:
   - Run `npm run dev`
   - Navigate to the new level
   - Test all constraints work
   - Verify AI solution is correct

### **Modify Game Mechanics**
1. **Update `src/engine/propagate.js`** for core logic changes
2. **Update `src/components/GraphCanvas.jsx`** for UI changes
3. **Run tests**: `npm test`
4. **Test manually** on multiple levels

### **Add Visual Features**
1. **Update `src/components/nodeTypes.jsx`** for node changes
2. **Update `src/styles/index.css`** for new animations
3. **Update `src/components/GraphCanvas.jsx`** for canvas changes

---

## 🎨 Styling Guide

### **Node Styling**
```css
/* ON state - green */
.bg-green-500

/* OFF state - red */
.bg-red-500

/* UNKNOWN state - gray */
.bg-gray-500

/* Activating - pulsing */
.node-activating
```

### **Edge Styling**
```css
/* Activation - green */
stroke: #10b981

/* Repression - red */
stroke: #ef4444

/* Liquid flow animation */
.liquid-flow

/* Scrolling dashed line */
.dash-animation
```

### **Custom Animations**
```css
/* Add to src/styles/index.css */
@keyframes yourAnimation {
  0% { /* start state */ }
  100% { /* end state */ }
}

.your-class {
  animation: yourAnimation 1s ease-in-out;
}
```

---

## 🧪 Testing Guide

### **Run Tests**
```bash
npm test                    # Run all tests
npm test -- --watch        # Watch mode
npm test -- --coverage     # With coverage
```

### **Test Structure**
```javascript
// In src/engine/__tests__/propagate.test.js
describe('Your Test Suite', () => {
  test('should do something', () => {
    // Arrange
    const levelConfig = { /* test data */ };
    const playerEdges = [/* test edges */];
    
    // Act
    const result = evaluateLevel(levelConfig, playerEdges);
    
    // Assert
    expect(result.won).toBe(true);
  });
});
```

---

## 🐛 Debugging Guide

### **Common Issues**

#### **React Flow Warnings**
```javascript
// ❌ Bad - creates new object each render
const nodeTypes = { geneNode: GeneNode };

// ✅ Good - stable reference
const nodeTypesRef = useRef({ geneNode: GeneNode });
```

#### **Propagation Not Working**
1. Check `inputIds` are passed correctly
2. Verify `requiresMultipleInputs` property is set
3. Test with different edge combinations
4. Check console for errors

#### **Visual Feedback Problems**
1. Ensure `inputSourceCount` is passed to node data
2. Check CSS animations are defined
3. Verify React Flow handles are present
4. Check state updates in React DevTools

### **Debug Tools**
- **React DevTools**: Inspect component state
- **Console Logs**: Add temporary logging
- **Network Tab**: Check for failed requests
- **Elements Tab**: Inspect DOM and CSS

---

## 📊 State Management

### **Zustand Store Structure**
```javascript
// In src/store/useGameStore.js
const useGameStore = create((set, get) => ({
  // State
  currentLevel: 1,
  maxLevelReached: 1,
  completedLevels: new Set(),
  playerEdges: [],
  evaluationResult: null,
  isRunning: false,
  isPaused: false,
  currentStep: 0,
  aiHintUsed: false,
  
  // Actions
  addPlayerEdge: (edge) => set(state => ({ 
    playerEdges: [...state.playerEdges, edge] 
  })),
  // ... other actions
}));
```

### **Using the Store**
```javascript
// In components
const { currentLevel, addPlayerEdge, runSimulation } = useGameStore();

// Access state
const level = levels[currentLevel - 1];

// Update state
addPlayerEdge({ source: 'input1', target: 'target1', kind: 'ACTIVATE' });
```

---

## 🎯 Constraint System

### **Edge Constraints**
1. **DAG**: No cycles allowed
2. **Left-to-Right Flow**: Edges must flow from left to right
3. **Adjacency**: Nodes can only connect to adjacent nodes
4. **Budget**: Limited number of edges per level

### **Constraint Functions**
```javascript
// In src/components/GraphCanvas.jsx
const wouldViolateFlow = (sourceId, targetId) => {
  // Check if edge goes from right to left
};

const wouldSkipNodes = (sourceId, targetId) => {
  // Check if edge skips non-adjacent nodes
};

const wouldCreateCycle = (sourceId, targetId) => {
  // Check if edge would create a cycle
};
```

---

## 🚀 Performance Tips

### **React Optimizations**
```javascript
// Use React.memo for expensive components
const GeneNode = React.memo(({ data }) => {
  // Component logic
});

// Use useCallback for stable function references
const handleClick = useCallback((event, node) => {
  // Handler logic
}, [dependencies]);

// Use useRef for stable object references
const nodeTypesRef = useRef({ geneNode: GeneNode });
```

### **State Updates**
```javascript
// ✅ Good - functional updates
setState(prev => ({ ...prev, newValue: value }));

// ❌ Bad - direct mutation
state.newValue = value;
```

---

## 📝 Code Style

### **Naming Conventions**
- **Components**: PascalCase (`GeneNode`, `GraphCanvas`)
- **Functions**: camelCase (`addPlayerEdge`, `runSimulation`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_STEPS`, `EDGE_BUDGET`)
- **Files**: camelCase for components, kebab-case for utilities

### **File Organization**
```
src/
├── components/     # React components
├── engine/         # Core game logic
├── levels/         # Level definitions
├── pages/          # Page components
├── store/          # State management
├── styles/         # CSS and styling
└── utils/          # Utility functions
```

---

## 🔮 Future Enhancements

### **Easy to Add**
- More levels (follow existing pattern)
- New visual effects (add CSS animations)
- Sound effects (add audio files)
- Mobile touch support (add touch handlers)

### **Medium Complexity**
- Level editor (new component + state)
- Custom themes (CSS variables)
- Save/load progress (localStorage)
- Tutorial system (new components)

### **Complex Features**
- Multiplayer support (WebSocket integration)
- Server-side leaderboard (API integration)
- Advanced constraints (new validation logic)
- Level sharing (export/import system)

---

This quick reference provides everything needed to continue development efficiently. Keep the main README and API documentation handy for detailed information.
