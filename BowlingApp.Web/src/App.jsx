import { useState } from 'react';
import PlayerSetup from './components/PlayerSetup';
import GameBoard from './components/GameBoard';
import RollInput from './components/RollInput';
import GameComplete from './components/GameComplete';
import { createGame, rollBall } from './api/gameService';

const APP_MODE = import.meta.env.VITE_APP_MODE || 'MOCK';

function App() {
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStartGame = async (playerNames) => {
    setLoading(true);
    setError(null);
    try {
      const newGame = await createGame(playerNames);
      setGame(newGame);
    } catch (err) {
      setError(err.message || 'Failed to create game');
    } finally {
      setLoading(false);
    }
  };

  const handleRoll = async (pins) => {
    if (!game) return;
    
    const currentPlayer = game.players[game.currentPlayerIndex];
    
    setLoading(true);
    setError(null);
    try {
      const updatedGame = await rollBall(game.id, currentPlayer.id, pins);
      setGame(updatedGame);
    } catch (err) {
      setError(err.message || 'Failed to record roll');
    } finally {
      setLoading(false);
    }
  };

  const handleNewGame = () => {
    setGame(null);
    setError(null);
  };

  const getCurrentPlayer = () => {
    if (!game || game.isComplete) return null;
    return game.players[game.currentPlayerIndex];
  };

  const getCurrentFrame = () => {
    const player = getCurrentPlayer();
    if (!player) return null;
    return player.frames.find(f => !f.isComplete);
  };

  const getMaxPins = () => {
    const frame = getCurrentFrame();
    if (!frame) return 10;
    
    // 10th frame special handling
    if (frame.frameNumber === 10) {
      if (frame.roll1 === null) return 10;
      if (frame.roll2 === null) {
        // After a strike, can knock down 10 again
        if (frame.isStrike) return 10;
        return 10 - frame.roll1;
      }
      // Third roll after strike or spare
      return 10;
    }
    
    // Regular frame
    if (frame.roll1 === null) return 10;
    return 10 - frame.roll1;
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎳 Bowling Scorer</h1>
        <span className={`mode-badge ${APP_MODE.toLowerCase()}`}>
          {APP_MODE} Mode
        </span>
      </header>

      {error && (
        <div style={{ 
          background: 'rgba(239, 68, 68, 0.2)', 
          padding: '15px', 
          borderRadius: '8px',
          marginBottom: '20px',
          color: '#ef4444'
        }}>
          {error}
        </div>
      )}

      {!game ? (
        <PlayerSetup onStart={handleStartGame} loading={loading} />
      ) : (
        <>
          <GameBoard 
            game={game} 
            currentPlayerId={getCurrentPlayer()?.id}
            currentFrameNumber={getCurrentFrame()?.frameNumber}
          />

          {game.isComplete ? (
            <GameComplete game={game} onNewGame={handleNewGame} />
          ) : (
            <RollInput 
              player={getCurrentPlayer()}
              frame={getCurrentFrame()}
              maxPins={getMaxPins()}
              onRoll={handleRoll}
              loading={loading}
            />
          )}

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button className="btn btn-secondary" onClick={handleNewGame}>
              Start New Game
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
