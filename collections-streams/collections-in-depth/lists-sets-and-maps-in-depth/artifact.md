# Lists, sets and maps in depth

## Objectives

- Predict what a list, set or map holds, and in what order, after a series of add and put calls on a named implementation
- Use add, remove, put, getOrDefault and entrySet, and remove items during a loop with Iterator.remove or removeIf
- Explain why a collection from List.of, Set.of or Map.of throws when changed and rejects null

## Teaching

Choosing a collection is two decisions: the interface sets the rule for duplicates, and the implementation sets the order you see.

| Interface | Keeps | A repeat |
| --- | --- | --- |
| `List` | Every element, by index | Is kept again |
| `Set` | Each element once | Changes nothing: `add` returns `false` |
| `Map` | One value per key | A repeated key replaces its value; equal values under different keys are both kept |

| Implementation | Order when you loop or print |
| --- | --- |
| `ArrayList` | Index order |
| `HashSet`, `HashMap` | No promised order |
| `LinkedHashSet`, `LinkedHashMap` | Insertion order; adding an element or key again keeps its first place |
| `TreeSet`, `TreeMap` | Sorted: strings alphabetically, numbers smallest first |

The declared type names the interface, and `new` names the implementation: `Set<String> seen = new HashSet<>();`. Most implementations can also start as a copy of another collection, so `new TreeSet<>(other)` holds `other`'s elements, sorted.

Cleaning data while you scan it is everyday work, and two mistakes crash it: removing through the list inside a for-each loop, and changing a collection that cannot change.

| Way | Result |
| --- | --- |
| `log.remove(s)` inside `for (String s : log)` | Can throw `ConcurrentModificationException`, or finish with a wrong result |
| `it.remove()` on the list's iterator | Safe: removes the element `it.next()` just returned |
| `log.removeIf(…)` | Safe, and the shortest: removes every element its test is true for |

Both safe ways, removing the comment lines that start with `#`:

```
Iterator<String> it = log.iterator();
while (it.hasNext()) {
    if (it.next().startsWith("#")) {
        it.remove();
    }
}

log.removeIf(s -> s.startsWith("#"));
```

Java throws `ConcurrentModificationException` only on a best-effort basis, so a test that passes does not prove the for-each removal is safe.

`List.of`, `Set.of` and `Map.of` make unmodifiable collections: `add`, `remove`, `set` and `put` throw `UnsupportedOperationException`, and a `null` element throws `NullPointerException`. `List.copyOf` is unmodifiable too. To get a list you can change, copy one into `new ArrayList<>(…)`.

Counting things by key, such as orders per customer or errors per endpoint, is one of the most common jobs a map does.

| Call | Result |
| --- | --- |
| `stock.put("fig", 5)` | Stores `5` under `fig`, replacing the old `2` |
| `stock.get("kiwi")` | `null`: there is no key `kiwi` |
| `stock.getOrDefault("kiwi", 0)` | `0`, the default; `stock` does not change |
| `stock.entrySet()` | Every key-value pair, to loop over |

A loop over `stock`'s pairs, in the map's own order:

```
for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + ": " + e.getValue());
}
```

To change a value based on the old one, read it, then `put` the new value back under the same key.

## Recap

- Pick the interface by its duplicate rule: a list keeps every element, a set keeps each once, a map keeps one value per key.
- Pick the implementation by its order: none promised for `HashSet` and `HashMap`, insertion order for the `LinkedHash` ones, sorted for the `Tree` ones.
- Remove during a scan with `removeIf` or the iterator's `remove`, never the list's own `remove` inside for-each.
- Copy a `List.of` list into `new ArrayList<>(…)` before you change it.
- Count by key with `getOrDefault` and `put`, then loop over `entrySet()`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The second table on the left: which implementation keeps each element once, in the order added? It is a `Set`, so change the declared type too. For the second line, print a new collection made from `signUps` that sorts as it is built.

Run it first and read the exception in Output: which line throws, and which row of the table does that loop match? Replace the whole loop with one of the two safe ways. Then make a new list from `defaults` that can change, add to that one, and print it.

Start with the map's implementation: the order table in Activity 2 has the map that keeps first-seen order. Inside the loop, read the tag's count with a default of `0`, then `put` back one more. After the loop, print each pair the way the `stock` loop on the left does, with `=` between key and value.

Quick reference Close Cheat sheet List, set and map syntax from this topic, with generic examples Command or syntaxWhat it doesExample `new ArrayList<>(c)`A list you can change, copied from c; leave c out for an empty one`new ArrayList<>(log)` `new HashSet<>()`A set: each element once, no promised order`new HashSet<>(log)` `new LinkedHashSet<>()`A set in insertion order`new LinkedHashSet<>(log)` `new TreeSet<>()`A set in sorted order`new TreeSet<>(log)` `new HashMap<>()`A map: one value per key, no promised order`new HashMap<>(stock)` `new LinkedHashMap<>()`A map in insertion order`new LinkedHashMap<>(m)` `new TreeMap<>()`A map with sorted keys`new TreeMap<>(stock)` `set.add(x)`Adds x; returns `false` if it is already there`seen.add("ana")` `map.put(k, v)`Stores v under k, replacing any old value`stock.put("fig", 5)` `map.getOrDefault(k, d)`The value under k, or d; the map does not change`m.getOrDefault("x", 0)` `map.entrySet()`Every key-value pair to loop over, with `e.getKey()` and `e.getValue()``for (var e : m.entrySet())` `list.removeIf(x -> test)`Removes every element the test is true for`nums.removeIf(n -> n < 0)` `it.remove()`Removes the element `it.next()` just returned`it.remove();` `List.of(…)`Unmodifiable, like `Set.of` and `Map.of`: changes throw `UnsupportedOperationException`, `null` throws `NullPointerException``List.of("a", "b")` The practice compiler on this page reads small programs that use lists, sets, maps and lambdas. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day. The `HashSet` and `HashMap` orders shown when you run your code are what JDK 25 printed; Java promises no order for them.

- List, Java SE 25 API
- Set, Java SE 25 API
- Map, Java SE 25 API
- ConcurrentModificationException, Java SE 25 API
- Iterator, Java SE 25 API
- Collection, Java SE 25 API
- LinkedHashMap, Java SE 25 API
- HashSet, Java SE 25 API
- TreeMap, Java SE 25 API
- Dev.java, Collections Framework tutorial: the collection hierarchy
- Dev.java, Collections Framework tutorial: lists
- Dev.java, Collections Framework tutorial: sets
- Dev.java, Collections Framework tutorial: maps
- Dev.java, Collections Framework tutorial: iterating over a collection
- Dev.java, Collections Framework tutorial: factory methods

## Static interaction alternatives

### predict

Question: a HashMap gets put("ana", 1), put("ben", 2), then put("ana", 3); what does printing scores.size() + " " + scores.get("ana") show? Options: 2 1; 2 3; 3 3; an exception for the duplicate key. Answer: 2 3. The second put on the key ana replaces its value, so the map holds two keys and ana maps to 3. A map holds one entry per key, and putting an existing key is allowed.

### explore

Practice editor. Starter, SignUps.java: an ArrayList signUps gets add("ravi"), add("lena"), add("ravi"), add("ade"), then prints itself and its size, which shows [ravi, lena, ravi, ade] 4. A TODO above the declaration asks for each name once in sign-up order; a TODO at the end asks for a sorted second line. Worked result: declare Set<String> signUps = new LinkedHashSet<>(); so the first line prints [ravi, lena, ade] 3, then add System.out.println(new TreeSet<>(signUps)); which prints [ade, lena, ravi]. A HashSet prints each name once but in no promised order; JDK 25 printed [ade, ravi, lena] 3.

### explore

Practice editor. Starter, Tags.java: an ArrayList tags made from java, two blank strings, sql and git; a for-each loop over tags calls tags.remove(t) for each blank tag, which throws ConcurrentModificationException. Then defaults = List.of("java", "sql") and defaults.add("git"), which throws UnsupportedOperationException. Worked result: replace the loop with tags.removeIf(t -> t.isEmpty()); (or an Iterator loop that calls it.remove()), so it prints [java, sql, git]; then List<String> all = new ArrayList<>(defaults); all.add("git"); System.out.println(all); prints [java, sql, git].

### explore

Practice editor. Starter, TagTally.java: used = List.of("sql", "java", "sql", "git", "java", "sql"); tally is declared as a HashMap; an empty for-each loop over used; nothing printed. Worked result: Map<String, Integer> tally = new LinkedHashMap<>(); inside the loop tally.put(tag, tally.getOrDefault(tag, 0) + 1); after it, for (Map.Entry<String, Integer> e : tally.entrySet()) System.out.println(e.getKey() + "=" + e.getValue()); which prints sql=3, java=2, git=1 on three lines. With a HashMap, JDK 25 printed the pairs in the order java, git, sql.
