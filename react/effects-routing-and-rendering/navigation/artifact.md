# Navigation

## Objectives

- Link between routes with Link and NavLink instead of a plain anchor, and explain what a full page reload loses
- Navigate from code after an event with useNavigate, including replacing the current history entry

## Teaching

Routes need links. React Router's own link components are new here, so guess what a plain HTML link does; Activity 2 explains.

Use `<Link to="/cart">` for navigation inside your app. It changes the URL and renders the new route without a full page load, so state held above the routes, such as the cart, survives. The page you leave still loses its own state.

`<NavLink>` is a Link that knows if it is active. Its `className` can be a function: `({ isActive }) => isActive ? 'on' : ''`. Use it for menus. Keep plain `<a>` for leaving your app.

`useNavigate()` gives you a function for navigating from code, for example after an event such as a successful save.

```
const go = useNavigate();
go('/reports');                       // pushes an entry
go('/reports', { replace: true });    // replaces this entry
```

The browser keeps a history stack, the list of pages that Back walks through. Push adds an entry to it, so Back returns to the current page. Replace swaps the current entry, so Back skips it. Use replace when the current page should not be returned to, such as a login form after signing in.

Call `useNavigate()` at the top of the component, and call the returned function inside an event handler or Effect, not while rendering. Rendering must not change anything outside the component, and navigating changes the page. A complete example for a different button:

```
function LogoutButton() {
  const navigate = useNavigate();
  function logout() {
    navigate('/goodbye');
  }
  return <button onClick={logout}>Log out</button>;
}
```

To replace the current entry instead, pass an options object second: `navigate('/goodbye', { replace: true })`.

Sort navigation by purpose. Moving within the app: Link. Menus that show the current page: NavLink. Moving because of logic: `useNavigate`, with `replace` when the current page should not be returned to. Leaving the app: a plain anchor.

## Recap

Use `Link` for movement inside your app: it changes the URL without a full page load, so state held above the routes survives. `NavLink` adds active styling for menus. A plain anchor reloads the document and loses in-memory state, so keep it for leaving your app. `useNavigate` navigates from code after an event, and `{ replace: true }` swaps the current history entry so Back skips it.

## Cheat sheet

Static version: the root component holds a cart count of 3 in state. A plain anchor to /checkout is clicked. Decide what happens to the count, then compare with Activity 2.

Walking to another room at home keeps the kettle on and the music playing. Leaving and re-entering the building means everything has been switched off and restarted.

An in-app link moves rooms; a full page load re-enters the building.

Where to act: The Document loads line and the Cart line.

Next step: A jump in the document load counter means the browser loaded a whole new page. Ask what happens to state held in memory when that happens.

Without JavaScript the mini browser cannot run. On paper: with a cart of 2, say what happens to the cart, the document load count, and the menu highlight for a plain anchor, a Link, and a NavLink.

Where to act: The two sign-in buttons and the History stack line.

Next step: Press one sign-in button, watch which entries the stack holds, then think about where Back would land.

Without JavaScript the lab cannot run. On paper, start with the stack / then /login. Write the stack after a push to /dashboard, and after a replace. For each, say where Back lands.

Where to act: The first line inside `SaveButton`.

Next step: Hooks run at the top level of a component, so this line goes before `save`, not inside it.

Another hint Hint 2 of 2 for Activity 4

Where to act: Inside `save`.

Next step: The function takes the path first and an options object second. The example above shows which option makes Back skip the form.

Without JavaScript the editor cannot run. Starter: SaveButton has an empty save handler. On paper, add the Hook call and a call inside save that goes to /items and replaces the current entry. Compare with the LogoutButton example.

Static version: a footer must link to the company's help centre on another site. Compare a button calling navigate, a plain anchor with the full URL, a NavLink, and a Link to a new /help route. Choose using the four purposes in the teaching text.

```
<Link to="/cart">Cart</Link>
<NavLink to="/orders" className={({ isActive }) => isActive ? 'on' : ''}>Orders</NavLink>

const go = useNavigate();
go('/reports');                       // push an entry
go('/reports', { replace: true });    // replace this entry
go(-1);                               // back one entry
```

## Sources

Official sources checked on 30 November 2026:

- reactrouter.com/api/hooks/useNavigate: Summary; Signature; Examples
- reactrouter.com/start/declarative/navigating: NavLink; Link; useNavigate

## Static interaction alternatives

### predict

Static version: the root component holds a cart count of 3 in state. A plain anchor to /checkout is clicked. Decide what happens to the count, then compare with Activity 2.

### explore

Without JavaScript the mini browser cannot run. On paper: with a cart of 2, say what happens to the cart, the document load count, and the menu highlight for a plain anchor, a Link, and a NavLink.

### explore

Without JavaScript the lab cannot run. On paper, start with the stack / then /login. Write the stack after a push to /dashboard, and after a replace. For each, say where Back lands.

### terminal

Without JavaScript the editor cannot run. Starter: SaveButton has an empty save handler. On paper, add the Hook call and a call inside save that goes to /items and replaces the current entry. Compare with the LogoutButton example.

### mcq

Static version: a footer must link to the company's help centre on another site. Compare a button calling navigate, a plain anchor with the full URL, a NavLink, and a Link to a new /help route. Choose using the four purposes in the teaching text.
