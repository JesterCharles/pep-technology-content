// --- src/main.jsx ---
import { createRoot }
  from 'react-dom/client';
import App from './App.jsx';

const el =
  // TODO: Render into the page's root div.
  document.getElementById('app');
createRoot(el).render(<App />);

// --- src/App.jsx ---
import Card from './Card.jsx';

export default function App() {
  return <Card />;
}

// --- src/Card.jsx ---
// TODO: Export Card so App's import finds it.
function Card() {
  return <p>Mug</p>;
}
