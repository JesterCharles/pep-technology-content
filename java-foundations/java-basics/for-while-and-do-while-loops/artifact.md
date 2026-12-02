# for, while and do-while loops

## Objectives

- Write a for loop with the correct start, condition and update for a counted task
- Choose while or do-while for a loop whose repeat count is not known in advance
- Trace a loop to find an off-by-one error and use break and continue on purpose

## Teaching

A `for` loop keeps its three parts on one line:

| Part | In the example | When it runs |
| --- | --- | --- |
| Start | `int i = 1` | Once, before the first round |
| Condition | `i <= 5` | Before every round; the loop stops when it is false |
| Update | `i++` | After every round |

```
for (int i = 1; i <= 5; i++) {
            System.out.println("Round " + i);
        }
```

That prints `Round 1` to `Round 5`. With `i < 5` it would stop at 4: an off-by-one error, the most common loop bug. `i += 2` steps by 2.

When you cannot say in advance how many rounds a task needs, repeat while a condition holds:

| Loop | Checks its condition | Use it when |
| --- | --- | --- |
| `while (cond) { … }` | Before each round, so it may run 0 times | The work may not be needed at all |
| `do { … } while (cond);` | After each round, so it runs at least once | The body must run once before you can test, such as showing a menu |

```
int stock = 50;
        int days = 0;
        while (stock > 0) {
            stock -= 20;
            days++;
        }
```

That runs 3 times: `stock` goes 30, 10, then -10, and `days` ends at 3. With `stock` 0 it would not run at all. An `if` in place of `while` runs its block once at most.

Two statements change how a loop goes on:

| Statement | What it does |
| --- | --- |
| `continue;` | Skips the rest of this round and goes on with the next one |
| `break;` | Leaves the loop at once; the code after the loop runs next |

```
for (int n = 1; n <= 6; n++) {
            if (n == 2) {
                continue;
            }
            if (n == 5) {
                break;
            }
            System.out.println(n);
        }
```

That prints 1, 3 and 4: round 2 is skipped, and the loop ends when `n` reaches 5. The order of the tests matters: a test placed after the print cannot stop that round's print.

## Recap

- A `for` loop's start runs once, its condition before each round, and its update after each round.
- Trace the first and last rounds to catch an off-by-one error: `<` or `<=`, 0 or 1.
- `while` checks first and may run 0 times; `do`-`while` checks after and runs at least once.
- `continue` skips to the next round, and `break` leaves the loop.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it first: Output shows every day the loop visits now. Change one part of the `for` line for each TODO. To include day 28, check what the condition says when `day` is 28.

Run it: Output shows how many payments happened. The block should repeat for as long as its test holds, and a loan of 0 must not run it even once. Which loop from the table checks before the first round?

Run it after each step; the check also tries other values of `skip` and `jam`. Inside the loop, put both tests before the print, as in the example on the left. Which statement goes on with the next ticket, and which leaves the loop?

Quick reference Close Cheat sheet Java loop syntax from this topic, with generic examples Command or syntaxWhat it doesExample `for (start; cond; update) { … }`A counted loop`for (int i = 0; i < 3; i++) { … }` `i++`, `i += n`Steps a counter by 1, or by n`i += 10` `while (cond) { … }`Repeats while the condition holds; may run 0 times`while (left > 0) { … }` `do { … } while (cond);`Runs once, then repeats while the condition holds`do { … } while (again);` `continue;`Skips to the next round`if (empty) { continue; }` `break;`Leaves the loop`if (found) { break; }` The practice compiler on this page reads small programs that loop and print. It stops a loop that runs too long and says so, where real Java would keep running.

## Sources

Checked against these live sources on 2026-12-02, and every printed value on this page against a real JDK 25.0.5 run on the same day.

- JLS SE 25, chapter 14: the for, while, do, break and continue statements
- Dev.java: Control flow statements

## Static interaction alternatives

### predict

Question: for (int i = 0; i <= 3; i++) prints i each round with print. What does it print? Options: 012; 0123; 123; 1234. Answer: 0123. i starts at 0, and the condition i <= 3 is still true when i is 3, so the loop runs for 0, 1, 2 and 3 before i reaches 4 and it stops.

### explore

Practice editor. Starter, Reminders.java: three TODOs (start at day 7; stop after day 28, including it; step 7 days at a time) above for (int day = 0; day < 28; day++), whose body prints Reminder on day followed by day. Run as given, it prints days 0 to 27. Expected output: Reminder on day 7, 14, 21 and 28, one per line. Worked result: for (int day = 7; day <= 28; day += 7).

### explore

Practice editor. Starter, Loan.java: int balance = 100; int months = 0; then a TODO (repeat while balance is above 0, so a loan of 0 takes no payment) above if (balance > 0) { balance -= 30; months++; } and a print of months and balance. Run as given, it prints 1 months, 70 left, because if runs its block once. Expected: 4 months, -20 left. The check also runs it with balances of 0 and 60. Worked result: change if to while. A do-while would wrongly make one payment on a loan of 0.

### explore

Practice editor. Starter, Queue.java: int last = 20; int skip = 5; int jam = 14; then three TODOs where the loop goes (print each ticket from 1 to last; skip tickets divisible by skip; stop before printing ticket jam), then a print of Done. Expected output: 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, one per line, then Done. The check also runs it with other values of skip and jam. Worked result: for (int t = 1; t <= last; t++) { if (t == jam) break; if (t % skip == 0) continue; System.out.println(t); }
