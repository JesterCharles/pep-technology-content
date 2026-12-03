const lessons = [
  { id: 'a1', title: 'JSX', done: true },
  { id: 'b2', title: 'Props', done: false },
  { id: 'c3', title: 'State', done: false },
];

function Todo() {
  // TODO: Keep only the lessons not done yet.
  const open = lessons;

  return (
    <ul>
      {/* TODO: Show one li per open lesson's title. */}
      {/* TODO: Key each li by a value from its lesson. */}
    </ul>
  );
}
