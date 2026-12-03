import { useState } from 'react';

function Tags() {
  const [tags, setTags] = useState([
    'red',
    'green',
  ]);

  function add() {
    // TODO: Add blue last, in a new array.
    tags.push('blue');
    setTags(tags);
  }

  function remove() {
    // TODO: Drop green, in a new array.
    tags.splice(1, 1);
    setTags(tags);
  }

  return (
    <div>
      <p>Tags: {tags.join(', ')}</p>
      <button onClick={add}>
        Add blue
      </button>
      <button onClick={remove}>
        Remove green
      </button>
    </div>
  );
}
