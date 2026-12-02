# Timed coding-screen patterns

## Objectives

- Recognize which pattern fits a short problem statement: a HashMap frequency count, a HashSet of seen values, an ArrayDeque stack, or two pointers
- Solve a short problem inside a time box by restating the inputs and outputs, listing edge cases, then coding and testing the simplest correct version
- State a solution's time and space cost in Big-O terms, with its assumption

## Teaching

Naming the pattern in the first minute leaves the rest of the time for code and tests. Ask what state the solution must remember as it reads the input:

| Pattern | Keeps | Typical problem |
| --- | --- | --- |
| `HashMap` of counts | A number for each key | How often does each value appear? |
| `HashSet` of seen values | Whether a value appeared before | Is there a repeat? Which values are new? |
| `ArrayDeque` stack | The most recent open item, on top | Nested brackets, undo, back navigation |
| Two pointers | Two positions in a sorted array | Find a pair with a given sum |

Two pointers is the technique from the Java Foundations topic "Two pointers: reversing and counting"; Big-O basics gives each pattern's cost.

Expect to be asked for the cost of your plan before you type, so you show you chose the approach on purpose.

The next problem: `firstRepeat` reads a list of n values from left to right and returns the first value it sees a second time. The plan: keep the values seen so far in a `HashSet`, and stop at the first value whose `add` returns `false`.

Count two things. Time: how many times the loop runs, and what each step costs. Extra space: how much the set can hold at most. State the assumption too: `HashSet` operations are expected constant time when hash codes spread well.

Practising against a clock is good preparation for a real screen, and the routine below keeps you from rushing into the wrong code.

| Step | For `firstRepeat` |
| --- | --- |
| Restate | Takes any list, maybe empty or unsorted; returns the first value seen twice, or `Optional.empty()` |
| Edge cases | An empty list; a list where nothing repeats |
| Simplest correct code | One pass with a set of values seen |
| Test | Call it on the normal case and each edge case |

`Optional.of(v)` wraps a found value and `Optional.empty()` says there is none; printing one in current JDKs shows `Optional[5]` or `Optional.empty`. A loop can return as soon as it finds the answer, as this different search does:

```
// the body of firstNegative(xs)
for (int x : xs) {
    if (x < 0) return Optional.of(x);
}
return Optional.empty();
```

Printing `firstNegative(List.of())`, the edge case, shows `Optional.empty`.

## Recap

- Match a problem to the state it needs: counts by key, values seen, the most recent open item, or two positions in sorted data.
- Work a timed problem in order: restate, list edge cases, write the simplest correct version, test it.
- State time and extra space together, with the hashing assumption behind expected O(1) set operations.

The Quick reference keeps the four patterns handy.

## Cheat sheet

What you must remember about each page as you read the log. Reading one visit at a time, what do you need to keep for every page so you can compare the pages at the end?

The worst input: a list where nothing repeats. How many times does the loop run then, and how many values does the set hold at the end?

The plan in Activity 3, and the `add` method of a set. `add` returns `false` when the value is already there: that is the moment to return it. In `main`, call `firstRepeat` once for each edge case in the routine table.

Quick reference Close Cheat sheet The four patterns and the calls each uses, with generic examples Command or syntaxWhat it doesExample `map.merge(k, 1, Integer::sum)`Counts one more under k`hits.merge(page, 1, Integer::sum)` `set.add(x)`Adds x; `false` if it was already there`seen.add("x")` `stack.push(x)`, `pop()`, `peek()`Last in, first out on an `ArrayDeque``open.push('[')` `i++`, `j--` on a sorted arrayTwo pointers moving toward each other`while (i < j)` `Optional.of(v)`, `Optional.empty()`A found value, or none`return Optional.empty();` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more. The time box is practice only and never decides whether the task is done.

## Sources

Checked against these live sources for Java SE 25 on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- HashMap, Java SE 25 API
- HashSet, Java SE 25 API
- ArrayDeque, Java SE 25 API
- Optional, Java SE 25 API

## Static interaction alternatives

### predict

Question: which pattern fits checking that every opening bracket in a string is closed in the right order? Options: a HashMap of counts; a HashSet of values seen; an ArrayDeque used as a stack; two pointers moving toward each other. Answer: the stack, because the bracket opened last must close first. Counts and a set lose the order, and two pointers suit a sorted array scanned from both ends.

### mcq

Question: given a day's log of page visits, which page was visited most; which pattern fits? Options: a HashMap of counts; a HashSet of values seen; an ArrayDeque used as a stack; two pointers moving toward each other. Answer: a HashMap of counts, because you must remember a running count for every page and compare the counts at the end. A set only records whether a page was visited, a stack keeps the most recent visit, and two pointers need a sorted array and a pair.

### mcq

Question: what does a one-pass HashSet solution to firstRepeat cost for n values? Options: O(n) time and O(n) extra space; O(n) time and O(1) extra space; O(n²) time and O(1) extra space; O(n log n) time and O(n) extra space. Answer: O(n) time and O(n) space: one pass with expected constant-time adds when hash codes spread well, and the set can hold every value when nothing repeats. O(1) space ignores the set; O(n²) is comparing every pair; O(n log n) is sorting first.

### terminal

Practice editor with an optional 6-minute time box. Starter, Screen.java: static Optional<Integer> firstRepeat(List<Integer> values) returns Optional.empty() under two TODOs (keep the values seen so far in a set, in one pass; return the first value seen a second time, or Optional.empty()); main sets var some = List.of(5, 2, 5, 2), prints firstRepeat(some), and a TODO asks to test the routine's two edge cases, an empty list and a list where nothing repeats. Run checks firstRepeat on six lists, including empty, no-repeat and negative values; reads the code for a HashSet (or LinkedHashSet) and one pass; and checks, by each argument's value after the run, that main calls firstRepeat on an empty list and on a non-empty list with no repeat. Worked result: Set<Integer> seen = new HashSet<>(); for (int v : values) if (!seen.add(v)) return Optional.of(v); return Optional.empty(); with main printing firstRepeat(List.of()) and firstRepeat(List.of(3, 1, 4)), which print Optional.empty.
