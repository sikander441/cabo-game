const Game = require('./game/Game');

console.log('--- Starting Game Logic Test ---');

const game = new Game('room1');
console.log('Room created.');

game.addPlayer('p1', 'Player 1');
game.addPlayer('p2', 'Player 2');
console.log('Players added:', game.players.length);

const started = game.startGame();
console.log('Game Started:', started);

if (!started) {
    console.error('Failed to start game');
    process.exit(1);
}

// Check initial state
console.log('State:', game.state);
console.log('Discard Pile Top:', game.discardPile[game.discardPile.length - 1]);
console.log('Player 1 Hand:', game.players[0].hand.length);

// Simulate Turn 1
const currentPlayer = game.getCurrentPlayer();
console.log(`Current Turn: ${currentPlayer.name} (${currentPlayer.id})`);

console.log('Action: Draw from Deck');
const drawn = game.drawFromDeck(currentPlayer.id);
console.log('Drawn Card:', drawn);

if (drawn) {
    console.log('Action: Swap with index 0');
    const res = game.swapDrawnCard(currentPlayer.id, 0);
    console.log('Swap Result:', res);
} else {
    // Maybe deck was empty? (Unlikely)
    console.log('Failed to draw');
}

// Check Turn 2
const nextPlayer = game.getCurrentPlayer();
console.log(`Next Turn: ${nextPlayer.name} (${nextPlayer.id})`);

if (nextPlayer.id === currentPlayer.id) {
    console.error('Turn did not change!');
} else {
    console.log('Turn changed successfully.');
}

console.log('--- Test Complete ---');
