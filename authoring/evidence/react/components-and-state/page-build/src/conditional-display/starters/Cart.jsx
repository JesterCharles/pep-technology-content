function Cart({
  lines,
  discount,
  closed,
}) {
  // TODO: Render nothing while the shop is closed.
  return (
    <footer>
      {/* TODO: Show Empty cart when there are no lines. */}
      <button>Checkout</button>
      {/* TODO: Show the discount only when above 0. */}
      {discount && (
        <p>Discount: {discount}</p>
      )}
    </footer>
  );
}

function App() {
  return (
    <>
      <Cart lines={0} discount={0} />
      <Cart lines={2} discount={5} />
      <Cart lines={2} closed />
    </>
  );
}
