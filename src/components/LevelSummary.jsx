import { useGameStore } from '../store/useGameStore.js';
import { getLevelCount } from '../levels/levels.js';

export default function LevelSummary({ onClose, onNextLevel }) {
  const { currentLevelId, evaluationResult, maxLevelReached } = useGameStore();
  const currentLevelNumber = parseInt(currentLevelId.split('-')[1]);
  const isLastLevel = currentLevelNumber >= getLevelCount();

  const getLevelExplanation = (levelId) => {
    const explanations = {
      'level-1': 'Simple activation shows how one gene can turn on another through a direct connection.',
      'level-2': 'Avoiding repressors teaches that repression dominates - you must find alternative paths.',
      'level-3': 'Cross-talk demonstrates how off-path genes can interfere with your target through repression.',
      'level-4': 'Feedback loops can create stable circuits, but require careful balancing to avoid instability.',
      'level-5': 'Decoy paths show how seemingly correct wiring can actually power unwanted repressors.',
      'level-6': 'Multiple inputs require combinatorial control - both inputs must contribute to the output.',
      'level-7': 'Unknown states represent genes whose initial state is uncertain, adding complexity to the network.',
      'level-8': 'Multiple outputs require coordinating multiple pathways to achieve the desired cell fate.'
    };
    return explanations[levelId] || 'Well done! You\'ve mastered this level.';
  };

  const getNextLevelTitle = () => {
    if (isLastLevel) return 'Congratulations!';
    return `Level ${currentLevelNumber + 1} Unlocked!`;
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
      <div className="p-6">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {evaluationResult?.won ? 'Level Complete!' : 'Level Failed'}
          </h2>
          <p className="text-gray-600">
            {evaluationResult?.won ? getNextLevelTitle() : 'Try again to master this level.'}
          </p>
        </div>

        {/* Results */}
        {evaluationResult && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Results</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${
                  evaluationResult.won ? 'text-green-600' : 'text-red-600'
                }`}>
                  {evaluationResult.won ? 'Success' : 'Failed'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Steps to convergence:</span>
                <span className="font-medium text-gray-800">
                  {evaluationResult.steps}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Network stability:</span>
                <span className={`font-medium ${
                  evaluationResult.converged ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {evaluationResult.converged ? 'Stable' : 'Unstable'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Explanation */}
        {evaluationResult?.won && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">What You Learned</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {getLevelExplanation(currentLevelId)}
            </p>
          </div>
        )}

        {/* Progress */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Progress</h3>
          <div className="flex items-center space-x-3">
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(100, (currentLevelNumber / getLevelCount()) * 100)}%` 
                }}
              ></div>
            </div>
            <span className="text-sm font-medium text-gray-600">
              {currentLevelNumber}/{getLevelCount()}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Highest level reached: {maxLevelReached}
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {evaluationResult?.won && !isLastLevel && (
            <button
              onClick={onNextLevel}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
            >
              Continue to Level {currentLevelNumber + 1}
            </button>
          )}
          
          {evaluationResult?.won && isLastLevel && (
            <div className="text-center py-4">
              <div className="text-2xl mb-2">🏆</div>
              <p className="text-lg font-semibold text-gray-800 mb-2">
                You've completed all levels!
              </p>
              <p className="text-sm text-gray-600">
                You now understand the complexity of gene regulation networks.
              </p>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {evaluationResult?.won ? 'Back to Game' : 'Try Again'}
          </button>
        </div>
      </div>
    </div>
  );
}
