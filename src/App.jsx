import { useEffect, useState } from "react";
import Column from "./components/Column";
import Modal from "./components/Modal";
import AddColumnForm from "./components/AddColumnForm";
import ConfirmDialog from "./components/ConfirmDialog";
import { loadState, saveState } from "./storage";
import "./App.css";

let idCounter = Date.now();
function nextId(prefix) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [editingColumn, setEditingColumn] = useState(null);
  const [deletingColumn, setDeletingColumn] = useState(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function handleDragStart(e, cardId, sourceColumnId) {
    e.dataTransfer.setData("cardId", cardId);
    e.dataTransfer.setData("sourceColumnId", sourceColumnId);
  }

  function handleDrop(e, targetColumnId) {
    e.preventDefault();
    const draggedColumnId = e.dataTransfer.getData("columnId");
    if (draggedColumnId) {
      handleColumnDrop(draggedColumnId, targetColumnId);
      return;
    }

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

  function handleColumnDragStart(e, columnId) {
    e.dataTransfer.setData("columnId", columnId);
  }

  function handleColumnDrop(draggedColumnId, targetColumnId) {
    if (draggedColumnId === targetColumnId) return;
    setState((prev) => {
      const columns = [...prev.columns];
      const fromIndex = columns.findIndex((col) => col.id === draggedColumnId);
      const toIndex = columns.findIndex((col) => col.id === targetColumnId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      const [moved] = columns.splice(fromIndex, 1);
      columns.splice(toIndex, 0, moved);
      return { ...prev, columns };
    });
  }

  function handleAddCard(columnId, text) {
    const id = nextId("card");
    setState((prev) => ({
      ...prev,
      cards: { ...prev.cards, [id]: { id, text } },
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, cardIds: [...col.cardIds, id] } : col
      ),
    }));
  }

  function handleAddColumn(title) {
    const id = nextId("column");
    setState((prev) => ({
      ...prev,
      columns: [...prev.columns, { id, title, cardIds: [] }],
    }));
    setIsAddingColumn(false);
  }

  function handleEditColumn(column) {
    setEditingColumn(column);
  }

  function handleRenameColumn(title) {
    const columnId = editingColumn.id;
    setState((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, title } : col
      ),
    }));
    setEditingColumn(null);
  }

  function handleRequestDeleteColumn(column) {
    setDeletingColumn(column);
  }

  function handleConfirmDeleteColumn() {
    const columnId = deletingColumn.id;
    setState((prev) => {
      const column = prev.columns.find((col) => col.id === columnId);
      const cards = { ...prev.cards };
      column.cardIds.forEach((cardId) => delete cards[cardId]);
      return {
        ...prev,
        cards,
        columns: prev.columns.filter((col) => col.id !== columnId),
      };
    });
    setDeletingColumn(null);
  }

  function handleEditCard(cardId, text) {
    setState((prev) => ({
      ...prev,
      cards: { ...prev.cards, [cardId]: { ...prev.cards[cardId], text } },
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
    <div className="board-page">
      <header className="topbar">
        <span className="board-icon" aria-hidden="true">▤</span>
        <h1 className="board-title">Kanban Board</h1>
      </header>
      <div className="board">
        <div className="columns">
          {state.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              cards={state.cards}
              onDragStart={handleDragStart}
              onDrop={handleDrop}
              onColumnDragStart={handleColumnDragStart}
              onDelete={handleDeleteCard}
              onEditCard={handleEditCard}
              onAddCard={handleAddCard}
              onEditColumn={handleEditColumn}
              onRequestDeleteColumn={handleRequestDeleteColumn}
            />
          ))}
          <button
            className="add-column-trigger"
            onClick={() => setIsAddingColumn(true)}
          >
            + Add another list
          </button>
        </div>
      </div>
      {isAddingColumn && (
        <Modal onClose={() => setIsAddingColumn(false)}>
          <AddColumnForm
            onSubmit={handleAddColumn}
            onCancel={() => setIsAddingColumn(false)}
          />
        </Modal>
      )}
      {editingColumn && (
        <Modal onClose={() => setEditingColumn(null)}>
          <AddColumnForm
            initialTitle={editingColumn.title}
            heading="Rename list"
            submitLabel="Save"
            onSubmit={handleRenameColumn}
            onCancel={() => setEditingColumn(null)}
          />
        </Modal>
      )}
      {deletingColumn && (
        <Modal onClose={() => setDeletingColumn(null)}>
          <ConfirmDialog
            title="Delete list?"
            message={`"${deletingColumn.title}" and all ${deletingColumn.cardIds.length} card(s) in it will be deleted. This can't be undone.`}
            confirmLabel="Delete"
            onConfirm={handleConfirmDeleteColumn}
            onCancel={() => setDeletingColumn(null)}
          />
        </Modal>
      )}
    </div>
  );
}
