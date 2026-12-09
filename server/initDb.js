// Creates (or upgrades) the tasks table.
// The server calls this on startup, and you can run it by hand with: npm run db:init
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function initDb() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
}

module.exports = initDb;

// Only runs when you call `node initDb.js` directly
if (require.main === module) {
  initDb()
    .then(() => console.log('✅ tasks table is ready'))
    .catch((err) => {
      console.error('❌ Could not set up the database:', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
