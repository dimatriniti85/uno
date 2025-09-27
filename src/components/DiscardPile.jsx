import Card from './Card';
import '../styles/DiscardPile.css';

const DiscardPile = ({ topCard, currentColor }) => {
    return (
        <div className="discard-pile-container">
            <div className="discard-pile">
                <Card card={topCard} />
                <div
                    className="current-color-indicator"
                    style={{ backgroundColor: getColorCode(currentColor) }}
                ></div>
            </div>
            <div className="discard-info">
                <span className="discard-label">СБРОС</span>
                <span className="current-color">Цвет: {currentColor}</span>
            </div>
        </div>
    );
};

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

export default DiscardPile;