function TaskForm() {
  // TODO: Get the navigate function here.

  function save() {
    // TODO: Go to /tasks; Back skips the form.
  }
  function cancel() {
    // TODO: Use navigate to go back one history entry.
  }
  return (
    <div>
      <button onClick={save}>
        Save
      </button>
      <button onClick={cancel}>
        Cancel
      </button>
    </div>
  );
}
