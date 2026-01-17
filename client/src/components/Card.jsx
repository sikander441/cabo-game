import React from 'react';
import '../styles/game.css';

function Card({ card, onClick, isSelected, isRevealed, isPeeking }) {
    // card: { suit, rank, id, value } or string "HIDDEN"

    const isHidden = card === 'HIDDEN' && !isRevealed && !isPeeking;
    const cardContent = isHidden ? '?' : `${getRankSymbol(card.rank)} ${getSuitSymbol(card.suit)}`;
    const className = `card ${isHidden ? 'back' : 'front'} ${isSelected ? 'selected' : ''} ${isPeeking ? 'peeking' : ''}`;

    // Determine color
    const isRed = !isHidden && (card.suit === 'hearts' || card.suit === 'diamonds');

    return (
        <div className={className} onClick={onClick} style={{ color: isRed ? 'red' : 'black' }}>
            <div className="card-inner">
                {cardContent}
            </div>
        </div>
    );
}

function getSuitSymbol(suit) {
    switch (suit) {
        case 'hearts': return '♥';
        case 'diamonds': return '♦';
        case 'clubs': return '♣';
        case 'spades': return '♠';
        default: return '';
    }
}

function getRankSymbol(rank) {
    if (rank === 1) return 'A';
    if (rank === 11) return 'J';
    if (rank === 12) return 'Q';
    if (rank === 13) return 'K';
    return rank;
}

export default Card;
