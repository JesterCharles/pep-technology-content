# Routing and route parameters

## Objectives

- Configure client-side routes with React Router, including a layout route that renders child routes through Outlet
- Define a dynamic segment such as /items/:id and read its value with useParams
- Add a catch-all route that renders a not-found page for unknown paths

## Teaching

In React Router's declarative mode, `<BrowserRouter>` wraps the app once, in `main.jsx`, so this editor's `App` starts at `<Routes>`. A child `Route` renders in its parent's `<Outlet />`, and an `index` route is the default child at the parent's own URL.

A path segment that starts with `:` is a dynamic segment. `useParams()` returns an object of the matched params, keyed by those names. An example from a different app:

```
function Team() {
  const { team } = useParams();
  return <h2>Team {team}</h2>;
}
<Route path="teams/:team" element={<Team />} />
```

URL values are text: the `id` you read at `/orders/7` is the string `"7"`, not a number, so convert before comparing. `Number('12')` is `12`, and `'12' === 12` is false.

A catch-all (splat) route, `path="*"`, matches whatever no other route matched. Put it inside the layout route so the not-found page keeps the frame.

## Recap

- Routes nest: a child renders in its parent's `<Outlet />`, and an `index` route is the default child.
- A `:name` segment matches any value; `useParams()` returns the values as strings, keyed by name.
- A `path="*"` route catches URLs no other route matches.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work top to bottom through the three TODOs in `Shop.jsx`.

`Layout` needs a spot for children, `App` needs one more child route, and `Product` needs the value.

import { Outlet, Route, Routes, useParams, } from 'react-router'; function Layout() { return ( <main> <nav>Shop nav</nav> {/* TODO: Show child pages under the nav. */} </main> ); } function App() { return ( <Routes> <Route path="/" element={<Layout />}> <Route index element={<Home />} /> {/* TODO: Open Product at /products/<sku>. */} </Route> </Routes> ); } function Home() { return <p>Home page</p>; } function Product() { // TODO: Read the sku from the URL. const sku = '?'; return <p>Product {sku}</p>; }

Check each URL the Check visits in turn.

For each one, ask which component rendered, whether it was inside `Layout`, and what the comparison saw.

import { Outlet, Route, Routes, useParams } from 'react-router'; const orders = [{ id: 7, name: 'Desk lamp' }, { id: 8, name: 'Chair' }]; function Order() { const { id } = useParams(); // TODO: Find the order the URL asks for. const order = orders.find( (o) => o.id === id); return order ? <p>Order: {order.name}</p> : <p>No such order</p>; } const Home = () => <p>Home page</p>; const Layout = () => ( <main> <nav>Shop nav</nav> <Outlet /> </main> ); const App = () => ( <Routes> {/* TODO: Show this page under the nav. */} <Route path="orders/:id" element={<Order />} /> <Route path="/" element={<Layout />}> <Route index element={<Home />} /> {/* TODO: Show Page not found for other URLs. */} </Route> </Routes> );

Quick reference Close Cheat sheet React Router syntax from this topic, with generic examples Command or syntaxWhat it doesExample `<Route path="/" element={…}>…</Route>`A parent route; its children render inside it`<Route path="/" element={<Frame />}>` `<Outlet />`Where the matched child renders`<section><Outlet /></section>` `<Route index element={…} />`The default child at the parent's URL`<Route index element={<Start />} />` `path="teams/:team"`A dynamic segmentMatches `/teams/blue` `useParams()`The params as strings, keyed by name`const { team } = useParams();` `path="*"`Matches what no other route matched`<Route path="*" element={<Missing />} />` `Number(`text`)`Turns text into a number`Number('12')`

## Sources

Official sources checked on 2 December 2026.

- React Router: Routing (declarative) (nested routes render through `<Outlet/>`, index routes, dynamic segments, splats)
- React Router: useParams (example and signature: param values are strings)
- React Router: URL values (declarative) (route params)
- React Router: Picking a mode (declarative mode)
- React Router: Routing (framework) (splats: a splat catches requests that match no other route)
- MDN: Strict equality (===) (a string and a number are never strictly equal)
- MDN: Number() constructor (converting text to a number)
- npm registry: react-router latest (version 8.5.3 on 2 December 2026; the course baseline is React Router 8.4.0, and the declarative-mode APIs on this page are the same in both)

## Static interaction alternatives

### predict

Question: a route for / renders Layout, which draws the shop's menu and marks where a child page goes, and a route nested inside it, products/:sku, renders Product. What is on screen at /products/mug? Options: Layout, with Product inside it; Product alone; Layout alone, because the child must be rendered separately; nothing, because mug is not listed. Answer: Layout, with Product inside it. A child route renders inside its parent's element, in the spot the parent marks for it.

### terminal

Editor activity: Shop.jsx has a Layout that shows a nav called Shop nav inside a main element, an App whose routes hold one parent route for / that renders Layout with an index route for Home, a Home page, and a Product component that shows the placeholder sku ?. Product has no route yet. The task is to make child pages show under the nav, open Product at a URL such as /products/mug, and make Product show the sku from the URL. The preview shows the app at /products/mug; the check also visits / and /products/lamp.

### terminal

Editor activity: Orders.jsx lists two orders, 7 Desk lamp and 8 Chair, and an Order page that reads id from the URL and looks the order up, showing No such order when the lookup finds nothing. The orders/:id route sits outside the parent route that renders Layout, and no route handles other URLs. The task is to make /orders/7 show Desk lamp, show the order page under the nav, and show Page not found under the nav for any other URL. The preview shows the app at /orders/7; the check visits /, /orders/7, /orders/8 and /nope.
