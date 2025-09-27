import { useState, useEffect } from 'react';
import GameTable from './components/GameTable';
import ColorSelector from './components/ColorSelector';
import { initializeGame, playCard, drawCard, makeAIMove } from './gameLogic/gameEngine';
import './styles/index.css';

function App() {
    const [gameState, setGameState] = useState(null);
    const [pendingAction, setPendingAction] = useState(null); // { playerId, cardId }

    useEffect(() => {
        setGameState(initializeGame(['Вы', 'Компьютер']));
    }, []);

    useEffect(() => {
        if (gameState && gameState.status === 'playing') {
            const currentPlayer = gameState.players[gameState.currentPlayerIndex];

            if (!currentPlayer.isHuman) {
                const aiTimer = setTimeout(() => {
                    console.log('AI делает ход...');
                    const newState = makeAIMove(gameState);
                    if (newState) {
                        setGameState(newState);
                    }
                }, 1500);

                return () => clearTimeout(aiTimer);
            }
        }
    }, [gameState]);

    const handlePlayCard = (playerId, cardId) => {
        if (!gameState || gameState.status !== 'playing') return;

        const card = gameState.players.find(p => p.id === playerId)?.hand.find(c => c.id === cardId);

        // Если это Wild карта - показываем выбор цвета
        if (card && card.color === 'black') {
            setPendingAction({ playerId, cardId });
            return;
        }

        // Для обычных карт - сразу играем
        const newState = playCard(gameState, playerId, cardId);
        if (newState) {
            setGameState(newState);
        }
    };

    const handleColorSelect = (selectedColor) => {
        if (pendingAction && gameState) {
            const newState = playCard(gameState, pendingAction.playerId, pendingAction.cardId, selectedColor);
            if (newState) {
                setGameState(newState);
            }
            setPendingAction(null);
        }
    };

    const handleColorCancel = () => {
        setPendingAction(null);
    };

    const handleDrawCard = (playerId) => {
        if (!gameState || gameState.status !== 'playing') return;

        const newState = drawCard(gameState, playerId);
        setGameState(newState);
    };

    const restartGame = () => {
        setGameState(initializeGame(['Вы', 'Компьютер']));
        setPendingAction(null);
    };

    if (!gameState) return <div className="loading">Загрузка игры UNO...</div>;

    return (
        <div className="app">
            <header className="game-header">
                <h1>🎴 UNO</h1>
                <div className="game-info">
                    <span>Ход: <strong>{gameState.players[gameState.currentPlayerIndex].name}</strong></span>
                    <span>Цвет: <strong style={{color: getColorCode(gameState.currentColor)}}>{gameState.currentColor}</strong></span>
                    <span>Карт в колоде: <strong>{gameState.deck.length}</strong></span>
                </div>
            </header>

            <GameTable
                gameState={gameState}
                onPlayCard={handlePlayCard}
                onDrawCard={handleDrawCard}
            />

            {/* Модальное окно выбора цвета */}
            {pendingAction && (
                <ColorSelector
                    onColorSelect={handleColorSelect}
                    onCancel={handleColorCancel}
                />
            )}

            {gameState.winner && (
                <div className="winner-overlay">
                    <div className="winner-message">
                        <h2>🎉 Победитель: {gameState.winner}! 🎉</h2>
                        <button onClick={restartGame}>Новая игра</button>
                    </div>
                </div>
            )}
        </div>
    );
}

const getColorCode = (color) => {
    const colors = {
        red: '#ff0000',
        blue: '#0066ff',
        green: '#00ff00',
        yellow: '#ffcc00',
        black: '#000000'
    };
    return colors[color] || '#ffffff';
};

export default App;