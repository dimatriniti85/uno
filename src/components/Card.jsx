import '../styles/Card.css';

const Card = ({ card, onClick, isPlayable = false, isSelected = false }) => {
    const getColorStyle = () => {
        const colorMap = {
            red: '#ff0000',
            blue: '#0066ff',
            green: '#00ff00',
            yellow: '#ffcc00',
            black: '#000000'
        };
        return colorMap[card.color] || '#cccccc';
    };

    const getBackground = () => {
        if (card.color === 'black') {
            return 'linear-gradient(135deg, #333333, #000000)';
        }
        return '#ffffff';
    };

    return (
        <div
            className={`card ${card.color} ${isPlayable ? 'playable' : ''} ${isSelected ? 'selected' : ''}`}
            style={{
                borderColor: getColorStyle(),
                background: getBackground()
            }}
            onClick={onClick}
            title={`${getRussianColorName(card.color)} ${getRussianValueName(card.value)}`}
        >
            <div
                className="card-content"
                style={{ color: getColorStyle() }}
            >
                <div className="card-top">{getDisplaySymbol(card.value)}</div>
                <div className="card-center">{getDisplaySymbol(card.value)}</div>
                <div className="card-bottom">{getDisplaySymbol(card.value)}</div>
            </div>
        </div>
    );
};

// Правильные символы для карт
const getDisplaySymbol = (value) => {
    const symbols = {
        'Skip': '⊘',       // Знак "стоп"
        'Reverse': '↺',    // Стрелка обратного хода
        'Draw Two': '+2',  // Плюс два
        'Wild': 'W',       // Wild - буква W
        'Wild Draw Four': 'W+4' // Wild +4
    };
    return symbols[value] || value;
};

// Русские названия для подсказок
const getRussianColorName = (color) => {
    const colors = {
        'red': 'Красная',
        'blue': 'Синяя',
        'green': 'Зеленая',
        'yellow': 'Желтая',
        'black': 'Черная'
    };
    return colors[color] || color;
};

const getRussianValueName = (value) => {
    const values = {
        'Skip': 'Пропуск хода',
        'Reverse': 'Смена направления',
        'Draw Two': 'Возьми 2',
        'Wild': 'Заказ цвета',
        'Wild Draw Four': 'Заказ цвета +4'
    };
    return values[value] || value;
};

export default Card;