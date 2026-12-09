-- 01 · PostgreSQL: the "P" in PERN
-- Postgres stores your data in tables. Run this file with:
--   psql -d pern_practice -f examples/01-postgres.sql

-- 1. Create a table (the shape of your data)
CREATE TABLE IF NOT EXISTS students (
  id         SERIAL PRIMARY KEY,          -- auto-numbered id
  name       TEXT NOT NULL,
  cohort     TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CREATE: insert rows
INSERT INTO students (name, cohort) VALUES
  ('Ana', '2027-A'),
  ('Marcus', '2027-A'),
  ('Lin', '2027-B');

-- 3. READ: select rows (with a filter and a sort)
SELECT id, name FROM students WHERE cohort = '2027-A' ORDER BY name;

-- 4. UPDATE: change a row
UPDATE students SET cohort = '2027-B' WHERE name = 'Marcus';

-- 5. DELETE: remove a row
DELETE FROM students WHERE name = 'Lin';

-- 6. Aggregate: how many students per cohort?
SELECT cohort, COUNT(*) AS total FROM students GROUP BY cohort;
