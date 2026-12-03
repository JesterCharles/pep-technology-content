function Row({ name, qty }) {
  const [got, setGot] = useState(false);
  const label = got ? 'Got it' : 'Need';
  const flip = () => setGot(!got);
  return (
    <li>
      {name} x{qty} <button onClick={flip}>{label}</button>
    </li>
  );
}
