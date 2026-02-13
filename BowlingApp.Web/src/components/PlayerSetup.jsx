import { useState } from 'react';

function PlayerSetup({ onStart, loading }) {
  const [playerNames, setPlayerNames] = useState(['', '', '', '']);

  const handleNameChange = (index, value) => {
    const newNames = [...playerNames];
    newNames[index] = value;
    setPlayerNames(newNames);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validNames = playerNames.filter(name => name.trim() !== '');
    if (validNames.length > 0) {
      onStart(validNames);
    }
  };

  const validPlayerCount = playerNames.filter(name => name.trim() !== '').length;

  return (
    <div className="player-setup">
      <h2>👥 Enter Player Names</h2>
      <p style={{ marginBottom: '20px', opacity: 0.8 }}>
        Enter up to 4 player names to start the game
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="player-inputs">
          {playerNames.map((name, index) => (
            <input
              key={index}
              type="text"
              placeholder={`Player ${index + 1}`}
              value={name}
              onChange={(e) => handleNameChange(index, e.target.value)}
              maxLength={20}
            />
          ))}
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={validPlayerCount === 0 || loading}
        >
          {loading ? 'Starting...' : `Start Game (${validPlayerCount} player${validPlayerCount !== 1 ? 's' : ''})`}
        </button>
      </form>
    </div>
  );
}

export default PlayerSetup;
