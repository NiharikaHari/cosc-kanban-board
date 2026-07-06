const STORAGE_KEY = "kanban-board-state";

const DEFAULT_STATE = {
  columns: [
    { id: "todo", title: "To Do", cardIds: ["card-1", "card-2"] },
    { id: "in-progress", title: "In Progress", cardIds: [] },
    { id: "done", title: "Done", cardIds: [] },
  ],
  cards: {
    "card-1": { id: "card-1", text: "Welcome to your kanban board" },
    "card-2": { id: "card-2", text: "Drag cards between columns" },
  },
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
