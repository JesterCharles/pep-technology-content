function handleStatus(status, { clearAuth, navigate, showNotAllowed, location }) {
  if (status === 401) {
    clearAuth();
    navigate('/login', { state: { from: location }, replace: true });
  } else if (status === 403) {
    showNotAllowed();
  }
}

async function loadOrders(fetch, handlers) {
  const res = await fetch('/api/orders');
  // TODO: if the response is not ok, let handleStatus react
  
  // TODO: otherwise return the orders (the parsed JSON)
  return null;
}

async function signOut(fetch, { clearAuth, navigate }) {
  // TODO: POST /api/logout, then clear auth and go to /login
  
}
