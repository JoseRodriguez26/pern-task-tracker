// Small helpers shared by the components.

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// Same order as the SQL in GET /api/tasks, so the list stays sorted after edits.
export function sortTasks(tasks) {
  return [...tasks].sort(
    (a, b) =>
      a.done - b.done ||
      PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
      (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') ||
      b.created_at.localeCompare(a.created_at)
  );
}

// Today's date as 'YYYY-MM-DD' in the user's own time zone
export function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Turns a due date into a friendly label like "Due today" or "3 days late"
export function dueLabel(dueDate, done) {
  if (!dueDate) return null;
  const days = Math.round((new Date(dueDate) - new Date(today())) / 86_400_000);
  if (done) return { text: `Due ${dueDate}`, tone: 'muted' };
  if (days < 0) return { text: `${-days} day${days === -1 ? '' : 's'} late`, tone: 'late' };
  if (days === 0) return { text: 'Due today', tone: 'soon' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'soon' };
  return { text: `Due in ${days} days`, tone: 'muted' };
}
