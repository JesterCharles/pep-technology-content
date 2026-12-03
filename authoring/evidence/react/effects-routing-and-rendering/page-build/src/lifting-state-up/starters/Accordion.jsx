import { useState } from 'react';

// TODO: Take open/closed and a show handler from props.
function Panel({ title, children }) {
  const [open, setOpen] =
    useState(false);
  function show() {
    setOpen(true);
  }
  return (
    <section>
      <h3>{title}</h3>
      {open ? (
        <p>{children}</p>
      ) : (
        <button onClick={show}>
          Show
        </button>
      )}
    </section>
  );
}

function Accordion() {
  // TODO: Keep which panel is open; start with the first.
  return (
    <main>
      <Panel title="Hours">
        Open nine to five
      </Panel>
      <Panel title="Returns">
        Within thirty days
      </Panel>
    </main>
  );
}
