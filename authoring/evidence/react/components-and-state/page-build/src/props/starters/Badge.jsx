function Badge({ name, level = 'learner' }) {
  return <p className="badge">{name} ({level})</p>;
}