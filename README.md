# Gene Circuit Builder

A purely in-browser educational game that teaches gene regulation concepts through interactive network building. Players place activatory or repressive edges in a directed graph to switch on target "lightbulb" genes.

## 🚀 [Play Live Demo](https://gene-network-game-85wbqwagb-owen-rackhams-projects.vercel.app)

**Try the game now!** Click the link above to play the live version in your browser.

## 🎮 Game Overview

- **8 Progressive Levels**: Each level teaches different gene regulation concepts
- **Interactive Graph Building**: Click nodes to place activation/repression edges
- **Real-time Simulation**: Watch gene states propagate through the network
- **Visual Feedback**: Animated edges and node state changes during simulation
- **AI Hints**: One-time use AI solver for each game session
- **Constraint System**: Enforces DAG, left-to-right flow, and adjacency rules

## 🛠️ Technology Stack

- **Frontend**: React + Vite
- **Graph Visualization**: React Flow
- **State Management**: Zustand with localStorage persistence
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Testing**: Vitest

## 📁 Project Structure

```
src/
├── components/
│   ├── GraphCanvas.jsx      # Main game canvas with React Flow
│   ├── HUD.jsx             # Game controls and simulation controls
│   ├── LevelSummary.jsx    # Post-level completion card
│   ├── Hint.jsx            # Hint system
│   ├── LevelSelect.jsx     # Level selection interface
│   └── nodeTypes.jsx       # Custom React Flow node component
├── engine/
│   ├── propagate.js        # Core gene regulation simulation engine
│   └── __tests__/
│       └── propagate.test.js # Unit tests for propagation logic
├── levels/
│   └── levels.js           # Level definitions and AI solutions
├── pages/
│   ├── LandingPage.jsx     # Main landing page
│   └── GamePage.jsx        # Game interface
├── store/
│   └── useGameStore.js     # Zustand store for game state
├── styles/
│   └── index.css           # Tailwind CSS and custom animations
├── App.jsx                 # Main app component with routing
└── main.jsx               # React entry point
```

## 🧬 Game Mechanics

### Core Concepts

1. **Nodes**: Represent genes with states (ON/OFF/UNKNOWN)
2. **Edges**: Represent regulatory relationships (ACTIVATE/REPRESS)
3. **Input Nodes**: Locked ON nodes that provide signals
4. **Target Nodes**: Goal nodes that must be activated to win
5. **Propagation**: Signals flow through the network step-by-step

### Constraint System

- **DAG (Directed Acyclic Graph)**: No cycles allowed
- **Left-to-Right Flow**: Edges must flow from left to right
- **Adjacency Constraint**: Nodes can only connect to adjacent nodes (no skipping)
- **Edge Budget**: Limited number of edges per level

### Special Node Types

- **Multiple Input Requirement**: Some targets require signals from 2+ different inputs
- **Visual Indicators**: Purple "2" badge shows requirement, orange badge shows current count

## 🎯 Level Progression

### Level 1: Simple Activation
- **Concept**: Basic activation pathway
- **Nodes**: Input → Target
- **Budget**: 1 edge
- **Solution**: Direct activation

### Level 2: Avoid the Repressor
- **Concept**: Bypassing repression
- **Nodes**: Input, Gene A, Gene B (repressor), Target
- **Budget**: 2 edges
- **Solution**: Use Gene A to avoid Gene B

### Level 3: Cross-talk
- **Concept**: Blocking off-path repression
- **Nodes**: Input, Gene A, Gene B, Target
- **Budget**: 2 edges
- **Solution**: Repress Gene B to prevent target repression

### Level 4: Feedback Loop
- **Concept**: Stable feedback systems
- **Nodes**: Input, Gene A, Gene B, Target
- **Budget**: 3 edges
- **Solution**: Connect through feedback loop

### Level 5: Decoy Path
- **Concept**: Avoiding decoy pathways
- **Nodes**: Input, Gene A (decoy), Gene B (repressor), Gene C, Target
- **Budget**: 4 edges
- **Solution**: Block repressor, use Gene C path

### Level 6: Multiple Inputs
- **Concept**: Dual input requirement
- **Nodes**: Input A, Input B, Gene A, Gene B, Target (requires 2 inputs)
- **Budget**: 4 edges
- **Solution**: Both inputs must contribute

### Level 7: Dual Input Requirement
- **Concept**: Advanced dual input with unknown states
- **Nodes**: Input A, Input B, Gene A (UNKNOWN), Gene B (UNKNOWN), Target (requires 2 inputs)
- **Budget**: 4 edges
- **Solution**: Activate both unknown genes from different inputs

### Level 8: Multiple Outputs
- **Concept**: Activating multiple targets
- **Nodes**: Input, Gene A, Gene B, Target 1, Target 2
- **Budget**: 4 edges
- **Solution**: Both targets must be activated

## 🔧 Key Features

### Visual Feedback System
- **Liquid Flow Animation**: Edges animate during simulation
- **Node Activation**: Nodes pulse when state changes
- **Input Source Count**: Orange badges show current input sources for multi-input targets
- **Real-time Updates**: Visual feedback updates step-by-step

### AI Hint System
- **One-time Use**: AI hint can only be used once per game session
- **Pre-calculated Solutions**: All solutions are hand-crafted and guaranteed to work
- **Visual Hints**: Muted green/red arrows show the solution
- **Constraint Compliance**: All hints respect game constraints

### Simulation Engine
- **Step-by-step Propagation**: Watch signals flow through the network
- **Convergence Detection**: Simulation stops when network stabilizes
- **Input Source Tracking**: Tracks which inputs contribute to each node
- **Multiple Input Logic**: Special handling for nodes requiring multiple inputs

## 🚀 Development Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd NetworkGame

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

### Development Commands
- `npm run dev` - Start development server (usually on http://localhost:3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run unit tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🧪 Testing

The game includes unit tests for the core propagation engine:

```bash
npm test
```

Tests cover:
- Basic activation and repression
- Win/loss conditions
- Node state calculations
- Edge case handling

## 📝 Recent Changes & Fixes

### Major Features Added
1. **Fixed Node Positioning**: Nodes now stay in fixed positions, don't move when clicked
2. **Edge Visibility**: All edges are now visible with proper styling
3. **Constraint System**: Implemented DAG, left-to-right flow, and adjacency constraints
4. **AI Solver**: Pre-calculated solutions for all levels with one-time use
5. **Dual Input System**: Levels 6 & 7 require signals from multiple inputs
6. **Visual Feedback**: Real-time input source count display
7. **Generic Gene Names**: Changed from descriptive to generic labels (Gene A, Gene B, etc.)

### Bug Fixes
- Fixed React Flow nodeTypes recreation warnings
- Fixed adjacency constraint for nodes at same x-coordinate
- Fixed Level 5 to be solvable with proper edge budget
- Fixed propagation engine to handle multiple input requirements
- Fixed edge animations during simulation

### Performance Optimizations
- Used React.memo for custom node components
- Implemented useRef for stable object references
- Optimized propagation engine for better performance

## 🎨 Styling & Animations

### Custom CSS Animations
- `@keyframes liquidFlow` - Liquid-like flow effect on edges
- `@keyframes nodeActivation` - Node pulsing when activating
- `@keyframes dash` - Scrolling dashed line animation

### Visual Indicators
- **Green edges**: Activation relationships
- **Red edges**: Repression relationships
- **Purple "2" badge**: Nodes requiring multiple inputs
- **Orange number badge**: Current input source count
- **Lightbulb icon**: Target nodes
- **Lock icon**: Input nodes

## 🔮 Future Enhancements

### Potential Features
1. **More Levels**: Additional levels with new concepts
2. **Level Editor**: Allow users to create custom levels
3. **Leaderboard**: Server-side leaderboard system
4. **Tutorial System**: Interactive tutorial for new players
5. **Sound Effects**: Audio feedback for actions and simulation
6. **Mobile Support**: Touch-friendly interface for mobile devices
7. **Export/Import**: Save and share level solutions
8. **Advanced Constraints**: More complex regulatory rules

### Technical Improvements
1. **Performance**: Optimize for larger networks
2. **Accessibility**: Better keyboard navigation and screen reader support
3. **Internationalization**: Multi-language support
4. **Analytics**: Track player progress and difficulty
5. **Error Handling**: Better error messages and recovery

## 🐛 Known Issues

1. **React Flow Warnings**: Some nodeTypes recreation warnings may still appear (non-critical)
2. **Mobile Responsiveness**: Interface may need optimization for smaller screens
3. **Browser Compatibility**: Tested primarily on modern browsers

## 📚 Educational Value

This game teaches:
- **Gene Regulation**: How genes control each other
- **Network Biology**: Understanding biological networks
- **Logical Thinking**: Problem-solving through constraint satisfaction
- **Systems Thinking**: Understanding how components interact
- **Scientific Method**: Hypothesis testing through simulation

## 🤝 Contributing

When continuing development:

1. **Check the TODO list** in the codebase for pending tasks
2. **Run tests** before making changes: `npm test`
3. **Follow the existing code style** and patterns
4. **Update this README** when adding new features
5. **Test on multiple levels** to ensure changes don't break existing functionality

## 📄 License

[Add your license information here]

---

**Last Updated**: December 2024
**Version**: 1.0.0
**Status**: Fully functional with 8 complete levels