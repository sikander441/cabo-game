import React from 'react';
import Card from './Card';

function Hand({ player, isCurrentPlayer, onCardClick, memorizePhase }) {
    return (
        <div className="hand-container">
            <h3>{player.name} {isCurrentPlayer ? '(You)' : ''}</h3>
            <div className="hand-grid">
                {player.hand.map((card, index) => {
                    // Visibility Logic
                    // 1. If opponent: Always hidden (unless server sent it revealed, handled by Card logic check for 'HIDDEN')
                    // 2. If me:
                    //    - Show if memorizePhase AND index >= 2 (Bottom cards)
                    //    - Show if card object has explicit property (future proofing)
                    //    - Otherwise HIDE

                    let displayCard = card;
                    if (isCurrentPlayer) {
                        const isBottomRow = index >= 2;
                        const canSee = (memorizePhase && isBottomRow);

                        // Force hide if we shouldn't see it, even if the prop is an object
                        if (!canSee) {
                            displayCard = 'HIDDEN';
                        }
                    }

                    return (
                        <Card
                            key={index}
                            card={displayCard}
                            onClick={() => onCardClick(player.id, index)}
                        />
                    );
                })}
            </div>
            {player.score !== null && <div className="score">Score: {player.score}</div>}
        </div>
    );
}

export default Hand;
