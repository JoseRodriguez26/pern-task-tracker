// Express API for the task tracker.
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const initDb = require('./initDb');

const app = express();
app.use(cors());          // allow the React app to call us
app.use(express.json());  // parse JSON bodies into req.body

const PRIORITIES = ['low', 'medium', 'high'];

// Checks the fields a client may send. Returns an error message or null.
function validate({ title, priority, due_date }, { requireTitle }) {
  if (requireTitle || title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) return 'Title is required';
    if (title.trim().length > 100) return 'Title must be 100 characters or less';
  }
  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return 'Priority must be low, medium, or high';
  }
  if (due_date && !/^\d{4}-\d{2}-\d{2}$/.test(due_date)) return 'Due date must be YYYY-MM-DD';
  return null;
}

// Health check: is the API up and can it reach Postgres?
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});

// READ all tasks: unfinished first, then by priority, then by due date
app.get('/api/tasks', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT * FROM tasks
    ORDER BY done,
             CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
             due_date NULLS LAST,
             created_at DESC`);
  res.json(rows);
});

// READ some quick stats, computed by Postgres instead of JavaScript
app.get('/api/stats', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT COUNT(*)::int                                            AS total,
           COUNT(*) FILTER (WHERE done)::int                        AS done,
           COUNT(*) FILTER (WHERE NOT done AND due_date < CURRENT_DATE)::int AS overdue
    FROM tasks`);
  res.json(rows[0]);
});

// CREATE a task. $1, $2, $3 are parameters: never paste user input into SQL strings!
app.post('/api/tasks', async (req, res) => {
  const error = validate(req.body, { requireTitle: true });
  if (error) return res.status(400).json({ error });
  const { title, priority = 'medium', due_date = null } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO tasks (title, priority, due_date) VALUES ($1, $2, $3) RETURNING *',
    [title.trim(), priority, due_date || null]
  );
  res.status(201).json(rows[0]);
});

// UPDATE any of: title, done, priority, due_date
app.patch('/api/tasks/:id', async (req, res) => {
  const error = validate(req.body, { requireTitle: false });
  if (error) return res.status(400).json({ error });
  const { title, done, priority } = req.body;
  const hasDue = 'due_date' in req.body; // lets the client clear a due date with null
  const { rows } = await pool.query(
    `UPDATE tasks
        SET title    = COALESCE($1, title),
            done     = COALESCE($2, done),
            priority = COALESCE($3, priority),
            due_date = CASE WHEN $4 THEN $5::date ELSE due_date END
      WHERE id = $6
      RETURNING *`,
    [title?.trim() ?? null, done ?? null, priority ?? null, hasDue, req.body.due_date || null, req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
  res.json(rows[0]);
});

// DELETE every finished task ("Clear completed")
app.delete('/api/tasks/completed', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM tasks WHERE done = TRUE');
  res.json({ deleted: rowCount });
});

// DELETE one task
app.delete('/api/tasks/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

// Catch-all error handler (Express 5 forwards async errors here automatically)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

const PORT = process.env.PORT || 5000;
initDb()
  .then(() => app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('❌ Could not connect to the database:', err.message);
    process.exit(1);
  });
