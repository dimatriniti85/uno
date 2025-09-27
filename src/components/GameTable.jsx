import PlayerHand from './PlayerHand';
import Deck from './Deck';
import DiscardPile from './DiscardPile';
import '../styles/GameTable.css';

const GameTable = ({ gameState, onPlayCard, onDrawCard }) => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    const isCurrentPlayerHuman = currentPlayer.id === 1;

    return (
        <div className="game-table">
            {/* Противники в один ряд */}
            <div className="opponents-area">
                {gameState.players.map((player, index) =>
                        player.id !== 1 && (
                            <div key={player.id} className={`opponent ${index === gameState.currentPlayerIndex ? 'active' : ''}`}>
                                <div className="opponent-info">
                                    <span className="opponent-name">{player.name}</span>
                                    <span className="opponent-cards-count">({player.hand.length})</span>
                                </div>
                                <div className="opponent-cards">
                                    {/* Показываем до 8 карт в один ряд */}
                                    {Array.from({ length: Math.min(player.hand.length, 8) }).map((_, i) => (
                                        <div key={i} className="opponent-card-back"></div>
                                    ))}
                                    {/* Показываем сколько осталось карт */}
                                    {player.hand.length > 8 && (
                                        <div className="more-cards">+{player.hand.length - 8}</div>
                                    )}
                                </div>
                            </div>
                        )
                )}
            </div>

            {/* Игровая область */}
            <div className="game-area">
                <Deck
                    cardsCount={gameState.deck.length}
                    onDrawCard={() => onDrawCard(currentPlayer.id)}
                    canDraw={isCurrentPlayerHuman && gameState.status === 'playing'}
                />

                <DiscardPile
                    topCard={topCard}
                    currentColor={gameState.currentColor}
                />
            </div>

            {/* Рука игрока */}
            {isCurrentPlayerHuman && (
                <PlayerHand
                    cards={currentPlayer.hand}
                    playerId={currentPlayer.id}
                    topCard={topCard}
                    currentColor={gameState.currentColor}
                    onPlayCard={onPlayCard}
                    isActive={true}
                />
            )}
        </div>
    );
};

export default GameTable;