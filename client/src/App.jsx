import { useEffect, useState } from 'react';
import * as api from './api';
import { sortTasks } from './utils';
import AddTaskForm from './AddTaskForm';
import TaskItem from './TaskItem';
import Toast from './Toast';

const FILTERS = ['all', 'active', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, done: 0, overdue: 0 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { text, tone }
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  // Load tasks once when the page opens
  useEffect(() => {
    api.getTasks()
      .then((rows) => setTasks(sortTasks(rows)))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Ask Postgres for fresh stats whenever the task list changes
  useEffect(() => {
    api.getStats().then(setStats).catch(() => {});
  }, [tasks]);

  // Save the theme choice in the browser and apply it to <body>
  useEffect(() => {
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  function notify(text, tone = 'info') {
    setToast({ text, tone, id: Date.now() });
  }

  // Wraps an API call so every action shows errors the same way
  async function run(action, successText) {
    try {
      await action();
      if (successText) notify(successText);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  const handleAdd = (task) =>
    run(async () => {
      const created = await api.createTask(task);
      setTasks((prev) => sortTasks([created, ...prev]));
    }, 'Task added');

  const handleUpdate = (task, changes) =>
    run(async () => {
      const updated = await api.updateTask(task.id, changes);
      setTasks((prev) => sortTasks(prev.map((t) => (t.id === task.id ? updated : t))));
      if (changes.done) notify('Nice work! ✅');
    });

  const handleDelete = (task) =>
    run(async () => {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    }, `Deleted “${task.title}”`);

  const handleClearCompleted = () =>
    run(async () => {
      const { deleted } = await api.clearCompleted();
      setTasks((prev) => prev.filter((t) => !t.done));
      notify(`Cleared ${deleted} finished task${deleted === 1 ? '' : 's'}`);
    });

  // Derived data: computed from state on every render, never stored separately
  const visible = tasks
    .filter((t) => (filter === 'active' ? !t.done : filter === 'done' ? t.done : true))
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
  const counts = {
    all: tasks.length,
    active: tasks.filter((t) => !t.done).length,
    done: tasks.filter((t) => t.done).length,
  };
  const percent = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>PERN Task Tracker</h1>
          <p className="subtitle">PostgreSQL · Express · React · Node</p>
        </div>
        <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">
          {dark ? '☀️' : '🌙'}
        </button>
      </header>

      <section className="progress" aria-label="Progress">
        <div className="progress-text">
          <span>{stats.done} of {stats.total} done</span>
          {stats.overdue > 0 && <span className="badge late">{stats.overdue} overdue</span>}
          <span>{percent}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        {stats.total > 0 && percent === 100 && <p className="celebrate">🎉 Everything is done!</p>}
      </section>

      <AddTaskForm onAdd={handleAdd} />

      <div className="toolbar">
        <div className="tabs" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              className={filter === f ? 'tab active' : 'tab'}
              onClick={() => setFilter(f)}
            >
              {f[0].toUpperCase() + f.slice(1)} <span className="tab-count">{counts[f]}</span>
            </button>
          ))}
        </div>
        <input
          className="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          aria-label="Search tasks"
        />
      </div>

      {loading ? (
        <p className="empty">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="empty">{tasks.length === 0 ? 'No tasks yet. Add your first one above!' : 'No tasks match.'}</p>
      ) : (
        <ul className="task-list">
          {visible.map((task) => (
            <TaskItem key={task.id} task={task} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))}
        </ul>
      )}

      {counts.done > 0 && (
        <button className="link-btn" onClick={handleClearCompleted}>
          Clear {counts.done} completed
        </button>
      )}

      <p className="hint">Tip: double-click a task to rename it. Press Enter to save or Esc to cancel.</p>

      {toast && <Toast key={toast.id} {...toast} onDone={() => setToast(null)} />}
    </main>
  );
}
