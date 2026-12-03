import { useState } from 'react';

function Reps() {
  // TODO: Keep the count in state, from 0.
  let reps = 0;

  function addOne() {
    // TODO: Add 1 so two calls in a row add 2.
    reps = reps + 1;
  }

  function addTwo() {
    addOne();
    addOne();
  }

  function reset() {
    // TODO: Set the count back to 0.
  }

  return (
    <div>
      <p>Reps: {reps}</p>
      <button onClick={addOne}>
        +1
      </button>
      <button onClick={addTwo}>
        +2
      </button>
      <button onClick={reset}>
        Reset
      </button>
    </div>
  );
}
