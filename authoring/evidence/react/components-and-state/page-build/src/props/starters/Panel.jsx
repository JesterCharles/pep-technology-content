// TODO: Show Note when a panel has no title.
function Panel() {
  return (
    <section className="panel">
      <h3>Title goes here</h3>
      {/* TODO: Show each panel's paragraph here, under its heading. */}
    </section>
  );
}

function App() {
  return (
    <main>
      {/* TODO: Make this panel's heading read Tip. */}
      <Panel><p>Save often</p></Panel>
      <Panel><p>Back up your work</p></Panel>
    </main>
  );
}