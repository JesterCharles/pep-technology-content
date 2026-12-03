function PasswordForm() {
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');
  function change(e) {
    setPw(e.target.value);
  }
  function handleSubmit(event) {
    event.preventDefault();
    setError(
      pw.length < 8
        ? 'Use at least 8 characters'
        : ''
    );
  }
  return (
    <form onSubmit={handleSubmit}>
      {/* TODO: Tie this label to the input. */}
      <label>Password</label>
      {/* TODO: Mark the input invalid and
          link it to the message while there
          is an error. */}
      <input
        type="password"
        value={pw}
        onChange={change}
      />
      {/* TODO: Make this message a live
          region that is on the page before
          the error arrives. */}
      <p>{error}</p>
      <button>Save</button>
    </form>
  );
}
