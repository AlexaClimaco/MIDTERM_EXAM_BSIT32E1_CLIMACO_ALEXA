function GameComplete({ game, onNewGame }) {
  // Find the winner(s)
  const maxScore = Math.max(...game.players.map(p => p.totalScore));
  const winners = game.players.filter(p => p.totalScore === maxScore);

  return (
    <div className="game-complete">
      <h2>🏆 Game Complete!</h2>
      
      {winners.length === 1 ? (
        <>
          <p className="winner">Winner: {winners[0].name}</p>
          <p className="final-score">{winners[0].totalScore}</p>
        </>
      ) : (
        <>
          <p className="winner">It's a tie!</p>
          <p>{winners.map(w => w.name).join(' & ')}</p>
          <p className="final-score">{maxScore}</p>
        </>
      )}

      <div style={{ marginTop: '30px' }}>
        <h3>Final Scores</h3>
        <ul style={{ listStyle: 'none', marginTop: '15px' }}>
          {game.players
            .sort((a, b) => b.totalScore - a.totalScore)
            .map((player, index) => (
              <li key={player.id} style={{ 
                padding: '10px',
                background: index === 0 ? 'rgba(234, 179, 8, 0.2)' : 'transparent',
                borderRadius: '8px',
                marginBottom: '5px'
              }}>
                {index + 1}. {player.name}: <strong>{player.totalScore}</strong>
              </li>
            ))}
        </ul>
      </div>

      <button 
        className="btn btn-primary" 
        onClick={onNewGame}
        style={{ marginTop: '20px' }}
      >
        Play Again
      </button>
    </div>
  );
}

export default GameComplete;
