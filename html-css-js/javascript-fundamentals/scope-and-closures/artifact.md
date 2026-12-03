# Scope and closures

## Objectives

- Identify which variables a function can see from its block, function and module scope
- Write a function that returns a closure keeping private state between calls
- Predict the values logged by callbacks created in a loop declared with let

## Teaching

Scope decides which names a line can read. `let` and `const` are block-scoped: visible only inside their `{ }`. Parameters and function-level names are visible throughout that function. Module top-level names are visible everywhere in the file. Lookups go outward, never inward.

```
const tax = 0.2;
function price(base) {
  const total = base * (1 + tax);
  if (total > 100) {
    const note = "large";
    // line A
  }
  // line B
}
// line C
```

Reading a name a line cannot see throws a `ReferenceError`, one of the errors you will meet most in the browser console.

A closure is a function plus access to the variables around where it was created. They stay alive as long as the function does.

That gives you private state with no class: code outside cannot read the variable, only call the function that uses it. Each call to the outer function creates new variables, so results are independent.

The ticker from the opening question, now adding a chosen amount:

```
function makeStepper(by) {
  let count = 0; // one private count per makeCounter call
  return () => {
    count += by;
    return count;
  };
}
const byTwo = makeStepper(2);
byTwo(); // 2
byTwo(); // 4
```

Loops create callbacks that run later, so which `i` do they remember? With `let`, each pass of a `for` loop gets a new binding (a fresh variable) of `i`, and each callback closes over its own. With `var`, there is one function-wide `i`, so all the callbacks share it and see its final value.

A typical ticket: two score widgets, `home` and `away`, share one total and overwrite each other. Where the total is declared decides whether they share it: a variable at the top of the file is one variable for every function that reads it, while a variable declared inside a function is created fresh on each call and lives on in any function that uses it.

## Recap

- Name lookups go outward from a line through its blocks, its function and the module, never inward; a name no line can see throws `ReferenceError`.
- A closure is a function that keeps access to the variables around where it was created, which gives you private state with no class.
- Each call to an outer function creates new variables, so every closure it returns has its own.
- A `for` loop with `let` makes a fresh binding each pass, so callbacks remember their own value.

The Quick reference keeps this syntax handy.

## Cheat sheet

The row naming `note`.

Find the braces that directly enclose its declaration, then ask whether the line in question is inside them.

- `tax` at line A: Can read it. Lookups go outward, and module scope encloses everything in the file.
- `base` at line A: Can read it. The `if` block sits inside the function that owns the parameter.
- `note` at line B: ReferenceError. The `const` is scoped to the `if` block, and line B is outside it.
- `total` at line B: Can read it. It is declared in the function block, and line B is in that block.
- `total` at line C: ReferenceError. Line C is outside the function, and lookups never go inward.

Inside `makeTally`, before anything is returned.

Declare a variable for the running total here, so each `makeTally` call gets its own.

Another hint Hint 2 of 2 for Activity 3

After that variable, still inside `makeTally`.

Return an arrow function with one parameter. Its body updates the outer variable and then returns it.

function makeTally(start) { // TODO: Keep a running total that begins at start. ___ // TODO: Return a function that adds // its argument to the total. ___ } const t = makeTally(10); console.log(t(5)); console.log(t(1)); const other = makeTally(0); console.log(other(2));

Declare the running total inside makeTally so each call has its own, then return an arrow function that adds its argument to that total and returns it. The output is 15, 16 then 2, and two tallies stay independent.

The Your prediction for the output group.

Ask how many separate copies of the loop variable exist with the selected keyword, then what value each copy holds when the callbacks run.

With let, each pass has its own i, so the callbacks print 0 1 2. With var, there is one shared i, which is 3 by the time the callbacks run, so they print 3 3 3.

The `let score` line at the top of the file.

A variable declared here is one variable for every scorer. Decide where it has to be declared for each call of `makeScorer` to get its own.

Another hint Hint 2 of 2 for Activity 5

The returned arrow function.

The total must survive between calls of the arrow, so it cannot be declared inside the arrow itself.

// TODO: Give each scorer its own score. let score = 0; function makeScorer() { // TODO: Keep each total between // calls. return (points) => { score += points; return score; }; } const home = makeScorer(); const away = makeScorer(); // TODO: Run it: Output shows 3 2. console.log(home(3), away(2));

Each makeScorer call needs its own score variable, declared inside makeScorer but outside the returned arrow function, so the total lives on between calls without being shared. The output is 3 2.

Quick reference Close Cheat sheet JavaScript scope and closure syntax from this topic, with generic examples SyntaxWhat it doesExample Block scope`let` and `const` are visible only inside their `{ }``if (ok) { const note = 1; }` Outward lookupA line reads names from its blocks, its function, then the module, never from inside another block`function f(a) { return a + outer; }` `ReferenceError`Thrown when a line reads a name it cannot see`console.log(note);` `for (let i = 0; ...)`A fresh `i` each pass, so callbacks keep their own value`for (let i = 0; i < 3; i += 1) { ... }`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Scope
- MDN: Closures

## Static interaction alternatives

### predict

Question: what does the last line print? makeTicker declares let ticks = 0 and returns an arrow that does ticks += 1; tick = makeTicker(); tick() is called once, then console.log(tick()). Options: 2; 1; undefined; it throws because ticks no longer exists. Answer: 2. The arrow keeps ticks alive in a closure, so the second call raises it to 2, and an assignment expression gives back the new value.

### explore

- `tax` at line A: Can read it. Lookups go outward, and module scope encloses everything in the file.
- `base` at line A: Can read it. The `if` block sits inside the function that owns the parameter.
- `note` at line B: ReferenceError. The `const` is scoped to the `if` block, and line B is outside it.
- `total` at line B: Can read it. It is declared in the function block, and line B is in that block.
- `total` at line C: ReferenceError. Line C is outside the function, and lookups never go inward.

### terminal

Declare the running total inside makeTally so each call has its own, then return an arrow function that adds its argument to that total and returns it. The output is 15, 16 then 2, and two tallies stay independent.

### explore

With let, each pass has its own i, so the callbacks print 0 1 2. With var, there is one shared i, which is 3 by the time the callbacks run, so they print 3 3 3.

### terminal

Each makeScorer call needs its own score variable, declared inside makeScorer but outside the returned arrow function, so the total lives on between calls without being shared. The output is 3 2.
