// One shared connection pool to Postgres.
// DATABASE_URL looks like: postgres://user:password@host:5432/dbname
require('dotenv').config();
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Missing DATABASE_URL. Copy server/.env.example to server/.env and fill it in.');
  process.exit(1);
}

// Hosted databases (Neon, Supabase, Render) need SSL; local ones don't.
const isLocal = /localhost|127\.0\.0\.1|@db:/.test(connectionString);
const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

module.exports = pool;
