# Protected pages and role-based screens

## Objectives

- Guard routes with a wrapper component that redirects signed-out users to the login page with Navigate
- Show or hide screens and controls according to the signed-in user's role
- Explain that front-end guards only shape the interface and that the server must still enforce every authorization rule

## Teaching

A route guard is a wrapper component: if nobody is signed in, it renders React Router's `<Navigate>`, which redirects when rendered. Otherwise it renders its children. In event handlers, use the `navigate` function from `useNavigate` instead; a guard redirects while rendering, so it returns `<Navigate>`.

```
if (!member) return <Navigate to="/sign-in" replace />;
return page;
```

`replace` stops Back from returning to the guarded page. Show or hide individual controls with ordinary conditional JSX on the role:

```
{member.role === 'OWNER' && <button>Archive</button>}
```

Front-end guards only shape the interface: they decide what to show. All your JavaScript can be read and changed in the browser, and anyone can send requests directly.

So the server must enforce every authorization rule, on every request. A Spring Security rule like those you wrote in the Spring Boot course, such as `requestMatchers("/api/admin/**").hasRole("ADMIN")`, is what actually protects the data. Client checks are for a better experience.

A shop hides the staff door behind a curtain so customers are not confused. The lock on the door is what actually keeps people out, and it works whether or not the curtain is there. The interface is the curtain, and the server is the lock.

The rule of thumb: anything the browser holds can be read or changed by the user. That includes your routes, your role checks and any flags in state. Build guards for clarity, then assume they are not there when you design the server.

A reviewer asks on your pull request: the admin page is behind `RequireAdmin`, so do its endpoints still need a server check? They do, because the guard only shapes the screen. The guard is still worth writing well. Here it is a layout route, so it renders `<Outlet />` where a wrapper would render its children:

```
<Route element={<RequireAdmin />}>
  <Route path="admin" element={<AdminPage />} />
</Route>
```

## Recap

- Guard routes with a wrapper that renders `<Navigate to="/login" replace />` when there is no user, and show or hide controls with conditional JSX on `user.role`.
- A signed-in user who lacks the role gets a not-allowed message, because signing in again would not help.
- These checks only shape the interface: anything in the browser can be read or changed, and requests can be sent directly. The server must still enforce every authorization rule on every request.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: the body of `RequireAuth`, then the JSX of `Toolbar`.

Test the user first and return early, as in the reading; otherwise return what was nested inside it. Wrap the Delete button in a condition that compares the role, using the form that renders something or nothing.

function RequireAuth({ user, children }) { // TODO: no user: return a redirect to /login, replacing history // TODO: a user: return the children return null; } function Toolbar({ user }) { return ( <div> <button>View</button> {/* TODO: show Delete to admins only */} <button>Delete</button> </div> ); }

Where to act: the three TODO lines in `RequireAdmin`, top to bottom.

Signing in again would not help a user who lacks the role, so only a missing user is redirected. Compare `user.role` with the role name, and return `<Outlet />` for an admin.

function RequireAdmin({ user }) { // TODO: no user: return a redirect to /login (replace) // TODO: not an ADMIN: return a not-allowed message // TODO: an ADMIN: return the nested page return null; }

Quick reference Close Cheat sheet Route guards and role checks, with generic examples Command or syntaxWhat it doesExample `<Navigate to="…" replace />`Redirects when rendered; `replace` keeps Back from returning`if (!member) return <Navigate to="/sign-in" replace />;` `<Outlet />`Where a layout route renders its matched child`return <Outlet />;` `<Route element={…}>…</Route>`A layout route with no path that wraps its children`<Route element={<Frame />}>` `useNavigate()`The navigate function, for event handlers`const go = useNavigate();` `{`test`&&`element`}`Renders the element only when the test is true`{member.role === 'OWNER' && <button>Archive</button>}` `hasRole("`ROLE`")`Spring Security rule the server enforces`.requestMatchers("/api/reports/**").hasRole("AUDITOR")`

## Sources

Official sources checked on 2 December 2026.

- Spring Security: Authorize HTTP Requests (`requestMatchers` and `hasRole`)
- React Router: Navigate (redirect while rendering, `replace`)
- React Router: Routing (declarative) (layout routes and `Outlet`)

## Static interaction alternatives

### predict

Question: an admin-only Delete all button is rendered only when user.role === 'ADMIN'. The server's delete endpoint has no role check, and a signed-in non-admin sends the request themselves from the browser's developer tools. What happens to their request? Options: it fails because the button is hidden; React blocks the request; it succeeds because only the screen was restricted; the browser refuses because the code is not in the JSX. Decide from what you know about who can send requests.

### terminal

Editor activity: guard.jsx holds two components. RequireAuth takes user and children and currently returns null, with TODO comments above for the signed-out case and the signed-in case. Toolbar renders a View button and a Delete button, with a TODO above Delete. The task is to make RequireAuth redirect to /login with replace when there is no user and otherwise render its children, and to show Delete to admins only while View shows for everyone. Use the Navigate and conditional JSX forms in the reading. The preview shows an admin's and a regular user's toolbar; the check also mounts RequireAuth with and without a user.

### mcq

Question: a regular user deleted data with a direct request while the Delete button was hidden. Which change actually stops that request? Options: hide the button in more places; add a role check to the server endpoint; redirect non-admins away from the admin page; rename the endpoint so it is harder to guess. Decide using the curtain and lock idea in the reading.

### terminal

Editor activity: admin.jsx holds RequireAdmin, a guard used as a layout route that takes a user and currently returns null, with three TODO comments. The task is to redirect to /login with replace when there is no user, show a not-allowed message to a signed-in user whose role is not ADMIN without redirecting, and render the nested page through Outlet for an admin. Use the Navigate and Outlet forms in the reading. The preview shows an admin visiting; the check also visits as a signed-out user and as a regular user.
