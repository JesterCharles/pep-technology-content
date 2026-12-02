# Updating state immutably

## Objectives

- Update an object in state by copying it with spread syntax instead of mutating it, including one nested object
- Add, remove and replace items of an array in state with non-mutating operations (spread, filter, map)
- Identify a mutation bug, such as push or direct property assignment, that leaves the screen unchanged, and fix it

## Teaching

React decides whether to render by comparing the old and new state with `Object.is`. For objects and arrays that compares identity, meaning whether it is the very same object, not what it contains. Hand it the same object and it sees no change.

So treat state as read-only and pass the setter a new value. For an array:

| Change | Changes the array in state (avoid) | Makes a new array (use) |
| --- | --- | --- |
| Add | `push` | `[...cart, product]` |
| Remove | `splice`, `pop` | `cart.filter(p => p.sku !== sku)` |
| Replace one item | `cart[i] = x` | `cart.map(...)`, returning a copy of the changed item |
| Sort | `sort()`, `reverse()` in place | `[...cart].sort(byPrice)` |

As in the JavaScript fundamentals module, spread copies an object's properties into a new one, and a later property overrides an earlier one:

```
const next = { ...book, title: 'Dune' };
```

Spread is shallow: nested objects are shared, not copied. So copy at every level you change:

```
{ ...book, shelf: { ...book.shelf, room: 4 } }
```

An array of objects needs both: a new array, and a new object for the item you change. When a screen does not change after an update, look for a mutation first.

## Recap

- Pass the setter a new array to add or remove items.
- Copy each object level you change, with spread.
- Inside an array, copy the item you change as well as the array.

The Quick reference keeps this syntax handy.

## Cheat sheet

Click both buttons in the preview first.

Leave `tags` alone: hand the setter an array built from it.

import { useState } from 'react'; function Tags() { const [tags, setTags] = useState([ 'red', 'green', ]); function add() { // TODO: Add blue last, in a new array. tags.push('blue'); setTags(tags); } function remove() { // TODO: Drop green, in a new array. tags.splice(1, 1); setTags(tags); } return ( <div> <p>Tags: {tags.join(', ')}</p> <button onClick={add}> Add blue </button> <button onClick={remove}> Remove green </button> </div> ); }

Start in `newLead`.

Pass the setter a new object that starts with all the team's properties, then overrides one.

Another hint Hint 2 of 2 for Activity 3

Then `move`.

Two objects change: the team and its office. Spread at both levels, overriding city in the inner one.

import { useState } from 'react'; function Team() { const [team, setTeam] = useState({ lead: 'Ada', office: { city: 'Leeds', zip: 'LS1', }, }); function newLead() { // TODO: Make Grace lead in a new team object. team.lead = 'Grace'; setTeam(team); } function move() { // TODO: Move to York in new objects; keep the zip. team.office.city = 'York'; setTeam(team); } const { city, zip } = team.office; return ( <div> <p> {team.lead}: {city} {zip} </p> <button onClick={newLead}> New lead </button> <button onClick={move}> Move to York </button> </div> ); }

Remove works like Remove green.

For Rename, the Rain track needs its own new object, as the team did in New lead.

import { useState } from 'react'; function Playlist() { const [tracks, setTracks] = useState([ { code: 'c1', title: 'Rain' }, { code: 'c2', title: 'Coast' }, { code: 'c3', title: 'Dawn' }, ]); function removeCoast() { // TODO: Drop only the track whose code is c2. } function renameRain() { // TODO: Retitle track c1 to Sky, as a new object. tracks[0].title = 'Sky'; setTracks([...tracks]); } const titles = tracks.map(t => t.title); return ( <div> <p>{titles.join(', ')}</p> <button onClick={removeCoast}> Remove Coast </button> <button onClick={renameRain}> Rename Rain </button> </div> ); }

Quick reference Close Cheat sheet Immutable update syntax from this topic, with generic examples Command or syntaxWhat it doesExample `{ ...`obj`,`key`:`value`}`New object with one property replaced`{ ...book, title: 'Dune' }` `{ ...`obj`,`inner`: { ...`obj`.`inner`,`k`} }`Also copies the nested level you change`{ ...book, shelf: { ...book.shelf, room: 4 } }` `[...`arr`,`item`]`New array, item last`[...cart, product]` arr`.filter(`fn`)`New array of the items that pass`cart.filter(p => p.sku !== sku)` arr`.map(`fn`)`New array; return a copy for the item you change`cart.map(p => ({ ...p, qty: 1 }))` `[...`arr`].sort(`fn`)`Sorts a copy, never state`[...cart].sort(byPrice)`

## Sources

Official sources checked on 30 November and 2 December 2026.

- MDN: Spread syntax (...) (description: spread copies own properties, one level deep)
- react.dev: Updating objects in state (treat state as read-only, copying objects with the spread syntax, updating a nested object)
- react.dev: Updating arrays in state (updating arrays without mutation, updating objects inside arrays)
- react.dev: useState (set functions: a next value identical by `Object.is` skips the re-render)

## Static interaction alternatives

### predict

Question: tags starts as an array holding red. An Add handler pushes blue onto tags, then passes tags to setTags. It runs once. What does the tag list show? Options: red and blue; still just red; just blue; an error. Answer: still just red. React compared the old and new value with Object.is. It was one object, so it skipped the render, even though its contents changed.

### terminal

Editor activity: Tags.jsx starts with the tags red and green. Add blue pushes onto the tags array and Remove green splices it, and each passes that same array to setTags, so the screen keeps reading Tags: red, green. The task is to make each button pass the setter a new array: Add blue shows blue last, and Remove green drops only green.

### terminal

Editor activity: Team.jsx shows Ada: Leeds LS1 from a team object with a nested office. New lead assigns into the team and Move to York assigns into its office, and each passes the same team to setTeam, so nothing changes on screen. The task is to make New lead show Grace and Move to York show York with LS1 kept, by copying each object level that changes.

### terminal

Editor activity: Playlist.jsx lists the tracks Rain, Coast and Dawn. Remove Coast does nothing yet, and Rename Rain changes the Rain track object already in state before passing a copied array. The task is to make Remove Coast drop only that track and Rename Rain change only that track, as a new object, without changing the tracks in state.
