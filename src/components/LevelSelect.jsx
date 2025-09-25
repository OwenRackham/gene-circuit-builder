import { useGameStore } from '../store/useGameStore.js';
import { levels } from '../levels/levels.js';

export default function LevelSelect({ onClose }) {
  const { 
    currentLevelId, 
    maxLevelReached, 
    completedLevels, 
    setCurrentLevel 
  } = useGameStore();

  const handleLevelSelect = (levelId) => {
    const levelNumber = parseInt(levelId.split('-')[1]);
    if (levelNumber <= maxLevelReached) {
      setCurrentLevel(levelId);
      onClose();
    }
  };

  const getLevelStatus = (levelId) => {
    const levelNumber = parseInt(levelId.split('-')[1]);
    
    if (levelId === currentLevelId) {
      return 'current';
    } else if (completedLevels.has(levelId)) {
      return 'completed';
    } else if (levelNumber <= maxLevelReached) {
      return 'available';
    } else {
      return 'locked';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'current':
        return '🎯';
      case 'available':
        return '🔓';
      case 'locked':
        return '🔒';
      default:
        return '❓';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'current':
        return 'Current';
      case 'available':
        return 'Available';
      case 'locked':
        return 'Locked';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Level Select</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Progress overview */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Progress</span>
            <span className="text-sm text-gray-500">
              {completedLevels.size} of {levels.length} completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-500"
              style={{ 
                width: `${(completedLevels.size / levels.length) * 100}%` 
              }}
            ></div>
          </div>
        </div>

        {/* Levels grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {levels.map((level) => {
            const status = getLevelStatus(level.id);
            const isClickable = status !== 'locked';
            
            return (
              <div
                key={level.id}
                onClick={() => isClickable && handleLevelSelect(level.id)}
                className={`level-card ${status} ${
                  isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getStatusIcon(status)}</span>
                    <h3 className="font-semibold text-gray-800">
                      Level {level.id.split('-')[1]}
                    </h3>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    status === 'completed' ? 'bg-green-100 text-green-700' :
                    status === 'current' ? 'bg-blue-100 text-blue-700' :
                    status === 'available' ? 'bg-gray-100 text-gray-700' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {getStatusText(status)}
                  </span>
                </div>
                
                <h4 className="font-medium text-gray-700 mb-1">
                  {level.title}
                </h4>
                
                {level.description && (
                  <p className="text-sm text-gray-600 mb-2">
                    {level.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Budget: {level.edgeBudget}</span>
                  <span>Max steps: {level.maxSteps || 10}</span>
                </div>
                
                {status === 'locked' && (
                  <div className="mt-2 text-xs text-gray-500">
                    Complete previous levels to unlock
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
