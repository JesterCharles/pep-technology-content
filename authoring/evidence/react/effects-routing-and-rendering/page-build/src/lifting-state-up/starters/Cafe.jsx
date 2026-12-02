import { useState } from 'react';

const PRICES = { tea: 3, coffee: 4 };
const DRINKS = ['tea', 'coffee'];

function Menu() {
  // TODO: Ask Cafe to add the drink instead.
  const [order, setOrder] =
    useState([]);
  function add(drink) {
    setOrder([...order, drink]);
  }
  return (
    <div>
      {DRINKS.map(d => (
        <button
          key={d}
          onClick={() => add(d)}>
          Add {d}
        </button>
      ))}
    </div>
  );
}

function Bill() {
  // TODO: Work the total out from the order.
  const [total, setTotal] =
    useState(0);
  return <p>Total: ${total}</p>;
}

function Cafe() {
  // TODO: Keep the order here and share it.
  return (
    <main>
      <Menu />
      <Bill />
    </main>
  );
}
