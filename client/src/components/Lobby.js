import React from 'react';
import './Lobby.css';

function Lobby({ onJoin, playerCount }) {
  return (
    <div className="lobby-container">
      <div className="lobby-card">
        <h1>🎮 Tetris Multiplayer</h1>
        <p className="description">
          Play classic Tetris against players online!
        </p>
        
        <div className="player-info">
          <p>Players waiting: <span className="player-count">{playerCount}</span></p>
          <p className="info-text">
            {playerCount === 0 
              ? 'Be the first to join!' 
              : 'Another player is waiting...'}
          </p>
        </div>

        <button className="join-button" onClick={onJoin}>
          Join Game
        </button>

        <div className="features">
          <h3>Features:</h3>
          <ul>
            <li>🕹️ Real-time multiplayer gameplay</li>
            <li>📊 Live score tracking</li>
            <li>⚡ Instant synchronization</li>
            <li>🎯 Random matchmaking</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Lobby;
