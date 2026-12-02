# if-else and switch

## Objectives

- Choose between branches with if, else if and else, ordering the conditions correctly
- Write a switch with arrow labels, including a switch expression that yields a value
- Predict fall-through in an old-style colon switch that has no break

## Teaching

An `if`, `else if`, `else` chain tests its conditions in order and runs only the first branch whose condition is true. The `else` runs when none is true:

```
int hours = 30;
String priority;
if (hours >= 48) {
    priority = "urgent";
} else if (hours >= 24) {
    priority = "high";
} else {
    priority = "normal";
}
```

Here `priority` is `"high"`. The strictest test comes first: if `hours >= 24` came first, a ticket waiting 50 hours would stop there and get `"high"`, never `"urgent"`.

Two separate `if` statements are both tested; `else if` joins tests into one chain that stops at the first match.

A `switch` picks a branch by matching one value. It has two forms:

| Form | Written | After a match |
| --- | --- | --- |
| Colon | `case 1:` statements, then `break;` | Runs on into the next case, unless `break` stops it |
| Arrow | `case 1 ->` one statement or a block | Runs only that case |

Running on into the next case is called fall-through. In this colon `switch`, `size` 1 prints `small` and then `medium`, because `case 1` has no `break`:

```
int size = 1;
switch (size) {
    case 1:
        System.out.println("small");
    case 2:
        System.out.println("medium");
        break;
    default:
        System.out.println("other");
}
```

An arrow case can list several values: `case 6, 7 ->`.

A `switch` expression gives back a value, so it can sit on the right of `=`. Each arrow case gives a value, several values can share a case, and `default` covers every other value. On a number or on text the compiler insists on it: without `default` it stops with `the switch expression does not cover all possible input values`.

```
String plan = "pro";
int seats = switch (plan) {
    case "free", "trial" -> 1;
    case "pro" -> 5;
    default -> 0;
};
```

Here `seats` is 5. Note the `;` after the closing brace: the whole `switch` is one value in one statement.

## Recap

- An `if`, `else if`, `else` chain runs only the first branch whose condition is true, so the strictest test goes first.
- Separate `if` statements are each tested; `else if` stops at the first match.
- A colon `switch` falls through into the next case unless `break` ends it; an arrow case runs only itself.
- A `switch` expression gives a value, lists several values per case and, on a number or text, needs a `default`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it, then picture a 25 kg parcel going down the chain: which test does it pass first? It passes `kg > 5` first and stops there, at cost 8. Which band does a 25 kg parcel belong in? For the light parcels, a chain ends with a branch that runs when no test is true.

Run it: Output shows every line from the matching case down to the end. Each case needs something that ends it before the next case starts. The example shows what `case 2` has that `case 1` lacks.

Run it after you write the switch; the check also tries other country codes. Start from the `plan` example: the values become country codes in quotes, and the results become region names.

Quick reference Close Cheat sheet Java if, else and switch syntax from this topic, with generic examples Command or syntaxWhat it doesExample `if (cond) { … } else { … }`Runs the first block when the condition is true, otherwise the second`if (open) { … } else { … }` `else if (cond) { … }`Another test, tried only when the ones before it were false`else if (age >= 13) { … }` `switch (v) { case a: … break; }`Colon form: runs from the matching case until a `break``case 1: … break;` `case a, b -> …;`Arrow form: runs only this case; several values allowed`case 6, 7 -> System.out.println("weekend");` `x = switch (v) { … };`A `switch` expression: gives a value`int n = switch (s) { … };` `default -> value;`Covers every other value; a `switch` expression on a number or text needs one`default -> 0;` `does not cover all possible input values`A `switch` expression has no `default`Add `default -> …;` The practice compiler on this page reads small programs that branch with `if` and `switch` on numbers and text, and print.

## Sources

Checked against these live sources on 2026-12-02, and every printed value and error on this page against a real JDK 25.0.5 run on the same day.

- JLS SE 25, chapter 14: Blocks, Statements, and Patterns (if, switch)
- JLS SE 25, chapter 15: Expressions (switch expressions)
- Dev.java: Control flow statements
- Dev.java: Branching with switch statements
- Dev.java: Branching with switch expressions
- JEP 361: Switch Expressions

## Static interaction alternatives

### predict

Question: int temp = 30; then if (temp > 25) prints hot; then a second, separate if (temp > 15) prints warm, else cold. What does it print? Options: hot only; hot, then warm; warm only; hot, then cold. Answer: hot, then warm. These are two separate if statements, so both are tested: 30 is over 25, so hot prints, and 30 is over 15, so warm prints. The else belongs only to the second if.

### explore

Practice editor. Starter, Parcel.java: int kg = 25; int cost = 0; then a TODO to test the heaviest band first, above an if (kg > 5) branch that sets cost to 8, followed by else if (kg > 20) setting cost to 15; then a TODO to give every lighter parcel a cost of 4; then it prints the weight and its cost. Run as given, 25 kg costs 8, because kg > 5 is tested first. Expected: 25 kg costs 15. The check also runs it with 20, 10, 5 and 3 kg. Worked result: test kg > 20 first (cost 15), then else if kg > 5 (cost 8), then else (cost 4).

### explore

Practice editor. Starter, Medal.java: int place = 1; then a colon switch on place: case 1 prints Gold, case 2 prints Silver, case 3 prints Bronze, and default prints Thanks for racing. None of the cases has a break, and each has a TODO to end it there. Run as given, place 1 prints all four lines, because each case falls through into the next. Expected: place 1 prints only Gold. The check also runs it with places 2, 3 and 7. Worked result: a break; after each of the three medal lines, or the same switch rewritten with arrow cases.

### explore

Practice editor. Starter, Region.java: String country = "SE"; then two TODOs above String region = "";, to set region with a switch expression on country, where NO, SE and DK give Nordic, DE and FR give EU, and any other code gives World; then it prints the country and its region. Expected: SE ships to Nordic. The check also runs it with DK, DE, FR and US. Worked result: String region = switch (country) { case "NO", "SE", "DK" -> "Nordic"; case "DE", "FR" -> "EU"; default -> "World"; };
