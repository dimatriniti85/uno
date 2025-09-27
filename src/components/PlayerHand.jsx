import { useState } from 'react';
import Card from './Card';
import '../styles/PlayerHand.css';

const PlayerHand = ({ cards, playerId, topCard, currentColor, onPlayCard, isActive }) => {
    const isCardPlayable = (card) => {
        return card.color === 'black' ||
            card.color === currentColor ||
            card.value === topCard.value;
    };

    const playableCards = cards.filter(card => isCardPlayable(card));
    const unplayableCards = cards.filter(card => !isCardPlayable(card));

    const handleCardClick = (cardId) => {
        if (!isActive) return;
        const card = cards.find(c => c.id === cardId);
        if (card && isCardPlayable(card)) {
            onPlayCard(playerId, cardId);
        }
    };

    return (
        <div className={`player-hand ${isActive ? 'active' : ''}`}>
            <div className="hand-header">
                <div className="hand-title">
                    <h3>Ваши карты {isActive && '🎮'}</h3>
                    {isActive && <span className="turn-badge">ВАШ ХОД</span>}
                </div>
                <div className="hand-stats">
                    <span className="cards-total">Всего: {cards.length}</span>
                    {isActive && <span className="playable-count">Можно: {playableCards.length}</span>}
                </div>
            </div>

            {/* Ряд играбельных карт */}
            <div className="cards-section playable-section">
                <div className="section-label">
                    🎯 Карты, которыми можно ходить ({playableCards.length})
                </div>
                <div className="cards-row playable-row">
                    {playableCards.map(card => (
                        <Card
                            key={card.id}
                            card={card}
                            isPlayable={true}
                            onClick={() => handleCardClick(card.id)}
                        />
                    ))}
                </div>
            </div>

            {/* Ряд неиграбельных карт */}
            <div className="cards-section unplayable-section">
                <div className="section-label">
                    ⏸️ Остальные карты ({unplayableCards.length})
                </div>
                <div className="cards-row unplayable-row">
                    {unplayableCards.map(card => (
                        <Card
                            key={card.id}
                            card={card}
                            isPlayable={false}
                            onClick={() => handleCardClick(card.id)}
                        />
                    ))}
                </div>
            </div>

            {/* Сообщение если нет играбельных карт */}
            {isActive && playableCards.length === 0 && (
                <div className="no-playable-message">
                    <div className="message-icon">⚠️</div>
                    <div className="message-text">
                        <strong>Нет карт для хода!</strong>
                        <span>Нажмите на колоду, чтобы взять карту</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlayerHand;