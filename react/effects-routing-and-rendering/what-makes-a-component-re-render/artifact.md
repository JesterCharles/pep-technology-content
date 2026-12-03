# What makes a component re-render

## Objectives

- Identify a state update and a parent re-render as two causes of a re-render taught so far
- Explain that rendering calls the component function and that React then commits only the differences to the DOM
- Predict which components re-render after a parent's state changes, and describe memo as a performance optimisation rather than a correctness fix

## Teaching

You have met two triggers for a re-render so far:

| Trigger | What runs again |
| --- | --- |
| A state update in a component | That component, then everything it renders, down the tree |
| Its parent re-rendering | The component and everything below it |

Only the updated component and the ones inside it run; everything above it or beside it is left alone. Take this component tree:

```
Page
├── Header
│   └── Logo
└── Cart
    ├── CartList
    └── CartTotal
```

- Page
    - Header
          - Logo
    - Cart
          - CartList
          - CartTotal

Rendering is React calling your component functions to work out what the screen should show. Committing comes next: React changes only the DOM nodes that differ from the previous render.

`memo` lets React skip re-rendering a component when its props are unchanged. It is a performance optimisation, not a guarantee: React may still re-render it, and its own state changes still do.

Code must work without it; if it does not, fix the underlying problem first. It pays off only for a component that re-renders often with the same props and is slow to render.

## Recap

- A state update re-renders its component and everything below it; a parent's render renders its children by default.
- Rendering calls your functions; the commit changes only the DOM that differs.
- `memo` can skip a render when props are unchanged; it speeds code up but never fixes it.

The Quick reference keeps these terms handy.

## Cheat sheet

Quick reference Close Cheat sheet Re-render terms from this topic, with generic examples Command or syntaxWhat it doesExample `setState(`next`)`With a new value, triggers a render of this component and its children`setCount(count + 1)` RenderReact calls your component functions— CommitReact changes only the DOM that differs— `memo(`Component`)`Can skip a render while props are unchanged`const FastList = memo(List);`

## Sources

Official sources checked on 2 December 2026.

- react.dev: Render and commit (what triggers a render; rendering calls your components, nested components included; React changes the DOM only where renders differ)
- react.dev: State as a snapshot (setting state triggers renders)
- react.dev: memo (a performance optimisation, not a guarantee; a memoized component still re-renders on its own state; when memo is worth adding)

## Static interaction alternatives

### predict

Question: Panel keeps a count n in state and renders a div whose click handler add sets n to n + 1; inside the div it shows n and a Note component, which takes no props and returns a paragraph reading Drafts. A click calls add. What happens to Note? Options: Note does not run, because its props did not change; Note runs again, because Panel re-rendered; Note unmounts and mounts again; Note's DOM is rebuilt from scratch. Answer: Note runs again, because Panel re-rendered. A component's render also renders the components it returns, so Note's function runs again.

### mcq

Question: in the tree Page, with children Header and Cart, where Header renders Logo and Cart renders CartList and CartTotal, Cart sets its state once. Which components does React call again? Options: Cart only; Page, Cart, CartList and CartTotal; Cart, CartList and CartTotal; all six. Work it out from the two triggers in the reading.

### mcq

Question: a teammate logs a line in each of a list's five item components, clicks once, sees five new lines, and says the click rebuilt the whole list. Only one item shows changing data. What do you reply? Options: right, each log means that item's DOM was replaced; five functions ran, but React changed only the item whose output differed; only the changed item ran, and the other lines are left over from the first render; the logs show the browser reloaded the page. Work it out from the difference between rendering and committing in the reading.

### mcq

Question: in review, a teammate wraps CartTotal in memo because otherwise a counter inside it goes wrong when it re-renders. What do you reply? Options: approve, because memo stops it from ever re-rendering; wrap every component in memo so the bug cannot come back; move the counter into a module-level variable to stop the renders; fix the real bug, because memo is a speed tool, not a fix. Work it out from what memo does and does not promise in the reading.
