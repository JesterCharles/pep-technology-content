import { useState, useEffect } from 'react';

function Assignee({ personId }) {
  const [person, setPerson] =
    useState(null);

  useEffect(() => {
    // TODO: Load /api/people/ plus the id into state.

    // TODO: Make a late reply for an old person do nothing.
  // TODO: Load again when another person must show.
  }, []);

  if (!person) {
    return <p>Loading</p>;
  }
  return <p>{person.name}</p>;
}
