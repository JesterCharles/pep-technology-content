import { useState } from 'react';

export default function Likes({ start = 0 }) {
  const [likes, setLikes] = useState(start);
  return (
    <section className="card" aria-live="polite">
      <Counter value={likes} label="Likes (so far)" />
      <button type="button" onClick={() => setLikes(likes + 1)}>
        Like ({likes}) {likes > 9 ? <strong>lots</strong> : null}
      </button>
      <>{[1, 2].map((n) => <span key={n}>{n}</span>)}</>
    </section>
  );
}
