# Review scenarios: markup, layout and JavaScript values

## Objectives

- Choose the labels, input types and native control that make a sign-up form's fields named, checkable by the browser and operable by keyboard
- Calculate a card's rendered width under content-box sizing inside a mobile-first grid, and choose the change that removes sideways scrolling
- Predict the output of code that copies an array of objects with map and object spread, totals it with reduce from an initial value, and compares the total with == and ===

## Teaching

Revisit: Semantic HTML page structure; Forms and HTML5 validation; Accessibility basics.

A teammate built this sign-up page. It works with a mouse, but its structure, its form and its Join control have problems.

```
<div class="top">
  <div class="logo">Book Swap</div>
</div>
<div class="content">
  <h1>Join Book Swap</h1>
  <h3>Your details</h3>
  <form id="join">
    <input id="email" type="text" placeholder="Email">
    <input id="age" type="text" placeholder="Age (16 to 120)">
    <div class="join" onclick="join()">Join</div>
  </form>
</div>
```

Note: inside a `form`, a `<button>` submits the form when pressed, and submission is when the browser runs its checks.

Every option also wraps the logo row in `header` and the rest in `main`, and changes `h3` to `h2`. Compare only their other changes.

Revisit: The box model; Grid; Responsive, mobile-first layout.

Book Swap lists its books as cards. On a 390 px phone the list scrolls sideways. In DevTools the grid's single column measures 358 px. Here is the stylesheet:

```
.books { display: grid; grid-template-columns: 1fr; gap: 16px; }
@media (min-width: 768px) {
  .books { grid-template-columns: repeat(3, 1fr); }
}
.card { width: 100%; padding: 16px; border: 3px solid; }
```

One reminder: `width: 100%` means the full width of the space the card sits in, here its grid column, and the card's `box-sizing` decides what that width covers. Interviewers often ask you to explain the box model with numbers like these.

Revisit: Arrays and objects: map, filter, reduce; Destructuring and spread; let, const and ===.

In this Node.js script, a teammate backs up the shelf by copying each book with `map` and object spread, then edits the backup to try a change.

```
const shelf = [
  { title: "Dune", copies: 2, tags: ["sci-fi"] },
  { title: "Emma", copies: 0, tags: [] }
];
const backup = shelf.map((book) => ({ ...book }));
backup[0].copies = 5;
backup[0].tags.push("classic");

const total = shelf.reduce((sum, book) => sum + book.copies, 0);
console.log(total, shelf[0].tags.length);
console.log(total == "2", total === "2");
```

Interviewers often show a snippet like this and ask what it prints.

## Recap

- Reach for native HTML first: semantic regions, a heading outline without skipped levels, a visible `label` for every field, input types and rules the browser can check, and a real `<button>` that submits the form. The server still checks every rule again.
- Under the default `content-box`, padding and border are added to the width; `box-sizing: border-box` keeps the whole box at the width you set. Fix overflow at its cause instead of hiding it.
- Mobile-first CSS writes the narrow layout as the base and adds columns with `min-width` queries.
- Spread copies one level deep: copying each object with `map` and spread separates their own properties, but nested arrays and objects stay shared. Give `reduce` its initial value, and compare with `===` by default.

The Quick reference keeps this syntax handy.

## Cheat sheet

The two fields and the Join control in the markup.

For each, say what names it once someone has typed, what the browser can check about its value, and whether it can be reached with Tab.

Another hint Hint 2 of 2 for Activity 2

One field and one control in each option.

Pick the age field and ask which input types its range rules work on. Then pick the Join control and ask what Enter and Space do when it has focus.

- The placeholders stay as the field names; email `type="email" required`; age `type="number" min="16" max="120" required`; Join becomes a `<button>`.: not correct. A placeholder is not a label: it disappears as soon as someone types, and a screen reader may announce only "edit text". Each field needs a visible `label` linked to it.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age `type="number" min="16" max="120" required`; Join becomes a `<button>`.: correct. Each field has a name that stays visible, and the browser can check an empty, malformed or out-of-range value. The native button is in the Tab order, works with Enter and Space, and submits the form, which is when those checks run. The server must still check every rule again.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age `type="number" min="16" max="120" required`; the Join `div` gets `role="button"` and `tabindex="0"`.: not correct. The role changes only what assistive technology is told, and `tabindex` only makes the `div` focusable. Enter and Space still do nothing, and a `div` never submits the form, so the browser checks never run. A native `<button>` gives all of this at once.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age stays `type="text"` with `min="16" max="120" required`; Join becomes a `<button>`.: not correct. `min` and `max` apply to types such as number and date and do nothing on a text field, so "abc" or 7 would pass the browser check. The age field needs `type="number"`.

The `.card` rule and the 358 px column.

Check which `box-sizing` the card uses when none is set, then decide whether the 358 px holds the content only or the whole box.

Another hint Hint 2 of 2 for Activity 3

The padding and border values on `.card`.

Under the default model, add the left and right padding and the left and right border to the content width. Then ask which change makes the whole box, not just the content, equal to the column.

- 358 px. Add `overflow-x: hidden` to `body`.: not correct. The card is wider than its column, because padding and border are added to the 358 px, and hiding the scrollbar only cuts the overflowing part off. Fix the size that causes the overflow instead.
- 390 px. Add `box-sizing: border-box` to `.card`.: not correct. 390 px adds the padding but forgets the border: under the default `content-box`, the border is added on the left and the right too.
- 396 px. Add `box-sizing: border-box` to `.card`.: correct. Under the default `content-box`, 100% sizes only the content: 358 + 16 + 16 of padding + 3 + 3 of border = 396 px, 38 px wider than the column. With `border-box`, the 358 px includes padding and border, and the content shrinks to fit.
- 396 px. Change the media query to `max-width: 768px`.: not correct. `max-width: 768px` matches every screen up to 768 px, this 390 px phone included, so the phone gets three narrow columns instead of one, and each card still overflows its column. Mobile-first CSS keeps the narrow layout as the base and adds `min-width` queries.

The line that builds `backup` and the two lines that change it.

Decide whether `backup[0]` is the same object as `shelf[0]` once `map` returns a spread copy of each book. Then decide whether the `tags` array inside that copy is a new array or the same one.

Another hint Hint 2 of 2 for Activity 4

The `reduce` call and the second `console.log`.

Add up the copies of the books `shelf` holds now, starting from 0. Then compare that number with the string `"2"` once with type conversion and once without.

- ```
  2 2
  true false
  ```
  : correct. `map` returns a new object for each book, so setting `backup[0].copies` leaves `shelf[0]` at 2, and `reduce` from 0 gives 2 + 0 = 2. Spread copies only one level deep: the `tags` array is shared, so the push shows in `shelf` too, making its length 2. `2 == "2"` converts and is `true`; `2 === "2"` is `false`.
- ```
  5 2
  false false
  ```
  : not correct. That would be true if `backup` held the same objects, as a plain array spread does. Here `map` builds a new object for each book, so `shelf[0].copies` stays 2. Only the nested `tags` array is shared.
- ```
  2 1
  true false
  ```
  : not correct. The copies are separate, but object spread is shallow: the copy's `tags` points to the same array as the original's, so the push changes the array `shelf` sees too.
- ```
  2 2
  false false
  ```
  : not correct. `==` converts the string `"2"` to the number 2 before comparing, so it gives `true`. Only `===` refuses to compare across types.

Quick reference Close Cheat sheet Markup, CSS and JavaScript syntax from this review, with generic examples SyntaxWhat it doesExample `<label for="`id`">`A visible name linked to a field with the same id`<label for="qty">Quantity</label>` `min` and `max`Set the smallest and largest value a field accepts`<input id="qty" type="number" min="1" max="9" required>` `box-sizing`Chooses how the width relates to padding and border`.box { box-sizing: border-box; }` `@media (min-width:`size`)`Rules for wider screens, added on top of a narrow base`@media (min-width: 768px) { /* wider */ }` `list.map((item) => ({ ...item }))`Builds a new array of new objects from the old ones`const copies = list.map((x) => ({ ...x }))` `reduce(`fn`,`start`)`start is the first running total`list.reduce((sum, x) => sum + x.n, 0)` `==` and `===`Two ways to compare values for equality`a === b`

## Sources

Claims on this page were checked against these official sources, retrieved 2026-11-09.

- WHATWG HTML: Sections
- MDN: the label element
- MDN: placeholder attribute
- MDN: Constraint validation
- MDN: min attribute
- MDN: the button element
- MDN: ARIA button role
- MDN: box-sizing
- MDN: Using media queries
- MDN: Spread syntax
- MDN: Array.prototype.map()
- MDN: Array.prototype.reduce()
- MDN: Equality comparisons and sameness

## Static interaction alternatives

### mcq

- The placeholders stay as the field names; email `type="email" required`; age `type="number" min="16" max="120" required`; Join becomes a `<button>`.: not correct. A placeholder is not a label: it disappears as soon as someone types, and a screen reader may announce only "edit text". Each field needs a visible `label` linked to it.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age `type="number" min="16" max="120" required`; Join becomes a `<button>`.: correct. Each field has a name that stays visible, and the browser can check an empty, malformed or out-of-range value. The native button is in the Tab order, works with Enter and Space, and submits the form, which is when those checks run. The server must still check every rule again.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age `type="number" min="16" max="120" required`; the Join `div` gets `role="button"` and `tabindex="0"`.: not correct. The role changes only what assistive technology is told, and `tabindex` only makes the `div` focusable. Enter and Space still do nothing, and a `div` never submits the form, so the browser checks never run. A native `<button>` gives all of this at once.
- A visible `label` per field, its `for` matching the field's `id`; email `type="email" required`; age stays `type="text"` with `min="16" max="120" required`; Join becomes a `<button>`.: not correct. `min` and `max` apply to types such as number and date and do nothing on a text field, so "abc" or 7 would pass the browser check. The age field needs `type="number"`.

### mcq

- 358 px. Add `overflow-x: hidden` to `body`.: not correct. The card is wider than its column, because padding and border are added to the 358 px, and hiding the scrollbar only cuts the overflowing part off. Fix the size that causes the overflow instead.
- 390 px. Add `box-sizing: border-box` to `.card`.: not correct. 390 px adds the padding but forgets the border: under the default `content-box`, the border is added on the left and the right too.
- 396 px. Add `box-sizing: border-box` to `.card`.: correct. Under the default `content-box`, 100% sizes only the content: 358 + 16 + 16 of padding + 3 + 3 of border = 396 px, 38 px wider than the column. With `border-box`, the 358 px includes padding and border, and the content shrinks to fit.
- 396 px. Change the media query to `max-width: 768px`.: not correct. `max-width: 768px` matches every screen up to 768 px, this 390 px phone included, so the phone gets three narrow columns instead of one, and each card still overflows its column. Mobile-first CSS keeps the narrow layout as the base and adds `min-width` queries.

### mcq

- ```
  2 2
  true false
  ```
  : correct. `map` returns a new object for each book, so setting `backup[0].copies` leaves `shelf[0]` at 2, and `reduce` from 0 gives 2 + 0 = 2. Spread copies only one level deep: the `tags` array is shared, so the push shows in `shelf` too, making its length 2. `2 == "2"` converts and is `true`; `2 === "2"` is `false`.
- ```
  5 2
  false false
  ```
  : not correct. That would be true if `backup` held the same objects, as a plain array spread does. Here `map` builds a new object for each book, so `shelf[0].copies` stays 2. Only the nested `tags` array is shared.
- ```
  2 1
  true false
  ```
  : not correct. The copies are separate, but object spread is shallow: the copy's `tags` points to the same array as the original's, so the push changes the array `shelf` sees too.
- ```
  2 2
  false false
  ```
  : not correct. `==` converts the string `"2"` to the number 2 before comparing, so it gives `true`. Only `===` refuses to compare across types.
