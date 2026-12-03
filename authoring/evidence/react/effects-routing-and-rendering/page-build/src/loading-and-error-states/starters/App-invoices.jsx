import { useState } from 'react';

const CLIENTS = [
  'acme', 'birch', 'cedar',
];

function App() {
  const [client, setClient] =
    useState('acme');
  return (
    <div>
      {CLIENTS.map(c => (
        <button
          key={c}
          onClick={() =>
            setClient(c)}>
          {c}
        </button>
      ))}
      <Invoices client={client} />
    </div>
  );
}
