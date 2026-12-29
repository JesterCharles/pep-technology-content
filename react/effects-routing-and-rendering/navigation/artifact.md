# Navigation

## Objectives

- Link between routes with Link and NavLink instead of a plain anchor, and explain what a full page reload loses
- Navigate from code after an event with useNavigate, including replacing the current history entry

## Teaching

React Router gives you link components that move between screens without a document load, and a Hook for moving from code.

| Kind | What a click does | Knows it is active |
| --- | --- | --- |
| `<a href>` | The browser loads a new document | No |
| `<Link to>` | Client-side navigation, no document load | No |
| `<NavLink to>` | Same as `Link` | Yes: `isActive` in `className`, and an `active` class |
| `useNavigate()` | Moves from code | — |

`useNavigate()` returns a function for moving from code, such as after a form submission completes. The browser keeps a history stack that Back walks. A plain call pushes a new entry, so Back returns to the current page; passing `{ replace: true }` as the second argument replaces the current entry, so Back skips it.

```
const go = useNavigate();
go('/reports');  // push
go('/reports', { replace: true });  // replace
```

Hooks are called at the top level of the component, never inside a handler; the handlers call the function the Hook returned. Navigating changes the page, so it belongs in an event handler, not in rendering.

`navigate` also takes a number: a negative number goes back that many entries, and a positive one goes forward. Use it only when you know there is an entry to go back to, as here, where the form is opened from the list. An example for a different button:

```
function LogoutButton() {
  const navigate = useNavigate();
  function logout() {
    navigate('/goodbye');
  }
  return <button onClick={logout}>Log out</button>;
}
```

## Recap

- Use `Link` inside your app and `NavLink` for menus; a plain `<a href>` loads a new document, so keep it for leaving the app.
- `useNavigate()` is called at the top of the component; call the function it returns in a handler, never while rendering.
- `{ replace: true }` swaps the current history entry so Back skips it; a number moves through history.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work on the `navigate` line inside `accept`.

Ask what that call does to the history entry for `/invite`, and which part of a `navigate` call can change that.

import { useNavigate } from 'react-router'; function Invite() { const navigate = useNavigate(); function accept() { // TODO: Make Back skip this invite page. navigate('/team'); } return ( <button onClick={accept}> Accept invite </button> ); }

Start on the blank line under the first TODO, then fill in `save` and `cancel`.

Get the function once at the top; each handler then calls it, and history decides what each call needs besides a place to go.

function TaskForm() { // TODO: Get the navigate function here. function save() { // TODO: Go to /tasks; Back skips the form. } function cancel() { // TODO: Use navigate to go back one history entry. } return ( <div> <button onClick={save}> Save </button> <button onClick={cancel}> Cancel </button> </div> ); }

Quick reference Close Cheat sheet Navigation syntax from this topic, with generic examples Command or syntaxWhat it doesExample `<Link to="/cart">Cart</Link>`Moves inside the app, with no page load— `<NavLink to="/orders" className={({ isActive }) => …}>`A `Link` that knows it is active`isActive ? 'on' : ''` `const go = useNavigate();`A function for moving from codeAt the top of the component `go('/reports')`Pushes an entry— `go('/reports', { replace: true })`Replaces this entry— `go(`n`)`Moves n entries through history`go(1)` goes forward one `<a href="https://…">`Leaves the appExternal sites

## Sources

Official sources checked on 2 December 2026.

- React Router: Navigating (declarative) (`NavLink` active state, the `active` class and the `isActive` callback; `Link`; `useNavigate` after a form submission completes)
- React Router: useNavigate (signature, going back with a negative number, the `replace` option)
- React Router: Link (client-side routing; `reloadDocument` behaves like a plain anchor; replace in the history stack)
- react.dev: Rules of Hooks (do not call Hooks in event handlers)
- react.dev: Keeping components pure (side effects belong in event handlers)
- MDN: the a element (the browser follows a plain anchor as a normal navigation)

## Static interaction alternatives

### predict

Question: the cart count, 3, lives in state at the top of the app. Someone clicks a plain anchor, a href to /checkout, that leads to another page of the same app. What happens to the count? Options: it stays at 3 because React intercepts every anchor; it stays at 3 because state is saved in the URL; it starts over because the browser loads the app again; the link does nothing in a React app. Answer: it starts over. A plain anchor makes the browser load a new document, so the running app and the count it held are replaced by a fresh copy.

### mcq

Question: the top menu links to Orders and Cart. Moving between them must keep the cart, and the menu must highlight the page you are on. What should each entry be? Options: a plain a href; a Link; a NavLink; a button whose click calls navigate. Work it out from the two property columns of the table.

### terminal

Editor activity: Invite.jsx gets navigate from useNavigate at the top of Invite, and its accept handler, run by the Accept invite button, calls navigate with the path /team and nothing else. History before accepting is / then /invite. The task is to change the accept call so that after accepting, Back does not return to the invite page. The check clicks the button and shows the history it leaves.

### terminal

Editor activity: TaskForm.jsx has a Save button that runs save and a Cancel button that runs cancel; both handlers are empty, and the component does not get the navigate function yet. The task is to get navigate at the top of TaskForm, make Save go to /tasks so that Back skips the form, and make Cancel use navigate to go back one history entry. The check clicks Save, then Cancel, and lists the navigate calls.
