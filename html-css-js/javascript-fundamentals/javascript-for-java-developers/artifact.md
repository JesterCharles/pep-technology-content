# JavaScript for Java developers

## Objectives

- Contrast JavaScript's dynamic typing and its number and BigInt numeric primitives with Java's static numeric types
- Predict the result of typeof for primitive values, objects, arrays and null
- Run a JavaScript file with Node.js and read its console output

## Teaching

In Java a variable has a declared type that the compiler checks. In JavaScript each value carries its type, and nothing is checked until the code runs.

There is no `int`, `long` or `double`. Ordinary numbers share one `Number` type, a 64-bit float, so `0.1 + 0.2` is not exactly `0.3` and integers above `Number.MAX_SAFE_INTEGER` lose precision.

`BigInt` is a separate primitive for exact large integers, written with a trailing `n`. You cannot mix the two in arithmetic: `1n + 1` throws a `TypeError`.

`const` declares a name that is never reassigned, and `**` raises to a power.

```
let status = 404;
console.log(typeof status); // number
status = "Not Found";       // same variable, no second let
console.log(typeof status); // string
const large = 10n ** 20n;   // exact: 100000000000000000000n
```

`typeof` returns a string naming a value's type. Most results match your expectations, with two traps.

`typeof null` is `"object"`, a long-standing language quirk, so test for null with `=== null` (`===` is strict equality, covered next).

Arrays are objects, so `typeof []` is also `"object"`. Use `Array.isArray(value)` to detect one.

Functions are objects too, yet `typeof` reports them as `"function"`. A declared but unassigned variable reports `"undefined"`.

Row 5's `() => 1` is a short function (arrow functions come later). Interviewers love the two traps.

Browsers are not the only JavaScript runtime (a program that runs JavaScript code). Node.js runs a file from your terminal with `node file.js`.

`console.log` writes one line of standard output per call. An uncaught error prints the failing file and line, the error message and a stack, then the process stops, so later lines never run.

This course expects Node.js 22.12 or later; `node --version` tells you what you have.

Read a crash report from the top: file and line, failing code, then error name and message. Shortened:

```
/home/you/cart.js:4
console.log(total * tax);
ReferenceError: tax is not defined
```

Paste these lines when asking a teammate for help.

A support ticket: an order ID copied from a Java service's log prints differently in a Node.js script.

```
const id = 9007199254740993;
console.log(id);
// prints 9007199254740992
```

`Number.MAX_SAFE_INTEGER` is `9007199254740991`. Above it, not every whole number fits in a `number`, so the nearest one is stored instead.

Text converts to either type: `Number("9007199254740995")` gives `9007199254740996`, while `BigInt("9007199254740995")` gives `9007199254740995n`, every digit kept.

## Recap

- A value carries its type and nothing checks it before the code runs, so one variable can hold a number and later a string.
- Ordinary numbers share one 64-bit float type, `number`; a BigInt, written with a trailing `n`, keeps whole numbers exact above `Number.MAX_SAFE_INTEGER`, and the two never mix in arithmetic.
- `typeof` reports a value's type as a string, with `null` and arrays both reporting `object`.
- `node file.js` runs a file; read an error report from the top for the file, line and message.

The Quick reference keeps this syntax handy.

## Cheat sheet

The blank line under the second TODO in `numbers.js`.

Do not declare a new variable. Assign to the name that already exists, then copy the logging line.

Another hint Hint 2 of 2 for Activity 2

The `big` line.

Every number on that line has to be a BigInt before any arithmetic runs, so each literal needs the suffix from the example on this page.

// TODO: Give value a number. let value = ___; console.log(typeof value); // TODO: Reassign value to a string, // then log typeof value again. // TODO: Make big exactly 2 to the // power 64, plus 1. const big = ___; console.log(big);

Assign a number to value and log typeof value, reassign a string and log again, then store 2 to the power 64, plus 1, as a BigInt. The output is number, string, then a 20-digit integer ending in 617n.

The rows with brackets or the word `null`.

Ask whether the value is one of the two traps named on this page, then answer with what `typeof` reports rather than what the value is.

- `typeof 3.14`: number. Every ordinary number is the one `Number` type, whole or fractional.
- `typeof 42n`: bigint. The trailing `n` makes a BigInt, a separate primitive.
- `typeof null`: object. This is the historic quirk. Test for null with `=== null`.
- `typeof [1, 2]`: object. Arrays are objects. `Array.isArray` is the reliable test.
- `typeof (() => 1)`: function. Functions are objects with their own `typeof` result.
- `typeof undefined`: undefined. The value `undefined` has its own type of the same name.

The terminal input below the log.

The command is the runtime name, a space, then the file name. Use `ls` to see the two file names available.

node hello.js prints one line per console.log call. node broken.js prints the file and line /home/you/broken.js:2, then TypeError: Cannot read properties of undefined (reading 'toFixed'), then a stack, and stops.

The two lines under the TODOs inside `nextId`.

Use the conversion from the reading that keeps every digit; then the number you add has to be the same type as `id`.

// text: an order ID from a Java log function nextId(text) { // TODO: Keep every digit of text. const id = Number(text); // TODO: Add one without mixing types. return id + 1; } const logged = "12345678901234567"; console.log(nextId(logged));

nextId must turn the text into a value that keeps every digit, then add one in that same type, so nextId("12345678901234567") returns 12345678901234568n.

Quick reference Close Cheat sheet JavaScript type and runtime syntax from this topic, with generic examples SyntaxWhat it doesExample `typeof` xReturns the name of a value's type, as a string`typeof price` `Array.isArray(`v`)`Tests whether a value is an array`Array.isArray(list)` `Number.MAX_SAFE_INTEGER`The largest whole number a `number` stores exactly`id > Number.MAX_SAFE_INTEGER` digits`n`A BigInt literal: an exact whole number of any size`500n` `node` file`.js`Runs a JavaScript file with Node.js`node report.js`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: JavaScript data types and data structures
- MDN: Introduction to JavaScript
- ECMAScript language specification
- Node.js API: Errors

## Static interaction alternatives

### predict

Question: this variable holds a number, then a string; what does it print? let score = 10; score = "ten"; console.log(typeof score); Options: it prints number; it prints string; it fails before running because the types do not match; it stops at line 2 with a TypeError. Answer: it prints string. The variable has no declared type; typeof reports the type of the value it holds right now.

### terminal

Assign a number to value and log typeof value, reassign a string and log again, then store 2 to the power 64, plus 1, as a BigInt. The output is number, string, then a 20-digit integer ending in 617n.

### explore

- `typeof 3.14`: number. Every ordinary number is the one `Number` type, whole or fractional.
- `typeof 42n`: bigint. The trailing `n` makes a BigInt, a separate primitive.
- `typeof null`: object. This is the historic quirk. Test for null with `=== null`.
- `typeof [1, 2]`: object. Arrays are objects. `Array.isArray` is the reliable test.
- `typeof (() => 1)`: function. Functions are objects with their own `typeof` result.
- `typeof undefined`: undefined. The value `undefined` has its own type of the same name.

### terminal

node hello.js prints one line per console.log call. node broken.js prints the file and line /home/you/broken.js:2, then TypeError: Cannot read properties of undefined (reading 'toFixed'), then a stack, and stops.

### terminal

nextId must turn the text into a value that keeps every digit, then add one in that same type, so nextId("12345678901234567") returns 12345678901234568n.
