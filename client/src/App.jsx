import { useEffect, useState } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from './api';
import TaskItem from './TaskItem';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Load tasks once when the page opens
  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await createTask(title);
      setTasks([task, ...tasks]);
      setTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(task) {
    const updated = await updateTask(task.id, { done: !task.done });
    setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
  }

  async function handleRename(task, newTitle) {
    const updated = await updateTask(task.id, { title: newTitle });
    setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
  }

  async function handleDelete(task) {
    await deleteTask(task.id);
    setTasks(tasks.filter((t) => t.id !== task.id));
  }

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <h1>PERN Task Tracker</h1>
      <p className="subtitle">PostgreSQL · Express · React · Node</p>

      <form onSubmit={handleAdd} className="add-form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to get done?"
          aria-label="New task"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <>
          <p className="count">{remaining} of {tasks.length} left</p>
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onRename={handleRename}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
