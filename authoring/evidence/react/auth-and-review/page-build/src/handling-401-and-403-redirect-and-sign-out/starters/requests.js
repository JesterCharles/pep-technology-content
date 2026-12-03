// handleStatus(status, handlers) is provided by the page: it reacts to a 401 or a 403.

async function loadOrders(fetch, handlers) {
  const res = await fetch('/api/orders');
  // TODO: if the response is not ok, let handleStatus react
  
  // TODO: otherwise return the orders (the parsed JSON)
  return null;
}

async function signOut(fetch, { clearAuth, navigate }) {
  // TODO: POST /api/logout, then clear auth and go to /login
  
}
