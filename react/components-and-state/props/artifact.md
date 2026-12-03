# Props

## Objectives

- Pass props from a parent component and read them in a child by destructuring, with a default value for a missing prop
- Pass JSX as children and render it inside a wrapper component
- Explain why a component must not change its own props and name the parent as the place a prop value changes

## Teaching

The parent writes props like attributes, and the child receives them as one object. Destructuring pulls out the names it needs, and `=` sets a default for a prop the parent leaves out, as in the Destructuring and spread topic.

```
function Avatar({ alt, size = 'small' }) {
  return <img alt={alt} className={size} />;
}

<Avatar alt="Profile photo" size="large" />
<Avatar alt="Team logo" />
```

The second `Avatar` leaves `size` out, so it gets the default, `small`. Text values go in quotes; any other value, such as a number or a variable, goes in braces.

JSX you nest inside a tag arrives in a special prop called `children`, so a wrapper can frame content it knows nothing about. It decides where that content goes by placing `{children}` in its own JSX.

```
function Box({ children }) {
  return <div className="box">{children}</div>;
}

<Box><p>Anything here</p></Box>
```

Props are read-only to the component that receives them: it should give the same output for the same props. In development React freezes the props object, so in a module, which always runs in strict mode, a line such as `props.points = 15` throws a `TypeError`.

To show a value worked out from props, compute it in a new constant, such as `const area = width * height;`, and leave the props as they arrived. When a value really must change, the parent changes it and renders the child again; the useState topic shows how.

## Recap

- Pass props like attributes, and read them by destructuring the one parameter, with `=` for a default.
- Frame any nested JSX in a wrapper by placing `{children}` in its JSX.
- Leave props unchanged: compute new values in constants, and let the parent change a value and render again.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work in the `Badge` tag in `App.jsx`; `Badge.jsx` above it shows what the badge reads.

Ask which part of the output the badge's default can already supply, and which part only the parent can.

function Badge({ name, level = 'learner' }) { return <p className="badge">{name} ({level})</p>; }

// TODO: Pass the name Grace. // TODO: Let the badge supply its own level. <Badge name="Ada" level="mentor" />

Start at the parameter list of `Panel`.

List `title` and `children` inside destructuring braces, give `title` a default with `=`, then put each in braces in the JSX.

// TODO: Show Note when a panel has no title. function Panel() { return ( <section className="panel"> <h3>Title goes here</h3> {/* TODO: Show each panel's paragraph here, under its heading. */} </section> ); } function App() { return ( <main> {/* TODO: Make this panel's heading read Tip. */} <Panel><p>Save often</p></Panel> <Panel><p>Back up your work</p></Panel> </main> ); }

Start with the first line inside `Score`, then the parameter list of `Board`.

Destructure `Score`'s props with a default for `bonus`, and keep the sum in a new constant.

// TODO: Count a missing bonus as 0. function Score(props) { // TODO: Show points plus bonus without changing its props. props.points = props.points + props.bonus; return <li className="score">{props.name}: {props.points}</li>; } // TODO: Show Board's title and the scores nested in it. function Board() { return ( <section className="board"> <h3>Title goes here</h3> <ul>{/* nested scores go here */}</ul> </section> ); } function App() { return ( <Board title="Week 1"> <Score name="Ada" points={10} bonus={5} /> <Score name="Grace" points={8} /> </Board> ); }

Quick reference Close Cheat sheet Props syntax from this topic, with generic examples Command or syntaxWhat it doesExample `<`Comp prop`="`text`" />`Passes a string prop`<Avatar size="small" />` prop`={`expr`}`Passes any other value: a number, object or function`<Avatar width={48} />` `function` Comp`({`a`,`b`})`Reads props by destructuring the one parameter`function Greeting({ user })` `{`prop`=`value`}`Sets a default for a missing prop`{ theme = 'light' }` `{children}`Places the JSX nested inside the tag`<div className="frame">{children}</div>` `const` name `=` expr`;`Holds a value worked out from props, leaving the props unchanged``const label = `${qty} ${unit}`;``

## Sources

Official sources checked on 30 November and 2 December 2026.

- react.dev: Passing props to a component (specifying a default value, passing JSX as children, how props change over time)
- react.dev: createElement (caveats: in development React freezes the element and its props)
- MDN: Object.freeze() (changing a frozen object throws a TypeError in strict mode)
- MDN: JavaScript modules (modules run in strict mode automatically)

## Static interaction alternatives

### predict

Question: App renders Tag with text New and no tone; Tag reads text and tone, with tone defaulting to info. What does the span show? Options: New: undefined; New: with tone blank; New: info; an error, because every declared prop must be passed. Answer: New: info. text arrives from the parent; tone was not passed, so its default applies.

### terminal

Editor activity: App.jsx renders one Badge tag that passes the name Ada and the level mentor. Badge.jsx, shown read-only, reads name and level, with level defaulting to learner. The task is to edit only the parent's Badge tag so the badge reads Grace (learner): pass the name Grace, and let the badge supply its own level.

### terminal

Editor activity: Panel.jsx has a Panel wrapper that shows the fixed heading Title goes here and nothing nested inside it, and App renders two Panels, each with one paragraph. The task is to make the first panel's heading read Tip, show Note on a panel with no title, and show each panel's own paragraph under its heading.

### terminal

Editor activity: Board.jsx has a Score component that adds the bonus by assigning to its own props, which throws, and a Board that shows a fixed heading and no nested scores. App renders a Board titled Week 1 with Ada (10 points, 5 bonus) and Grace (8 points, no bonus). The task is to make Score show points plus bonus without changing its props, count a missing bonus as 0, and make Board show its title and the scores nested inside it.
