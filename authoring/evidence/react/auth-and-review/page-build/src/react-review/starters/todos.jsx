function Todos() {
  const [todos, setTodos] = useState([
    { id: 'a', title: 'Learn', done: false },
    { id: 'b', title: 'Build', done: false },
  ]);
  function toggle(id) {
    // TODO: Build new state, not an edit of state.
    const todo = todos.find(t => t.id === id);
    todo.done = !todo.done;
    setTodos(todos);
  }
  return (
    <ul>
      {todos.map((t, i) => (
        // TODO: Key each row from its data.
        <li key={i}>
          <button
            onClick={() => toggle(t.id)}
          >
            {t.title}:{' '}
            {t.done ? 'done' : 'open'}
          </button>
        </li>
      ))}
    </ul>
  );
}
