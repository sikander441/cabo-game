class Card {
    constructor(suit, rank) {
        this.suit = suit; // 'hearts', 'diamonds', 'clubs', 'spades'
        this.rank = rank; // 1 (Ace) to 13 (King)
        this.id = `${rank}_of_${suit}`; // Unique ID for frontend keys
    }

    get value() {
        if (this.rank === 13) { // King
            // Red Kings (Hearts, Diamonds) = 13
            // Black Kings (Clubs, Spades) = -1
            if (this.suit === 'hearts' || this.suit === 'diamonds') {
                return 13;
            } else {
                return -1;
            }
        }
        return this.rank;
    }

    get action() {
        switch (this.rank) {
            case 7:
            case 8:
                return 'PEEK';
            case 9:
            case 10:
                return 'SPY';
            case 11: // Jack
                return 'SWAP';
            case 12: // Queen
                return 'SWAP_PEEK';
            case 13: // King
                return 'SPY_SWAP';
            default:
                return null;
        }
    }
}

module.exports = Card;
