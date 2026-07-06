export default function Card({ card, columnId, onDragStart, onDelete }) {
  return (
    <div
      className="card"
      draggable
      onDragStart={(e) => onDragStart(e, card.id, columnId)}
    >
      <span className="card-text">{card.text}</span>
      <button
        className="card-delete"
        onClick={() => onDelete(columnId, card.id)}
        aria-label="Delete card"
      >
        ×
      </button>
    </div>
  );
}
