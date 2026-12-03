import { useState } from 'react';

// requests() counts this page's practice requests.
function App() {
  const [id, setId] = useState(7);
  const [theme, setTheme] =
    useState('light');
  function nextTicket() {
    setId(id + 1);
  }
  function flipTheme() {
    setTheme(theme === 'light'
      ? 'dark' : 'light');
  }
  return (
    <div>
      <button onClick={nextTicket}>
        Next ticket
      </button>
      <button onClick={flipTheme}>
        Theme
      </button>
      <Ticket
        ticketId={id}
        theme={theme}
      />
      <p>Requests: {requests()}</p>
    </div>
  );
}
