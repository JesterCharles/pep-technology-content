const orders = [
  { id: 7, name: 'Desk lamp' },
  { id: 8, name: 'Chair' },
];

function Order() {
  const { id } = useParams();
  // TODO: Find the order the URL asks for.
  const order = orders.find(
    (o) => o.id === id
  );
  return order
    ? <p>Order: {order.name}</p>
    : <p>No such order</p>;
}

function Layout() {
  return (
    <main>
      <nav>Shop nav</nav>
      <Outlet />
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* TODO: Show this page under the nav. */}
      <Route path="orders/:id"
        element={<Order />} />
      <Route path="/"
        element={<Layout />}>
        <Route index
          element={<Home />} />
        {/* TODO: Show Page not found for other URLs. */}
      </Route>
    </Routes>
  );
}

function Home() {
  return <p>Home page</p>;
}
