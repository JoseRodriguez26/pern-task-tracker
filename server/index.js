// Express API for the task tracker.
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());          // allow the React app to call us
app.use(express.json());  // parse JSON bodies into req.body

// Health check: is the API up and can it reach Postgres?
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});

// READ all tasks
app.get('/api/tasks', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
  res.json(rows);
});

// CREATE a task. $1 is a parameter: never paste user input into SQL strings!
app.post('/api/tasks', async (req, res) => {
  const title = (req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const { rows } = await pool.query(
    'INSERT INTO tasks (title) VALUES ($1) RETURNING *',
    [title]
  );
  res.status(201).json(rows[0]);
});

// UPDATE a task (title and/or done)
app.patch('/api/tasks/:id', async (req, res) => {
  const { title, done } = req.body;
  const { rows } = await pool.query(
    `UPDATE tasks
        SET title = COALESCE($1, title),
            done  = COALESCE($2, done)
      WHERE id = $3
      RETURNING *`,
    [title ?? null, done ?? null, req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
  res.json(rows[0]);
});

// DELETE a task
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
app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
