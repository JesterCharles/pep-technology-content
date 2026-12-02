import { useState, useEffect } from 'react';

function Invoices({ client }) {
  const [status, setStatus] =
    useState('loading');
  const [list, setList] =
    useState([]);

  useEffect(() => {
    const controller =
      new AbortController();
    async function load() {
      setStatus('loading');
      const res = await fetch(
        '/api/invoices/' + client,
        { signal: controller.signal }
      );
      // TODO: Treat a reply outside 200-299 as an error.
      setList(await res.json());
      setStatus('success');
    }
    load().catch(err => {
      // TODO: Show nothing new for a cancelled request.
      setStatus('error');
    });
    return () => controller.abort();
  }, [client]);

  if (status === 'loading') {
    return <p>Loading…</p>;
  }
  if (status === 'error') {
    return <p>Could not load.</p>;
  }
  // TODO: Say "No invoices yet." for an empty list.
  return (
    <p>Invoices: {list.length}</p>
  );
}
