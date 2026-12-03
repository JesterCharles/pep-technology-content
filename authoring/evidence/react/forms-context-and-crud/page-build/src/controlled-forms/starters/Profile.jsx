function Profile() {
  const [city, setCity] = useState('Lisbon');
  const [saved, setSaved] = useState('');
  function handleSubmit(event) {
    // TODO: Stop the reload, then save city.
  }
  return (
    <form onSubmit={handleSubmit}>
      {/* TODO: Make typing update city. */}
      <input defaultValue={city} />
      <p>Preview: {city}</p>
      <button>Save</button>
      <p>Saved: {saved}</p>
    </form>
  );
}
