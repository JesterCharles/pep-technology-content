async function saveTask(fetch, tasks, title, setSaving) {
  // TODO: mark saving, and make sure it is cleared again
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  // TODO: throw an Error when res.ok is false
  // TODO: return a new list with the task from the reply
  return tasks;
}
