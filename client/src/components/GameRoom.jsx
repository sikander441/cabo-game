
import { useState, useEffect } from 'react';
import Hand from './Hand';
import Table from './Table';
import CardRevealModal from './CardRevealModal';
import '../styles/game.css';

function GameRoom({ socket, roomId, playerName, players, gameState, onStart }) {

    // UI State
    const [revealModal, setRevealModal] = useState(null); // { card, title }
    const [interactionMode, setInteractionMode] = useState('NORMAL'); // 'NORMAL', 'SELECT_TO_SWAP_DISCARD'

    // Memory Phase Logic
    const [memorizePhase, setMemorizePhase] = useState(false);
    const [hasMemorized, setHasMemorized] = useState(false);

    useEffect(() => {
        if (gameState && gameState.state === 'PLAYING' && !hasMemorized) {
            setMemorizePhase(true);
            setHasMemorized(true);
            const timer = setTimeout(() => {
                setMemorizePhase(false);
            }, 10000); // 10 seconds to memorize
            return () => clearTimeout(timer);
        }
    }, [gameState, hasMemorized]);

    useEffect(() => {
        // Reset interaction mode on turn change or state update
        setInteractionMode('NORMAL');
    }, [gameState.turnPlayerId]);

    // Handle action results like Peeking
    useEffect(() => {
        function onActionResult(result) {
            if (result.type === 'PEEK') {
                setRevealModal({
                    card: result.card,
                    title: "You Peeked at a Card"
                });
            }
        }
        socket.on('action_result', onActionResult);
        return () => socket.off('action_result', onActionResult);
    }, [socket]);

    const onRevealClose = () => {
        setRevealModal(null);
    };

    if (!gameState || gameState.state === 'LOBBY') {
        return (
            <div className="lobby-wait">
                <h2>Room: {roomId}</h2>
                <h3>Players ({players.length}/4)</h3>
                <ul>
                    {players.map(p => <li key={p.id}>{p.name}</li>)}
                </ul>
                <div className="controls">
                    <button onClick={onStart} disabled={players.length < 2} className="btn-start">
                        Start Game
                    </button>
                    <p>Share code: <strong>{roomId}</strong></p>
                </div>
            </div>
        );
    }

    const myId = socket.id;
    const isMyTurn = gameState.turnPlayerId === myId;

    const myIndex = gameState.players.findIndex(p => p.id === myId);
    const orderedPlayers = [
        ...gameState.players.slice(myIndex),
        ...gameState.players.slice(0, myIndex)
    ]; // Me is index 0.

    // Actions
    const handleDrawDeck = () => {
        if (!isMyTurn || interactionMode !== 'NORMAL') return;
        socket.emit('draw_deck', { roomId });
    };

    const handleDrawDiscard = () => {
        if (!isMyTurn) return;

        // Enter selection mode instead of prompt
        setInteractionMode('SELECT_TO_SWAP_DISCARD');
    };

    const handleCardClick = (targetPlayerId, cardIndex) => {
        if (!isMyTurn) return;

        // 1. Handling Discard Swap Selection
        if (interactionMode === 'SELECT_TO_SWAP_DISCARD') {
            if (targetPlayerId === myId) {
                socket.emit('draw_discard', { roomId, replaceIndex: cardIndex });
                setInteractionMode('NORMAL');
            } else {
                alert("You can only swap with your own cards!");
            }
            return;
        }

        // 2. Handling Drawn Card Swap (Deck)
        if (gameState.drawnCard && gameState.drawnCard !== 'HIDDEN' && interactionMode === 'NORMAL') {
            if (targetPlayerId === myId) {
                socket.emit('action_keep_drawn', { roomId, replaceIndex: cardIndex });
            }
            return;
        }

    };

    const handleDiscardDrawn = () => {
        socket.emit('action_discard_drawn', { roomId });
    };

    const handleCallCabo = () => {
        if (confirm("Call Cabo? Your turn will end.")) {
            socket.emit('call_cabo', { roomId });
        }
    };

    return (
        <div className="game-board">
            {/* Modal for Reveals */}
            {revealModal && (
                <CardRevealModal
                    card={revealModal.card}
                    title={revealModal.title}
                    onClose={onRevealClose}
                />
            )}

            <div className="status-bar">
                <span>Room: {roomId}</span>
                <span>{isMyTurn ? "YOUR TURN" : `${gameState.players.find(p => p.id === gameState.turnPlayerId)?.name}'s Turn`}</span>
                {memorizePhase && <span style={{ color: 'yellow' }}>MEMORIZE! (10s)</span>}
                {interactionMode === 'SELECT_TO_SWAP_DISCARD' && <span className="action-prompt">SELECT A CARD TO SWAP</span>}
                {gameState.drawnCard && isMyTurn && (
                    <div className="drawn-card-display">
                        Drawn: {gameState.drawnCard.rank} {gameState.drawnCard.suit}
                        <button onClick={handleDiscardDrawn}>Discard</button>
                    </div>
                )}
                {!gameState.drawnCard && isMyTurn && interactionMode === 'NORMAL' && (
                    <button onClick={handleCallCabo} className="btn-cabo">CABO</button>
                )}
                {interactionMode === 'SELECT_TO_SWAP_DISCARD' && (
                    <button onClick={() => setInteractionMode('NORMAL')} className="btn-cancel">Cancel</button>
                )}
            </div>

            {/* Opponents */}
            <div className="opponents-row">
                {orderedPlayers.slice(1).map(p => (
                    <Hand
                        key={p.id}
                        player={p}
                        isCurrentPlayer={false}
                        onCardClick={handleCardClick}
                    />
                ))}
            </div>

            {/* Table */}
            <Table
                discardPileTop={gameState.discardPileTop}
                onDrawDeck={handleDrawDeck}
                onDrawDiscard={handleDrawDiscard}
            />

            {/* My Hand */}
            <Hand
                player={orderedPlayers[0]}
                isCurrentPlayer={true}
                onCardClick={handleCardClick}
                memorizePhase={memorizePhase}
            />
        </div>
    );
}

export default GameRoom;
