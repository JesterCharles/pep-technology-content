import { useState, useEffect } from 'react';

function Ticket({ ticketId, theme }) {
  const [ticket, setTicket] =
    useState(null);

  useEffect(() => {
    // TODO: Load /api/tickets/ plus the id into state.
  // TODO: Load again only when the ticket shown changes.
  });

  if (!ticket) {
    return <p>Loading</p>;
  }
  return (
    <article className={theme}>
      {ticket.title}
    </article>
  );
}
