// TODO: Make the card a component App can render.
function seatsCard() {
  const total = 30;
  const taken = 12;
  return (
    <section>
      {/* TODO: Write this attribute the JSX way. */}
      <h3 class="title">Workshop</h3>
      {/* TODO: Show the number of open seats. */}
      <p>Open: total - taken</p>
    </section>
  );
}

function App() {
  return (
    <main>
      <seatsCard />
    </main>
  );
}
