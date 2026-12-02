# Components and JSX

## Objectives

- Write a function component that returns JSX and render it inside another component
- Convert an HTML snippet to valid JSX: one root element or fragment, closed tags, className and camelCase attributes
- Embed a JavaScript expression in JSX with curly braces to display a computed value

## Teaching

A component is a JavaScript function that returns JSX, the markup for one piece of the screen. Its name must start with a capital letter: React treats `<Welcome />` as your component and `<welcome />` as an HTML tag. You use a component by writing it as a tag inside another component, as often as you like.

```
function Hello() {
  return <p>Hello</p>;
}

function Page() {
  return <Hello />;
}
```

Curly braces open a window from JSX back into JavaScript. Anything inside them is an expression: it produces a value, and that value appears on screen.

```
const name = 'Ada';
return <p>Hi {name.toUpperCase()}</p>;
```

Braces hold expressions only, such as a variable, a calculation or a function call; statements such as `if` or `for` do not fit inside them. Text outside braces is literal, so `<p>price</p>` shows the word price.

JSX has three rules that plain HTML does not:

| Rule | HTML | JSX |
| --- | --- | --- |
| One root | `<h3>…</h3><p>…</p>` | One parent element, or a fragment `<>…</>`, which adds no element |
| Closed tags | `<br>` | `<br />` |
| camelCase attribute names | `class`, `for`, `onclick` | `className`, `htmlFor`, `onClick` |

`aria-*` and `data-*` attributes keep their dashes. `class` still renders, but React prints a console warning that suggests `className`; the check treats that warning as a miss.

One idea ties this together: JSX is JavaScript that describes the screen.

## Recap

- A component is a capitalized function that returns JSX; use it as a tag.
- JSX needs one root, closed tags and camelCase attribute names such as `className` and `htmlFor`.
- Curly braces show the value of a JavaScript expression.

The Quick reference keeps this syntax handy.

## Cheat sheet

Write the component under the first TODO, then work inside `main`.

Copy the shape of `Hello` and use it as a capitalized self-closing tag; then ask which part of the receipt is JavaScript.

// TODO: Write Welcome: an h2 reading Welcome to PEP. function App() { const price = 12; const units = 4; return ( <main> {/* TODO: Show Welcome above the receipt. */} {/* TODO: Show the total worked out from price and units. */} <p>Total: price * units</p> </main> ); }

Start at the `return`, then work down to the last tag.

Problems shows one error at a time; fix it, then read the next.

function Feedback() { // TODO: Make the return one root. return ( <h3>Send feedback</h3> <div> {/* TODO: Use JSX attribute names. */} <label class="hint" for="note"> Message </label> <textarea id="note"></textarea> {/* TODO: Fix how this tag ends. */} <hr> </div> ); }

Each TODO sits above the line it is about; the last one is inside `App`.

Compare each of those lines with a rule from Activities 2 and 3.

// TODO: Make the card a component App can render. function seatsCard() { const total = 30; const taken = 12; return ( <section> {/* TODO: Write this attribute the JSX way. */} <h3 class="title">Workshop</h3> {/* TODO: Show the number of open seats. */} <p>Open: total - taken</p> </section> ); } function App() { return ( <main> <seatsCard /> </main> ); }

Quick reference Close Cheat sheet Component and JSX syntax from this topic, with generic examples Command or syntaxWhat it doesExample `function` Name`() { return …; }`Defines a component; the name starts with a capital letter`function Hello() { return <p>Hi</p>; }` `<`Name`/>`Renders a component inside another`<Hello />` `<>…</>`Groups siblings as one root and adds no element`<><h3>Hours</h3><p>Mon</p></>` `<`tag`/>`Closes a tag that wraps nothing`<img src="logo.png" alt="Logo" />` `className`, `htmlFor`, `onClick`JSX names for `class`, `for` and `onclick``<label htmlFor="city">` `{`expression`}`Shows the value of a JavaScript expression`<p>{name.toUpperCase()}</p>`

## Sources

Official sources checked on 2 December 2026.

- react.dev: Your first component (defining a component, using a component, capitalized names)
- react.dev: Writing markup with JSX (converting HTML to JSX, the rules of JSX)
- react.dev: JavaScript in JSX with curly braces (a window into the JavaScript world)
- react.dev: React versions (latest version 19.3)
- npm registry: react and react-dom (version 19.3.1)

## Static interaction alternatives

### predict

Question: a Promo component returns a div with class="promo" next to an img tag with no closing slash. What happens when the file is built? Options: it renders a div and an image, because JSX is the same as HTML; compiling fails: two outer elements and an unclosed img tag; it renders only the div and drops the image; it compiles, but the browser shows a blank page at run time. Answer: compiling fails. A component returns one outer element, and every JSX tag must be closed.

### terminal

Practice editor for App.jsx. Starter: App defines price 12 and units 4 and returns a main element holding a paragraph with the literal text Total: price * units, with TODO comments for the work. Task: write a Welcome component that returns an h2 reading Welcome to PEP, show it above the receipt, and make the receipt show the total worked out from price and units. Use the Hello and Page example and the braces rule in the reading.

### terminal

Practice editor for Feedback.jsx. Starter: a Feedback component whose return holds an h3, Send feedback, next to a div with a label that uses class="hint" and for="note", a textarea with id note, and an hr tag with no closing slash. Task: make the markup valid JSX with one root, JSX attribute names and every tag closed, keeping its elements and text. Use the three rules in the table.

### terminal

Practice editor for Seats.jsx. Starter: a lowercase function seatsCard with total 30 and taken 12 that returns a section with an h3 using class="title" and a paragraph with the literal text Open: total - taken; App renders it as a lowercase seatsCard tag. Task: make the card a component App can render, write the heading attribute the JSX way, and show the open seats worked out from total and taken.
