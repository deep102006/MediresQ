import { ROOM_CATEGORIES } from '../data/bedsMock.js';

export default function CategoryOverview({ rooms, selectedCategory, onSelectCategory }) {
  return (
    <div className="rb-cat-grid">
      {ROOM_CATEGORIES.map((cat) => {
        const catRooms = rooms.filter((r) => r.category === cat.key);
        const allBeds = catRooms.flatMap((r) => r.beds);
        const available = allBeds.filter((b) => b.status === 'Available').length;
        const occupied = allBeds.filter((b) => b.status === 'Occupied').length;
        const isSelected = selectedCategory === cat.key;

        return (
          <button
            key={cat.key}
            type="button"
            className={`glass-surface ripple-card rb-cat-card ${isSelected ? 'is-selected' : ''}`}
            onClick={() => onSelectCategory(isSelected ? 'All' : cat.key)}
            aria-pressed={isSelected}
          >
            <div className="rb-cat-card__top">
              <span className="rb-cat-card__name">{cat.key}</span>
              <span className="rb-cat-card__rooms">
                {catRooms.length} room{catRooms.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="rb-cat-card__metrics">
              <div>
                <div className="rb-cat-metric__val">{allBeds.length}</div>
                <div className="rb-cat-metric__lbl">Total</div>
              </div>
              <div>
                <div className="rb-cat-metric__val" style={{ color: 'var(--color-success)' }}>
                  {available}
                </div>
                <div className="rb-cat-metric__lbl">Available</div>
              </div>
              <div>
                <div className="rb-cat-metric__val" style={{ color: 'var(--color-info)' }}>
                  {occupied}
                </div>
                <div className="rb-cat-metric__lbl">Occupied</div>
              </div>
            </div>

            <div className="rb-cat-pricing">
              <span className="rb-demo-tag">Illustrative Demo Pricing</span>
              <div className="rb-cat-pricing__row">
                <span>Single-bed</span>
                <strong>{cat.singlePriceDemo}</strong>
              </div>
              <div className="rb-cat-pricing__row">
                <span>Double-bed</span>
                <strong>{cat.doublePriceDemo}</strong>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
