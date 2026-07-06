import { useEffect, useState } from "react";
import Column from "./components/Column";
import { loadState, saveState } from "./storage";
import "./App.css";

let idCounter = Date.now();
function nextId() {
  idCounter += 1;
  return `card-${idCounter}`;
}

export default function App() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function handleDragStart(e, cardId, sourceColumnId) {
    e.dataTransfer.setData("cardId", cardId);
    e.dataTransfer.setData("sourceColumnId", sourceColumnId);
  }

  function handleDrop(e, targetColumnId) {
    e.preventDefault();
    const cardId = e.dataTransfer.getData("cardId");
    const sourceColumnId = e.dataTransfer.getData("sourceColumnId");
    if (!cardId || sourceColumnId === targetColumnId) return;

    setState((prev) => {
      const columns = prev.columns.map((col) => {
        if (col.id === sourceColumnId) {
          return { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) };
        }
        if (col.id === targetColumnId) {
          return { ...col, cardIds: [...col.cardIds, cardId] };
        }
        return col;
      });
      return { ...prev, columns };
    });
  }

  function handleAddCard(columnId, text) {
    const id = nextId();
    setState((prev) => ({
      ...prev,
      cards: { ...prev.cards, [id]: { id, text } },
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, cardIds: [...col.cardIds, id] } : col
      ),
    }));
  }

  function handleDeleteCard(columnId, cardId) {
    setState((prev) => {
      const cards = { ...prev.cards };
      delete cards[cardId];
      return {
        ...prev,
        cards,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? { ...col, cardIds: col.cardIds.filter((id) => id !== cardId) }
            : col
        ),
      };
    });
  }

  return (
    <div className="board">
      <h1 className="board-title">Kanban Board</h1>
      <div className="columns">
        {state.columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            cards={state.cards}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            onDelete={handleDeleteCard}
            onAddCard={handleAddCard}
          />
        ))}
      </div>
    </div>
  );
}
