const Game = require('../game/Game');

const games = {}; // roomId -> Game instance

module.exports = (io, socket) => {

    // Helper to emit state
    const emitState = (roomId) => {
        const game = games[roomId];
        if (!game) return;

        // We need to emit a personalized state for each player (hiding cards)
        // Or send full state and let client hide it? Better to hide on server.
        // For MVP/debugging, sending full state is easier, but for security, sanitize.

        game.players.forEach(p => {
            const playerSocket = io.sockets.sockets.get(p.id); // Note: p.id should match socket.id
            if (playerSocket) {
                // Create view for specific player
                const playerView = {
                    roomId: game.roomId,
                    state: game.state,
                    discardPileTop: game.discardPile[game.discardPile.length - 1],
                    turnPlayerId: game.getCurrentPlayer() ? game.getCurrentPlayer().id : null,
                    drawnCard: game.getCurrentPlayer().id === p.id ? game.drawnCard : (game.drawnCard ? 'HIDDEN' : null),
                    players: game.players.map(pl => ({
                        id: pl.id,
                        name: pl.name,
                        handCount: pl.hand.length,
                        // Reveal own cards only? Or only revealed ones?
                        // Standard Cabo: Own cards are hidden unless Peeked.
                        // We need a way to tell the client "Card X is Value V" if they know it.
                        // For now, let's send own full hand and opponent hidden hand.
                        hand: pl.id === p.id ? pl.hand : pl.hand.map(c => 'HIDDEN'),
                        score: pl.id === 'GAME_END' ? pl.score : null // Reveal score only at end?
                    })),
                    // Specific event messages/results could be separate events
                };

                // If round end, reveal all
                if (game.state === 'ROUND_END') {
                    playerView.players = game.players.map(pl => ({
                        id: pl.id,
                        name: pl.name,
                        hand: pl.hand,
                        score: pl.score
                    }));
                }

                playerSocket.emit('game_state', playerView);
            }
        });
    };

    socket.on('join_room', ({ roomId, playerName }) => {
        // Leave previous rooms
        socket.rooms.forEach(room => {
            if (room !== socket.id) socket.leave(room);
        });

        socket.join(roomId);

        if (!games[roomId]) {
            games[roomId] = new Game(roomId);
        }

        const game = games[roomId];
        // Check if player already exists (reconnect)?
        // For now, simple add
        const existing = game.getPlayer(socket.id);
        if (!existing) {
            game.addPlayer(socket.id, playerName);
        }

        io.to(roomId).emit('player_list', game.players.map(p => ({ id: p.id, name: p.name })));
        emitState(roomId);
    });

    socket.on('start_game', ({ roomId }) => {
        const game = games[roomId];
        if (game && game.startGame()) {
            io.to(roomId).emit('game_started');
            emitState(roomId);
        }
    });

    socket.on('call_cabo', ({ roomId }) => {
        const game = games[roomId];
        if (game) {
            const res = game.callCabo(socket.id);
            if (res.success) emitState(roomId);
        }
    });

    socket.on('draw_deck', ({ roomId }) => {
        const game = games[roomId];
        if (game) {
            const card = game.drawFromDeck(socket.id);
            if (card) emitState(roomId);
        }
    });

    socket.on('draw_discard', ({ roomId, replaceIndex }) => {
        const game = games[roomId];
        if (game) {
            const res = game.drawFromDiscard(socket.id, replaceIndex);
            if (res) emitState(roomId);
        }
    });

    socket.on('action_keep_drawn', ({ roomId, replaceIndex }) => {
        const game = games[roomId];
        if (game) {
            const res = game.swapDrawnCard(socket.id, replaceIndex);
            if (res.success) emitState(roomId);
        }
    });

    socket.on('action_discard_drawn', ({ roomId }) => {
        const game = games[roomId];
        if (game) {
            const res = game.discardDrawnCard(socket.id);
            if (res.success) {
                if (res.action) {
                    socket.emit('action_available', { action: res.action, card: res.card });
                }
                emitState(roomId);
            }
        }
    });

    socket.on('execute_power', ({ roomId, action, targetData }) => {
        const game = games[roomId];
        if (game) {
            const res = game.executeAction(socket.id, action, targetData);
            if (res.success) {
                if (res.card) socket.emit('action_result', { type: 'PEEK', card: res.card });
                if (res.peekCard) socket.emit('action_result', { type: 'PEEK', card: res.peekCard });
                emitState(roomId);
            }
        }
    });

    socket.on('disconnect', () => {
        // handle disconnect
    });
};
