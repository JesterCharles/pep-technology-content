import { useState } from 'react';

const start = [
  { sku: 'mk1', name: 'Milk', qty: 2 },
  { sku: 'br4', name: 'Bread', qty: 0 },
  { sku: 'eg2', name: 'Eggs', qty: 2 },
  { sku: 'ri7', name: 'Rice', qty: 1 },
];

const byName = (a, b) =>
  a.name.localeCompare(b.name);

function Shopping() {
  const [list, setList] = useState(start);
  const sortList = () =>
    setList([...list].sort(byName));

  // TODO: Keep only items with a qty above 0.
  const needed = list;

  return (
    <div>
      <button onClick={sortList}>
        Sort A-Z
      </button>
      <ul>
        {/* TODO: Show a Row for each needed item. */}
        {/* TODO: Key each Row so its tick follows it. */}
      </ul>
    </div>
  );
}
