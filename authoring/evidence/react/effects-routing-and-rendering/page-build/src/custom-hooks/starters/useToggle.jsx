import { useState } from 'react';

// TODO: Write useToggle(initial) here.

function Bulb() {
  // TODO: Use useToggle here, and the same way in Fan.
  const [on, setOn] =
    useState(false);
  function flip() {
    setOn(!on);
  }
  return (
    <button onClick={flip}>
      Bulb: {on ? 'on' : 'off'}
    </button>
  );
}

function Fan() {
  const [on, setOn] =
    useState(true);
  function flip() {
    setOn(!on);
  }
  return (
    <button onClick={flip}>
      Fan: {on ? 'on' : 'off'}
    </button>
  );
}
