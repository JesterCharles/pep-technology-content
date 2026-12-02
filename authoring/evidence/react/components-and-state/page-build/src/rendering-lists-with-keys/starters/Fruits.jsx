import { useState } from 'react';

const start = [
  { id: 'f1', name: 'Apples' },
  { id: 'f2', name: 'Bananas' },
  { id: 'f3', name: 'Cherries' },
];

function Fruits() {
  const [fruits, setFruits] = useState(start);
  const reverse = () =>
    setFruits([...fruits].reverse());

  const rows = fruits.map((fruit, i) => (
    // TODO: Key each row so its star stays with its fruit.
    <Row key={i} name={fruit.name} />
  ));

  return (
    <div>
      <button onClick={reverse}>
        Reverse
      </button>
      <ul>{rows}</ul>
    </div>
  );
}
