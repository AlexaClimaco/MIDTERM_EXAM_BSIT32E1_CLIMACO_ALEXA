function RollInput({ player, frame, maxPins, onRoll, loading }) {
  if (!player || !frame) return null;

  const getRollLabel = () => {
    if (frame.frameNumber === 10) {
      if (frame.roll1 === null) return '1st Roll';
      if (frame.roll2 === null) return '2nd Roll';
      return '3rd Roll (Bonus)';
    }
    return frame.roll1 === null ? '1st Roll' : '2nd Roll';
  };

  return (
    <div className="roll-input-section">
      <h3>
        🎳 {player.name}'s Turn - Frame {frame.frameNumber} ({getRollLabel()})
      </h3>
      <p style={{ marginBottom: '15px', opacity: 0.7 }}>
        Click a number to record pins knocked down
      </p>
      
      <div className="pin-buttons">
        {[...Array(maxPins + 1)].map((_, pins) => (
          <button
            key={pins}
            className="pin-btn"
            onClick={() => onRoll(pins)}
            disabled={loading}
          >
            {pins}
          </button>
        ))}
      </div>

      {loading && (
        <p style={{ marginTop: '15px', opacity: 0.7 }}>Recording...</p>
      )}
    </div>
  );
}

export default RollInput;
