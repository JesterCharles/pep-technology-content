function Layout() {
  return (
    <main>
      <nav>Shop nav</nav>
      {/* TODO: Show child pages under the nav. */}
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/"
        element={<Layout />}>
        <Route index
          element={<Home />} />
        {/* TODO: Open Product at /products/<sku>. */}
      </Route>
    </Routes>
  );
}

function Home() {
  return <p>Home page</p>;
}

function Product() {
  // TODO: Read the sku from the URL.
  const sku = '?';
  return <p>Product {sku}</p>;
}
