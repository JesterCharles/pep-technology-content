# Debugging with DevTools breakpoints

## Objectives

- Set a line-of-code breakpoint and a conditional breakpoint on the page's buggy practice script in real Chrome or Firefox DevTools
- Predict variable values as execution steps over, into and out of a paused function
- Identify the faulty line and its fix in the page's buggy practice script by pausing, stepping and watching values in real DevTools

## Teaching

A breakpoint pauses code at a line, so you can inspect live values. `console.log` shows what you thought to print; a paused debugger shows everything in scope.

A conditional breakpoint pauses only when an expression is true, which is ideal for loops. The `debugger;` statement also pauses, when DevTools is open. Remove it before you commit.

If you have set breakpoints in a Java IDE, DevTools works the same way. This step needs desktop Chrome or Firefox.

While paused, three controls move you forward. Step over runs the current line and stops at the next one, without going inside any function it calls. Step into enters the function being called. Step out finishes the current function and returns to its caller.

Watch the values in Scope after each step, and predict them first. This simulator runs a fixed trace of the same script, and real tools may stop at slightly different positions.

Debugging ends with a fix you can verify. Change only what the evidence points to, then check the original case and one edge case. A small fix on the faulty line is better than rewriting code you have not traced.

A running total adds to its current value on every pass: `sum += 4` means `sum = sum + 4`.

A loop processes 5,000 orders. Order 4,812 produces a wrong total, and you know its `id`. Pausing on every pass would take all day.

In DevTools you type a condition into the breakpoint's edit box: an expression that is true or false on each pass. Here you write it as a function, so the page can try it on other orders too.

## Recap

- A breakpoint pauses code at a line so you can read every value in scope; a conditional breakpoint pauses only when its expression is true, which suits one pass of a loop.
- While paused, step over runs the line, step into enters the call and step out returns to the caller. Predict each value before you step.
- When a value surprises you, you have found where to look. Change only the faulty line, then check the original case and an edge case.
- A breakpoint condition is an ordinary expression: `===` compares, while a single `=` assigns.

The Quick reference keeps this syntax handy.

## Cheat sheet

The Sources panel file tree, or Debugger in Firefox.

The script is named by a comment in the page, so search open files for its name with Ctrl+P, or Cmd+P on a Mac.

In DevTools Sources or Debugger, open buggy-cart.js. Click the line number of the assignment inside the loop to set a breakpoint, run the script, and read item and total in Scope. Edit the breakpoint to the condition item.price === 5, and it then pauses only on the second item.

The Scope box as you step over the loop.

Note `total` before and after the second pass. Ask whether it grew or was replaced.

From line 7, Step into enters lineTotal at line 2, and Step out returns to line 7 with lineTotal's return value 6, before the assignment runs. Step over assigns total = 6 and repeats for the second item, and total becomes 10, not 16, so line 7 replaces the total rather than adding to it.

The line you identified in the last activity.

Replace the plain assignment with the operator that adds to the current value.

function lineTotal(item) { return item.price * item.qty; } function cartTotal(items) { let total = 0; for (const item of items) { // TODO: Make this line add to total. total = lineTotal(item); } return total; } console.log(cartTotal([{ price: 2, qty: 3 }, { price: 5, qty: 2 }])); console.log(cartTotal([]));

The assignment in the loop must add to total rather than replace it. The cart then totals 16, and an empty cart gives 0.

The line under the TODO in `shouldPause`.

Compare the order's `id` with 4812. One operator compares and another assigns, so pick with care.

const orders = [ { id: 4811, amount: 30 }, { id: 4812, amount: 12 }, { id: 4813, amount: 55 }, ]; function shouldPause(order) { // TODO: Return true only when the id // is 4812. return false; } console.log(orders.map(shouldPause));

shouldPause must compare the order's id with 4812 and return true only then, so the output shows false, true, false for the three orders.

Quick reference Close Cheat sheet Debugging controls from this topic, with generic examples SyntaxWhat it doesExample Step overRuns this line, then stops at the next onePass `save(order)` without entering it Step intoEnters the function being calledEnter `save(order)` Step outFinishes this function and stops in its callerLeave `save` for the code that called it Conditional breakpointPauses only when its expression is true`order.qty > 10` `debugger;`Pauses when DevTools is open; remove it before you commit`if (row.bad) debugger;`

## Sources

Retrieved from these live sources on 2026-11-04.

- Chrome DevTools: Debug JavaScript
- Chrome DevTools: Pause your code with breakpoints
- MDN: debugger
- Firefox DevTools: Debugger

## Static interaction alternatives

### predict

Question: a cart has two lines, 2 times 3 and 5 times 2, so it should total 16; lineTotal(item) returns price times quantity; the loop runs total = lineTotal(item) on each pass. What does the code return? Options: 10; 16; 6; 0. Answer: 10. Each pass replaces total, so only the last line, 5 times 2, survives.

### explore

In DevTools Sources or Debugger, open buggy-cart.js. Click the line number of the assignment inside the loop to set a breakpoint, run the script, and read item and total in Scope. Edit the breakpoint to the condition item.price === 5, and it then pauses only on the second item.

### explore

From line 7, Step into enters lineTotal at line 2, and Step out returns to line 7 with lineTotal's return value 6, before the assignment runs. Step over assigns total = 6 and repeats for the second item, and total becomes 10, not 16, so line 7 replaces the total rather than adding to it.

### terminal

The assignment in the loop must add to total rather than replace it. The cart then totals 16, and an empty cart gives 0.

### terminal

shouldPause must compare the order's id with 4812 and return true only then, so the output shows false, true, false for the three orders.
