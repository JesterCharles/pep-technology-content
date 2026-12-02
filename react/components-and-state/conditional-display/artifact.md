# Conditional display

## Objectives

- Render different JSX with an if statement or logical &&, and choose when the conditional (? :) operator fits better
- Predict when a && condition renders 0 on screen and rewrite the condition to avoid it
- Return null from a component to render nothing

## Teaching

Three forms cover most conditions in JSX:

| Form | Shows | Example |
| --- | --- | --- |
| `if` before the return | A different whole output | `if (!ready) return <Spinner />;` |
| `a ? b : c` | Exactly one of two | `{done ? <Check /> : <Retry />}` |
| `a && b` | Something or nothing | `{isNew && <Tag />}` |

When `a` is falsy, `a && b` gives you `a` back. React draws nothing for `false`, `null` and `undefined`, but it draws numbers. Braces hold expressions, so `if` cannot go inside them.

Make the left side of `&&` a real boolean: `{tasks.length > 0 && <TaskList />}`. A comparison gives `true` or `false`, and React draws neither.

To render nothing at all, a component returns `null`:

```
function Notice({ text }) {
  if (!text) return null;
  return <p>{text}</p>;
}
```

The component still ran; it produced no output.

One model covers all of this: a component returns a description, and JavaScript chooses it. `if` picks before the return, `? :` picks one of two, `&&` adds something or nothing, and `null` means no output at all.

## Recap

- Choose JSX with ordinary JavaScript: `if` before the return, `? :` for one of two, `&&` for something or nothing.
- React skips `false`, `null` and `undefined` but draws numbers, so keep the left side of `&&` a true/false test.
- Return `null` when a component should render nothing.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work in `Stock`, at the two TODO lines; the preview shows the card at `left = 0` and `left = 4`.

One output replaces the other, so reach for `? :` or an `if` before the return.

function Stock({ left }) { // TODO: Show Sold out when none are left. return ( <div className="stock"> {/* TODO: Show how many are left. */} <p>In stock</p> </div> ); }

Start above the `return`, then the `&&` inside the div.

`hidden` applies to the whole output, so handle it before any JSX is returned. For the count, ask which test on `unread` gives true or false rather than a number.

function Inbox({ unread, hidden }) { // TODO: Render nothing at all when hidden. return ( <div> {/* TODO: Show no text for 0 unread. */} {unread && <p>New messages</p>} </div> ); }

Work through the three TODOs in `Cart`, top to bottom; `App` below them renders three carts in the preview.

Each TODO matches one form from this page: render nothing, one of two outputs, or something or nothing.

function Cart({ lines, discount, closed, }) { // TODO: Render nothing while the shop is closed. return ( <footer> {/* TODO: Show Empty cart when there are no lines. */} <button>Checkout</button> {/* TODO: Show the discount only when above 0. */} {discount && ( <p>Discount: {discount}</p> )} </footer> ); } function App() { return ( <> <Cart lines={0} discount={0} /> <Cart lines={2} discount={5} /> <Cart lines={2} closed /> </> ); }

Quick reference Close Cheat sheet Conditional display syntax from this topic, with generic examples Command or syntaxWhat it doesExample `if (`cond`) return` …`;`Returns a different output early`if (!ready) return <Spinner />;` cond `?` a `:` bShows exactly one of two`{done ? <Check /> : <Retry />}` cond `&&` aShows a or nothing; keep cond a true/false test`{tasks.length > 0 && <TaskList />}` `return null;`Renders nothing`if (!text) return null;`

## Sources

Official sources checked on 30 November and 2 December 2026.

- react.dev: Conditional rendering (conditionally returning JSX, returning `null`, the conditional `? :` operator, logical `&&` and why `0` renders)

## Static interaction alternatives

### predict

Question: Inbox returns a div holding unread && a New mail paragraph, rendered with unread 0. What appears inside the div? Options: nothing at all; the text false; the text 0; the paragraph. Answer: the text 0. 0 && anything evaluates to 0, and React draws numbers.

### terminal

Editor activity: Stock.jsx renders a stock card that always says In stock, whatever the left prop is. The preview shows the card with left 0 and left 4. The task is to make the card show Sold out when none are left and how many are left otherwise.

### terminal

Editor activity: Inbox.jsx renders a div holding unread && a New messages paragraph, so 0 unread shows a stray 0, and a hidden prop is ignored. The preview shows the inbox with 2 unread. The task is to show no text for 0 unread and to render nothing at all when hidden.

### terminal

Editor activity: Cart.jsx renders a footer that always shows a Checkout button and shows the discount with discount && a paragraph; App renders an empty cart, a cart with a discount of 5 and a closed shop. The task is to show Empty cart instead of the button for an empty cart, show the discount only when it is above 0, and render nothing while the shop is closed.
