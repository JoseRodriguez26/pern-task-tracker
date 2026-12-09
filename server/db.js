// One shared connection pool to Postgres.
// DATABASE_URL looks like: postgres://user:password@host:5432/dbname
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true }); // reads server/.env
const { Pool, types } = require('pg');

// Return DATE columns as plain 'YYYY-MM-DD' strings instead of JS Dates,
// so time zones can't shift a due date by one day.
types.setTypeParser(1082, (value) => value);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    'Missing DATABASE_URL. Locally: copy server/.env.example to server/.env. ' +
    'On Vercel: add a Neon database in the Storage tab, then redeploy.'
  );
}

// Hosted databases (Neon, Supabase, Render) need SSL; local ones don't.
const isLocal = /localhost|127\.0\.0\.1|@db:/.test(connectionString);
const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

module.exports = pool;
