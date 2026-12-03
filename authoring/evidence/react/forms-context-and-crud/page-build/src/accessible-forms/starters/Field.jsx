function Field({ error }) {
  return (
    <div>
      {/* TODO: Show that Email is required. */}
      <label htmlFor="email">Email</label>
      {/* TODO: Mark the input invalid and
          link it to the message while there
          is an error. */}
      <input type="email" id="email" />
      {/* TODO: Show the message, with an id,
          only while there is an error. */}
      <p>{error}</p>
    </div>
  );
}
