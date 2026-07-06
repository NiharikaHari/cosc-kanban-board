import { useEffect, useRef, useState } from "react";
import Card from "./Card";

export default function Column({
  column,
  cards,
  onDragStart,
  onDrop,
  onDelete,
  onEditCard,
  onAddCard,
  onEditColumn,
  onRequestDeleteColumn,
  onColumnDragStart,
}) {
  const [dragOver, setDragOver] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [text, setText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddCard(column.id, trimmed);
    setText("");
  }

  return (
    <div
      className={`column${dragOver ? " drag-over" : ""}${isDragging ? " dragging" : ""}`}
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
      <h2
        className="column-title"
        draggable
        onDragStart={(e) => {
          onColumnDragStart(e, column.id);
          setIsDragging(true);
        }}
        onDragEnd={() => setIsDragging(false)}
      >
        {column.title}
        <span className="column-title-right">
          <span className="column-count">{column.cardIds.length}</span>
          <div className="column-menu" ref={menuRef}>
            <button
              type="button"
              className="column-menu-trigger"
              aria-label="Column options"
              onClick={() => setMenuOpen((open) => !open)}
            >
              ⋮
            </button>
            {menuOpen && (
              <div className="column-menu-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEditColumn(column);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="column-menu-delete"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestDeleteColumn(column);
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </span>
      </h2>

      <div className="card-list">
        {column.cardIds.map((cardId) => (
          <Card
            key={cardId}
            card={cards[cardId]}
            columnId={column.id}
            onDragStart={onDragStart}
            onDelete={onDelete}
            onEdit={onEditCard}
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
