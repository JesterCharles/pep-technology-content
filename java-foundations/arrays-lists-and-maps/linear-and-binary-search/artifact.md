# Linear and binary search

## Objectives

- Write a linear search that returns the index of a target or -1
- Trace binary search on a sorted array, narrowing the low and high bounds each step
- Explain why binary search requires sorted input and how its step count grows with input size

## Teaching

A linear search checks the elements one at a time, starting at index 0. As soon as an element equals the target, it returns that index, so a repeated value is reported at its first position.

If the loop finishes without a match, it returns `-1`. No array has an index of -1, so the caller can test the result for it. Linear search works on any array, sorted or not; in the worst case it checks every element.

Discarding half is safe only in ascending sorted order: values left of `mid` are no greater than `a[mid]`, and values right of it are no smaller. Duplicates are fine; any matching copy may be found. On unsorted input binary search can report a present value as missing.

Each check halves the range, so the worst case is about log₂ n checks: about 10 for 1,000 elements and about 20 for 1,000,000. Doubling the array adds only one check. Linear search's worst case grows with n itself.

Binary search needs an array sorted in ascending order. Keep two bounds: `low = 0` and `high = a.length - 1`. Check the middle index, `mid = (low + high) / 2`, where integer division drops any remainder.

If `a[mid]` is the target, stop. If the target is larger, it can only be to the right, so `low = mid + 1`. If it is smaller, `high = mid - 1`. When `low` passes `high`, nothing is left to check: the target is missing.

## Model

`int[] a`, sorted, with each index; low, mid and high are labelled

1. 3 [0]
2. 7 [1]
3. 11 [2]
4. 15 [3]
5. 19 [4]
6. 23 [5]
7. 27 [6]
8. 31 [7]
9. 36 [8]
10. 41 [9]
11. 45 [10]
12. 52 [11]
13. 58 [12]
14. 63 [13]
15. 70 [14]
16. 77 [15]

Choose a target to start.

## Recap

- Linear search checks each index in order, returns the first match's index, and returns `-1` only after the loop finds nothing.
- Binary search keeps `low` and `high`, checks `mid`, and moves one bound past `mid` each step until it finds the target or `low` passes `high`.
- It needs sorted input; its worst case is about log₂ n checks, so doubling the array adds one check.

The Quick reference keeps this syntax handy.

## Cheat sheet

The blank line under the first `TODO`. The answer is a position, not a value, so the loop needs the index. Choose the kind of loop that gives you each index from 0 up to the last one.

Another hint Another hint, 2 of 2 for Activity 2

Inside that loop's body. Compare the element at the current index with the target. Only when they are equal, leave the method at once with that index; otherwise let the loop carry on, so `return -1;` runs only after every index failed.

The options, one at a time. Recall what one binary-search step does: it compares the target with the middle value and keeps one half. Ask what that step needs from the order of the values, and how many extra steps it takes each time the array doubles in size.

You lost your blue mug somewhere along a shelf of mixed mugs. You start at the left end and pick each mug up in turn. The moment you hold the blue one, you stop and remember which spot it was in. If you reach the right end empty-handed, you can say for certain the mug is not on that shelf.

Linear search is that walk: first match wins, and reaching the end means a clear “not here” answer.

The four step buttons, after reading the value under mid. Compare the target with `a[mid]` only. A larger target means every box up to and including mid is too small; a smaller target means every box from mid on is too big. Report missing only once `low` is greater than `high`.

Quick reference Close Cheat sheet Search rules from this topic RuleWhat it means first match: its index; no match: `-1`Linear search result `mid = (low + high) / 2`Middle index target larger: `low = mid + 1`Keep the right half target smaller: `high = mid - 1`Keep the left half `low > high`Target missing `Arrays.binarySearch(a, key)`The JDK's version, for a sorted array `Arrays.binarySearch`, key missing: `-(insertion point) - 1`A negative result, not always `-1`: test for `< 0` The practice interpreter on this page reads static methods with `int`, `boolean`, `String` and their arrays, `if`, `while`, `for` and enhanced for loops, and ordinary arithmetic and comparisons.

## Sources

Checked against these current official Java SE 25 pages on 2026-11-07. The traces and linear-search examples were rechecked by compiling and running them with OpenJDK 25.

- Java SE 25 API: Arrays.binarySearch (requires a sorted array; results are undefined otherwise)
- Java Language Specification SE 25, chapter 10: Arrays (indexes 0 to length - 1)
- Java Language Specification SE 25, 15.17.2: integer division rounds toward zero
- Dev.java: Arrays
- Java SE 25 API: HashMap (hash-table lookup and constant-time performance assumptions)

## Static interaction alternatives

### predict

Question: an app keeps 1,000 customer names in alphabetical order. Each look checks the middle name of the part that could still hold the name and throws away the half that cannot. At most, how many names does it look at? Options: about 10; about 100; about 500; 1,000. Answer: about 10, because 1,000 halves to 1 in about ten steps (1,000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1). 1,000 is the worst case for checking names one by one.

### explore

Practice editor. Search.java holds static int indexOf(int[] a, int target) with two TODO comments and return -1; as its last line. Finish it so it returns the first index holding target, or -1. Examples: in {4, 8, 15, 16, 23, 42}, 15 gives 2, 4 gives 0, 42 gives 5 and 7 gives -1; in {} any target gives -1; in {5, 3, 5}, 5 gives 0. A loop that returns -1 inside its first pass reports missing too early.

### mcq

Apply question: which statement about binary search is true? Options: it needs sorted input because it discards a half by comparing the target with the middle value (true); it works on any array and is only faster on sorted ones (false: on unsorted input it can report a present value as missing); doubling the array roughly doubles its worst-case checks (false: doubling adds about one check); it always checks fewer elements than linear search (false: a target at index 0 takes linear search one check). Retry: growing from 1,000 to about 1,000,000 sorted elements raises the worst case from about 10 to about 20 checks, because 2 to the 20th is about a million.

### explore

Binary search trace on the sorted array {3, 7, 11, 15, 19, 23, 27, 31, 36, 41, 45, 52, 58, 63, 70, 77} (indexes 0 to 15). Target 58: low 0, high 15, mid 7 holds 31, 58 is larger so low = 8; mid 11 holds 52, larger so low = 12; mid 13 holds 63, smaller so high = 12; mid 12 holds 58: found at index 12 after 4 checks. Target 40: mid 7 (31) larger, low = 8; mid 11 (52) smaller, high = 10; mid 9 (41) smaller, high = 8; mid 8 (36) larger, low = 9; now low 9 is greater than high 8, so 40 is missing after 4 checks. Linear search would need 13 checks to find 58 and 16 to rule out 40.
