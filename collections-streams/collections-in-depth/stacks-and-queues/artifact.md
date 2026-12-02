# Stacks and queues

## Objectives

- Trace push, pop and peek on an ArrayDeque used as a last-in-first-out stack, and offer, poll and peek on one used as a first-in-first-out queue
- Tell the methods that throw on an empty deque (remove, element, pop) from those that return null (poll, peek)
- Explain why the Java API documentation recommends a Deque such as ArrayDeque over the legacy Stack class

## Teaching

Whether a deque acts as a stack or a queue depends only on which end you add to, so one wrong method name reverses the order your users see.

An `ArrayDeque` has a head (the front) and a tail (the back). Taking and looking always happen at the head:

| Method | What it does | Used for |
| --- | --- | --- |
| `push(e)` | Adds e at the head | A stack |
| `pop()` | Removes and returns the head | A stack |
| `offer(e)` | Adds e at the tail | A queue |
| `poll()` | Removes and returns the head | A queue |
| `peek()` | Returns the head without removing it | Both |

A stack adds at the head, so the newest element comes out first: last in, first out. A queue adds at the tail, so the oldest comes out first: first in, first out.

A queue of orders, served oldest first:

```
Deque<String> orders = new ArrayDeque<>();
orders.offer("o1");
orders.offer("o2");
System.out.println(orders.peek()); // o1
System.out.println(orders.poll()); // o1
System.out.println(orders.poll()); // o2
```

Queues are often empty, so code that takes from one must decide whether empty is an error or just a normal moment to wait.

| Method | On an empty deque |
| --- | --- |
| `pop()`, `remove()`, `element()` | Throws `NoSuchElementException` |
| `poll()` | Returns `null` |
| `peek()` | Returns `null` |

Use `poll` or `peek` when empty is normal, then check the result for `null`. Because `null` means "empty", `ArrayDeque` refuses to store it: adding `null` throws `NullPointerException`.

Taking the next order, or saying there is none:

```
String o = orders.poll();
if (o == null) {
    System.out.println("Nothing to do");
}
```

Undo, the browser's Back button and checking nested brackets all need the newest item first, so they are stacks, and you will meet older code that builds them the old way.

`java.util.Stack` is a legacy class from Java 1.0 that extends `Vector`. Its own API documentation says the `Deque` interface and its implementations give a more complete and consistent set of stack operations and should be used in preference to it. The `ArrayDeque` documentation adds that it is likely to be faster than `Stack` when used as a stack.

So declare a stack as `Deque<String> s = new ArrayDeque<>();` and use only `push`, `pop` and `peek` on it, so every call works at the head.

## Recap

- Use an `ArrayDeque` as a stack with `push`, `pop` and `peek`: the last element in is the first out.
- Use it as a queue with `offer`, `poll` and `peek`: the first element in is the first out.
- On an empty deque, `pop`, `remove` and `element` throw; `poll` and `peek` return `null`.
- Prefer `Deque<E> s = new ArrayDeque<>()` over the legacy `Stack` class, as the API documentation recommends.

The Quick reference keeps this syntax handy.

## Cheat sheet

The table on the left: which add method puts a job at the tail, so the oldest stays at the head? Change the three add calls to it. For the first line, use the method that reads the head without taking it, after `"Next: " +`.

Run it first: which exception does the first `serve` call throw, and which row of the table matches it? Take the head with a method from the table that removes it and gives `null` when empty, then return `"No tickets"` when `next` is `null`.

The last paragraph on the left has the declaration, and the table in Activity 2 has the three stack methods. Add each edit at the head inside the loop. Take from the head twice, each time printing `"Undo " +` what came out. Then read the head without taking it, and print `history.size()`.

Quick reference Close Cheat sheet Deque syntax from this topic, with generic examples Command or syntaxWhat it doesExample `Deque<E> d = new ArrayDeque<>();`An empty deque, usable as a stack or a queue`new ArrayDeque<>()` `d.push(e)`Stack: adds e at the head`tabs.push("home")` `d.pop()`Stack: removes and returns the head; throws when empty`tabs.pop()` `d.offer(e)`Queue: adds e at the tail`calls.offer("c1")` `d.poll()`Removes and returns the head, or `null` when empty`calls.poll()` `d.peek()`Returns the head without removing it, or `null` when empty`calls.peek()` `d.remove()`, `d.element()`Like `poll` and `peek`, but throw `NoSuchElementException` when empty`calls.element()` `d.isEmpty()`, `d.size()`Whether it is empty; how many elements it holds`calls.size()` The practice compiler on this page reads small programs that use lists, sets, maps, deques and lambdas. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- Deque, Java SE 25 API
- Queue, Java SE 25 API
- ArrayDeque, Java SE 25 API
- Stack, Java SE 25 API
- Dev.java, Collections Framework tutorial: stacks and queues

## Static interaction alternatives

### predict

Question: an ArrayDeque gets push("a"), push("b"), push("c"); what does printing stack.pop() + stack.peek() show? Options: cb; ab; cc; ba. Answer: cb. c was pushed last, so pop removes it first, and peek then reads b without removing it. ab is first-in-first-out order; cc forgets that pop removed c; ba has pop return the oldest element instead of the newest.

### explore

Practice editor. Starter, PrintQueue.java: an ArrayDeque printer gets push("inv1"), push("inv2"), push("inv3"), then a while loop prints printer.pop() until it is empty, which prints inv3, inv2, inv1. A TODO above the push calls asks to add each job at the tail; a TODO before the loop asks for a Next: line that does not remove the head job. Worked result: printer.offer("inv1"); printer.offer("inv2"); printer.offer("inv3"); then System.out.println("Next: " + printer.peek()); before the loop, so it prints Next: inv1, then inv1, inv2, inv3. Using poll for the Next line removes inv1, so only inv2 and inv3 print as jobs.

### explore

Practice editor. Starter, HelpDesk.java: a static method serve takes the head of a Deque desk with desk.pop() and returns "Serving " + next; main calls serve on an empty desk, offers "t7", then calls serve twice. The first call throws NoSuchElementException. Worked result: String next = desk.poll(); if (next == null) { return "No tickets"; } return "Serving " + next; so it prints No tickets, Serving t7, No tickets. With peek instead of poll, t7 is never removed and is served twice.

### explore

Practice editor. Starter, Undo.java: edits = List.of("bold", "italic", "link"); TODOs mark where to declare history, where to put each edit on top inside a for-each loop, where to undo twice, and where to print the top edit and the count left. Worked result: Deque<String> history = new ArrayDeque<>(); in the loop history.push(e); then System.out.println("Undo " + history.pop()); twice, System.out.println("Top: " + history.peek()); and System.out.println("Left: " + history.size()); which prints Undo link, Undo italic, Top: bold, Left: 1. Queue methods (offer and poll) undo bold first; pop for the top line leaves Left: 0.
