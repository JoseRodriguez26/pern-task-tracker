// Creates the tasks table. Run once with: npm run db:init
const fs = require('fs');
const path = require('path');
const pool = require('./db');

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('✅ tasks table is ready');
  await pool.end();
})().catch((err) => {
  console.error('❌ Could not set up the database:', err.message);
  process.exit(1);
});
