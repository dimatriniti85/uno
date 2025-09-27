// src/gameLogic/gameEngine.js

// Создание карты
export const createCard = (id, color, value) => ({ id, color, value });

// Инициализация колоды
export const initializeDeck = () => {
    const colors = ['red', 'blue', 'green', 'yellow'];
    const numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const actionCards = ['Skip', 'Reverse', 'Draw Two'];
    const wildCards = ['Wild', 'Wild Draw Four'];

    let deck = [];
    let id = 1;

    // Числовые карты (по одной 0 и по две остальные)
    colors.forEach(color => {
        // Одна карта 0
        deck.push(createCard(id++, color, '0'));

        // По две карты для остальных чисел
        numbers.slice(1).forEach(number => {
            deck.push(createCard(id++, color, number));
            deck.push(createCard(id++, color, number));
        });

        // По две карты для действий
        actionCards.forEach(action => {
            deck.push(createCard(id++, color, action));
            deck.push(createCard(id++, color, action));
        });
    });

    // Wild карты (по 4 каждого типа)
    wildCards.forEach(wild => {
        for (let i = 0; i < 4; i++) {
            deck.push(createCard(id++, 'black', wild));
        }
    });

    return shuffleDeck(deck);
};

// Инициализация игры
export const initializeGame = (playerNames) => {
    const deck = initializeDeck();
    const players = playerNames.map((name, index) => ({
        id: index + 1,
        name,
        hand: deck.splice(0, 7),
        isHuman: index === 0
    }));

    // Убеждаемся, что первая карта не Wild
    let initialCard;
    do {
        initialCard = deck.pop();
        if (initialCard.color === 'black') {
            deck.unshift(initialCard);
        }
    } while (initialCard.color === 'black');

    return {
        players,
        deck,
        discardPile: [initialCard],
        currentPlayerIndex: 0,
        direction: 1, // 1 = по часовой, -1 = против часовой
        currentColor: initialCard.color,
        status: 'playing',
        winner: null
    };
};

// Основная функция хода
export const playCard = (gameState, playerId, cardId, selectedColor = null) => {
    // Проверяем, что игра активна
    if (gameState.status !== 'playing') {
        console.log('Игра завершена!');
        return null;
    }

    // Проверяем, что ход правильного игрока
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.id !== playerId) {
        console.log('Не ваш ход!');
        return null;
    }

    // Находим карту и игрока
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    const player = gameState.players[playerIndex];
    const card = player.hand.find(c => c.id === cardId);

    if (!card) {
        console.log('Карта не найдена!');
        return null;
    }

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];

    // Проверяем, можно ли играть картой
    if (!canPlayCard(card, topCard, gameState.currentColor)) {
        console.log('Нельзя сыграть эту карту!');
        return null;
    }

    // Для Wild карт проверяем выбор цвета
    if (card.color === 'black' && !selectedColor) {
        console.log('Для Wild карты нужен выбор цвета!');
        return { ...gameState, requiresColorSelection: { playerId, cardId } };
    }

    // Создаем копию состояния
    const newState = JSON.parse(JSON.stringify(gameState));

    // Удаляем карту из руки игрока
    const playerHand = newState.players[playerIndex].hand;
    newState.players[playerIndex].hand = playerHand.filter(c => c.id !== cardId);

    // Добавляем карту в сброс
    newState.discardPile.push(card);

    // Устанавливаем новый цвет
    if (card.color === 'black') {
        newState.currentColor = selectedColor;
    } else {
        newState.currentColor = card.color;
    }

    // Обрабатываем эффект карты
    applyCardEffect(newState, card);

    // Проверяем победу
    if (newState.players[playerIndex].hand.length === 0) {
        newState.winner = player.name;
        newState.status = 'finished';
        console.log(`🎉 ${player.name} победил!`);
        return newState;
    }

    // Переходим к следующему игроку
    advanceToNextPlayer(newState);

    return newState;
};

// Взять карту
export const drawCard = (gameState, playerId) => {
    if (gameState.status !== 'playing') {
        console.log('Игра завершена!');
        return gameState;
    }

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.id !== playerId) {
        console.log('Не ваш ход!');
        return gameState;
    }

    // Перемешиваем колоду если пуста
    if (gameState.deck.length === 0) {
        reshuffleDeck(gameState);
        if (gameState.deck.length === 0) {
            console.log('Нет карт для взятия!');
            return gameState;
        }
    }

    const newState = JSON.parse(JSON.stringify(gameState));
    const playerIndex = newState.players.findIndex(p => p.id === playerId);
    const drawnCard = newState.deck.pop();

    newState.players[playerIndex].hand.push(drawnCard);

    // После взятия карты ход переходит следующему игроку
    advanceToNextPlayer(newState);

    return newState;
};

// Ход AI
export const makeAIMove = (gameState) => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];

    if (currentPlayer.isHuman) {
        return gameState;
    }

    console.log(`🤖 ${currentPlayer.name} думает...`);

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    const playableCards = currentPlayer.hand.filter(card =>
        canPlayCard(card, topCard, gameState.currentColor)
    );

    // AI логика: пытается сыграть карту, если можно
    if (playableCards.length > 0) {
        // Предпочитаем Wild карты, затем действия, затем числа
        const wildCard = playableCards.find(card => card.color === 'black');
        const actionCard = playableCards.find(card =>
            ['Skip', 'Reverse', 'Draw Two'].includes(card.value)
        );

        const cardToPlay = wildCard || actionCard || playableCards[0];
        let selectedColor = null;

        // Для Wild карт AI выбирает цвет, которого у него больше всего
        if (cardToPlay.color === 'black') {
            selectedColor = chooseColorForAI(currentPlayer.hand);
        }

        console.log(`🤖 ${currentPlayer.name} играет: ${cardToPlay.color} ${cardToPlay.value}`);
        return playCard(gameState, currentPlayer.id, cardToPlay.id, selectedColor);
    } else {
        // Если нет подходящих карт - берет карту
        console.log(`🤖 ${currentPlayer.name} берет карту`);
        return drawCard(gameState, currentPlayer.id);
    }
};

// Вспомогательные функции
const canPlayCard = (card, topCard, currentColor) => {
    return card.color === 'black' ||
        card.color === currentColor ||
        card.value === topCard.value;
};

const applyCardEffect = (gameState, card) => {
    switch (card.value) {
        case 'Skip':
            // Пропускаем следующего игрока
            advanceToNextPlayer(gameState);
            console.log('⏹️ Пропуск хода!');
            break;

        case 'Reverse':
            // Меняем направление
            gameState.direction *= -1;
            console.log('🔄 Направление изменено!');

            // Для 2 игроков Reverse работает как Skip
            if (gameState.players.length === 2) {
                advanceToNextPlayer(gameState);
            }
            break;

        case 'Draw Two':
            // Следующий игрок берет 2 карты
            const nextPlayer1 = getNextPlayerIndex(gameState);
            drawCardsForPlayer(gameState, nextPlayer1, 2);
            advanceToNextPlayer(gameState); // Пропускаем его ход
            console.log('➕2 Следующий игрок берет 2 карты!');
            break;

        case 'Wild Draw Four':
            // Следующий игрок берет 4 карты
            const nextPlayer2 = getNextPlayerIndex(gameState);
            drawCardsForPlayer(gameState, nextPlayer2, 4);
            advanceToNextPlayer(gameState); // Пропускаем его ход
            console.log('W+4 Следующий игрок берет 4 карты!');
            break;
    }
};

const advanceToNextPlayer = (gameState) => {
    gameState.currentPlayerIndex = getNextPlayerIndex(gameState);
};

const getNextPlayerIndex = (gameState) => {
    let nextIndex = gameState.currentPlayerIndex + gameState.direction;
    const playerCount = gameState.players.length;

    // Корректируем выход за границы
    if (nextIndex >= playerCount) nextIndex = 0;
    if (nextIndex < 0) nextIndex = playerCount - 1;

    return nextIndex;
};

const drawCardsForPlayer = (gameState, playerIndex, count) => {
    for (let i = 0; i < count; i++) {
        if (gameState.deck.length === 0) {
            reshuffleDeck(gameState);
            if (gameState.deck.length === 0) break;
        }
        const card = gameState.deck.pop();
        gameState.players[playerIndex].hand.push(card);
    }
};

const chooseColorForAI = (hand) => {
    // AI выбирает цвет, которого у него больше всего
    const colorCount = { red: 0, blue: 0, green: 0, yellow: 0 };

    hand.forEach(card => {
        if (card.color !== 'black') {
            colorCount[card.color]++;
        }
    });

    const mostCommonColor = Object.keys(colorCount).reduce((a, b) =>
        colorCount[a] > colorCount[b] ? a : b
    );

    return mostCommonColor;
};

const reshuffleDeck = (gameState) => {
    if (gameState.discardPile.length <= 1) {
        console.log('Недостаточно карт для перемешивания!');
        return;
    }

    // Берем все карты из сброса кроме верхней
    const topCard = gameState.discardPile.pop();
    const newDeck = shuffleDeck(gameState.discardPile);

    gameState.deck = newDeck;
    gameState.discardPile = [topCard];

    console.log('🃏 Колода перемешана! Осталось карт:', gameState.deck.length);
};

const shuffleDeck = (deck) => {
    const newDeck = [...deck];
    for (let i = newDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
    }
    return newDeck;
};

// Валидация хода (для UI)
export const validateMove = (gameState, playerId, cardId) => {
    if (gameState.status !== 'playing') return false;
    if (gameState.players[gameState.currentPlayerIndex].id !== playerId) return false;

    const player = gameState.players.find(p => p.id === playerId);
    const card = player.hand.find(c => c.id === cardId);
    if (!card) return false;

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    return canPlayCard(card, topCard, gameState.currentColor);
};