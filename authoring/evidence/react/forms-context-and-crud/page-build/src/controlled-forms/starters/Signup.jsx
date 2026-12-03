function Signup() {
  const [name, setName] = useState('');
  const [news, setNews] = useState(false);
  const [track, setTrack] = useState('react');
  const [saved, setSaved] = useState('');
  function handleSubmit(event) {
    // TODO: Stop the reload, then save the text.
  }
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={name}
        onChange={e =>
          setName(e.target.value)}
      />
      {/* TODO: Make the box change news. */}
      <input type="checkbox" />
      {/* TODO: Make the select change track. */}
      <select>
        <option value="react">React</option>
        <option value="spring">Spring</option>
      </select>
      <button>Save</button>
      <p>Saved: {saved}</p>
    </form>
  );
}
