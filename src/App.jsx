import { useState, useEffect } from 'react';
import { useGameStore } from './store/useGameStore.js';
import LandingPage from './pages/LandingPage.jsx';
import GamePage from './pages/GamePage.jsx';
import './styles/index.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const { nickname, setNickname } = useGameStore();

  useEffect(() => {
    // If no nickname is set, show landing page
    if (!nickname) {
      setCurrentPage('landing');
    } else {
      setCurrentPage('game');
    }
  }, [nickname]);

  const handleNicknameSubmit = (newNickname) => {
    setNickname(newNickname);
    setCurrentPage('game');
  };

  const handleBackToLanding = () => {
    setCurrentPage('landing');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage === 'landing' ? (
        <LandingPage onNicknameSubmit={handleNicknameSubmit} />
      ) : (
        <GamePage onBackToLanding={handleBackToLanding} />
      )}
    </div>
  );
}

export default App;
