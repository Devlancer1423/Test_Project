# Multiplayer Online Tetris - Development Guide

## Project Overview
A real-time multiplayer Tetris game with:
- Node.js/Express backend with WebSocket support
- React frontend for game UI
- Real-time multiplayer gameplay
- Player matchmaking and game state synchronization

## Setup Instructions

### Backend Setup
1. Navigate to server directory: `cd server`
2. Install dependencies: `npm install`
3. Start server: `npm start` (runs on port 5000)

### Frontend Setup
1. Navigate to client directory: `cd client`
2. Install dependencies: `npm install`
3. Start frontend: `npm start` (runs on port 3000)

### WebSocket Communication
- Server listens for WebSocket connections on ws://localhost:5000
- Client connects and sends/receives game events
- Events: move, rotate, drop, gameState, playerJoined, gameOver

## Project Structure
```
Tetris/
├── server/          # Express backend with WebSocket
├── client/          # React frontend
└── .github/         # Configuration files
```

## Technology Stack
- Backend: Node.js, Express, ws (WebSocket)
- Frontend: React, TypeScript
- Communication: WebSocket (real-time multiplayer)

## Development Workflow
1. Start backend server
2. Start frontend development server
3. Open browser at http://localhost:3000
4. Connect to multiplayer game

## Key Features
- Real-time game synchronization between players
- Player matchmaking/lobby system
- Game physics and collision detection
- Score tracking
- Multiple game modes (1v1, etc.)
