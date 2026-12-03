async function loginWithCookie(fetch, email, password) {
  // TODO: POST JSON to /api/login, credentials included
  
  // TODO: return { user } on success, { error } on a 401
  
}

// TODO: send the cookie with this request
function getOrders(fetch) {
  return fetch('/api/orders');
}

// TODO: send the token as a Bearer header
function getOrdersWithJwt(fetch, token) {
  return fetch('/api/orders');
}
