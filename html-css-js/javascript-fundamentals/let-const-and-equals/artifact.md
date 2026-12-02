# let, const and ===

## Objectives

- Choose const by default and let only when a variable is reassigned
- Predict that a const object's properties can still change while the binding (the link from the name to its value) cannot
- Predict the results of == and === across types, and use === by default

## Teaching

`const` protects the binding (the link from the name to its value), not the object: that is why `user.name` could change. The three ways to declare a name differ like this:

| Keyword | Reassign later? | Use it for |
| --- | --- | --- |
| `const` | No: assigning again throws a `TypeError` | The default, including objects and arrays you change in place |
| `let` | Yes | Counters, running totals and values that really get replaced |
| `var` | Yes, and it ignores block scope | Nothing new: you meet it only in older code |

A name followed directly by `=` later in the code is reassigned. A dot first, as in `order.paid = true`, only changes a property.

```
let max = 10;      // never reassigned below: make it const
let tries = 0;
tries = tries + 1; // reassigned, so let is right
```

| Write | What it does | Example |
| --- | --- | --- |
| `===` | Strict equality: different types are never equal; same-type values compare directly | `0 === "0"` is `false` |
| `==` | Loose equality: when the types differ, it converts the values first | `"" == 0` is `true` |
| `Number.isNaN(x)` | The test for `NaN`, which equals nothing, not even itself | `NaN === NaN` is `false` |

`null == undefined` is true, but neither loosely equals anything else. Objects compare by identity under both operators. Use `===` by default.

A form field always gives text, and an empty field gives the empty string, `""`. A teammate's check treats that as zero:

```
if (input == 0) { return "Out of stock"; }
```

`==` converts `""` to the number `0`, and so does `Number("")`. So test for the empty string first with `=== ""`, then convert the rest with `Number(input)` and compare with `===`.

"Why prefer `===`?" is one of the most common review comments and interview questions on JavaScript.

## Recap

- Declare with `const` by default and `let` only for a name you reassign; `const` protects the binding, not the object.
- Compare with `===` by default, because `==` converts types first.
- Test for blank text before you convert it, and test `NaN` with `Number.isNaN`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Look below each declaration for a line that starts with the same name.

The name followed directly by `=` is reassigned; a dot first is only a property change.

// TODO: Replace each blank keyword below with const or let. // TODO: Use let only for the name that is reassigned. ___ taxRate = 0.2; ___ itemCount = 0; itemCount = itemCount + 3; ___ order = { id: 7, paid: false }; order.paid = true; // TODO: Run it so Output shows 3 true 0.2. console.log(itemCount, order.paid, taxRate);

Decide each keyword by looking for a later assignment to that name. A property change is not reassignment. The program prints 3 true 0.2.

Use the Left value and Right value groups.

Try a number on one side and a string that looks like that number on the other.

Examples: 0 == "0" and "" == 0 and false == 0 and null == undefined are all true under loose equality and false under strict equality. NaN === NaN and NaN == NaN are both false.

Start at the first line inside `stockMessage`.

Return early when `input` is exactly the empty string; only then turn the text into a number.

// input is the text from the quantity field function stockMessage(input) { // TODO: Return "Enter a quantity" for a blank field. // TODO: Use const for names that are never reassigned, // and compare only with ===. let count = input; // TODO: Keep "0" as "Out of stock" and "12" as "In stock". if (count == 0) { return "Out of stock"; } return "In stock"; } console.log(stockMessage("0")); // a real zero console.log(stockMessage("")); // a blank field console.log(stockMessage("12"));

A blank field must return Enter a quantity, "0" must return Out of stock and "12" In stock. Check input === "" first, then convert with Number(input) and compare with === 0.

Quick reference Close Cheat sheet JavaScript declaration and comparison syntax from this topic, with generic examples SyntaxWhat it doesExample `const` name `=` valueDeclares a name that cannot be reassigned`const rate = 0.1;` `let` name `=` valueDeclares a name you can reassign later`let total = 0;` name `=` valueReassigns a `let` name; throws a `TypeError` for a `const` one`total = total + 5;` obj`.`prop `=` valueChanges a property, which a `const` object allows`cart.open = false;` a `===` bStrict equality: different types are never equal`size === 3` a `==` bLoose equality: converts types first; avoid it`size == "3"` `Number(`text`)`Converts text to a number`Number("42")` `Number.isNaN(`x`)`Tests for `NaN``Number.isNaN(price)` `Object.freeze(`obj`)`Blocks changes to an object's own properties, one level deep`Object.freeze(config)`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Equality comparisons and sameness
- MDN: const
- MDN: let
- ECMAScript language specification

## Static interaction alternatives

### predict

Question: this code changes a property of a const object; what does it print? const user = { name: "Ada" }; user.name = "Grace"; console.log(user.name); Options: it prints Ada; it throws a TypeError on line 2; it prints Grace; it fails to parse. Answer: it prints Grace. const stops the name user from pointing at a different value; the object it points at can still change.

### terminal

Decide each keyword by looking for a later assignment to that name. A property change is not reassignment. The program prints 3 true 0.2.

### explore

Examples: 0 == "0" and "" == 0 and false == 0 and null == undefined are all true under loose equality and false under strict equality. NaN === NaN and NaN == NaN are both false.

### terminal

A blank field must return Enter a quantity, "0" must return Out of stock and "12" In stock. Check input === "" first, then convert with Number(input) and compare with === 0.
