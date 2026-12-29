# Sharing state with Context

## Objectives

- Create a context, provide a value near the top of the tree, and read it with useContext in a deeply nested component
- Combine context with state so components that read the context re-render when the provided value changes, a further re-render trigger beyond state updates and parent renders
- Choose between passing props and using context for a given piece of data, such as the signed-in user or a theme

## Teaching

Passing props through many layers is called prop drilling. Context lets a component read a value from far above, without the middle layers passing it.

```
const UserContext = createContext(null);
<UserContext value={user}>
  <Page />
</UserContext>
const user = useContext(UserContext);
```

The `<UserContext value={user}>` element is the provider: it supplies the value to every component inside it. `useContext` reads from the nearest provider above. Combine it with state to change the value, as a provider's value can come from `useState`; when it changes, the components that read the context render again. Code written before React 19 uses `<UserContext.Provider>` for the same thing.

Start with props: they make data flow visible. Reach for context when many components at different depths need the same thing, and passing it through layers that do not use it hurts. Good fits include the signed-in user, the theme and the locale.

Avoid context for data used by one or two nearby components. Sometimes passing JSX as `children` removes the drilling as well.

Context takes three steps, shown here with other names. Keep the value in state in the component that renders the provider, so it can change:

```
// 1. Create it outside any component.
const SizeContext = createContext('small');
// 2. Provide state around the components that need it.
function Shop() {
  const [size, setSize] = useState('large');
  return <SizeContext value={size}><Shelf /></SizeContext>;
}
// 3. Read it at any depth.
function Tag() {
  const size = useContext(SizeContext);
  return <p>Size: {size}</p>;
}
```

When the state changes, the components that read the context re-render.

## Recap

- Create a context with `createContext`, provide it with `<Ctx value={...}>`, and read it with `useContext`, which uses the nearest provider or else the default.
- Combine context with state to change the value; components that read it re-render when it changes.
- Use props for nearby data, and context for widely needed data such as the signed-in user or theme.

The Quick reference keeps this syntax handy.

## Cheat sheet

Passing a note along a row of desks makes every person handle it. A public announcement reaches anyone who is listening, and the people in between do nothing.

Props pass hand to hand; context reaches those who choose to listen.

Work above the components, in `ThemeLabel`, in `Toolbar` and in the return of `App`.

Create the context with a default, wrap what `App` returns in it as a provider with the state as value, and let `ThemeLabel` get the value from the Hook instead of a prop.

import { createContext, useContext, useState, } from 'react'; // TODO: Create ThemeContext here. function ThemeLabel({ theme }) { // TODO: Read the theme from the context, and drop the theme prop. return <p>Theme: {theme}</p>; } // TODO: Stop passing theme through here: drop the prop and the theme= below. function Toolbar({ theme }) { return ( <div> <ThemeLabel theme={theme} /> </div> ); } function App() { const [theme, setTheme] = useState('light'); return ( <main> <button onClick={() => setTheme('dark')}> Dark </button> {/* TODO: Provide the theme state to everything under here. */} <Toolbar theme={theme} /> </main> ); }

Quick reference Close Cheat sheet Context syntax from this topic, with generic examples Command or syntaxWhat it doesExample `createContext(`default`)`Makes a context; the default is used when no provider is above`const LocaleContext = createContext('en');` `<`Ctx `value={`x`}>`Provides a value to everything inside`<LocaleContext value={locale}><Page /></LocaleContext>` `useContext(`Ctx`)`Reads the value from the nearest provider above`const locale = useContext(LocaleContext);` `<`Ctx`.Provider>`The provider form used before React 19`<LocaleContext.Provider value={locale}>`

## Sources

Official sources checked on 30 November 2026.

- react.dev: Passing data deeply with context (Context: an alternative to passing props; Before you use context; Use cases for context)
- react.dev: useContext (Reference; Usage)

## Static interaction alternatives

### predict

Question: LocaleContext is created with a default of en. Label reads it with useContext and renders Locale followed by the value, and nothing above Label supplies a value. What does Label show? Options: Locale: undefined; an error because nothing supplies a value; Locale: with nothing after it; Locale: en. Think about what the argument to createContext is for, then compare with Activity 2.

### mcq

Question: App holds the theme in state and provides it through a context; only Button, nested inside Page and Toolbar, reads it with useContext. The theme changes. Which components does the changed context value itself make render again? Options: every component under the provider; the components that read the context, here Button; only App; none. Work it out from the reading.

### mcq

Question: a product card needs a price passed from its immediate parent, and a teammate proposes a PriceContext. What should you recommend? Options: use context since it is always better than props; pass price as a prop since it only goes one level; keep it in a global variable; store it in the URL. Choose using the guidance on when context is worth it.

### terminal

Editor activity: App.jsx keeps theme in state, starting at light, with a Dark button, and passes theme as a prop through Toolbar to ThemeLabel, which shows Theme followed by the value. Toolbar never uses it. The task is to create a ThemeContext, provide the theme state through it from App, read it in ThemeLabel with useContext, and make Toolbar stop receiving and passing theme, so the label starts as Theme: light and reads Theme: dark after the click.
