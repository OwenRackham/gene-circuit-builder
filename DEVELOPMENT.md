# Development Guide

## Quick Start for Continuing Development

### Current Status
- ✅ **8 Complete Levels**: All levels are functional and solvable
- ✅ **Core Game Mechanics**: Propagation, constraints, visual feedback
- ✅ **AI Hint System**: One-time use with pre-calculated solutions
- ✅ **Visual Feedback**: Real-time input source count display
- ✅ **All Major Bugs Fixed**: Game is stable and playable

### Key Files to Know

#### Core Game Logic
- `src/engine/propagate.js` - The heart of the game, handles gene regulation simulation
- `src/levels/levels.js` - All level definitions and AI solutions
- `src/store/useGameStore.js` - Game state management with Zustand

#### UI Components
- `src/components/GraphCanvas.jsx` - Main game canvas with React Flow
- `src/components/nodeTypes.jsx` - Custom node component with visual indicators
- `src/components/HUD.jsx` - Game controls and simulation interface

### Common Development Tasks

#### Adding a New Level
1. Add level definition to `src/levels/levels.js`
2. Include `aiSolution` array with pre-calculated edges
3. Test the level thoroughly
4. Update README.md with level description

#### Modifying Game Mechanics
1. Update `src/engine/propagate.js` for core logic changes
2. Update `src/components/GraphCanvas.jsx` for UI changes
3. Run tests: `npm test`
4. Test on multiple levels

#### Adding Visual Features
1. Update `src/components/nodeTypes.jsx` for node changes
2. Update `src/styles/index.css` for new animations
3. Update `src/components/GraphCanvas.jsx` for canvas changes

### Testing Checklist
Before making changes, always test:
- [ ] All 8 levels still work
- [ ] AI hints still work
- [ ] Constraints are enforced
- [ ] Visual feedback works
- [ ] Simulation runs correctly
- [ ] No console errors

### Common Issues & Solutions

#### React Flow Warnings
- Use `useRef` for stable object references
- Move components outside render functions
- Use `React.memo` for custom components

#### Propagation Issues
- Check `inputIds` are passed correctly
- Verify `requiresMultipleInputs` property is set
- Test with different edge combinations

#### Visual Feedback Problems
- Ensure `inputSourceCount` is passed to node data
- Check CSS animations are defined
- Verify React Flow handles are present

### Development Workflow
1. Make changes
2. Run `npm run build` to check for errors
3. Run `npm test` to ensure tests pass
4. Test manually in browser
5. Update documentation if needed

### Performance Considerations
- The game is optimized for small networks (8 levels)
- For larger networks, consider optimizing the propagation engine
- React Flow performance is good for current use case
- localStorage persistence is efficient

### Browser Support
- Tested on Chrome, Firefox, Safari
- Uses modern JavaScript features
- React Flow requires modern browser
- Tailwind CSS has good browser support

---

**Remember**: The game is fully functional. Focus on new features or improvements rather than fixing non-critical issues.
