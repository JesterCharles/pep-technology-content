function Greeter() {
  const [name, setName] = useState('Ada');
  function change(e) {
    // TODO: Store what was typed in name.
  }
  return (
    <div>
      {/* TODO: Connect the field to change. */}
      <input value={name} />
      <p>Hello, {name}</p>
    </div>
  );
}
