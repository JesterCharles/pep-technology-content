async function handleSubmit(fetch, state) {
  // TODO: empty email? field error, send nothing

  // TODO: a failed request returns a form message
  const res = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: state.email,
      name: state.name,
    }),
  });
  // TODO: return the next state for this reply
  return state;
}
