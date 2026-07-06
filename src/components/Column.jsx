import { useState } from "react";
import Card from "./Card";

export default function Column({
  column,
  cards,
  onDragStart,
  onDrop,
  onDelete,
  onAddCard,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddCard(column.id, trimmed);
    setText("");
  }

  return (
    <div
      className={`column${dragOver ? " drag-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        setDragOver(false);
        onDrop(e, column.id);
      }}
    >
      <h2 className="column-title">
        {column.title}
        <span className="column-count">{column.cardIds.length}</span>
      </h2>

      <div className="card-list">
        {column.cardIds.map((cardId) => (
          <Card
            key={cardId}
            card={cards[cardId]}
            columnId={column.id}
            onDragStart={onDragStart}
            onDelete={onDelete}
          />
        ))}
      </div>

      <form className="add-card-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Add a card..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">+ Add</button>
      </form>
    </div>
  );
}
