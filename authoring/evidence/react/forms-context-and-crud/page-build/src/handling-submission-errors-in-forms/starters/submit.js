async function submit(fetch, values) {
  // TODO: no email? return its field error, send nothing

  // TODO: catch a failed request (try and catch)
  const res = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  // TODO: sort the reply: ok, 400, anything else
  return { ok: true };
}
