import { useState } from 'react';

function Playlist() {
  const [tracks, setTracks] = useState([
    { code: 'c1', title: 'Rain' },
    { code: 'c2', title: 'Coast' },
    { code: 'c3', title: 'Dawn' },
  ]);

  function removeCoast() {
    // TODO: Drop only the track whose code is c2.
  }

  function renameRain() {
    // TODO: Retitle track c1 to Sky, as a new object.
    tracks[0].title = 'Sky';
    setTracks([...tracks]);
  }

  const titles = tracks.map(t => t.title);
  return (
    <div>
      <p>{titles.join(', ')}</p>
      <button onClick={removeCoast}>
        Remove Coast
      </button>
      <button onClick={renameRain}>
        Rename Rain
      </button>
    </div>
  );
}
