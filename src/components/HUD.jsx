import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore.js';

export default function HUD() {
  const {
    currentLevelId,
    selectedTool,
    evaluationResult,
    isRunning,
    isPaused,
    currentStep,
    showHint,
    setSelectedTool,
    runSimulation,
    resetSimulation,
    togglePause,
    toggleHint,
    getCurrentLevel,
    getRemainingBudget,
    canAddEdge
  } = useGameStore();

  const [stepInterval, setStepInterval] = useState(null);
  const currentLevel = getCurrentLevel();
  const remainingBudget = getRemainingBudget();

  // Auto-advance simulation steps with slower timing
  useEffect(() => {
    if (isRunning && !isPaused && evaluationResult?.steps) {
      const interval = setInterval(() => {
        const nextStep = currentStep + 1;
        if (nextStep < evaluationResult.steps.length) {
          useGameStore.getState().setCurrentStep(nextStep);
        } else {
          // Simulation complete
          useGameStore.getState().togglePause();
        }
      }, 1000); // Slower: 1 second per step

      setStepInterval(interval);
    } else {
      if (stepInterval) {
        clearInterval(stepInterval);
        setStepInterval(null);
      }
    }

    return () => {
      if (stepInterval) {
        clearInterval(stepInterval);
      }
    };
  }, [isRunning, isPaused, currentStep, evaluationResult]);

  const handleRun = () => {
    if (evaluationResult) {
      resetSimulation();
    } else {
      runSimulation();
    }
  };

  const handleStepForward = () => {
    if (evaluationResult?.steps && currentStep < evaluationResult.steps.length - 1) {
      useGameStore.getState().setCurrentStep(currentStep + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentStep > 0) {
      useGameStore.getState().setCurrentStep(currentStep - 1);
    }
  };

  if (!currentLevel) {
    return (
      <div className="p-4">
        <div className="text-center text-gray-500">
          Loading level...
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {/* Level Info */}
      <div className="hud-panel">
        <h2 className="text-xl font-semibold mb-2 text-gray-800">
          {currentLevel.title}
        </h2>
        {currentLevel.description && (
          <p className="text-sm text-gray-600 mb-3">
            {currentLevel.description}
          </p>
        )}
        <div className="text-sm text-gray-500">
          Level {currentLevelId.split('-')[1]} of 8
        </div>
      </div>

      {/* Budget */}
      <div className="hud-panel">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Edge Budget</h3>
        <div className="flex items-center space-x-3">
          <div className="flex-1 bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-500 h-3 rounded-full transition-all duration-300"
              style={{ 
                width: `${Math.max(0, (remainingBudget / currentLevel.edgeBudget) * 100)}%` 
              }}
            ></div>
          </div>
          <span className="text-sm font-medium text-gray-600">
            {remainingBudget}/{currentLevel.edgeBudget}
          </span>
        </div>
        {!canAddEdge() && (
          <p className="text-xs text-red-500 mt-2">
            Budget exhausted! Remove edges to add new ones.
          </p>
        )}
      </div>

      {/* Tools */}
      <div className="hud-panel">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Tools</h3>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setSelectedTool('ACTIVATE')}
            className={`tool-button activate ${selectedTool === 'ACTIVATE' ? 'active' : 'inactive'}`}
            title="Activation edge (A)"
          >
            <div className="text-center">
              <div className="text-lg">→</div>
              <div className="text-xs">Activate</div>
            </div>
          </button>
          
          <button
            onClick={() => setSelectedTool('REPRESS')}
            className={`tool-button repress ${selectedTool === 'REPRESS' ? 'active' : 'inactive'}`}
            title="Repression edge (R)"
          >
            <div className="text-center">
              <div className="text-lg">⊣</div>
              <div className="text-xs">Repress</div>
            </div>
          </button>
          
          <button
            onClick={() => setSelectedTool('ERASE')}
            className={`tool-button erase ${selectedTool === 'ERASE' ? 'active' : 'inactive'}`}
            title="Eraser (E)"
          >
            <div className="text-center">
              <div className="text-lg">🗑️</div>
              <div className="text-xs">Erase</div>
            </div>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="hud-panel">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Simulation</h3>
        
        <div className="space-y-3">
          <button
            onClick={handleRun}
            className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
              evaluationResult 
                ? 'bg-gray-500 hover:bg-gray-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {evaluationResult ? 'Reset' : 'Run Simulation'}
          </button>

          {evaluationResult && (
            <div className="space-y-2">
              <div className="flex space-x-2">
                <button
                  onClick={togglePause}
                  className="flex-1 py-2 px-3 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                >
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={handleStepBackward}
                  disabled={currentStep === 0}
                  className="flex-1 py-1 px-2 rounded text-sm bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  ← Step
                </button>
                <button
                  onClick={handleStepForward}
                  disabled={currentStep >= evaluationResult.steps.length - 1}
                  className="flex-1 py-1 px-2 rounded text-sm bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Step →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Step indicator */}
        {evaluationResult && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Step {currentStep + 1}</span>
              <span>of {evaluationResult.steps.length}</span>
            </div>
            <div className="mt-1 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${((currentStep + 1) / evaluationResult.steps.length) * 100}%` 
                }}
              ></div>
            </div>
            {isRunning && (
              <div className="mt-2 text-xs text-blue-600 font-medium">
                ⚡ Signal propagating...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {evaluationResult && (
        <div className="hud-panel">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Results</h3>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Status:</span>
              <span className={`text-sm font-medium ${
                evaluationResult.won ? 'text-green-600' : 'text-red-600'
              }`}>
                {evaluationResult.won ? '✅ Success!' : '❌ Failed'}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Converged:</span>
              <span className={`text-sm font-medium ${
                evaluationResult.converged ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {evaluationResult.converged ? 'Yes' : 'No (unstable)'}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Steps:</span>
              <span className="text-sm font-medium text-gray-800">
                {evaluationResult.steps}
              </span>
            </div>
          </div>

          {!evaluationResult.won && (
            <button
              onClick={toggleHint}
              className="w-full mt-3 py-2 px-4 rounded-lg font-medium bg-yellow-500 hover:bg-yellow-600 text-white transition-colors"
            >
              Show Hint
            </button>
          )}
        </div>
      )}

      {/* Target Status */}
      <div className="hud-panel">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Targets</h3>
        <div className="space-y-2">
          {currentLevel.targetIds.map(targetId => {
            const targetNode = currentLevel.nodes.find(n => n.id === targetId);
            const currentState = evaluationResult?.finalState?.[targetId] || targetNode?.seedState || 'OFF';
            
            return (
              <div key={targetId} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{targetNode?.label}</span>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${
                    currentState === 'ON' ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {currentState === 'ON' ? '💡 ON' : 'OFF'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="hud-panel">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Instructions</h3>
        <div className="text-sm text-gray-600 space-y-2">
          <div>• Click a node, then another to add an edge</div>
          <div>• Use eraser tool to remove edges</div>
          <div>• Green arrows = activation</div>
          <div>• Red T-bars = repression</div>
          <div>• Activate all targets to win!</div>
        </div>
      </div>
    </div>
  );
}
