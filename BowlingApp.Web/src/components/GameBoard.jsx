function GameBoard({ game, currentPlayerId, currentFrameNumber }) {
  const formatRoll = (roll, isStrike, isSpare, rollNumber, frame) => {
    if (roll === null || roll === undefined) return '';
    
    // First roll strike (not in 10th frame, or first roll of 10th)
    if (rollNumber === 1 && roll === 10) return 'X';
    
    // 10th frame special handling
    if (frame.frameNumber === 10) {
      if (rollNumber === 2) {
        // Second roll after strike in 10th
        if (frame.isStrike && roll === 10) return 'X';
        // Spare on second roll
        if (!frame.isStrike && frame.roll1 + roll === 10) return '/';
      }
      if (rollNumber === 3) {
        // Third roll strike
        if (roll === 10) return 'X';
        // Third roll spare (after second roll wasn't strike)
        if (frame.roll2 !== 10 && frame.roll2 + roll === 10) return '/';
      }
    }
    
    // Regular spare
    if (rollNumber === 2 && isSpare) return '/';
    
    // Gutter ball
    if (roll === 0) return '-';
    
    return roll.toString();
  };

  return (
    <div className="game-board">
      <table className="scoreboard">
        <thead>
          <tr>
            <th>Player</th>
            {[...Array(10)].map((_, i) => (
              <th key={i}>Frame {i + 1}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {game.players.map((player) => (
            <tr 
              key={player.id} 
              className={`player-row ${player.id === currentPlayerId ? 'active' : ''}`}
            >
              <td className="player-name">{player.name}</td>
              
              {player.frames.map((frame) => {
                const isCurrentFrame = 
                  player.id === currentPlayerId && 
                  frame.frameNumber === currentFrameNumber;
                
                return (
                  <td 
                    key={frame.id} 
                    className={`frame-cell ${isCurrentFrame ? 'current' : ''}`}
                  >
                    <div className="frame-rolls">
                      <span className={`roll ${frame.isStrike && frame.frameNumber < 10 ? 'strike' : ''}`}>
                        {formatRoll(frame.roll1, frame.isStrike, frame.isSpare, 1, frame)}
                      </span>
                      <span className={`roll ${frame.isSpare ? 'spare' : ''}`}>
                        {formatRoll(frame.roll2, frame.isStrike, frame.isSpare, 2, frame)}
                      </span>
                      {frame.frameNumber === 10 && (
                        <span className="roll">
                          {formatRoll(frame.roll3, frame.isStrike, frame.isSpare, 3, frame)}
                        </span>
                      )}
                    </div>
                    <div className="frame-score">
                      {frame.score !== null ? frame.score : ''}
                    </div>
                  </td>
                );
              })}
              
              <td className="total-score">{player.totalScore}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default GameBoard;
