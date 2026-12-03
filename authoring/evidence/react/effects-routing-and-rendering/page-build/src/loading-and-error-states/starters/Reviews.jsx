import { useState, useEffect } from 'react';

function Reviews({ shop }) {
  const [status, setStatus] =
    useState('loading');
  const [reviews, setReviews] =
    useState([]);

  useEffect(() => {
    async function load() {
      const res = await fetch(
        '/api/reviews/' + shop
      );
      // TODO: Treat a reply outside 200-299 as an error.
      setReviews(await res.json());
      setStatus('success');
    }
    // TODO: Show the error screen if the request fails.
    load();
  }, [shop]);

  if (status === 'loading') {
    return <p>Loading…</p>;
  }
  if (status === 'error') {
    return <p>Could not load.</p>;
  }
  return (
    <p>Reviews: {reviews.length}</p>
  );
}
