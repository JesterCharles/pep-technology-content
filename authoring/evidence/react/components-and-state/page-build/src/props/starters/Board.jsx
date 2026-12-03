// TODO: Count a missing bonus as 0.
function Score(props) {
  // TODO: Show points plus bonus without changing its props.
  props.points = props.points + props.bonus;
  return <li className="score">{props.name}: {props.points}</li>;
}

// TODO: Show Board's title and the scores nested in it.
function Board() {
  return (
    <section className="board">
      <h3>Title goes here</h3>
      <ul>{/* nested scores go here */}</ul>
    </section>
  );
}

function App() {
  return (
    <Board title="Week 1">
      <Score name="Ada" points={10} bonus={5} />
      <Score name="Grace" points={8} />
    </Board>
  );
}