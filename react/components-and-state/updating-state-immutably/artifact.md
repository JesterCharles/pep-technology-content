# Updating state immutably

## Objectives

- Update an object in state by copying it with spread syntax instead of mutating it, including one nested object
- Add, remove and replace items of an array in state with non-mutating operations (spread, filter, map)
- Identify a mutation bug, such as push or direct property assignment, that leaves the screen unchanged, and fix it

## Teaching

Lists and objects in state have a trap. This page has not shown how React notices a change to them yet, so make a guess; Activity 2 explains.

React decides whether to render by comparing the old and new state with `Object.is`. For objects and arrays that compares identity, meaning whether it is the very same object, not what it contains. Hand it the same object and it sees no change.

So treat state as read-only (immutable). Create a new array or object and pass that to the setter:

```
setItems([...items, 'b']);
```

As in the JavaScript fundamentals module, spread copies an object's properties into a new one, and a later property overrides an earlier one:

```
const next = { ...book, title: 'Dune' };
```

Spread is shallow: nested objects are shared, not copied. So copy at every level you change:

```
{ ...person, pet: { ...person.pet, age: 3 } }
```

Arrays follow the same rule. Use operations that return a new array:

- Add: `[...cart, product]`
- Remove: `cart.filter(p => p.sku !== sku)`
- Replace: `cart.map(p => p.sku === sku ? { ...p, qty: 2 } : p)`

Avoid `push`, `splice`, `pop` and `sort` on state directly: each changes the original array. To sort, copy first: `[...cart].sort()`.

When a screen does not change after an update, look for a mutation first. Watch for assignment into state (`state.x = y`) and for array methods that change their array, such as `push` and `sort`. Below, `byDate` is a function that tells `sort` how to order two to-dos.

## Recap

React compares state with `Object.is`, so handing back the same object looks like no change. Treat state as read-only and produce new values: spread for objects and each nested level you change, and spread, `filter` and `map` for arrays. `push`, `splice`, `sort` and direct assignment mutate, leaving the screen stale. Copy first if you need one of those.

## Cheat sheet

Static version: items holds ['a']; the handler pushes 'b' on the same array and passes that array to setItems. Decide what the screen shows, then compare with Activity 2.

A shop window displays a printed price list. Scribbling on the back-office copy changes nothing out front; staff replace the window sign only when they are handed a brand new printed sheet.

React re-reads state only when it is handed a new object.

Where to act: The "same array as before?" line in the inspector.

Next step: Compare that line with the Screen panel after each button. Ask what connects the two.

Without JavaScript the inspector cannot run. Mutating with push keeps the same array, so Object.is reports no change and the screen stays stale. Spreading makes a new array, so React renders. On paper, trace both handlers from the array ['a'].

Where to act: The body of `renamed`.

Next step: Return a new object that starts with all the existing properties, then override one.

Another hint Hint 2 of 2 for Activity 3

Where to act: The body of `moved`.

Next step: Two objects change: the user and its address. Spread at both levels, overriding city in the inner one.

Without JavaScript the editor cannot run. Starter: renamed and moved assign into the object they receive. On paper, rewrite each to return a new object using spread, copying the nested address in moved. When scripted, the editor runs your code against a frozen object.

Where to act: Each function body in turn.

Next step: Match each function to Add, Remove or Replace in the teaching list, then decide which lesson field plays the part of sku.

Another hint Hint 2 of 2 for Activity 4

Where to act: The body of `retitled`.

Next step: The matching item needs a new object as well as the new array, while other items can be returned as they are.

Without JavaScript the editor cannot run. Starter: added pushes into its input, while removed and retitled are empty. On paper, write each using spread, filter or map so the input is untouched. Check your shape against the teaching list.

Static version: compare a filter, a sort after copying with spread, a sort directly on state, and a map that copies each item. Decide which one mutates state. Check against the method list in Activity 4.

```
setBook({ ...book, title });
setBook({ ...book, shelf: { ...book.shelf, room } });
setCart([...cart, product]);
setCart(cart.filter(p => p.sku !== sku));
setCart(cart.map(p => p.sku === sku ? { ...p, qty } : p));
setCart([...cart].sort(byName));
```

## Sources

Official sources checked on 30 November 2026:

- developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax: Description
- react.dev/learn/updating-arrays-in-state: Updating arrays without mutation; Updating objects inside arrays
- react.dev/learn/updating-objects-in-state: Treat state as read-only; Copying objects with the spread syntax; Updating a nested object

## Static interaction alternatives

### predict

Static version: items holds ['a']; the handler pushes 'b' on the same array and passes that array to setItems. Decide what the screen shows, then compare with Activity 2.

### explore

Without JavaScript the inspector cannot run. Mutating with push keeps the same array, so Object.is reports no change and the screen stays stale. Spreading makes a new array, so React renders. On paper, trace both handlers from the array ['a'].

### terminal

Without JavaScript the editor cannot run. Starter: renamed and moved assign into the object they receive. On paper, rewrite each to return a new object using spread, copying the nested address in moved. When scripted, the editor runs your code against a frozen object.

### terminal

Without JavaScript the editor cannot run. Starter: added pushes into its input, while removed and retitled are empty. On paper, write each using spread, filter or map so the input is untouched. Check your shape against the teaching list.

### mcq

Static version: compare a filter, a sort after copying with spread, a sort directly on state, and a map that copies each item. Decide which one mutates state. Check against the method list in Activity 4.
