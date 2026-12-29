# Controlled forms

## Objectives

- Build controlled inputs whose value comes from state and changes through onChange, for a text field, a checkbox and a select
- Handle form submission with onSubmit and event.preventDefault(), reading the values from state
- Distinguish a controlled input from an uncontrolled one that uses defaultValue, and fix an input that does not follow typing

## Teaching

A controlled input gets its value from state and reports changes through `onChange`. Your state is then the single source of truth, and each keystroke goes through it.

```
<input value={nick} onChange={e => setNick(e.target.value)} />
```

Different controls read different properties: text fields and selects use `e.target.value`, and checkboxes use `checked` and `e.target.checked`.

For submission, put `onSubmit` on the `form` and call `event.preventDefault()` to stop the browser reloading the page, as you did in the html-css-js course's Events and event bubbling page.

```
function send(event) {
  event.preventDefault();
  log(nick);
}
<form onSubmit={send}>...</form>
```

Use a `button` inside the form so that both clicking and pressing Enter submit it.

A checkbox and a select connect the same way, each with its own property. This example uses other names:

```
<input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
<select value={size} onChange={e => setSize(e.target.value)}>...</select>
```

An uncontrolled input keeps its own value in the DOM. `defaultValue` sets only the starting text, and the browser handles the rest. You read the value later, such as on submission.

The giveaway is the prop name. `value` means controlled: you must also provide `onChange`, or `readOnly` if it should not change. `defaultValue` means uncontrolled.

## Recap

- Connect a field with `value` and `onChange` (or `checked` for a checkbox), so state is the single source of truth.
- Handle submission with `onSubmit` and `event.preventDefault()`, reading the values from state.
- Read the prop name: `value` needs `onChange`; `defaultValue` makes an uncontrolled input.

The Quick reference keeps this syntax handy.

## Cheat sheet

A secretary takes dictation: every word you say goes on the official page, and the page is what gets read back. If the secretary stops listening, your words simply do not appear.

State is the official page, and the change handler is the listening.

Work in `change` and on the `input` line in `Greeter`.

The text a person typed hangs off the event the field reports. Ask what the state setter needs to receive.

import { useState } from 'react'; function Greeter() { const [name, setName] = useState('Ada'); function change(e) { // TODO: Store what was typed in name. } return ( <div> {/* TODO: Connect the field to change. */} <input value={name} /> <p>Hello, {name}</p> </div> ); }

Work on the checkbox, the select and `handleSubmit` in `Signup`.

A checkbox reads a different property from a text field. For the submit, stop the default first, then build the text from the three state values.

import { useState } from 'react'; function Signup() { const [name, setName] = useState(''); const [news, setNews] = useState(false); const [track, setTrack] = useState('react'); const [saved, setSaved] = useState(''); function handleSubmit(event) { // TODO: Stop the reload, then save the text. } return ( <form onSubmit={handleSubmit}> <input type="text" value={name} onChange={e => setName(e.target.value)} /> {/* TODO: Make the box change news. */} <input type="checkbox" /> {/* TODO: Make the select change track. */} <select> <option value="react">React</option> <option value="spring">Spring</option> </select> <button>Save</button> <p>Saved: {saved}</p> </form> ); }

Work on the `input` line and `handleSubmit` in `Profile`.

Ask which of the two props tells React that state owns the field, and what has to accompany it. For the submit, the default comes first.

import { useState } from 'react'; function Profile() { const [city, setCity] = useState('Lisbon'); const [saved, setSaved] = useState(''); function handleSubmit(event) { // TODO: Stop the reload, then save city. } return ( <form onSubmit={handleSubmit}> {/* TODO: Make typing update city. */} <input defaultValue={city} /> <p>Preview: {city}</p> <button>Save</button> <p>Saved: {saved}</p> </form> ); }

Quick reference Close Cheat sheet Controlled form syntax from this topic, with generic examples Command or syntaxWhat it doesExample `value={`state`}` + `onChange`Controls a text field or select from state`<input value={nick} onChange={e => setNick(e.target.value)} />` `checked={`state`}`Controls a checkbox; read `e.target.checked``<input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />` `onSubmit` + `event.preventDefault()`Handles the form in React and stops the page reload`function send(event) { event.preventDefault(); }` `defaultValue`Sets only the starting text of an uncontrolled input`<input defaultValue="start" />` `readOnly`Lets a field with `value` stay fixed without `onChange``<input value="fixed" readOnly />`

## Sources

Official sources checked on 30 November 2026.

- react.dev: form (Usage)
- react.dev: input (controlling an input with a state variable; Troubleshooting)

## Static interaction alternatives

### predict

Question: a Name component keeps name in state, starting at Ada, and renders an input with a value prop of name and nothing else. What does the field show after you type x? Options: Adax, and state updates by itself; still Ada, with the field appearing frozen; Adax on screen while state stays Ada; an empty field. Work it out from who changes state, then compare with the reading in Activity 2.

### terminal

Editor activity: Greeter.jsx keeps name in state, starting at Ada, and renders a text field with a value prop of name, plus a paragraph reading Hello followed by name. An empty change function sits above the return. The task is to make the greeting follow what is typed in the field: store the typed text in name, and connect the field to the handler.

### terminal

Editor activity: Signup.jsx holds name, news, track and saved in state. The name field is already connected, while the checkbox and the select have no props and handleSubmit is empty. The task is to make the checkbox change news, the select change track, and make saving stay on the page so that after Ada, ticked and spring the paragraph reads Saved: Ada, yes, spring.

### terminal

Editor activity: Profile.jsx keeps city in state, starting at Lisbon. Its field only has a starting value, so a preview paragraph never follows typing, and handleSubmit is empty. The task is to make the field start as Lisbon, stay editable and drive the preview as people type, and to make saving stay on the page so that after typing Porto the paragraph reads Saved: Porto.
