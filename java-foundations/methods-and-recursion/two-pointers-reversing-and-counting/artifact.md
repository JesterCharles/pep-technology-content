# Two pointers: reversing and counting

## Objectives

- Build and return a reversed String by reading characters with two indexes that move toward each other
- Count matching characters or pairs in a String with two indexes instead of nested loops
- Choose the loop condition that stops two indexes exactly when they meet or cross

## Teaching

A `String` cannot be changed, so a reversal builds a new one. `toCharArray()` copies the characters into a `char[]` array, which can be changed: `chars[i]` is the character at index `i`, counting from 0.

Put index `i` on the first character and `j` on the last. Swap the two characters, then move `i` right and `j` left. With `while (i < j)` the loop stops as soon as the indexes meet (odd length) or cross (even length), so every pair is swapped exactly once. `new String(chars)` builds the result.

In the tracer, `ref #959` is a practice label: the same number means the same array.

The same two indexes can count instead of swap. Here the rule is to add 1 when the character at `i` equals its mirror at `j`, then move both indexes inward. One loop visits each mirrored pair once, so there is no need for a loop inside a loop that compares every character with every other one.

Keep the condition `i < j`: `i <= j` would pair the middle character of an odd-length word with itself.

## Recap

- Two indexes start at the two ends, do their work on each mirrored pair, and move toward each other.
- To reverse, copy the characters with `toCharArray()`, swap each pair, then build a new `String`; strings themselves cannot change.
- `while (i < j)` stops exactly when the indexes meet or cross, so each pair is handled once.

The Quick reference keeps this syntax handy.

## Cheat sheet

Two friends tidy a bookshelf that was filled in the wrong order. One starts at the left end, the other at the right; they swap the two books in their hands and each takes one step toward the middle. When they bump into each other, or pass each other, the whole shelf is in reverse order.

The two friends are the two indexes, and bumping or passing is the stop condition.

Step until the tracer reaches line 13, `return new String(chars);`, and read `i` and `j` in the Variables pane at that step. Compare that pair with the condition on line 6: check that `i < j` is false for it, and notice whether the indexes are equal or have crossed for this 6-letter word.

Optional time: about 5 minutes, in addition to the required activity.

Success criteria: Write `isPalindrome(String s)` with the same two indexes that returns `false` as soon as a mirrored pair differs, and test it on "level", "drawer" and "".

For each method, put one index at each end and open a loop whose strict comparison stops when they meet or cross. Inside the reversal loop, swap the indexed array characters through a temporary variable; inside the counting loop, compare both indexed string characters in an `if` that adds 1. Move both indexes after the swap or comparison.

Quick reference Close Cheat sheet Two-index syntax from this topic, with generic examples Command or syntaxWhat it doesExample `int i = 0;` `int j = s.length() - 1;`Puts one index on the first character and one on the lastfor `"cat"`, `i` is 0 and `j` is 2 `while (i < j)`Stops when the indexes meet or cross`i++;` and `j--;` at the end of each pass `s.charAt(k)`Reads the character at index k`"cat".charAt(2)` is `'t'` `s.toCharArray()`Copies a `String` into a `char[]` you can change`char[] a = "cat".toCharArray();` `new String(a)`Builds a `String` from the arrayafter `a[0] = 'b';` it gives `"bat"` The practice compiler reads `String`, `char` and `char[]`; `StringBuilder` is not supported here.

## Sources

Claims on this page were checked against these official sources, retrieved 2026-10-16.

- Java SE 25 API: java.lang.String
- Dev.java: Strings
- Dev.java: String Builders

## Static interaction alternatives

### predict

Question: String word = "level"; int i = 0; int j = word.length() - 1; int steps = 0; while (i < j) { steps++; i++; j--; } then System.out.println(steps); What does it print? Options: 5; 3; 2; 4. Answer: 2. The loop runs for (0, 4) and (1, 3); then i and j are both 2, i < j is false, and the loop stops.

### explore

Tracer on a 19-line program: reverse(String s) copies s into char[] chars, sets int i = 0; and int j = chars.length - 1;, and while (i < j) swaps chars[i] and chars[j] through char tmp, then runs i++; and j--;. It returns new String(chars); main prints reverse("drawer"). Controls: Step back, Step and Back to start; panes show the call stack with a frame count, the variables in the top frame and the console output.

### explore

Question: for drawer, what are i and j when the loop stops? Options: i = 3, j = 3; i = 3, j = 2; i = 6, j = -1; i = 2, j = 3.

### explore

Practice editor. Starter, Main.java: a TODO to add a static String method that reverses its String with two indexes; a TODO to add a static int method that counts equal mirrored pairs with two indexes; in main, a TODO to print both results for drawer, then for level. Expected output: reward, 0, level, 2, one per line. The check also calls both methods with other words.
