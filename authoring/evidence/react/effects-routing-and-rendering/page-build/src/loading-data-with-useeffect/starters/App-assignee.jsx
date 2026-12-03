import { useState } from 'react';

function App() {
  const [id, setId] = useState(1);
  function showSecond() {
    setId(2);
  }
  return (
    <div>
      <button onClick={showSecond}>
        Show person 2
      </button>
      <Assignee personId={id} />
    </div>
  );
}
