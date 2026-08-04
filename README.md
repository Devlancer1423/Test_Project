# Tetris Multiplayer - Online Game

A real-time multiplayer Tetris game built with Node.js, Express, React, and WebSocket technology.

## 🎮 Features

- **Real-time Multiplayer**: Play against other players in real-time
- **Automatic Matchmaking**: Get paired with another player automatically
- **Live Score Tracking**: See scores update in real-time
- **Classic Tetris Gameplay**: All 7 Tetromino pieces with rotation and collision detection
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Technology Stack

### Backend
- **Node.js & Express**: REST API and server infrastructure
- **WebSocket (ws)**: Real-time bidirectional communication
- **UUID**: Unique identification for players and rooms

### Frontend
- **React 18**: UI framework
- **CSS3**: Responsive styling with gradients and animations

## 📋 Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- A modern web browser

## 🚀 Installation & Setup

### 1. Backend Setup

```bash
cd server
npm install
npm start
```

Server will run on `http://localhost:5000`

### 2. Frontend Setup

In a new terminal:

```bash
cd client
npm install
npm start
```

Frontend will open at `http://localhost:3000`

## 🎮 How to Play

1. **Start**: Click "Join Game" in the lobby
2. **Wait**: Wait for another player to join (or create two browser windows to test)
3. **Play**:
   - **← →**: Move left/right
   - **↓**: Drop piece faster
   - **Space**: Rotate piece
   - **X**: Hard drop piece
4. **Score**: Earn points by clearing lines
5. **Win**: The player with the highest score when game ends wins

## 🏗️ Project Structure

```
Tetris/
├── server/
│   ├── server.js          # Main WebSocket & Express server
│   └── package.json       # Server dependencies
├── client/
│   ├── public/
│   │   └── index.html     # HTML entry point
│   ├── src/
│   │   ├── components/
│   │   │   ├── Lobby.js   # Lobby screen component
│   │   │   ├── Lobby.css
│   │   │   ├── GameBoard.js  # Main game component
│   │   │   └── GameBoard.css
│   │   ├── App.js         # Main React component
│   │   ├── App.css
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   └── package.json       # Frontend dependencies
├── .github/
│   └── copilot-instructions.md
└── README.md
```

## 📡 WebSocket Events

### Client → Server
- `JOIN_ROOM`: Join a game room
- `MOVE`: Move the current piece (left/right)
- `ROTATE`: Rotate the current piece
- `DROP`: Drop the piece
- `UPDATE_SCORE`: Update player score
- `GAME_OVER`: Signal game end

### Server → Client
- `PLAYER_JOINED`: Player joined the room
- `GAME_START`: Game started with 2 players
- `MOVE`: Piece moved
- `ROTATE`: Piece rotated
- `DROP`: Piece dropped
- `SCORE_UPDATE`: Score updated
- `GAME_OVER`: Game ended
- `PLAYER_DISCONNECTED`: Player left

## 🔧 Configuration

### Server Port
Default: `5000`

Environment variable:
```bash
PORT=5000 npm start
```

### Board Dimensions
- Width: 10 blocks
- Height: 20 blocks
- Cell size: 30px

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Ensure backend server is running on port 5000
- Check firewall settings
- Try accessing `http://localhost:5000/api/health`

### UI Not Loading
- Clear browser cache
- Check that React dev server is running on port 3000
- Check browser console for errors

### Game Not Syncing
- Ensure both players are in the same room
- Check network connection
- Verify WebSocket connection in browser DevTools

## 🎯 Future Enhancements

- [ ] Player profiles and statistics
- [ ] Leaderboard system
- [ ] Different game modes (team play, survival, etc.)
- [ ] Sound effects and music
- [ ] Power-ups and special effects
- [ ] Chat functionality
- [ ] Mobile app version
- [ ] Database persistence

## 📝 License

MIT License - Feel free to use this project for personal or educational purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**Enjoy playing Tetris online!** 🎮✨
