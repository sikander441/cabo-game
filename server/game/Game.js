const Deck = require('./Deck');
const Player = require('./Player');

class Game {
    constructor(roomId) {
        this.roomId = roomId;
        this.players = []; // Array of Player objects
        this.deck = new Deck();
        this.discardPile = [];
        this.state = 'LOBBY'; // LOBBY, PLAYING, ROUND_END
        this.turnIndex = 0; // Index of player whose turn it is
        this.drawnCard = null; // Card drawn from deck (waiting for action)
        this.caboCallerId = null; // ID of player who called Cabo
        this.turnsRemainingAfterCabo = -1;
    }

    addPlayer(id, name) {
        if (this.state !== 'LOBBY') return null;
        if (this.players.length >= 4) return null; // Max 4 players

        const player = new Player(id, name);
        this.players.push(player);
        return player;
    }

    removePlayer(id) {
        this.players = this.players.filter(p => p.id !== id);
    }

    getPlayer(id) {
        return this.players.find(p => p.id === id);
    }

    startGame() {
        if (this.players.length < 2) return false;

        this.state = 'PLAYING';
        this.deck.initialize();
        this.discardPile = [this.deck.draw()];
        this.caboCallerId = null;
        this.turnsRemainingAfterCabo = -1;
        this.drawnCard = null;

        // Deal 4 cards to each player
        this.players.forEach(p => {
            p.reset();
            for (let i = 0; i < 4; i++) {
                p.addCard(this.deck.draw());
            }
        });

        this.turnIndex = Math.floor(Math.random() * this.players.length);
        return true;
    }

    // Basic Actions
    drawFromDeck(playerId) {
        if (this.state !== 'PLAYING') return null;
        if (this.getCurrentPlayer().id !== playerId) return null;
        if (this.drawnCard) return null; // Already drawn

        if (this.deck.isEmpty()) {
            // Handle empty deck case (shuffle discard into deck, keep top)
            if (this.discardPile.length > 1) {
                const top = this.discardPile.pop();
                const newDeckCards = this.discardPile;
                this.discardPile = [top];
                this.deck.cards = newDeckCards;
                this.deck.shuffle();
            } else {
                return null; // Empty deck and no discard pile to shuffle?
            }
        }

        this.drawnCard = this.deck.draw();
        return this.drawnCard;
    }

    drawFromDiscard(playerId, replaceIndex) {
        if (this.state !== 'PLAYING') return null;
        if (this.getCurrentPlayer().id !== playerId) return null;
        if (this.drawnCard) return null; // Can't draw from discard if already holding a drawn card? 

        // Logic: Swap drawn discard with hand at replaceIndex
        const player = this.getPlayer(playerId);
        const newCard = this.discardPile.pop();
        const oldCard = player.replaceCard(replaceIndex, newCard);
        this.discardPile.push(oldCard);

        this.endTurn();
        return { newCard, oldCard };
    }

    // Action Logic
    callCabo(playerId) {
        if (this.state !== 'PLAYING') return { success: false, message: 'Not playing' };
        if (this.getCurrentPlayer().id !== playerId) return { success: false, message: 'Not your turn' };
        if (this.caboCallerId) return { success: false, message: 'Cabo already called' };
        if (this.drawnCard) return { success: false, message: 'Cannot call Cabo after drawing' };

        this.caboCallerId = playerId;
        this.turnsRemainingAfterCabo = this.players.length - 1;

        this.endTurn();
        return { success: true };
    }

    swapDrawnCard(playerId, handIndex) {
        if (!this.drawnCard) return { success: false, message: 'No card drawn' };
        if (this.getCurrentPlayer().id !== playerId) return { success: false, message: 'Not your turn' };

        const player = this.getPlayer(playerId);
        const oldCard = player.replaceCard(handIndex, this.drawnCard);
        this.discardPile.push(oldCard);
        this.drawnCard = null;
        this.endTurn();
        return { success: true, swappedCard: oldCard };
    }

    discardDrawnCard(playerId) {
        if (!this.drawnCard) return { success: false, message: 'No card drawn' };
        if (this.getCurrentPlayer().id !== playerId) return { success: false, message: 'Not your turn' };

        const card = this.drawnCard;
        this.discardPile.push(card);
        this.drawnCard = null;

        if (card.action) {
            return { success: true, action: card.action, card: card };
        }

        this.endTurn();
        return { success: true };
    }

    executeAction(playerId, actionType, targetData) {
        if (this.getCurrentPlayer().id !== playerId) return { success: false, message: 'Not your turn' };

        const player = this.getPlayer(playerId);

        switch (actionType) {
            case 'PEEK':
                // Check own card
                if (targetData.cardIndex === undefined) return { success: false };
                const pCard = player.hand[targetData.cardIndex];
                if (!pCard) return { success: false };
                this.endTurn();
                return { success: true, card: pCard };

            case 'SPY':
                // Check opponent card
                if (!targetData.targetPlayerId || targetData.cardIndex === undefined) return { success: false };
                const targetPlayer = this.getPlayer(targetData.targetPlayerId);
                if (!targetPlayer) return { success: false };
                const sCard = targetPlayer.hand[targetData.cardIndex];
                if (!sCard) return { success: false };
                this.endTurn();
                return { success: true, card: sCard };

            case 'SWAP':
                {
                    if (!targetData.targetPlayerId || targetData.cardIndex === undefined || targetData.sourceIndex === undefined) return { success: false };
                    const tPlayer = this.getPlayer(targetData.targetPlayerId);
                    if (!tPlayer) return { success: false };

                    const myCard = player.hand[targetData.sourceIndex];
                    const theirCard = tPlayer.hand[targetData.cardIndex];

                    if (!myCard || !theirCard) return { success: false };

                    player.hand[targetData.sourceIndex] = theirCard;
                    tPlayer.hand[targetData.cardIndex] = myCard;

                    this.endTurn();
                    return { success: true };
                }

            case 'SWAP_PEEK':
                {
                    if (!targetData.targetPlayerId || targetData.cardIndex === undefined || targetData.sourceIndex === undefined) return { success: false };
                    const tPlayer = this.getPlayer(targetData.targetPlayerId);
                    if (!tPlayer) return { success: false };

                    const myCard = player.hand[targetData.sourceIndex];
                    const theirCard = tPlayer.hand[targetData.cardIndex];

                    if (!myCard || !theirCard) return { success: false };

                    player.hand[targetData.sourceIndex] = theirCard;
                    tPlayer.hand[targetData.cardIndex] = myCard;

                    this.endTurn();
                    return { success: true, peekCard: theirCard };
                }

            default:
                this.endTurn();
                return { success: true };
        }
    }

    endTurn() {
        if (this.caboCallerId) {
            this.turnsRemainingAfterCabo--;
            if (this.turnsRemainingAfterCabo === 0) {
                this.endRound();
                return;
            }
        }

        this.turnIndex = (this.turnIndex + 1) % this.players.length;

        // If next player is Cabo caller, round ends immediately (full orbit complete)
        if (this.caboCallerId && this.players[this.turnIndex].id === this.caboCallerId) {
            this.endRound();
        }
    }

    endRound() {
        this.state = 'ROUND_END';
    }

    getCurrentPlayer() {
        return this.players[this.turnIndex];
    }
}

module.exports = Game;
