import '../styles/ColorSelector.css';

const ColorSelector = ({ onColorSelect, onCancel }) => {
    const colors = [
        { name: 'red', label: '🔴 Красный', value: 'red' },
        { name: 'blue', label: '🔵 Синий', value: 'blue' },
        { name: 'green', label: '🟢 Зеленый', value: 'green' },
        { name: 'yellow', label: '🟡 Желтый', value: 'yellow' }
    ];

    return (
        <div className="color-selector-overlay">
            <div className="color-selector-modal">
                <h3>🎨 Выберите цвет</h3>
                <p>Вы сыграли Wild карту. Какой цвет заказываем?</p>

                <div className="color-options">
                    {colors.map(color => (
                        <button
                            key={color.value}
                            className={`color-option ${color.name}`}
                            onClick={() => onColorSelect(color.value)}
                        >
                            {color.label}
                        </button>
                    ))}
                </div>

                <button className="cancel-btn" onClick={onCancel}>
                    Отмена
                </button>
            </div>
        </div>
    );
};

export default ColorSelector;