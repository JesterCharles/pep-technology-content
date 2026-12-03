// --- src/math.js ---
export default function add(a, b) { return a + b; }
export const PI = 3.14;

// --- src/App.jsx ---
// TODO: Bring in add and PI the way math.js exports them.
import { add }, PI from 'math.js';
export default function App() {
  return <p>{add(1, PI)}</p>;
}
