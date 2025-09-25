import { useGameStore } from '../store/useGameStore.js';

export default function Hint({ onClose }) {
  const { currentLevelId } = useGameStore();

  const getHint = (levelId) => {
    const hints = {
      'level-1': {
        title: 'Simple Activation',
        hint: 'Click the Input node, then click the Target node to create an activation edge (green arrow).',
        tip: 'Activation edges turn genes ON when the source gene is active.'
      },
      'level-2': {
        title: 'Avoid the Repressor',
        hint: 'The repressor is already being activated by the input. You need to find a path that goes around it.',
        tip: 'Try connecting the input to Gene A, then Gene A to the target. This avoids the repressor entirely.'
      },
      'level-3': {
        title: 'Cross-talk',
        hint: 'Path B is repressing the target. You need to either silence Path B or find an alternative route.',
        tip: 'Connect the input to Path A, then Path A to the target. This bypasses the repressive Path B.'
      },
      'level-4': {
        title: 'Feedback Loop',
        hint: 'The feedback loop from Gene B to Gene A can create stability. Use it to your advantage.',
        tip: 'Connect input → Gene A → Gene B → target. The feedback helps maintain Gene A in an active state.'
      },
      'level-5': {
        title: 'Decoy Path',
        hint: 'The decoy path seems helpful but actually powers the repressor. Avoid it completely.',
        tip: 'Don\'t connect to the decoy! Find a direct path from input to target that bypasses both decoy and repressor.'
      },
      'level-6': {
        title: 'Multiple Inputs',
        hint: 'Both inputs need to contribute to activate the target. Think about combinatorial control.',
        tip: 'Connect Input A to Gene A, Input B to Gene B, then both Gene A and Gene B to the target.'
      },
      'level-7': {
        title: 'Unknown Seeds',
        hint: 'Unknown genes start OFF but can be activated. The fixed repression between them is key.',
        tip: 'Activate Gene A first, which will repress Gene B. Then use Gene A to activate the target.'
      },
      'level-8': {
        title: 'Multiple Outputs',
        hint: 'You need to activate both targets. Plan your network to reach both outputs.',
        tip: 'Connect input to both Gene A and Gene B, then Gene A to Target 1 and Gene B to Target 2.'
      }
    };
    return hints[levelId] || {
      title: 'General Hint',
      hint: 'Think about the flow of information from inputs to outputs.',
      tip: 'Remember: activation turns genes ON, repression turns genes OFF.'
    };
  };

  const hintData = getHint(currentLevelId);

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">💡 Hint</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Level title */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-700">
            {hintData.title}
          </h3>
        </div>

        {/* Hint content */}
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">Strategy</h4>
            <p className="text-blue-700 text-sm leading-relaxed">
              {hintData.hint}
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2">Solution</h4>
            <p className="text-green-700 text-sm leading-relaxed">
              {hintData.tip}
            </p>
          </div>
        </div>

        {/* General tips */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-2">General Tips</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Green arrows (→) activate genes</li>
            <li>• Red T-bars (⊣) repress genes</li>
            <li>• Repression dominates over activation</li>
            <li>• Work within your edge budget</li>
            <li>• Watch for feedback loops and cross-talk</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
