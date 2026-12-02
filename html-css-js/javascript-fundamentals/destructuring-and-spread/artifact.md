# Destructuring and spread

## Objectives

- Extract values from arrays and objects with destructuring, including default values
- Copy and merge arrays and objects with spread syntax
- Predict that a spread copy is shallow: nested objects stay shared

## Teaching

Object destructuring reads properties into variables of the same name. Array destructuring reads by position.

```
const album = { artist: "Nina", year: 1958 };
const { artist, year, tracks = 0 } = album; // tracks: default 0
const [home, away] = ["a", "b"];
```

A default applies only when the value is `undefined`, not when it is `null` or `0`. Destructuring also works in parameters, which you will meet in API code.

Reviewers often suggest it in place of a run of `const x = obj.x;` lines.

Spread `...` expands an array or object into a new one. It gives you new containers without changing the originals.

```
const list = [1, 2];
const more = [...list, 9]; // [1, 2, 9]; list unchanged
const standard = { lang: "en", pageSize: 10 };
const chosen = { pageSize: 25 };
const prefs = { ...standard, ...chosen }; // { lang: "en", pageSize: 25 }
```

When merging objects, later properties win, so order matters: put defaults first and overrides last.

A spread copy is shallow. It makes a new outer object, but nested objects are copied by reference, so both copies share them.

Change a top-level property on the copy and the original keeps its value. Change something inside a nested object and both see it.

`structuredClone(value)` makes a deep copy when you truly need independent nested data.

Arrays of objects behave the same way. A bug report says editing an item in a copied list also changed the original. Here is the code from the report.

```
const a = [{ n: 1 }];
const b = [...a];
b[0].n = 2;
b.push({ n: 3 });
console.log(a.length, a[0].n);
```

## Recap

- Destructuring reads values into variables by name or position, and a default applies only for `undefined`.
- Spread builds new arrays and objects, with later properties winning.
- Spread is shallow: nested objects stay shared between the original and the copy.
- Use `structuredClone` when you need nested data to be independent, or copy the nested object you are changing.

The Quick reference keeps this syntax handy.

## Cheat sheet

The first placeholder.

Put the three names inside braces on the left of `=`, and put the default directly after the name it belongs to.

const user = { id: 7, name: "Ada" }; const point = [3, 4]; // TODO: Unpack name, id and city from user; // city falls back to Unknown. ___ // TODO: Unpack x and y from point. ___ console.log(name, id, city, x, y);

Use one object destructuring statement from user that creates name, id and city with a default for city, and one array destructuring statement from point that creates x and y. The output is Ada 7 Unknown 3 4.

The `settings` line.

Spread two objects inside one pair of braces. The object spread last wins any shared key, so decide which goes last.

const base = { theme: "light", size: 14, }; const saved = { size: 18 }; const older = [1, 2]; const newer = [3]; // TODO: Merge base and saved; saved // wins. const settings = ___; // TODO: Put older then newer in all. const all = ___; // TODO: Make copy a new array of older. const copy = ___; // push adds 9 to the end of copy copy.push(9); console.log(settings, all); console.log(copy, older);

Spread base and then saved into new braces so saved wins, spread older then newer into new brackets for all, and spread older into new brackets for copy. settings ends with size 18, all is [1, 2, 3], and copy ends [1, 2, 9] while older stays [1, 2].

The two boxes after each button press.

Compare the `city` value in the original box with the one in the copy box, and note which copy method is selected.

With a spread copy, changing copy.name leaves original.name alone, but changing copy.address.city also changes original.address.city because both share one nested object. With structuredClone, the nested change does not reach the original.

The `moved` line.

A spread copy makes a new outer array, but the objects inside are the very same ones. Make sure Raj's object is not shared before you change it.

const team = [ { name: "Ana", city: "Lagos" }, { name: "Raj", city: "Pune" }, ]; // TODO: Keep team's Raj in Pune. const moved = [...team]; // TODO: Put Raj in Accra in moved only. moved[1].city = "Accra"; console.log(team[1].city); console.log(moved[1].city);

The copy shares each item object with team, so changing moved[1].city also changes team. Make moved hold its own object for Raj. The output is Pune, then Accra.

Quick reference Close Cheat sheet Destructuring and spread syntax from this topic, with generic examples SyntaxWhat it doesExample `const {`p`,`q`= 1 } =`objReads properties by name; `= 1` is the default when the value is `undefined``const { host, port = 80 } = config;` `const [`lat`,`lng`] =`coordsReads array items by position`const [lat, lng] = coords;` `[...`list`,`x`]`A new array holding the old items, then x`[...queue, job]` `{ ...`theme`, ...`custom`}`A new object; later properties win`{ ...theme, ...custom }`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Destructuring
- MDN: Spread syntax

## Static interaction alternatives

### predict

Question: the object has no role but the code gives role a default; what does line 2 print? const { name, role = "guest" } = { name: "Ada" }; console.log(name, role); Options: Ada undefined; undefined guest; Ada guest; it throws because role is missing. Answer: Ada guest. Destructuring creates a variable per named property; role is missing, so its default applies.

### terminal

Use one object destructuring statement from user that creates name, id and city with a default for city, and one array destructuring statement from point that creates x and y. The output is Ada 7 Unknown 3 4.

### terminal

Spread base and then saved into new braces so saved wins, spread older then newer into new brackets for all, and spread older into new brackets for copy. settings ends with size 18, all is [1, 2, 3], and copy ends [1, 2, 9] while older stays [1, 2].

### explore

With a spread copy, changing copy.name leaves original.name alone, but changing copy.address.city also changes original.address.city because both share one nested object. With structuredClone, the nested change does not reach the original.

### terminal

The copy shares each item object with team, so changing moved[1].city also changes team. Make moved hold its own object for Raj. The output is Pune, then Accra.
