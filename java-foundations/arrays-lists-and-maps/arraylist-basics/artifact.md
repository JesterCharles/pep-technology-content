# ArrayList basics

## Objectives

- Create an ArrayList and use add, get, set, remove and size
- Choose an ArrayList over an array when the number of elements changes
- Explain why a list of numbers is declared List\<Integer\> rather than List\<int\>

## Teaching

An `ArrayList` is a list whose size changes. `List<String> names = new ArrayList<>();` creates an empty one; both types come from `java.util`.

| Call | What it does |
| --- | --- |
| `add(x)` | Appends `x` |
| `add(i, x)` | Inserts at index `i` and shifts later elements right |
| `get(i)` | Reads |
| `set(i, x)` | Replaces |
| `remove(i)` | Deletes and shifts later elements left |
| `size()` | Counts the elements |

Indexes run from 0 to `size() - 1`. Outside that range, `get`, `set` and `remove` throw `IndexOutOfBoundsException`.

Choose by whether the count changes. An array's length is fixed when it is created. An `ArrayList` grows with `add` and shrinks with `remove`, so it suits a collection whose size you cannot know in advance.

A type argument may be a reference type or a wildcard, not a primitive type, so javac rejects `List<int>` with “unexpected type”. A list of whole numbers is `List<Integer>`: `Integer` is a reference type that wraps an `int`.

Java converts between them for you. `scores.add(70)` boxes 70 into an `Integer`, and `int first = scores.get(0);` unboxes it.

One trap from Activity 1: on a `List<Integer>`, `remove(1)` removes by index (the element at index 1), not the value 1. To remove the value 70 instead, pass an `Integer` object, as in `remove(Integer.valueOf(70))`.

## Model

`names` now, with each element's index

1. Ada [0] i
2. Ben [1]
3. Cy [2]

size() is 3, so valid indexes are 0 to 2.

## Recap

- `new ArrayList<>()` creates an empty list; `add`, `get`, `set`, `remove` and `size` grow, read, replace, shrink and count it.
- Inserting or removing shifts the later elements' indexes; indexes outside 0 to `size() - 1` throw `IndexOutOfBoundsException`.
- Type arguments may be reference types or wildcards, not primitive types, so numbers go in a `List<Integer>`; Java boxes and unboxes for you, and `remove(int)` removes by index.
- Use an `ArrayList` when the count changes; keep an array when it is fixed.

The Quick reference keeps this syntax handy.

## Cheat sheet

At a bakery, customers stand in a numbered queue. When someone joins, the queue simply gets longer. When the person at the front is served and leaves, everyone behind steps forward, so each person's number drops by one. Calling out a number past the last person in line gets no answer.

An ArrayList behaves like that queue: it grows, and positions shift when someone leaves.

The + 1 button, then `get(i)`. Press `size()` first. The last valid index is one less than that size, so set `i` equal to the size itself before you press `get(i)`.

The options, one at a time. For each one, ask whether the number of items is known when the collection is created or changes while the program runs; a fixed count suits an array, and a count that changes suits an `ArrayList`.

The angle brackets in the declaration of `scores`. Type arguments may be reference types or wildcards, not primitives. Here, use `Integer`, a reference type, instead of the primitive `int`; the right-hand side can stay as it is.

Another hint Another hint, 2 of 2 for Activity 4

The lines for the `set` and `remove` `TODO`. After the three adds, 85 sits at index 1, so `set` needs that index and the new score. Removing the first score uses index 0, which works by index because the argument is an `int`.

Quick reference Close Cheat sheet ArrayList syntax from this topic SyntaxWhat it does `List<String> xs = new ArrayList<>();`An empty list `xs.add("a")` / `xs.add(0, "a")`Append / insert `xs.get(i)` / `xs.set(i, "b")`Read / replace `xs.remove(i)`Delete at index `i` `xs.size()`The number of elements `List<Integer>`A list of whole numbers The practice interpreter on this page reads statements with `int`, `boolean`, `String`, `Integer`, arrays, `List`/`ArrayList` and `Map`/`HashMap`, `if`, loops and `System.out.println`. Real Java's `List` has many more methods.

## Sources

Checked against these current official Java SE 25 pages on 2026-11-07. Each example's output and compiler result was rechecked with OpenJDK 25.

- Java SE 25 API: ArrayList
- Java SE 25 API: List (add, get, set, remove(int) and remove(Object), size)
- Java Language Specification SE 25, 4.5.1: type arguments may be reference types or wildcards
- Java Language Specification SE 25, 5.1.7 and 5.1.8: boxing and unboxing conversion
- Dev.java: Extending Collection with List
- Dev.java: Autoboxing and unboxing

## Static interaction alternatives

### predict

Question: a List<Integer> holds 10, 20 and 30, then nums.remove(1) runs and the list is printed. What does it print? Options: [10, 30]; [10, 20, 30]; [20, 30]; a compile error. Answer: [10, 30]. With an int argument, remove(1) removes the element at index 1, which is 20, and 30 shifts left into its place.

### explore

List explorer for List<String> names holding Ada, Ben and Cy, with real Java results. names.add("Dee") appends, so the size becomes 4. names.add(0, "Zed") inserts at the front: [Zed, Ada, Ben, Cy], and every other index goes up by one. names.remove(0) deletes the first element and the others shift left. names.set(1, "Bo") replaces the element at index 1 and returns the old one. names.get(3) on a list of size 3 throws java.lang.IndexOutOfBoundsException: Index 3 out of bounds for length 3.

### mcq

Apply question: which should be an ArrayList rather than an array? Options: the 7 day names of a week (fixed count, array); the guests who reply to a party invitation over the next month (correct: the count changes as replies arrive); the 12 monthly sales totals for one year (fixed count, array); the 9 squares of a tic-tac-toe board (fixed count, array). Retry: the best fit for a plain array is the 4 seasons of the year; a playlist, growing search results and a shopping cart all change size.

### explore

Practice editor. Scores.java runs as the body of main and starts with List<int> scores = new ArrayList<>(); which javac rejects, under a TODO to fix it; then TODOs to add 70, 85 and 90, to change 85 to 88 with set and then remove the first score, and to print the size and then the score at index 0. Done means the list ends as [88, 90] and the code prints 2 and then 88.
