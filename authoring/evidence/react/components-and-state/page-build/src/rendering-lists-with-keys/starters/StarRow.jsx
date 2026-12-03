function Row({ name }) {
  const [on, setOn] = useState(false);
  const label = on ? 'Starred' : 'Star';
  const flip = () => setOn(!on);
  return (
    <li>
      {name} <button onClick={flip}>{label}</button>
    </li>
  );
}
