# Events and event bubbling

## Objectives

- Attach event listeners with addEventListener
- Trace an event's bubbling path and distinguish event.target from event.currentTarget
- Use event delegation and preventDefault in a list or form handler

## Teaching

After firing on the clicked element, most events bubble up through each ancestor (each element that contains it), running any listeners there.

Inside a listener, `event.target` is the element where the event started. `event.currentTarget` is the element whose listener is running now. `target` stays the same as the event rises, while `currentTarget` changes.

`event.stopPropagation()` stops the rise. Use it rarely, because other code may be listening higher up.

`addEventListener(type, handler)` registers a function to run on each event of that type. Pass the function; do not call it. The browser calls it with an event object.

```
like.addEventListener("click", (event) => {
  count.textContent = "1 like";
  console.log(event.type, event.target.id); // click like
});
```

Here `like` and `count` were selected with `querySelector`. Registering a listener is not running it: nothing happens until the event occurs.

Bubbling allows event delegation: put one listener on a parent and inspect `event.target`. It also covers items added later. `closest(selector)` returns the nearest element, starting from itself and walking up, that matches the selector, or `null`.

```
menu.addEventListener("click", (event) => {
  const link = event.target.closest("a.open");
  if (!link) return;
  event.preventDefault();
  showPanel(link.dataset.panel);
});
```

`preventDefault()` cancels the browser's default action, such as following a link. It does not stop bubbling.

Each list item now has an icon inside it. Clicks on the text work, but clicks on the icon do nothing.

```
// <li data-id="4"><span class="icon"></span> Tea</li>
list.addEventListener("click", (event) => {
  if (event.target.matches("li")) {
    select(event.target.dataset.id);
  }
});
```

## Recap

- `addEventListener(type, handler)` registers a function; pass it without calling it, and the browser calls it with an event object.
- Most events bubble: they run on the clicked element, then on each ancestor. `event.target` stays the element clicked, while `event.currentTarget` is the element whose listener is running.
- One delegated listener on a parent handles every child, including ones added later; `closest(selector)` finds the element you care about from the target.
- `preventDefault()` cancels the default action; `stopPropagation()` stops the rise, and is rarely needed.

The Quick reference keeps this syntax handy.

## Cheat sheet

The checkbox under the boxes.

After ticking it, click a button and count how many listeners ran compared with before.

Clicking button#inner runs the listeners on the button, then the div, then the section. target stays button#inner, and currentTarget changes at each step. With stopPropagation in the div, the section listener does not run.

The second argument of `addEventListener`.

Pass an arrow function with one parameter, which receives the event. The two changes go inside its body.

const save = document.querySelector("#save"); const msg = document.querySelector("#msg"); // TODO: On a click of save, show Saved in msg. // TODO: In the same listener, log the id // of the element that was clicked.

Call addEventListener on the button with the type click and an arrow function taking the event. Set the message text inside it and log the id of the event target. A click logs save.

The first line inside your listener.

Return early when the target is not the remove link, so clicks elsewhere in the list do nothing.

Another hint Hint 2 of 2 for Activity 4

The line that removes the item.

The link is inside the `li`. Walk upward from the target to the nearest `li`, then remove that.

const list = document.querySelector("#todos"); // TODO: With one listener on the list, make // a Remove click remove only its item // and keep the page address. // TODO: Check it also covers items added later.

Attach one click listener to the list, return early unless the target matches the remove link, call preventDefault, then remove the closest list item. Items added later work without another listener.

The line under the first TODO.

When the icon is clicked, the target is the icon. Walk upward from the target to the element you want.

Another hint Hint 2 of 2 for Activity 5

The line under the second TODO.

Walking upward can find nothing. Ask what the variable holds then, and return early in that case.

const ul = document.querySelector("#tracks"); const chosen = document.querySelector("#chosen"); function pick(event) { // TODO: Find the li, even when the // click lands on its icon. const li = event.target; // TODO: Ignore clicks outside an li. if (!li.matches("li")) return; chosen.textContent = li.dataset.id; } ul.addEventListener("click", pick);

A click on the icon has the icon as its target. Walk up from the target to the nearest li, and return early when there is none, so clicks between tracks do nothing.

Quick reference Close Cheat sheet Event syntax from this topic, with generic examples SyntaxWhat it doesExample el`.addEventListener(`type, fn`)`Runs fn on each event of that type`form.addEventListener("submit", send)` `event.target`The element where the event started`event.target.id` `event.currentTarget`The element whose listener is running now`event.currentTarget.id` el`.closest(`sel`)`Nearest match, starting at el and walking up, or `null``input.closest("form")` `event.preventDefault()`Cancels the default action, such as following a link`event.preventDefault()` `event.stopPropagation()`Stops the event rising further`event.stopPropagation()`

## Sources

Retrieved from these live sources on 2026-11-04.

- MDN: Event bubbling
- MDN: EventTarget.addEventListener
- WHATWG DOM standard

## Static interaction alternatives

### predict

Question: a button inside a div; the div registers a click listener logging box, then the button registers one logging button. What does one click on the button log? Options: box then button; only button; only box; button then box. Answer: button then box. The event runs on the clicked button first, then bubbles up to the div.

### explore

Clicking button#inner runs the listeners on the button, then the div, then the section. target stays button#inner, and currentTarget changes at each step. With stopPropagation in the div, the section listener does not run.

### terminal

Call addEventListener on the button with the type click and an arrow function taking the event. Set the message text inside it and log the id of the event target. A click logs save.

### terminal

Attach one click listener to the list, return early unless the target matches the remove link, call preventDefault, then remove the closest list item. Items added later work without another listener.

### terminal

A click on the icon has the icon as its target. Walk up from the target to the nearest li, and return early when there is none, so clicks between tracks do nothing.
