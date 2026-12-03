import { useState } from 'react';

function Score() {
  const [score, setScore] = useState(0);

  function addThree() {
    // TODO: Make one press add 3 in total.
    setScore(score + 1);
    setScore(score + 1);
    setScore(score + 1);
  }

  return (
    <button onClick={addThree}>
      Score: {score}
    </button>
  );
}
