# Arithmetic, comparison and logical operators

## Objectives

- Evaluate expressions using arithmetic, remainder and compound assignment operators with correct precedence
- Write boolean conditions with comparison operators and &&, || and !
- Predict when && and || short-circuit and skip evaluating their right side

## Teaching

Java applies `*`, `/` and `%` before `+` and `-`. Operators on the same level go left to right, and brackets go first:

| Expression | Gives | Why |
| --- | --- | --- |
| `2 + 3 * 4` | `14` | `3 * 4` first, then `+ 2` |
| `(2 + 3) * 4` | `20` | Brackets first |
| `10 - 4 - 3` | `3` | Left to right: `6 - 3` |
| `17 / 5` | `3` | Whole fives in 17 |
| `17 % 5` | `2` | The remainder: what is left after the whole fives |

A compound assignment updates a variable from its own value: `stock += 5;` means `stock = stock + 5;`, and `-=`, `*=`, `/=` and `%=` work the same way.

A comparison gives a `boolean`, and logical operators combine them:

| Operator | True when | True example |
| --- | --- | --- |
| `==`, `!=` | Equal; not equal | `3 != 4` |
| `<`, `<=`, `>`, `>=` | Less than, at most, more than, at least | `5 >= 5` |
| `a && b` | Both are true | `2 > 1 && 3 > 2` |
| `a \|\| b` | At least one is true | `2 > 9 \|\| 3 > 2` |
| `!a` | `a` is false | `!(2 > 9)` |

`&&` and `||` short-circuit: when the left side already decides the answer, the right side is never worked out. `&&` skips it when the left is false, and `||` when the left is true. So `n > 0 && 100 / n > 3` is safe when `n` is 0, but `100 / n > 3 && n > 0` divides by 0 first and stops with `ArithmeticException: / by zero`.

Rules often mix `%` with a condition. Seats with an even number are on the left side, and anyone in rows 1 to 3 gets a front-row badge:

```
int seat = 14;
        int row = 2;
        boolean left = seat % 2 == 0;
        boolean badge = row >= 1 && row <= 3;
```

Both are `true` here. `%` is worked out before `==`, so `seat % 2 == 0` needs no brackets.

## Recap

- `*`, `/` and `%` go before `+` and `-`; same-level operators go left to right; brackets go first.
- `/` on two `int` values gives whole parts and `%` the remainder; `+=` and the other compound operators update a variable from its own value.
- Comparisons give a `boolean`; `&&` needs both sides true, `||` one, and `!` flips a value.
- `&&` and `||` skip their right side once the left decides, so a guard placed first prevents a crash.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it first, and compare each line of Output with the lines above the checklist. Write the total the way you would say it, then check which operator Java applies first. For the boxes, one operator gives whole fours and another gives what is left over.

Run it first: Output shows the exception and the line it came from. For `big`, keep its comparison and put a check in front of it that stops it when `count` is 0. Which operator skips its right side when the left side is false?

Run it after each line; the check also tries other seats, ages and guardians. Write the remainder test once for 0 and once for 1, and join the two with the operator for either. Do the same for the age rule.

Quick reference Close Cheat sheet Java operators from this topic, with generic examples Command or syntaxWhat it doesExample `*` `/` `%` before `+` `-`The order Java works in; brackets go first`1 + 2 * 3` is `7` `a / b`, both `int`Whole-number division`9 / 2` is `4` `a % b`The remainder of a divided by b`9 % 2` is `1` `x += v;`Short for `x = x + v;`; also `-=`, `*=`, `/=`, `%=``stock += 5;` `==` `!=` `<` `<=` `>` `>=`Compare two values; the result is a `boolean``age >= 21` `a && b`True when both are true; skips b when a is false`open && staffed` `a || b`True when either is true; skips b when a is true`vip || early` `!a`The opposite of a`!closed` `/ by zero`An `int` was divided by 0 while running`100 / n` with `n` 0 The practice compiler on this page reads small programs that work out numbers and conditions with these operators and print them.

## Sources

Checked against these live sources on 2026-12-02, and every printed value and error on this page against a real JDK 25.0.5 run on the same day.

- JLS SE 25, chapter 15: Expressions
- Dev.java: Using operators in your programs
- Dev.java: Summary of operators

## Static interaction alternatives

### predict

Question: int items = 7; then System.out.println(items / 2 + " boxes, " + items % 2 + " left"); What does it print? Options: 3 boxes, 1 left; 3.5 boxes, 0 left; 3 boxes, 0.5 left; nothing, because it does not compile. Answer: 3 boxes, 1 left. Two int values divide as whole numbers, so 7 / 2 is 3, and % gives the remainder, 1. Joining numbers with text is allowed, so it compiles.

### explore

Practice editor. Starter, Packing.java: int cups = 23; int price = 3; int fee = 7; int perBox = 4; then a TODO above int total = cups + price * fee; (total should be the cups' cost plus one fee), a TODO above int boxes = 0; (how many full boxes of 4), a TODO above int left = 0; (the cups that fill no box), int points = 100; and a TODO to add total to points with a compound assignment; then it prints total, the boxes and cups left, and points. Expected output: 76, then 5 boxes, 3 left, then 176. The check also runs it with another number of cups, so each value must be worked out from the variables. Worked result: int total = cups * price + fee; int boxes = cups / perBox; int left = cups % perBox; points += total;

### explore

Practice editor. Starter, Discount.java: int total = 76; boolean member = true; int count = 0; then a TODO above boolean free = false; (free is true when total is at least 50 and member is true), and a TODO above boolean big = total / count > 10; (guard big so it never divides by 0); then it prints free and big. Run as given, it stops with java.lang.ArithmeticException: / by zero. Expected output: true false. The check also runs it with other totals, member values and counts. Worked result: boolean free = total >= 50 && member; boolean big = count > 0 && total / count > 10; Putting the guard on the right of && still divides by 0 first.

### explore

Practice editor. Starter, Seats.java: int seat = 17; int age = 16; boolean guardian = true; then a TODO above boolean aisle = false; (aisle is true when seat divided by 4 leaves 0 or 1), and a TODO above boolean allowed = false; (allowed is true for age 18 or more, or with a guardian); then it prints aisle and allowed. Expected output: aisle true, then allowed true. The check also runs it with other seats, ages and guardian values. Worked result: boolean aisle = seat % 4 == 0 || seat % 4 == 1; boolean allowed = age >= 18 || guardian;
