import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore.js';
import GraphCanvas from '../components/GraphCanvas.jsx';
import HUD from '../components/HUD.jsx';
import LevelSummary from '../components/LevelSummary.jsx';
import Hint from '../components/Hint.jsx';
import LevelSelect from '../components/LevelSelect.jsx';

export default function GamePage({ onBackToLanding }) {
  const {
    currentLevelId,
    evaluationResult,
    showHint,
    showLevelSelect,
    highContrast,
    toggleHighContrast,
    toggleLevelSelect,
    getCurrentLevel
  } = useGameStore();

  const [showLevelSummary, setShowLevelSummary] = useState(false);
  const currentLevel = getCurrentLevel();

  // Show level summary when level is completed
  useEffect(() => {
    if (evaluationResult?.won) {
      setShowLevelSummary(true);
    }
  }, [evaluationResult]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      switch (e.key.toLowerCase()) {
        case 'a':
          useGameStore.getState().setSelectedTool('ACTIVATE');
          break;
        case 'r':
          useGameStore.getState().setSelectedTool('REPRESS');
          break;
        case 'e':
          useGameStore.getState().setSelectedTool('ERASE');
          break;
        case ' ':
          e.preventDefault();
          if (evaluationResult) {
            useGameStore.getState().resetSimulation();
          } else {
            useGameStore.getState().runSimulation();
          }
          break;
        case 'escape':
          if (showLevelSelect) {
            toggleLevelSelect();
          } else if (showLevelSummary) {
            setShowLevelSummary(false);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [evaluationResult, showLevelSelect, showLevelSummary, toggleLevelSelect]);

  if (!currentLevel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Level Not Found</h1>
          <button
            onClick={onBackToLanding}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${highContrast ? 'high-contrast' : ''}`}>
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-800">
              🧬 Gene Circuit Builder
            </h1>
            <span className="text-sm text-gray-500">
              Level {currentLevelId.split('-')[1]} of 8
            </span>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleHighContrast}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              title="Toggle high contrast mode"
            >
              {highContrast ? '🌞' : '🌙'}
            </button>
            
            <button
              onClick={toggleLevelSelect}
              className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors"
            >
              Level Select
            </button>
            
            <button
              onClick={onBackToLanding}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <div className="flex h-[calc(100vh-64px)]">
        {/* Game Canvas */}
        <div className="flex-1 relative">
          <GraphCanvas />
        </div>

        {/* HUD Sidebar */}
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
          <HUD />
        </div>
      </div>

      {/* Modals */}
      {showHint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Hint onClose={() => useGameStore.getState().toggleHint()} />
        </div>
      )}

      {showLevelSummary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <LevelSummary 
            onClose={() => setShowLevelSummary(false)}
            onNextLevel={() => {
              setShowLevelSummary(false);
              const nextLevelNumber = parseInt(currentLevelId.split('-')[1]) + 1;
              if (nextLevelNumber <= 8) {
                useGameStore.getState().setCurrentLevel(`level-${nextLevelNumber}`);
              }
            }}
          />
        </div>
      )}

      {showLevelSelect && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <LevelSelect onClose={() => toggleLevelSelect()} />
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="fixed bottom-4 left-4 bg-white bg-opacity-90 rounded-lg shadow-lg p-3 text-xs text-gray-600">
        <div className="font-semibold mb-1">Keyboard Shortcuts:</div>
        <div>A: Activate | R: Repress | E: Erase | Space: Run/Reset | Esc: Close</div>
      </div>
    </div>
  );
}
