import '../styles/Deck.css';

const Deck = ({ cardsCount, onDrawCard, canDraw }) => {
    return (
        <div className="deck-container">
            <div
                className={`deck ${canDraw ? 'clickable' : ''}`}
                onClick={canDraw ? onDrawCard : undefined}
                title={canDraw ? "Взять карту" : "Не ваш ход"}
            >
                <div className="deck-cards">
                    <div className="deck-card back-1"></div>
                    <div className="deck-card back-2"></div>
                    <div className="deck-card back-3"></div>
                </div>
            </div>
            <div className="deck-info">
                <span className="deck-count">{cardsCount}</span>
                <span className="deck-label">КОЛОДА</span>
            </div>
        </div>
    );
};

export default Deck;