function RequireAuth({ user, children }) {
  // TODO: no user: return a redirect to /login, replacing history
  
  // TODO: a user: return the children
  return null;
}

function Toolbar({ user }) {
  return (
    <div>
      <button>View</button>
      {/* TODO: show Delete to admins only */}
      <button>Delete</button>
    </div>
  );
}
