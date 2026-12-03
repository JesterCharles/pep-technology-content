# Testing a plain function with Vitest

## Objectives

- Write a Vitest test with test and expect for a pure function
- Run the test suite from npm and read a failing assertion's output
- Choose toBe or toEqual for primitive and object results

## Teaching

A pure function returns a result from its inputs alone, with no page or network, so it is the easiest thing to test. `test(name, fn)` declares a test, and `expect(value)` starts an assertion. Unlike JUnit's `assertEquals(expected, actual)`, the actual value goes inside `expect`.

```
test("adds tax", () => {
  expect(addTax(10)).toBe(12);
});
```

Install with `npm install --save-dev vitest`, and add a `test` script to `package.json`. Test files are usually named `*.test.js`.

Run tests with `npm test`, using the script `"test": "vitest"`. Vitest reruns on every save during development, and runs once in CI, or with `vitest run`. A failure names the test, then shows Expected and Received.

```
FAIL  format.test.js > adds tax
AssertionError: expected 11 to be 12 // Object.is equality
- Expected: 12
+ Received: 11
```

Read the failure before changing anything. A failing test can mean the code or the test is wrong.

`toBe` uses `Object.is`, so use it for primitives: numbers, strings and booleans. `toEqual` compares contents recursively, so use it for objects and arrays.

In Java terms, `toBe` is like `==` on references, and `toEqual` is like a deep `equals`. Using `toBe` on a new object always fails, even when the contents match.

A teammate's test fails, and they say Vitest is broken, because Expected and Received look the same. Read the first line of the failure: its comment names the comparison that was used.

```
FAIL  order.test.js > summarizes two items
AssertionError: expected { count: 2, total: 10 } to be { count: 2, total: 10 } // Object.is equality
```

The function is fine. `Object.is equality` means the matcher asked whether both sides are the same object, and a function that returns a new object never is.

## Recap

- `test(name, fn)` declares a test, and `expect(value)` asserts, with the actual value inside `expect`.
- Use `toBe` for primitives and `toEqual` for objects and arrays. `Object.is equality` in a failure means the sides were compared as the same object, not by contents.
- A failure names the test, then shows Expected and Received, so read it before you change anything. Keep logic in plain functions, because they are the easiest to test.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where the `___` is.

Follow the shape of the example on this page: a name, an arrow function, then one `expect` line inside it.

import { test, expect } from "vitest"; import { formatPrice } from "./format.js"; // TODO: Add one test named "formats a // whole number" that expects // formatPrice(5) to be "$5.00".

export function formatPrice(amount) { return "$" + amount.toFixed(2); }

Call test with the name and an arrow function. In it, call expect with formatPrice(5), then toBe with the string $5.00. The report shows one test passed.

The `Received` lines in Output.

Compare the number of decimals in Received with Expected. Numbers have a method that formats to a fixed number of decimal places.

export function formatWeight(kg) { // TODO: Return kg with two decimals, // then " kg". return kg + " kg"; }

import { test, expect } from "vitest"; import { formatWeight } from "./weight.js"; test("shows a whole number with two decimals", () => { expect(formatWeight(7)).toBe("7.00 kg"); }); test("pads one decimal to two", () => { expect(formatWeight(1.5)).toBe("1.50 kg"); });

The tests expect 7.00 kg and 1.50 kg, but the function returns 7 kg and 1.5 kg. Fix formatWeight in weight.js so that both pass, without changing the tests.

Each placeholder.

Look at the expected value in the parentheses: is it a primitive, or a new object or array?

import { test, expect } from "vitest"; import { add, makeLine, tags } from "./cart.js"; test("adds numbers", () => { // TODO: Pick toBe or toEqual. expect(add(2, 3)).___(5); }); test("builds a line", () => { // TODO: Pick toBe or toEqual. expect(makeLine("Mug", 2)).___({ name: "Mug", qty: 2, }); }); test("lists tags", () => { // TODO: Pick toBe or toEqual. expect(tags()).___(["new", "sale"]); });

export const add = (a, b) => a + b; export const makeLine = (name, qty) => ({ name, qty }); export const tags = () => ["new", "sale"];

Pick each matcher by whether the expected value is a primitive or a new object or array: toBe for the number, toEqual for the object and the array. Expect 3 passed.

The `toBe` line in the second test.

The failure comment says `Object.is equality`. Ask which matcher compares what is inside an object instead.

import { test, expect } from "vitest"; import { summarize } from "./order.js"; test("counts the items", () => { expect(summarize([4, 6]).count).toBe(2); }); test("summarizes two items", () => { // TODO: Make this comparison pass // without touching order.js. expect(summarize([4, 6])).toBe({ count: 2, total: 10, }); });

export function summarize(prices) { let total = 0; for (const p of prices) { total += p; } return { count: prices.length, total, }; }

The failure comment says Object.is equality, so toBe compared object identity. In order.test.js, change toBe to toEqual on the summarize([4, 6]) line, keep the expected object, and leave order.js unchanged. Expect 2 passed.

Quick reference Close Cheat sheet Vitest syntax from this topic, with generic examples SyntaxWhat it doesExample `test(`name`, () => {})`Declares one test`test("adds tax", () => {})` `expect(`actual`).toBe(`x`)`Compares a primitive by value`expect(sum(1, 2)).toBe(3)` `expect(`actual`).toEqual(`x`)`Compares an object or array by contents`expect(point(1)).toEqual({ x: 1 })` `npm test`Runs the `test` script, which starts Vitest`"test": "vitest"`

## Sources

Retrieved from these live sources on 2026-11-04 and re-checked on 2026-11-30.

- Vitest: expect
- Vitest: test
- Vitest: Getting started

## Static interaction alternatives

### predict

Question: a test expects makeUser("Ada") toBe a new object { name: "Ada" }, and makeUser returns { name } as a new object. Does it pass? Options: it fails because toBe wants the very same object; it passes because toBe calls .equals; it passes because both have the same name; it fails because test must be async. Answer: it fails. toBe uses Object.is, so two separate objects never match, however alike. toEqual compares contents.

### terminal

Call test with the name and an arrow function. In it, call expect with formatPrice(5), then toBe with the string $5.00. The report shows one test passed.

### terminal

The tests expect 7.00 kg and 1.50 kg, but the function returns 7 kg and 1.5 kg. Fix formatWeight in weight.js so that both pass, without changing the tests.

### terminal

Pick each matcher by whether the expected value is a primitive or a new object or array: toBe for the number, toEqual for the object and the array. Expect 3 passed.

### terminal

The failure comment says Object.is equality, so toBe compared object identity. In order.test.js, change toBe to toEqual on the summarize([4, 6]) line, keep the expected object, and leave order.js unchanged. Expect 2 passed.
