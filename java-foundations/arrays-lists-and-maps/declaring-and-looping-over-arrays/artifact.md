# Declaring and looping over arrays

## Objectives

- Declare, create and initialize an array, and read and write elements by index
- Loop over an array with an index-based for loop and an enhanced for loop, choosing between them
- Reverse an array in place with two indexes and predict when an index throws ArrayIndexOutOfBoundsException

## Teaching

An array holds a fixed number of values of one type. `int[] temps = {12, 15, 9, 20, 18};` declares, creates and fills it in one line; `new int[5]` creates five elements that start at 0.

Each element has an index from 0 to `temps.length - 1`. Read one with `temps[2]` and write one with `temps[2] = 11;`. The length is fixed once the array exists.

An index below 0, or equal to the length or above, compiles but throws `ArrayIndexOutOfBoundsException` when that line runs.

Pick a loop by what the pass must do. Writing back into the array needs the index, and the index runs from 0 while it is less than `length`. Reading every value once, in order, is what the enhanced for loop is for.

An index-based loop, `for (int i = 0; i < temps.length; i++)`, gives you each position, so you can read, write, skip or walk backwards. The enhanced for loop, `for (int t : temps)`, hands you each value in order. It is shorter for read-only passes, but `t` is a copy: assigning to it leaves the array unchanged.

To reverse an array in place, keep two indexes: `left` starts at the first index and `right` at the last. Swap the two elements, using a temporary variable to hold one value, then move `left` up and `right` down. Stop when they meet or cross.

## Model

`temps` now, with each element's index; the chosen index is outlined

1. 12 [0] i
2. 15 [1]
3. 9 [2]
4. 20 [3]
5. 18 [4]

temps.length is 5, so valid indexes are 0 to 4.

## Recap

- An array has a fixed length and one element type; `new int[n]` fills it with 0, `{...}` fills it with your values.
- Indexes run from 0 to `length - 1`; anything else throws `ArrayIndexOutOfBoundsException` when the line runs.
- Use the enhanced for loop to read each value in order; use an index-based loop to change elements, use positions or walk backwards.
- Reverse in place with two indexes that swap and move toward each other until they meet.

The Quick reference keeps this syntax handy.

## Cheat sheet

A gym has one row of five lockers bolted to the wall, numbered from zero on the left. You can look inside any locker or swap what is in it, but the row never grows. Ask the attendant for locker number five and they shrug: the last locker is number four, and there is no wall space for another.

An array is that row: a fixed count of numbered slots, starting at zero, and a slot number past the end is a mistake.

The + 1 button beside the index value. The array has five elements, so its last index is one less than five; step one past that index and read again to see the exception.

Each loop's first index, its last index, and what its body changes. Trace each option on a three-element array: it must visit index 0 and index `length - 1` but never index `length`, and when the array itself must change, the body must assign to an array element, not to a loop variable that only holds a copy.

The placeholder after `int right =`. The last valid index is one less than the number of elements. Express it with the array's length field, so it works for an array of any size.

Another hint Another hint, 2 of 3 for Activity 4

The comment inside the `while` loop. Copying `a[right]` into `a[left]` would lose the old left value. Declare an `int` that keeps the left value first, then do the two copies.

Another hint Another hint, 3 of 3 for Activity 4

The end of the loop body, after the swap. If neither index changes, the loop never ends and the run stops at its step limit. Add one to the left index and take one from the right index on every pass.

Quick reference Close Cheat sheet Array syntax from this topic SyntaxWhat it does `int[] a = {3, 1, 4};`Declare, create and fill `int[] b = new int[5];`Five elements, all 0 `a[0]` / `a[a.length - 1]`First / last element `for (int i = 0; i < a.length; i++)`Index-based loop `for (int x : a)`Enhanced for loop (`x` is a copy) `Arrays.toString(a)`Printable text such as `[3, 1, 4]` The practice interpreter on this page reads static methods with `int`, `boolean`, `String` and their arrays, `if`, `while`, `for` and enhanced for loops, and ordinary arithmetic and comparisons.

## Sources

Checked against these current official Java SE 25 pages on 2026-11-07. Each example's output was rechecked by compiling and running it with OpenJDK 25.

- Java Language Specification SE 25, chapter 10: Arrays
- Java Language Specification SE 25, 14.14: the for statement and the enhanced for statement
- Dev.java: Arrays
- Java SE 25 API: ArrayIndexOutOfBoundsException
- Java SE 25 API: Arrays.toString

## Static interaction alternatives

### predict

Question: int[] scores = new int[3]; scores[1] = 7; System.out.println(scores[0] + " " + scores[1]); What does it print? Options: 0 7; null 7; 7 0; a compile error because scores[0] was never set. Answer: 0 7. new int[3] gives every element the int default 0, and index 1 is the second element.

### explore

Index explorer for int[] temps = {12, 15, 9, 20, 18}; with real Java results. temps[0] is 12 and temps[4] is 18; temps.length is 5, so valid indexes are 0 to 4. temps[2] = 30; changes the third element to 30. temps[5] and temps[-1] compile, but running them throws java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5 (or Index -1 out of bounds for length 5).

### mcq

Apply question: add 5 to every element of int[] scores so the array changes. Options: for (int s : scores) { s += 5; } (changes only the copy s); for (int i = 0; i < scores.length; i++) { scores[i] += 5; } (correct: writes through every index 0 to length - 1); for (int i = 0; i <= scores.length; i++) { scores[i] += 5; } (the last pass uses index scores.length and throws ArrayIndexOutOfBoundsException); for (int i = 1; i < scores.length; i++) { scores[i] += 5; } (skips index 0). Retry: to print every name in order, for (String n : names) { System.out.println(n); } fits; a loop starting at names.length throws, a step of 2 skips names, and a while loop that never changes i never ends.

### explore

Practice editor. Reverse.java holds static void reverse(int[] a) with int left = 0; a placeholder for the starting value of right; and a while (left < right) loop whose body is a comment. Finish it so each example array is reversed in place: {1, 2, 3, 4, 5} becomes {5, 4, 3, 2, 1}, {7, 8} becomes {8, 7}, and {9} and {} are unchanged with no exception. Starting right at a.length throws ArrayIndexOutOfBoundsException; a loop that never moves its indexes never ends.
