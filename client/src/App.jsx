import { useState, useEffect } from 'react';
import { socket } from './socket';
import Lobby from './components/Lobby';
import GameRoom from './components/GameRoom';
import './styles/index.css';

function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [inRoom, setInRoom] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState([]);
  const [gameState, setGameState] = useState(null);

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
    }

    function onDisconnect() {
      setIsConnected(false);
      setInRoom(false);
    }

    function onPlayerList(list) {
      setPlayers(list);
    }

    function onGameState(state) {
      setGameState(state);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('player_list', onPlayerList);
    socket.on('game_state', onGameState);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('player_list', onPlayerList);
      socket.off('game_state', onGameState);
    };
  }, []);

  const joinRoom = (room, name) => {
    socket.connect();
    socket.emit('join_room', { roomId: room, playerName: name });
    setRoomId(room);
    setPlayerName(name);
    setInRoom(true);
  };

  const startGame = () => {
    socket.emit('start_game', { roomId });
  };

  if (!inRoom) {
    return <Lobby onJoin={joinRoom} />;
  }

  return (
    <div className="app-container">
      <GameRoom
        socket={socket}
        roomId={roomId}
        playerName={playerName}
        players={players}
        gameState={gameState}
        onStart={startGame}
      />
    </div>
  );
}

export default App;
