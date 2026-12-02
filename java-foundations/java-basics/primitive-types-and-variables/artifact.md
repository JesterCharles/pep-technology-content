# Primitive types and variables

## Objectives

- Choose among int, long, double, boolean and char for a value and declare a variable of that type
- Predict the result of integer division, overflow and a narrowing cast
- Tell a declaration from an assignment and use var only where the type is obvious

## Teaching

A declaration gives a variable its type, its name and usually a starting value. Pick the type from what the value is:

| Type | Holds | Declaration |
| --- | --- | --- |
| `int` | Whole numbers up to about 2.1 billion, either sign | `int seats = 28;` |
| `long` | Bigger whole numbers. Put an `L` after the number | `long stars = 9000000000L;` |
| `double` | Numbers with a fractional part | `double weight = 2.5;` |
| `boolean` | `true` or `false` | `boolean open = true;` |
| `char` | One character, in single quotes | `char size = 'M';` |

Text in double quotes is a `String`, even one letter long: `"M"` is a `String`, `'M'` is a `char`.

The compiler rejects a value that does not fit its type. `int stars = 9000000000;` stops with `integer number too large`.

Arithmetic follows the types of its values. These results surprise people:

| Expression | Gives | Why |
| --- | --- | --- |
| `7 / 2` | `3` | Two `int` values divide as whole numbers: the fraction is dropped. |
| `7 / 2.0` | `3.5` | One `double` makes it a `double` division. |
| `Integer.MAX_VALUE + 1` | `-2147483648` | An `int` that passes its largest value wraps around, with no error. |
| `(int) 3.99` | `3` | A cast to `int` cuts the fraction off. It does not round. |

The type on the left of `=` does not change how the right side is worked out. In `double d = 7 / 2;` the division is still whole-number division, so `d` is `3.0`. In the same way, `long n = 3000000 * 1000;` multiplies two `int` values, so it wraps before the result reaches `n`.

Putting a `double` into an `int` without a cast does not compile: `possible lossy conversion from double to int`.

A declaration creates a variable; an assignment gives an existing variable a new value:

| Line | What it does |
| --- | --- |
| `int guests = 40;` | Declares `guests`: a type, a name and a starting value |
| `guests = 45;` | Assigns a new value to `guests`. No type: the variable already exists |
| `var rate = 0.5;` | Declares `rate`; the compiler works out `double` from the value |

Declaring the same name twice stops the compiler with `variable guests is already defined`. Use `var` only when the value makes the type obvious, as `0.5` does.

## Recap

- Choose `int` for counts, `long` for very large whole numbers, `double` for fractions, `boolean` for yes or no and `char` for one character.
- Two `int` values divide as whole numbers; one `double` keeps the fraction.
- An `int` wraps past its largest value without an error, and `(int)` cuts a fraction off.
- A declaration has a type; an assignment changes an existing variable; `var` only where the type is obvious.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it after each declaration and read Output or Problems. For each value, ask in order: is it only true or false? Is it exactly one character? Does it have a fractional part? If not, it is a whole number: does it fit under about 2.1 billion?

Run it first: the error in Output names the line that stops it compiling. For each wrong number, ask which type the right side of `=` is worked out in, then change one value or add a cast so it is worked out in the type you need.

Run it after each step, and compare Output with the line above the checklist. A second line that sets `sold` has no type in front. For `share`, check the table in the last activity: which kind of division keeps the fraction?

Quick reference Close Cheat sheet Java declarations, types and number rules from this topic, with generic examples Command or syntaxWhat it doesExample `int name = value;`Declares a whole number variable`int seats = 28;` `long name = valueL;`Declares a bigger whole number; `L` marks the literal`long stars = 9000000000L;` `double name = value;`Declares a number with a fraction`double weight = 2.5;` `boolean name = value;`Declares `true` or `false``boolean open = true;` `char name = 'c';`Declares one character, in single quotes`char size = 'M';` `name = value;`Assigns a new value to an existing variable`guests = 45;` `var name = value;`Declares a variable whose type comes from the value`var city = "Oslo";` `a / b`, both `int`Whole-number division: the fraction is dropped`7 / 2` is `3` `(int) x`Converts to `int`, cutting any fraction off`(int) 3.99` is `3` `Integer.MAX_VALUE`The largest `int`, 2147483647`Integer.MAX_VALUE + 1` wraps `integer number too large`A whole number literal does not fit in an `int``int stars = 9000000000;` `possible lossy conversion`A value would lose part of itself; cast if you mean it`int n = 2.5;` Java has three more primitive types, `byte`, `short` and `float`, which this course does not need yet. The practice compiler on this page reads small programs that declare variables, do arithmetic and print.

## Sources

Checked against these live sources on 2026-12-02, and every compiler message and printed value on this page against a real JDK 25.0.5 run on the same day.

- JLS SE 25, chapter 4: Types, Values, and Variables
- JLS SE 25, chapter 5: Conversions and Contexts
- Dev.java: Primitive data types
- Dev.java: Creating variables and naming them
- Dev.java: Using the var type identifier

## Static interaction alternatives

### predict

Question: int big = Integer.MAX_VALUE; then System.out.println(big + 1); What does it print? Options: 2147483648; -2147483648; nothing, because it does not compile; an error when it runs. Answer: -2147483648. An int holds whole numbers only up to 2147483647, so adding 1 goes past the top and wraps around to the most negative int, with no error or warning.

### explore

Practice editor. Starter, Booking.java: a main method with five TODO comments, one for each of seats (28), views (8100000000), price (19.99), paid (true) and row (the letter B), followed by five print statements, one per variable. The task is to declare each variable with the type that fits it best. Worked result: int seats = 28; long views = 8100000000L; double price = 19.99; boolean paid = true; char row = 'B'; Output: 28, 8100000000, 19.99, true and B, one per line. Without the L, javac reports integer number too large for 8100000000.

### explore

Practice editor. Starter, Stats.java: int total = 175; int count = 2; double avg = total / count; long yearly = 20000000 * 365; double price = 19.99; int euros = price; then it prints avg, yearly and euros. Each of the three lines has a TODO above it. javac first stops at int euros = price; with possible lossy conversion from double to int. The task is to make it print 87.5, 7300000000 and 19. Worked result: double avg = (double) total / count; long yearly = 20000000L * 365; int euros = (int) price;

### explore

Practice editor. Starter, Tickets.java: a main method with three TODO comments, to declare sold starting at 120, then assign sold its new total 150, then declare share as sold out of 200 seats, followed by a print statement that prints sold, the text sold, share and the text full. The task is to make it print 150 sold, 0.75 full. Worked result: int sold = 120; sold = 150; double share = sold / 200.0; Declaring sold a second time does not compile, and sold / 200 with two int values gives 0.
