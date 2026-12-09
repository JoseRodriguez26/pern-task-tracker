import { useState } from 'react';

// A form with three controlled inputs. It only talks to its parent via onAdd.
export default function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, priority, due_date: dueDate || null });
    setTitle('');
    setDueDate('');
    setPriority('medium');
  }

  return (
    <form onSubmit={handleSubmit} className="add-form">
      <input
        className="add-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to get done?"
        aria-label="New task"
        maxLength={100}
      />
      <div className="add-row">
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" />
        <button type="submit" disabled={!title.trim()}>Add task</button>
      </div>
    </form>
  );
}
