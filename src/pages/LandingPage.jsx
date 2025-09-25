import { useState } from 'react';
import { useGameStore } from '../store/useGameStore.js';
import { getLevelCount } from '../levels/levels.js';

export default function LandingPage({ onNicknameSubmit }) {
  const [nickname, setNickname] = useState('');
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const { maxLevelReached, getLevelProgress } = useGameStore();
  const progress = getLevelProgress();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nickname.trim().length >= 2 && nickname.trim().length <= 16) {
      onNicknameSubmit(nickname.trim());
    }
  };

  const handleContinue = () => {
    onNicknameSubmit(useGameStore.getState().nickname);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            🧬 Gene Circuit Builder
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Learn about gene regulation by building circuits to control cell fate. 
            Place activation and repression edges to switch on target genes!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Game Info */}
          <div className="hud-panel">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">How to Play</h2>
            <div className="space-y-3 text-gray-600">
              <div className="flex items-start space-x-3">
                <span className="text-green-500 font-bold">→</span>
                <span>Use <strong>Activation</strong> edges (green arrows) to turn genes ON</span>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-red-500 font-bold">⊣</span>
                <span>Use <strong>Repression</strong> edges (red T-bars) to turn genes OFF</span>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">💡</span>
                <span>Activate all <strong>target genes</strong> (lightbulbs) to win</span>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-purple-500 font-bold">⚡</span>
                <span>Work within your <strong>edge budget</strong> for each level</span>
              </div>
            </div>
          </div>

          {/* Nickname Form */}
          <div className="hud-panel">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Enter Your Name</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Enter nickname (2-16 characters)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={16}
                  minLength={2}
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Start Playing
              </button>
            </form>

            {useGameStore.getState().nickname && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-2">Continue as:</p>
                <button
                  onClick={handleContinue}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  {useGameStore.getState().nickname}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress Display */}
        {progress.completed > 0 && (
          <div className="mt-8 hud-panel">
            <h3 className="text-xl font-semibold mb-3 text-gray-800">Your Progress</h3>
            <div className="flex items-center space-x-4">
              <div className="flex-1 bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-500 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${progress.percentage}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-gray-600">
                {progress.completed}/{progress.total} levels completed
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Highest level reached: {maxLevelReached}
            </p>
          </div>
        )}

        {/* Leaderboard Toggle */}
        <div className="mt-8 text-center">
          <button
            onClick={() => setShowLeaderboard(!showLeaderboard)}
            className="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
          >
            {showLeaderboard ? 'Hide' : 'Show'} Leaderboard
          </button>
        </div>

        {/* Leaderboard */}
        {showLeaderboard && (
          <div className="mt-6 hud-panel">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">Top Players</h3>
            <div className="text-center text-gray-500 py-8">
              <p>Leaderboard coming soon!</p>
              <p className="text-sm mt-2">Scores will be saved when you complete levels.</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>An educational game about gene regulation and cell fate determination</p>
          <p className="mt-1">Built with React, React Flow, and modern web technologies</p>
        </div>
      </div>
    </div>
  );
}
