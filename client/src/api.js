// All the fetch calls to our Express API live in one place.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const getTasks = () => request('/tasks');
export const getStats = () => request('/stats');
export const createTask = (task) =>
  request('/tasks', { method: 'POST', body: JSON.stringify(task) });
export const updateTask = (id, changes) =>
  request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });
export const clearCompleted = () => request('/tasks/completed', { method: 'DELETE' });
