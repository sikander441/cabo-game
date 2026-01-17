class Player {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.hand = []; // Array of Card objects (max 4)
        this.isReady = false;
        this.connected = true;
    }

    addCard(card) {
        if (this.hand.length < 4) {
            this.hand.push(card);
        }
    }

    replaceCard(index, newCard) {
        if (index >= 0 && index < this.hand.length) {
            const oldCard = this.hand[index];
            this.hand[index] = newCard;
            return oldCard;
        }
        return null;
    }

    get score() {
        return this.hand.reduce((total, card) => total + card.value, 0);
    }

    reset() {
        this.hand = [];
        this.isReady = false;
    }
}

module.exports = Player;
