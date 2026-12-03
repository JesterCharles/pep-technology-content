# UI tests with Testing Library: querying by role and label

## Objectives

- Render a component in a test with React Testing Library and find elements with getByRole by accessible name and with getByLabelText
- Choose getBy, queryBy or findBy for an element that is present, absent or appears asynchronously
- Simulate typing and clicking with user-event and assert on what the user can see

## Teaching

React Testing Library renders your component into a test DOM, and you query it the way a user finds things: by role (what kind of thing it is, such as a button or a heading) and accessible name (what a screen reader announces, such as a button's text), or by label.

```
render(<Login />);
screen.getByRole('button', { name: 'Sign in' });
screen.getByLabelText('Password');
```

Tests that use these queries keep working when class names or markup change, and they fail if the UI is not accessible. Run them with Vitest, the test runner from the html-css-js course's Testing a plain function with Vitest page, set to a jsdom environment, a browser-like page inside Node, with `@testing-library/jest-dom` loaded in a setup file for matchers, the checks after `expect`, such as `toBeInTheDocument`.

`user-event` simulates what people do: `await user.type(el, 'text')`, `await user.click(el)`. Assert on what the user can see, not on state. In a real test file, `render(<Subscribe />)` and `const user = userEvent.setup()` come first; this editor has done both.

Choose the query by when the element is there:

- `getBy` when it is present now; throws if missing.
- `queryBy` to assert absence; returns `null`.
- `findBy` when it appears asynchronously; returns a promise, so `await` it.

This test, for a different form, types, clicks, waits for a heading and checks that no error text is shown (`toBeInTheDocument()` checks an element is on the page; `toBeNull()` checks a query found nothing):

```
await user.type(screen.getByLabelText('Name'), 'Lin');
await user.click(screen.getByRole('button', { name: 'Save' }));
expect(await screen.findByRole('heading', { name: 'Saved' })).toBeInTheDocument();
expect(screen.queryByText('Error')).toBeNull();
```

The variant answers one question: when is it there? Present now: `getBy`. Should be absent: `queryBy`. Appears later: `findBy`, with `await`. A loading indicator that must have gone is a `queryBy`; data that arrives after a fetch is a `findBy`.

## Recap

- React Testing Library renders a component, and you find elements as a user does: `getByRole` with an accessible name, and `getByLabelText` for fields.
- Use `getBy` for something present, `queryBy` for something absent, and `await findBy` for something that appears asynchronously.
- Simulate actions with `user-event`, awaiting each call, and assert on what the user can see.

The Quick reference keeps these forms handy.

## Cheat sheet

Where to act: Under the two TODO comments.

Use the two calls in the teaching example, changing the name and the label to the ones in the task.

// screen and expect are ready; the sign-up form is on the page. // TODO: find the Email field by its label // TODO: find the Join button by its role and name

Where to act: The first two TODOs.

Find the field by its label and type into it, then find the button by its role and name, and click it. Remember these are awaited.

Another hint Hint 2 of 2 for Activity 3

Where to act: The last two TODOs.

The message arrives later, so use the query that waits. For the button that has gone, use the query that returns null rather than throwing.

// screen, user and expect are ready to use. // TODO: type the email into the Email field // TODO: click the Subscribe button // TODO: wait for the thanks message to appear // TODO: check that the Subscribe button has gone

Where to act: The first two TODOs.

Type into the field found by its label, then click the button found by its role and name.

Another hint Hint 2 of 2 for Activity 4

Where to act: The last three TODOs.

The loading text is there now, so find it with the query that throws if it is missing. The heading comes later, and the loading text should be gone by then, which only the query that returns null can say.

// screen, user and expect are ready to use. // TODO: type the user id into the field // TODO: click the Load button // TODO: check the loading text is there now // TODO: wait for the heading // TODO: check the loading text has gone

Quick reference Close Cheat sheet Testing Library syntax from this topic, with generic examples Command or syntaxWhat it doesExample `screen.getByRole(`role`, { name })`Finds one element by role and accessible name; throws if none`screen.getByRole('button', { name: 'Send' })` `screen.getByLabelText(`text`)`Finds a form field by its label`screen.getByLabelText('City')` `screen.queryByText(`text`)`Returns `null` when nothing matches, so it can assert absence`expect(screen.queryByText('Error')).toBeNull()` `await screen.findByRole(…)`Waits for an element that appears later`await screen.findByRole('heading', { name: 'Saved' })` `await user.type(`el`,`text`)`Types into a field like a person`await user.type(field, 'Oslo')` `await user.click(`el`)`Clicks like a person`await user.click(button)` `const user = userEvent.setup()`Creates the user-event helper before `render``const user = userEvent.setup();`

## Sources

Official sources checked on 30 November 2026.

- registry.npmjs.org/@testing-library/react/latest: version 16.3.3 (npm registry metadata)
- registry.npmjs.org/@testing-library/user-event/latest: version 14.6.7 (npm registry metadata)
- registry.npmjs.org/jsdom/latest: version 30.1.2 (npm registry metadata)
- registry.npmjs.org/vitest/latest: version 5.0.4 and engines (npm registry metadata)
- testing-library.com/docs/queries/about/: Types of Queries; Priority
- testing-library.com/docs/queries/bylabeltext/: API
- testing-library.com/docs/queries/byrole/: API; Options
- testing-library.com/docs/react-testing-library/intro/: The problem; This solution
- testing-library.com/docs/user-event/intro: Writing tests with userEvent
- vitest.dev/guide/: Adding Vitest to Your Project; Writing Tests
- vitest.dev/guide/environment: Test Environment
- github.com/testing-library/jest-dom: Usage: With Vitest

## Static interaction alternatives

### predict

Question: a test wraps screen.getByRole for a button named Delete in expect, with not.toBeInTheDocument. No such button exists on the page. What does the test do? Options: it passes because the button is absent; it fails because getByRole throws when nothing matches; it waits until the button appears; it returns null and the assertion passes. Decide, then compare with Activity 2.

### terminal

Practice editor holding queries.test.js with only two TODO comments: find the Email field by its label, and find the Join button by its role and name. screen and expect are ready and a sign-up form with an Email field and a Join button is on the page. Task: write the two queries the way a user would find them.

### terminal

Practice editor holding subscribe.test.js with four TODO comments: type the email into the Email field, click the Subscribe button, wait for the thanks message, and check that the Subscribe button has gone. screen, user and expect are ready, and the test runs against a sample subscribe form that shows its message after a short delay. Task: write steps that do what a user does and check what they see.

### terminal

Practice editor holding profile.test.js with five TODO comments: type the user id into the field, click the Load button, check the loading text is there now, wait for the heading, and check the loading text has gone. screen, user and expect are ready, and the test runs against a sample profile lookup that shows Loading and then a heading after a short delay. Task: choose getBy, queryBy or findBy for each step by when the element is there.
