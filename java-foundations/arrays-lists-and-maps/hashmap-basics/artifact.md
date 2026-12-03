# HashMap basics: put, get, containsKey

## Objectives

- Store and look up values by key with put and get
- Use containsKey or getOrDefault to handle a missing key instead of an unexpected null
- Count occurrences of words or characters with a HashMap

## Teaching

A `HashMap` stores key-value pairs and uses hash buckets to find a key; basic `get` and `put` are usually constant time when keys are well dispersed. `Map<String, Integer> stock = new HashMap<>();` maps names to counts.

`put(key, value)` adds a pair; for a key that is already there, it replaces the value and returns the old one. Keys are unique. `get(key)` returns the value, or `null` when the key is absent.

`containsKey(key)` answers `true` or `false`, and `getOrDefault(key, fallback)` returns the fallback instead of `null`. A printed `HashMap` lists its pairs in no order you should rely on.

A missing key is not an error by itself: `get` just returns `null`. The surprise comes later, when that `null` lands in an `int` variable or in arithmetic and Java unboxes it. Decide what a missing key should mean before you read it: `getOrDefault` supplies a value, and `containsKey` lets you take a different branch.

To count occurrences, use each word as a key and its count so far as the value. For each word, find its current count, add one, and `put` the new count back under the same key.

The first time a word appears it has no entry, so `get` returns `null`. Adding 1 to that `null` makes Java unbox it, which throws `NullPointerException`. Handle the missing key: test it with `containsKey`, or read it with `getOrDefault` and a fallback of 0.

## Model

The pairs stored in `stock` now

- **"apple"**: 3

size() is 1. Printed: {apple=3}

## Recap

- `put(key, value)` stores a pair or replaces the value of an existing key; keys are unique.
- `get(key)` returns the value, or `null` for a missing key; unboxing that `null` into an `int` throws `NullPointerException`.
- Handle a missing key with `containsKey` or `getOrDefault(key, fallback)`.
- To count, use each item as a key and store its count plus one on every occurrence; a `HashMap` keeps no order you can rely on.

The Quick reference keeps this syntax handy.

## Cheat sheet

The Key choices, then the lookup buttons. Two checks need a key that is not stored yet. Pick a key that does not appear among the stored pairs and try get first, then one of the two safer lookups.

The options, one at a time. For each one, trace the case where the key is not stored: recall what `get` returns then, and follow that value into what the line does with it (printed, stored, unboxed into an `int`, or added to). Keep the option whose result is what the question asks for in both cases.

A hotel front desk has a wall of pigeonholes, one per room number. A note for room 12 goes straight into slot 12, and putting a new note there replaces the old one. When a guest asks about a room that has no slot at all, the clerk does not hand over an empty note; they simply say there is nothing for that room.

A map works like that wall: each key has one slot, and a missing key means “nothing here”, not zero.

The comment inside the `for` loop. Every pass ends with one `put` on `counts` with key `w`. Work out the value to store: the old count plus one.

Another hint Another hint, 2 of 2 for Activity 4

The part of that line that reads the old count. If a run throws `NullPointerException`, the old count was read with plain `get` for a word seen for the first time. Read it with the lookup from Activity 2 that takes a fallback, and make the fallback 0.

Quick reference Close Cheat sheet Map syntax from this topic SyntaxWhat it does `Map<String, Integer> m = new HashMap<>();`Empty map `m.put("a", 1)`Store or replace `m.get("a")`Value, or `null` if missing `m.containsKey("a")``true` or `false` `m.getOrDefault("a", 0)`Value, or the fallback `m.size()`Number of pairs The practice interpreter on this page reads static methods with `int`, `boolean`, `String`, `Integer`, arrays and `Map`/`HashMap`, `if`/`else`, loops, and the map methods `put`, `get`, `getOrDefault`, `containsKey` and `size`.

## Sources

Checked against these current official Java SE 25 pages on 2026-11-07. Each example's output, map order and exception name was rechecked with OpenJDK 25.

- Java SE 25 API: HashMap (hash table, constant-time performance assumptions and no guarantee of order)
- Java SE 25 API: Map (put, get, containsKey, getOrDefault)
- Java Language Specification SE 25, 5.1.8: unboxing null throws NullPointerException
- Dev.java: Storing key-value pairs with Map

## Static interaction alternatives

### predict

Question: Map<String, Integer> stock = new HashMap<>(); stock.put("apple", 3); stock.put("apple", 5); System.out.println(stock.get("apple") + " " + stock.get("pear")); What does it print? Options: 5 null; 3 null; 8 null; 5 0. Answer: 5 null. The second put replaces the value for the same key, and get returns null for a key that was never stored.

### explore

Map explorer for Map<String, Integer> stock holding apple=3, with real Java results. stock.put("pear", 2) stores a new pair and returns null. stock.put("apple", 5) replaces 3 and returns 3. stock.get("kiwi") returns null because kiwi is not a key. stock.containsKey("kiwi") is false, and stock.getOrDefault("kiwi", 0) is 0. Printing the map shows {apple=5, pear=2}.

### mcq

Apply question: counts has no key zebra; which line sets n to 0? Options: int n = counts.get("zebra"); (throws NullPointerException when null is unboxed); int n = counts.getOrDefault("zebra", 0); (correct: the fallback 0 is used); int n = counts.get("zebra") + 0; (throws NullPointerException in the addition); Integer n = counts.get("zebra"); (no exception, but n is null, not 0). Retry: to print the kiwi count or the words no kiwi, test stock.containsKey("kiwi") and print one or the other; printing get alone shows null, comparing get with 0 unboxes null and throws, and getOrDefault with 0 prints 0 rather than no kiwi.

### explore

Practice editor. WordCount.java holds static Map<String, Integer> countWords(String[] words), which creates an empty HashMap named counts, loops over each word w with a comment as its body, and returns counts. Finish the loop body so each word's count goes up by one: {"red", "blue", "red"} gives {red=2, blue=1}; {"to", "be", "or", "not", "to", "be"} gives {not=1, be=2, or=1, to=2}; {} gives {}. Reading a missing word's count with plain get and adding 1 throws NullPointerException.
