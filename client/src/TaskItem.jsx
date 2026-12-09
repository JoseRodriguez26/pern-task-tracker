import { useState } from 'react';

// One row in the list. Shows how to pass data + functions down as props.
export default function TaskItem({ task, onToggle, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  function save(e) {
    e.preventDefault();
    if (draft.trim() && draft !== task.title) onRename(task, draft.trim());
    setEditing(false);
  }

  return (
    <li className={task.done ? 'task done' : 'task'}>
      <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} />
      {editing ? (
        <form onSubmit={save} className="edit-form">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus onBlur={save} />
        </form>
      ) : (
        <span onDoubleClick={() => setEditing(true)} title="Double-click to edit">
          {task.title}
        </span>
      )}
      <button className="delete" onClick={() => onDelete(task)} aria-label="Delete task">✕</button>
    </li>
  );
}
