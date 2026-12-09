import { useState } from 'react';
import { dueLabel } from './utils';

const NEXT_PRIORITY = { low: 'medium', medium: 'high', high: 'low' };

// One row in the list. Shows how to pass data + functions down as props.
export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const due = dueLabel(task.due_date, task.done);

  function save() {
    const title = draft.trim();
    if (title && title !== task.title) onUpdate(task, { title });
    else setDraft(task.title);
    setEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') {
      setDraft(task.title);
      setEditing(false);
    }
  }

  return (
    <li className={`task priority-${task.priority} ${task.done ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onUpdate(task, { done: !task.done })}
        aria-label={`Mark “${task.title}” as ${task.done ? 'not done' : 'done'}`}
      />

      <div className="task-body">
        {editing ? (
          <input
            className="edit-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={save}
            maxLength={100}
            autoFocus
          />
        ) : (
          <span className="task-title" onDoubleClick={() => setEditing(true)} title="Double-click to edit">
            {task.title}
          </span>
        )}
        <div className="task-meta">
          <button
            className={`chip ${task.priority}`}
            onClick={() => onUpdate(task, { priority: NEXT_PRIORITY[task.priority] })}
            title="Click to change priority"
          >
            {task.priority}
          </button>
          {due && <span className={`badge ${due.tone}`}>{due.text}</span>}
        </div>
      </div>

      <button className="icon-btn delete" onClick={() => onDelete(task)} aria-label="Delete task">✕</button>
    </li>
  );
}
