# Routing and route parameters

## Objectives

- Configure client-side routes with React Router, including a layout route that renders child routes through Outlet
- Define a dynamic segment such as /items/:id and read its value with useParams
- Add a catch-all route that renders a not-found page for unknown paths

## Teaching

A single-page app shows different screens at different URLs without loading a new page from the server. A library called React Router decides which components appear for each URL. Routes are new here, so guess; Activity 2 explains.

React Router maps URLs to components. In its simplest setup, called declarative mode, wrap the app in `<BrowserRouter>` and describe routes with `<Routes>` and `<Route>`.

- Layout routes render shared UI and show the child through `<Outlet />`.
- Dynamic segments such as `items/:id` match any value. `useParams()` reads it, and the value is always a string.
- A `path="*"` catch-all matches anything unmatched, which is how you show a not-found page.

Nest child routes inside a parent route. The parent's component must contain `<Outlet />`, or its children have nowhere to appear. A complete example for a different app:

```
function Shell() {
  return <div><header>Menu</header><Outlet /></div>;
}
<Route path="/" element={<Shell />}>
  <Route index element={<Start />} />
  <Route path="users/:name" element={<User />} />
  <Route path="*" element={<Missing />} />
</Route>
```

An `index` route is the default child at the parent's own URL. A child's path is usually written relative to its parent, with no leading slash. Read the value in the child: `const { name } = useParams();`

Two details cause most route bugs. A parent with children must render an `Outlet`, or the children have nowhere to appear. The other is the kind of value `useParams()` gives you, which you checked in Activity 2.

## Recap

React Router maps URLs to components with `Routes` and `Route`. A layout route shows shared UI and renders its child through `Outlet`. A dynamic segment such as `items/:id` is read with `useParams`, and its value is always a string. A `path="*"` route catches anything unmatched, which is how you render a not-found page.

## Cheat sheet

Static version: a route with path / renders Layout, and a nested route products/:sku renders Product. The URL is /products/42. Decide what renders and where, then compare with Activity 2.

Where to act: The URL field.

Next step: After each Go, read the rendered boxes and the `useParams()` line. Compare that value's exact shape, including any quotes, with each option.

Without JavaScript the matcher cannot run. On paper, given the table of /, /items, /items/:id and *, say what renders at /, /items/42 and /nope, and write the value of useParams() at /items/42.

Where to act: The `Layout` component.

Next step: The new element sits inside `main`, next to `nav`. A child page appears exactly where that element is placed.

Another hint Hint 2 of 2 for Activity 3

Where to act: Inside the parent `Route`, and in `Item`.

Next step: Two routes are missing; copy the shape of the items route. Then use the Hook in Item to get the value out of the URL.

Without JavaScript the editor cannot run. Starter: Layout has no Outlet, the routes cover only the index and items, and Item shows a placeholder. On paper, add what is missing so /, /items/42 and /nope all render correctly. Compare with the Shell example. Only Routes, Route, Outlet and useParams are supported when scripted.

Static version: Product reads id from useParams and compares it with === to numeric product ids, then shows Not found. Decide why, using what you know about the type of a URL param.

```
import { BrowserRouter, Routes, Route, Outlet, useParams } from 'react-router';

<Route path="/" element={<Frame />}>     // parent renders <Outlet />
  <Route index element={<Start />} />
  <Route path="people/:slug" element={<Person />} />
  <Route path="*" element={<Missing />} />
</Route>

const { slug } = useParams();  // always a string
```

## Sources

Official sources checked on 30 November 2026:

- reactrouter.com/api/hooks/useParams: Summary; Examples
- reactrouter.com/start/declarative/routing: Configuring Routes; Nested Routes; Layout Routes; Dynamic Segments; Splats
- reactrouter.com/start/declarative/url-values: Route Params
- reactrouter.com/start/modes: Declarative; API + Mode Availability Table
- registry.npmjs.org/react-router/latest: version 8.5.3 on 30 November 2026 (npm registry metadata); the course baseline is React Router 8.4.0, and the declarative-mode APIs on this page are the same in 8.4.0 and 8.5.3

## Static interaction alternatives

### predict

Static version: a route with path / renders Layout, and a nested route products/:sku renders Product. The URL is /products/42. Decide what renders and where, then compare with Activity 2.

### explore

Without JavaScript the matcher cannot run. On paper, given the table of /, /items, /items/:id and *, say what renders at /, /items/42 and /nope, and write the value of useParams() at /items/42.

### terminal

Without JavaScript the editor cannot run. Starter: Layout has no Outlet, the routes cover only the index and items, and Item shows a placeholder. On paper, add what is missing so /, /items/42 and /nope all render correctly. Compare with the Shell example. Only Routes, Route, Outlet and useParams are supported when scripted.

### mcq

Static version: Product reads id from useParams and compares it with === to numeric product ids, then shows Not found. Decide why, using what you know about the type of a URL param.
