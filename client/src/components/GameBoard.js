import React, { useState, useEffect, useCallback } from 'react';
import './GameBoard.css';

const TETROMINOS = {
  I: { shape: [[1,1,1,1]], color: '#00F0F0' },
  O: { shape: [[1,1], [1,1]], color: '#F0F000' },
  T: { shape: [[0,1,0], [1,1,1]], color: '#A000F0' },
  S: { shape: [[0,1,1], [1,1,0]], color: '#00F000' },
  Z: { shape: [[1,1,0], [0,1,1]], color: '#F00000' },
  J: { shape: [[1,0,0], [1,1,1]], color: '#0000F0' },
  L: { shape: [[0,0,1], [1,1,1]], color: '#F0A000' },
};

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const CELL_SIZE = 30;

function GameBoard({ playerId, roomId, ws, gameData, playerCount }) {
  const [board, setBoard] = useState(Array(BOARD_HEIGHT).fill().map(() => Array(BOARD_WIDTH).fill(0)));
  const [currentPiece, setCurrentPiece] = useState(null);
  const [position, setPosition] = useState({ x: 3, y: 0 });
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [lines, setLines] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameActive || !ws) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          sendMove('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          sendMove('right');
          break;
        case 'ArrowDown':
          e.preventDefault();
          sendMove('down');
          break;
        case ' ':
          e.preventDefault();
          sendRotate();
          break;
        case 'x':
          e.preventDefault();
          sendDrop();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameActive, ws]);

  const sendMove = (direction) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'MOVE', direction }));
    }
  };

  const sendRotate = () => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'ROTATE' }));
    }
  };

  const sendDrop = () => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'DROP' }));
    }
  };

  const updateScore = useCallback((points) => {
    const newScore = score + points;
    setScore(newScore);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ 
        type: 'UPDATE_SCORE', 
        points 
      }));
    }
  }, [score, ws]);

  const renderBoard = () => {
    const cells = [];
    for (let row = 0; row < BOARD_HEIGHT; row++) {
      for (let col = 0; col < BOARD_WIDTH; col++) {
        const cellValue = board[row][col];
        const isCurrentPiece = 
          currentPiece &&
          position.y <= row &&
          row < position.y + currentPiece.shape.length &&
          position.x <= col &&
          col < position.x + currentPiece.shape[0].length &&
          currentPiece.shape[row - position.y][col - position.x];

        cells.push(
          <div
            key={`${row}-${col}`}
            className="cell"
            style={{
              backgroundColor: isCurrentPiece 
                ? currentPiece.color 
                : cellValue ? '#ccc' : '#1a1a2e',
              borderColor: isCurrentPiece ? currentPiece.color : '#333',
            }}
          />
        );
      }
    }
    return cells;
  };

  return (
    <div className="game-container">
      <div className="game-header">
        <h2>🎮 Tetris Multiplayer</h2>
        <div className="player-info">
          <span>Room: {roomId?.slice(0, 8)}</span>
          <span>Players: {playerCount}</span>
        </div>
      </div>

      <div className="game-content">
        <div className="game-board-wrapper">
          <div 
            className="game-board"
            style={{
              width: BOARD_WIDTH * CELL_SIZE,
              height: BOARD_HEIGHT * CELL_SIZE,
            }}
          >
            {renderBoard()}
          </div>
        </div>

        <div className="game-sidebar">
          <div className="score-panel">
            <h3>Score</h3>
            <div className="score-value">{score}</div>
          </div>

          <div className="lines-panel">
            <h3>Lines</h3>
            <div className="lines-value">{lines}</div>
          </div>

          <div className="controls">
            <h4>Controls:</h4>
            <p>← → Move</p>
            <p>↓ Drop</p>
            <p>Space Rotate</p>
            <p>X Hard Drop</p>
          </div>

          {!gameActive && (
            <div className="game-over-message">
              <h3>Game Over!</h3>
              <p>Final Score: {score}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GameBoard;
