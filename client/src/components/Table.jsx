import React from 'react';
import Card from './Card';

function Table({ discardPileTop, onDrawDeck, onDrawDiscard, deckEmpty }) {
    return (
        <div className="table-center">
            <div className="deck-area" onClick={onDrawDeck}>
                <div className="card back">Deck</div>
            </div>

            <div className="discard-area" onClick={onDrawDiscard}>
                {discardPileTop ? (
                    <Card card={discardPileTop} isRevealed={true} />
                ) : (
                    <div className="card placeholder">Empty</div>
                )}
                <div className="label">Discard</div>
            </div>
        </div>
    );
}

export default Table;
