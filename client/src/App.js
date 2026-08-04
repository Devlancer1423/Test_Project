import React, { useState, useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard';
import Lobby from './components/Lobby';
import './App.css';

function App() {
  const [gameState, setGameState] = useState('lobby');
  const [playerId, setPlayerId] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [ws, setWs] = useState(null);
  const [playerCount, setPlayerCount] = useState(0);
  const [gameData, setGameData] = useState(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:5000`;
    
    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log('Connected to server');
      setWs(websocket);
    };

    websocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      handleMessage(message);
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    websocket.onclose = () => {
      console.log('Disconnected from server');
      setWs(null);
      setGameState('lobby');
    };

    return () => {
      if (websocket.readyState === WebSocket.OPEN) {
        websocket.close();
      }
    };
  }, []);

  const handleMessage = (message) => {
    switch (message.type) {
      case 'PLAYER_JOINED':
        setPlayerId(message.playerId);
        setRoomId(message.roomId);
        setPlayerCount(message.playerCount);
        setGameData(message.gameState);
        break;
      case 'GAME_START':
        setGameState('playing');
        setGameData(message.gameState);
        break;
      case 'MOVE':
      case 'ROTATE':
      case 'DROP':
      case 'SCORE_UPDATE':
      case 'GAME_OVER':
        // Handle game updates
        if (message.gameState) {
          setGameData(message.gameState);
        }
        break;
      case 'PLAYER_DISCONNECTED':
        setPlayerCount(message.playerCount);
        if (message.playerCount === 0) {
          setGameState('lobby');
        }
        break;
      default:
        break;
    }
  };

  const joinGame = useCallback(() => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'JOIN_ROOM' }));
    }
  }, [ws]);

  return (
    <div className="App">
      {gameState === 'lobby' ? (
        <Lobby onJoin={joinGame} playerCount={playerCount} />
      ) : (
        <GameBoard 
          playerId={playerId} 
          roomId={roomId} 
          ws={ws} 
          gameData={gameData}
          playerCount={playerCount}
        />
      )}
    </div>
  );
}

export default App;
