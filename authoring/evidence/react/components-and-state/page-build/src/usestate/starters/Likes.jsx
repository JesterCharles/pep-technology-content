import { useState } from 'react';

function Likes() {
  // TODO: Keep the count in state, from 0.
  let likes = 0;

  function handleClick() {
    // TODO: Add 1 to the count on screen.
    likes = likes + 1;
  }

  return (
    <button onClick={handleClick}>
      Likes: {likes}
    </button>
  );
}
