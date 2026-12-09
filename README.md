# PERN Task Tracker

A small full-stack app built with the **PERN** stack:

| Letter | Tech | Job in this app | Where to look |
|---|---|---|---|
| **P** | PostgreSQL | Stores the tasks in a `tasks` table | `server/schema.sql` |
| **E** | Express | REST API: `GET/POST/PATCH/DELETE /api/tasks` | `server/index.js` |
| **R** | React | The UI you click on | `client/src/App.jsx` |
| **N** | Node.js | Runs the Express server (and the dev tools) | `server/` |

**How a click becomes data:** React calls `fetch('/api/tasks')` → Express handles the route → `pg` runs a SQL query on Postgres → the rows come back as JSON → React updates state and re-renders.

## Mini examples (start here)

Each file in `examples/` teaches one letter of the stack:

1. `01-postgres.sql`: create a table, then insert, select, update, delete, and group rows
2. `02-node.js`: plain JS, file system, async/await, environment variables
3. `03-express.js`: routes, route params, JSON bodies, status codes
4. `04-react.jsx`: components, props, `useState`, `useEffect`, forms, lists

---

## Option A: GitHub Codespaces (recommended, nothing to install)

Postgres runs inside the Codespace automatically, using the `.devcontainer/` folder.

1. Push this project to your GitHub (see **Put it on GitHub** below).
2. On the repo page, click **Code → Codespaces → Create codespace on main**.
3. Wait 2–3 minutes. It installs everything and creates the `tasks` table for you.
4. In the terminal, run:
   ```bash
   npm run dev
   ```
5. A browser tab opens on port **5173**. If it doesn't, open the **Ports** tab and click the globe next to 5173.
6. Try the mini examples:
   ```bash
   psql postgres://postgres:postgres@localhost:5432/pern_practice -f examples/01-postgres.sql
   node examples/02-node.js
   node examples/03-express.js     # then open port 3000 → /api/books
   ```
   If `psql` isn't installed: `sudo apt-get update && sudo apt-get install -y postgresql-client`

Stop the Codespace when you're done (Codespaces page → ⋯ → Stop) to save your free hours.

## Option B: CodeSandbox + free hosted Postgres (Neon)

1. Create a free database at **neon.tech** → New project → copy the **connection string**.
2. At **codesandbox.io**, choose **Import repository** and pick your GitHub repo (it opens as a Devbox).
3. In the terminal:
   ```bash
   cp server/.env.example server/.env
   ```
   Open `server/.env` and set `DATABASE_URL=` to your Neon connection string.
4. Run:
   ```bash
   npm run setup
   npm run dev
   ```
5. Open the preview for port **5173**.

You can also paste `examples/01-postgres.sql` into Neon's **SQL Editor** to practice SQL in the browser.

> Why not StackBlitz? StackBlitz runs Node inside your browser, which can't open the database connection `pg` needs. Use it for the React example only.

## Option C: On your own computer

Needs Node 20+ and PostgreSQL installed.

```bash
createdb pern_practice
cp server/.env.example server/.env     # edit the user/password if yours differ
npm run setup
npm run dev                            # open http://localhost:5173
```

---

## Put it on GitHub

1. Go to **github.com/new**, name it `pern-task-tracker`, keep it **empty** (no README), and click **Create**.
2. In this folder:
   ```bash
   git init
   git add .
   git commit -m "PERN task tracker: Postgres + Express + React + Node"
   git branch -M main
   git remote add origin https://github.com/JoseRodriguez26/pern-task-tracker.git
   git push -u origin main
   ```
   `.gitignore` keeps `node_modules/` and your `.env` (passwords) out of GitHub.

## API reference

| Method | Route | Body | Returns |
|---|---|---|---|
| GET | `/api/health` | | `{ ok: true }` if the DB is reachable |
| GET | `/api/tasks` | | All tasks, newest first |
| POST | `/api/tasks` | `{ "title": "..." }` | The new task (201) |
| PATCH | `/api/tasks/:id` | `{ "title"?: "...", "done"?: true }` | The updated task |
| DELETE | `/api/tasks/:id` | | 204 No Content |

## Practice challenges (each touches all four letters)

1. **Due dates:** add a `due_date DATE` column, an `<input type="date">`, and sort by it.
2. **Filters:** add All / Active / Done buttons. Try it in React first, then with `GET /api/tasks?done=true` in SQL.
3. **Clear completed:** a button that calls `DELETE /api/tasks?done=true`.
4. **Categories:** a second table `categories` with a foreign key from `tasks`, and a `JOIN` in the GET route.
5. **Validation:** return 400 if the title is over 100 characters, and show the error in React.
6. **Deploy:** put the database on Neon and the API + client on Render.

## Common errors

- **`Missing DATABASE_URL`**: you haven't created `server/.env`. Run `cp server/.env.example server/.env`.
- **`ECONNREFUSED ...:5432`**: Postgres isn't running, or the URL host/port is wrong.
- **`relation "tasks" does not exist`**: run `npm run db:init --prefix server`.
- **React shows "Request failed (500)"**: check the `[api]` lines in the terminal for the real error.
