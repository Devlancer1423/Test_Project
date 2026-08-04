const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 5000;

// Game state management
class GameRoom {
  constructor(roomId) {
    this.roomId = roomId;
    this.players = new Map();
    this.gameState = {
      board: this.initializeBoard(),
      currentPiece: null,
      nextPiece: null,
      scores: {},
      gameActive: false,
      gameOver: false,
    };
  }

  initializeBoard() {
    return Array(20).fill(null).map(() => Array(10).fill(0));
  }

  addPlayer(playerId, ws) {
    this.players.set(playerId, {
      id: playerId,
      ws,
      score: 0,
      gameState: this.gameState,
    });
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
  }

  broadcast(message, excludePlayerId = null) {
    this.players.forEach((player, playerId) => {
      if (excludePlayerId && playerId === excludePlayerId) return;
      if (player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(JSON.stringify(message));
      }
    });
  }

  broadcastToAll(message) {
    this.players.forEach((player) => {
      if (player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(JSON.stringify(message));
      }
    });
  }

  getPlayerCount() {
    return this.players.size;
  }

  isEmpty() {
    return this.players.size === 0;
  }
}

// Store all game rooms
const gameRooms = new Map();
const playerToRoom = new Map();

// Tetris piece definitions
const TETROMINOS = {
  I: { shape: [[1,1,1,1]], color: '#00F0F0' },
  O: { shape: [[1,1], [1,1]], color: '#F0F000' },
  T: { shape: [[0,1,0], [1,1,1]], color: '#A000F0' },
  S: { shape: [[0,1,1], [1,1,0]], color: '#00F000' },
  Z: { shape: [[1,1,0], [0,1,1]], color: '#F00000' },
  J: { shape: [[1,0,0], [1,1,1]], color: '#0000F0' },
  L: { shape: [[0,0,1], [1,1,1]], color: '#F0A000' },
};

function getRandomPiece() {
  const pieces = Object.keys(TETROMINOS);
  const randomPiece = pieces[Math.floor(Math.random() * pieces.length)];
  return TETROMINOS[randomPiece];
}

// WebSocket connection handler
wss.on('connection', (ws) => {
  const playerId = uuidv4();
  let currentRoom = null;

  console.log(`Player connected: ${playerId}`);

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);

      switch (message.type) {
        case 'JOIN_ROOM': {
          // Find or create room
          let room = Array.from(gameRooms.values()).find(
            (r) => r.getPlayerCount() < 2 && !r.gameState.gameActive
          );

          if (!room) {
            const roomId = uuidv4();
            room = new GameRoom(roomId);
            gameRooms.set(roomId, room);
          }

          currentRoom = room;
          playerToRoom.set(playerId, room.roomId);
          room.addPlayer(playerId, ws);

          // Send player their ID and initial state
          ws.send(
            JSON.stringify({
              type: 'PLAYER_JOINED',
              playerId,
              roomId: room.roomId,
              playerCount: room.getPlayerCount(),
              gameState: room.gameState,
            })
          );

          // Notify other players
          room.broadcast({
            type: 'PLAYER_JOINED',
            playerId,
            playerCount: room.getPlayerCount(),
          });

          // Start game if 2 players
          if (room.getPlayerCount() === 2) {
            room.gameState.gameActive = true;
            room.gameState.currentPiece = getRandomPiece();
            room.gameState.nextPiece = getRandomPiece();
            room.broadcastToAll({
              type: 'GAME_START',
              gameState: room.gameState,
            });
          }
          break;
        }

        case 'MOVE': {
          if (!currentRoom) break;
          currentRoom.broadcast({
            type: 'MOVE',
            playerId,
            direction: message.direction,
            gameState: currentRoom.gameState,
          });
          break;
        }

        case 'ROTATE': {
          if (!currentRoom) break;
          currentRoom.broadcast({
            type: 'ROTATE',
            playerId,
            gameState: currentRoom.gameState,
          });
          break;
        }

        case 'DROP': {
          if (!currentRoom) break;
          currentRoom.broadcast({
            type: 'DROP',
            playerId,
            gameState: currentRoom.gameState,
          });
          break;
        }

        case 'UPDATE_SCORE': {
          if (!currentRoom) break;
          const player = currentRoom.players.get(playerId);
          if (player) {
            player.score += message.points;
          }
          currentRoom.broadcast({
            type: 'SCORE_UPDATE',
            playerId,
            score: player.score,
          });
          break;
        }

        case 'GAME_OVER': {
          if (!currentRoom) break;
          currentRoom.broadcast({
            type: 'GAME_OVER',
            playerId,
            score: message.score,
            gameState: currentRoom.gameState,
          });
          break;
        }
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  ws.on('close', () => {
    console.log(`Player disconnected: ${playerId}`);
    
    if (currentRoom) {
      currentRoom.broadcast({
        type: 'PLAYER_DISCONNECTED',
        playerId,
        playerCount: currentRoom.getPlayerCount() - 1,
      });
      currentRoom.removePlayer(playerId);

      if (currentRoom.isEmpty()) {
        gameRooms.delete(currentRoom.roomId);
      }
    }
    playerToRoom.delete(playerId);
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for player ${playerId}:`, error);
  });
});

// Serve static files from client build (if exists)
app.use(express.static(path.join(__dirname, '../client/build')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', activeRooms: gameRooms.size });
});

// Get game stats
app.get('/api/stats', (req, res) => {
  const stats = {
    activeRooms: gameRooms.size,
    connectedPlayers: Array.from(playerToRoom.keys()).length,
    rooms: Array.from(gameRooms.values()).map((room) => ({
      roomId: room.roomId,
      playerCount: room.getPlayerCount(),
      gameActive: room.gameState.gameActive,
    })),
  };
  res.json(stats);
});

server.listen(PORT, () => {
  console.log(`Tetris multiplayer server running on port ${PORT}`);
  console.log(`WebSocket server ready at ws://localhost:${PORT}`);
});
