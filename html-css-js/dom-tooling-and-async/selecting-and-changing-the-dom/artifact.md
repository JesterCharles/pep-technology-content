# Selecting and changing the DOM

## Objectives

- Select elements with querySelector and querySelectorAll
- Change text, attributes and classes, and add or remove elements
- Predict the page the DOM shows after a sequence of changes

## Teaching

The DOM (Document Object Model) is the live tree of objects the browser builds from your HTML, one object per element. The CSS selectors you wrote in the HTML and CSS module find elements in it.

```
const one = document.querySelector("#total"); // first match or null
const all = document.querySelectorAll(".row"); // NodeList
one.textContent = "Total: 12"; // change its text
console.log(all.length); // how many matched
```

`querySelector` returns the first match, or `null` when nothing matches. `querySelectorAll` returns a NodeList, a list of every match, empty if nothing matches. To change each one, loop with `all.forEach((el) => { el.textContent = "…"; })`.

Each kind of change has its own method on the element.

```
banner.setAttribute("title", "Sale");
banner.classList.add("open");
banner.classList.remove("closed");
const row = document.createElement("p");
row.textContent = "Bread";
panel.append(row);
oldNode.remove();
```

Prefer `classList` to rewriting `className`, because it leaves other classes alone. A new element appears on the page only once you attach it.

Swapping `className =` for `classList` is a common code-review comment.

Each DOM change works on the page as it is at that moment, so order matters. `querySelector` returns the first match at the time of the call, and new nodes join the tree exactly where you put them.

`prepend` adds at the start and `append` at the end. `lastElementChild` reads whatever is last right now.

Your page throws this error as soon as it loads, and the element really is in the HTML with the id `total`.

```
document.querySelector("#totl").textContent = "5";
// TypeError: Cannot set properties of null (setting 'textContent')
```

A selector that matches nothing is not an error by itself: `querySelector` returns `null` and `querySelectorAll` returns an empty list. The error, or the silence, comes later, where the result is used.

Wrapping the line in `if (el)` stops the error, but the page still does not change. Fix the selector instead.

## Recap

- `querySelector` returns the first match or `null`; `querySelectorAll` returns a list, possibly empty, that you loop over.
- Change text with `textContent`, attributes with `setAttribute` and classes with `classList`.
- Create with `createElement`, attach with `append` or `prepend`, and remove with `remove`; changes apply in order to the page as it stands.
- A `null` error or an empty list usually means the selector matched nothing: fix the selector rather than hiding the error.

The Quick reference keeps this syntax handy.

## Cheat sheet

The two selector strings.

In a selector, an id starts with one symbol and a class starts with another. They are the same symbols you use in CSS.

// TODO: Select the heading. const title = ___; // TODO: Set its text to Open orders. // TODO: Select every .item element. const items = ___; console.log(items.length);

Select the heading with an id selector and set its textContent to Open orders. Select the items with a class selector using the method that returns a list, and log its length, which is 3.

The new list item.

After creating it and setting its text, it still is not on the page. Find the list and attach the item to it.

const link = document.querySelector("#docs"); const list = document.querySelector("#groceries"); const note = document.querySelector("#note"); // TODO: Point the link at #new and // mark it active. // TODO: Add a Milk item at the end of // the list, then remove the note.

Use setAttribute for the href, classList.add for the class, createElement then append for the list item, and remove for the note. The list then reads Tea, Milk, and the note has gone.

Line 2 of the code in the stepper.

Ask which element this call returns, then carry that change through the later lines one at a time.

The list starts as Milk, Eggs, Bread. Line 2 changes the first item to Tea. Lines 3 and 4 add Jam at the start. Line 5 removes Bread, the last item. The final list is Jam, Tea, Eggs.

The selector string on line 3.

Compare it, letter by letter, with the id of the span in the HTML above.

Another hint Hint 2 of 2 for Activity 5

The selector string under the second TODO.

On its own, a word in a selector matches a tag name. A class needs its symbol in front.

// TODO: Match the span on the page. const tally = document.querySelector("#taly"); tally.textContent = "2"; // TODO: Match every element with // class line. const lines = document.querySelectorAll("line"); console.log(lines.length);

Both selectors match nothing. Fix the id so the tally shows 2, and give the class selector its symbol so the log shows 2.

Quick reference Close Cheat sheet DOM selection and change syntax from this topic, with generic examples SyntaxWhat it doesExample `document.querySelector(`sel`)`First matching element, or `null``document.querySelector("#menu")` `document.querySelectorAll(`sel`)`A NodeList of every match, possibly empty`document.querySelectorAll(".card")` el`.textContent`Reads or sets an element's text`heading.textContent = "Hi"` el`.setAttribute(`name, value`)`Sets an attribute`img.setAttribute("alt", "Logo")` el`.classList.add / remove`Adds or removes one class, leaving the others`panel.classList.add("open")` `document.createElement(`tag`)`, parent`.append(`el`)`Makes an element, then attaches it at the end`menu.append(item)` el`.remove()`Takes the element off the page`banner.remove()`

## Sources

Retrieved from these live sources on 2026-11-04.

- MDN: Document.querySelector
- MDN: Node.textContent
- WHATWG DOM standard

## Static interaction alternatives

### predict

Question: const items = document.querySelectorAll("li"); items.textContent = "Packed"; on a page with three li elements, what does the page show afterwards? Options: nothing visible changes; all three items now read Packed; only the first item changes; a TypeError is thrown. Answer: nothing visible changes. querySelectorAll returns a NodeList, not an element, so setting textContent on the list changes no element and raises no error.

### terminal

Select the heading with an id selector and set its textContent to Open orders. Select the items with a class selector using the method that returns a list, and log its length, which is 3.

### terminal

Use setAttribute for the href, classList.add for the class, createElement then append for the list item, and remove for the note. The list then reads Tea, Milk, and the note has gone.

### explore

The list starts as Milk, Eggs, Bread. Line 2 changes the first item to Tea. Lines 3 and 4 add Jam at the start. Line 5 removes Bread, the last item. The final list is Jam, Tea, Eggs.

### terminal

Both selectors match nothing. Fix the id so the tally shows 2, and give the class selector its symbol so the log shows 2.
