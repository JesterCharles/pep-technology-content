// --- .env.local ---
# TODO: Set the orders address, named so Vite exposes it.
ORDERS_URL=

// --- src/api.js ---
// TODO: Read the address from the environment, not a literal.
const base = 'http://prod.example.com';
export function getOrders() {
  return fetch(base + '/api/orders', { credentials: 'include' });
}
