
import React from 'react';
import Card from './Card';
import '../styles/game.css';

function CardRevealModal({ card, onClose, title }) {
    if (!card) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>{title || "Card Revealed"}</h2>
                <div className="modal-card-display">
                    {/* Reuse Card component but force it revealed */}
                    <Card
                        card={card}
                        isRevealed={true}
                        onClick={() => { }} // No click action needed here
                    />
                </div>
                <button className="btn-close" onClick={onClose}>Close</button>
            </div>
        </div>
    );
}

export default CardRevealModal;
