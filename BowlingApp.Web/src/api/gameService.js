import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const APP_MODE = import.meta.env.VITE_APP_MODE || 'MOCK';

// ============================================================
// MOCK DATA - Used when VITE_APP_MODE=MOCK
// ============================================================
let mockGameId = 1;
let mockGames = {};

function createMockGame(playerNames) {
  const game = {
    id: mockGameId++,
    createdAt: new Date().toISOString(),
    currentPlayerIndex: 0,
    isComplete: false,
    players: playerNames.map((name, index) => ({
      id: index + 1,
      name,
      totalScore: 0,
      currentFrameIndex: 0,
      frames: Array.from({ length: 10 }, (_, i) => ({
        id: index * 10 + i + 1,
        frameNumber: i + 1,
        roll1: null,
        roll2: null,
        roll3: null,
        score: null,
        isStrike: false,
        isSpare: false,
        isComplete: false
      }))
    }))
  };
  mockGames[game.id] = game;
  return game;
}

function processMockRoll(game, playerId, pins) {
  const player = game.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  const currentFrame = player.frames.find(f => !f.isComplete);
  if (!currentFrame) throw new Error('No active frame');

  const frameNum = currentFrame.frameNumber;

  if (frameNum === 10) {
    // 10th frame logic
    if (currentFrame.roll1 === null) {
      currentFrame.roll1 = pins;
      if (pins === 10) currentFrame.isStrike = true;
    } else if (currentFrame.roll2 === null) {
      currentFrame.roll2 = pins;
      if (!currentFrame.isStrike && currentFrame.roll1 + pins === 10) {
        currentFrame.isSpare = true;
      }
      if (!currentFrame.isStrike && !currentFrame.isSpare) {
        currentFrame.isComplete = true;
      }
    } else {
      currentFrame.roll3 = pins;
      currentFrame.isComplete = true;
    }
  } else {
    // Regular frame logic
    if (currentFrame.roll1 === null) {
      currentFrame.roll1 = pins;
      if (pins === 10) {
        currentFrame.isStrike = true;
        currentFrame.isComplete = true;
      }
    } else {
      currentFrame.roll2 = pins;
      if (currentFrame.roll1 + pins === 10) {
        currentFrame.isSpare = true;
      }
      currentFrame.isComplete = true;
    }
  }

  // Calculate scores
  calculateMockScores(player);

  // Advance to next player if frame complete
  if (currentFrame.isComplete) {
    player.currentFrameIndex++;
    game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
    
    // Check if game is complete
    game.isComplete = game.players.every(p => 
      p.frames.every(f => f.isComplete)
    );
  }

  return game;
}

function calculateMockScores(player) {
  const frames = player.frames;
  let runningTotal = 0;

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    if (frame.roll1 === null) {
      frame.score = null;
      continue;
    }

    if (frame.frameNumber === 10) {
      if (frame.isComplete) {
        const frameScore = (frame.roll1 || 0) + (frame.roll2 || 0) + (frame.roll3 || 0);
        runningTotal += frameScore;
        frame.score = runningTotal;
      }
    } else if (frame.isStrike) {
      const bonus = getNextTwoRolls(frames, i);
      if (bonus !== null) {
        runningTotal += 10 + bonus;
        frame.score = runningTotal;
      } else {
        frame.score = null;
      }
    } else if (frame.isSpare) {
      const bonus = getNextRoll(frames, i);
      if (bonus !== null) {
        runningTotal += 10 + bonus;
        frame.score = runningTotal;
      } else {
        frame.score = null;
      }
    } else if (frame.isComplete) {
      runningTotal += (frame.roll1 || 0) + (frame.roll2 || 0);
      frame.score = runningTotal;
    }
  }

  player.totalScore = frames.filter(f => f.score !== null).pop()?.score || 0;
}

function getNextRoll(frames, index) {
  if (index + 1 < frames.length && frames[index + 1].roll1 !== null) {
    return frames[index + 1].roll1;
  }
  return null;
}

function getNextTwoRolls(frames, index) {
  if (index + 1 >= frames.length) return null;
  const next = frames[index + 1];
  if (next.roll1 === null) return null;

  if (next.frameNumber === 10) {
    if (next.roll2 === null) return null;
    return next.roll1 + next.roll2;
  }

  if (next.isStrike) {
    if (index + 2 < frames.length && frames[index + 2].roll1 !== null) {
      return 10 + frames[index + 2].roll1;
    }
    return null;
  }

  if (next.roll2 === null) return null;
  return next.roll1 + next.roll2;
}

// ============================================================
// API FUNCTIONS - Students need to implement LIVE mode
// ============================================================

/**
 * Create a new game with the given player names
 * @param {string[]} playerNames - Array of player names (1-4 players)
 * @returns {Promise<Object>} The created game object
 */
export async function createGame(playerNames) {
  if (APP_MODE === 'MOCK') {
    // Mock implementation
    return new Promise(resolve => {
      setTimeout(() => resolve(createMockGame(playerNames)), 300);
    });
  }

  // TODO: Implement LIVE mode
  // Make a POST request to /api/game with { playerNames } in the body
  // Return the response data
  
  const response = await axios.post(`${API_URL}/game`, {
    playerNames
  });
  return response.data;
}

/**
 * Get a game by ID
 * @param {number} gameId - The game ID
 * @returns {Promise<Object>} The game object with players and frames
 */
export async function getGame(gameId) {
  if (APP_MODE === 'MOCK') {
    // Mock implementation
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const game = mockGames[gameId];
        if (game) resolve(game);
        else reject(new Error('Game not found'));
      }, 100);
    });
  }

  // TODO: Implement LIVE mode
  // Make a GET request to /api/game/{gameId}
  // Return the response data
  
  const response = await axios.get(`${API_URL}/game/${gameId}`);
  return response.data;
}

/**
 * Record a ball roll
 * @param {number} gameId - The game ID
 * @param {number} playerId - The player ID
 * @param {number} pins - Number of pins knocked down (0-10)
 * @returns {Promise<Object>} The updated game object
 */
export async function rollBall(gameId, playerId, pins) {
  if (APP_MODE === 'MOCK') {
    // Mock implementation
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const game = mockGames[gameId];
          if (!game) throw new Error('Game not found');
          resolve(processMockRoll(game, playerId, pins));
        } catch (err) {
          reject(err);
        }
      }, 200);
    });
  }

  // TODO: Implement LIVE mode
  // Make a POST request to /api/game/{gameId}/roll with { playerId, pins } in the body
  // Return the response data
  
  const response = await axios.post(`${API_URL}/game/${gameId}/roll`, {
    playerId,
    pins
  });
  return response.data;
}
