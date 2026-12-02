import { useState } from 'react';

function Team() {
  const [team, setTeam] = useState({
    lead: 'Ada',
    office: {
      city: 'Leeds',
      zip: 'LS1',
    },
  });

  function newLead() {
    // TODO: Make Grace lead in a new team object.
    team.lead = 'Grace';
    setTeam(team);
  }

  function move() {
    // TODO: Move to York in new objects; keep the zip.
    team.office.city = 'York';
    setTeam(team);
  }

  const { city, zip } = team.office;
  return (
    <div>
      <p>
        {team.lead}: {city} {zip}
      </p>
      <button onClick={newLead}>
        New lead
      </button>
      <button onClick={move}>
        Move to York
      </button>
    </div>
  );
}
