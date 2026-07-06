import { useState } from "react";

export default function AddColumnForm({
  initialTitle = "",
  heading = "Add list",
  submitLabel = "Add list",
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialTitle);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <form className="add-column-form" onSubmit={handleSubmit}>
      <h2 className="modal-title">{heading}</h2>
      <input
        type="text"
        placeholder="List name..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        autoFocus
      />
      <div className="modal-actions">
        <button type="submit">{submitLabel}</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
