# Choosing the right collection

## Objectives

- Choose a collection implementation from stated needs for duplicates, order, lookup by key and access pattern, and justify the choice
- Justify ArrayList over LinkedList for reading by position and for loops, using the costs the Java API documentation and Dev.java state
- Pick LinkedHashMap, TreeMap or a sorted list when a result must keep insertion order or sorted order

## Teaching

Name the need first, then the class.

| The need | Choose |
| --- | --- |
| A value by key | A map: `HashMap` |
| Each item once | A set: `HashSet` |
| Every item, by position | A list: `ArrayList` |
| Only at the ends | A stack or queue: `ArrayDeque` |
| Smallest next | `PriorityQueue` |

When order matters, swap in the set or map that keeps it:

| Order you need | Set | Map |
| --- | --- | --- |
| None | `HashSet` | `HashMap` |
| Insertion order | `LinkedHashSet` | `LinkedHashMap` |
| Sorted | `TreeSet` | `TreeMap` |

Sorted with repeats kept is a list job: sort the `ArrayList` before printing, with `names.sort(null)` as in Big-O basics. A `TreeSet` would drop the repeats.

Declare the interface and name the class only after `new`, as in `Set<String> tags = new HashSet<>();`. Then a changed need means changing one word.

Both classes are lists with the same methods, so the choice shows only in speed as the list grows.

| Operation | `ArrayList` | `LinkedList` |
| --- | --- | --- |
| `get(i)` | Constant time | Walks node by node from the nearer end to index i |
| `add(x)` at the end | Constant time on average (it occasionally copies into a bigger array) | Links one new last node |
| A loop over all | Visits n elements | Visits n elements, usually slower in practice |

The Java API documentation states the `get` costs; Dev.java adds that each `LinkedList` step follows a reference to a node elsewhere in memory, called pointer chasing, so `ArrayList` outperforms it in almost all list operations.

So a `get(i)` inside a loop over a `LinkedList` walks again on every pass.

Most features need a lookup by key and a report in a set order, so the map you pick has to serve both.

| Map | Prints in | `get` and `put` cost |
| --- | --- | --- |
| `HashMap` | No promised order | Constant time when the hash codes spread well |
| `LinkedHashMap` | Insertion order | Constant time, like `HashMap` |
| `TreeMap` | Key order, sorted | `log(n)` time |

A sorted map also loops in key order, so what you collect in that loop comes out sorted. A missing key gives `null` from `get`, but your default from `getOrDefault`. Here `grades` is a `TreeMap` holding ana 81, ben 67 and cy 74:

```
grades.getOrDefault("dee", 0); // 0
List<String> low = new ArrayList<>();
for (var e : grades.entrySet()) {
    if (e.getValue() < 75) {
        low.add(e.getKey());
    }
}
```

`low` ends up `[ben, cy]`, in key order.

## Recap

- Name the need first, then the class: key lookup, uniqueness, position, the ends, or the smallest next.
- Pick the order with the set or map version: none for `Hash`, insertion for `LinkedHash`, sorted for `Tree`.
- Prefer `ArrayList` to `LinkedList`: its `get(i)` is constant time, and its loops avoid pointer chasing.
- Use a `TreeMap` when a lookup table must also print sorted by key, at a `log(n)` cost per lookup.

The Quick reference keeps this syntax handy.

## Cheat sheet

Read each TODO as a need, then find it in the tables on the left: repeats kept by position is one row, each once and sorted is another. Change only the class after `new` on each line. The loop and the prints stay as they are.

The `get(i)` row of the table on the left: which list states constant time? Change the class after `new`; the list's contents stay the same. Seven readings: which position has three on each side?

The map table on the left: which map prints in key order? For the lookup, use the method that takes a default. For the low-stock list, loop over `stock`'s pairs and add each code whose count is under 5 to a new list, then print the list.

Quick reference Close Cheat sheet Collection classes from this topic, with the need each meets and generic examples Command or syntaxWhat it doesExample `new ArrayList<>()`Every item by position, repeats kept; `get(i)` in constant time`new ArrayList<>(c)` `new LinkedList<>()`A list whose `get(i)` walks from the nearer end`new LinkedList<>(c)` `new HashSet<>()`Each item once, no promised order`new HashSet<>(c)` `new LinkedHashSet<>()`Each item once, insertion order`new LinkedHashSet<>(c)` `new TreeSet<>()`Each item once, sorted`new TreeSet<>(c)` `new HashMap<>()`Value by key, no promised order; constant-time lookups when hash codes spread well`m = new HashMap<>();` `new LinkedHashMap<>()`Value by key, insertion order`m = new LinkedHashMap<>();` `new TreeMap<>()`Value by key, sorted by key; `log(n)` lookups`m = new TreeMap<>();` `new ArrayDeque<>()`A stack or queue: work only at the ends`q.offer(x)`, `q.poll()` `new PriorityQueue<>()`Takes the smallest item next with `poll()`; printing it shows no particular order`pq.poll()` `map.getOrDefault(k, d)`The value under k, or d when there is none`m.getOrDefault("x", 0)` The practice compiler on this page reads small programs that use lists, sets, maps and lambdas. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day. The costs in the tables are the ones these sources state; the `LinkedList` end-add and loop rows describe its linked design and are not stated as a cost there. Any `HashSet` or `HashMap` order you see when you run your code is what JDK 25 printed; Java promises no order for them.

- Collections Framework Overview, Java SE 25
- ArrayList, Java SE 25 API
- LinkedList, Java SE 25 API
- LinkedHashMap, Java SE 25 API
- TreeMap, Java SE 25 API
- PriorityQueue, Java SE 25 API
- Dev.java, Collections Framework tutorial: choosing between ArrayList and LinkedList
- Dev.java, Collections Framework tutorial: the collection hierarchy
- Dev.java, Collections Framework tutorial: sets
- Dev.java, Collections Framework tutorial: sorted maps

## Static interaction alternatives

### predict

Question: codes is a LinkedList of part codes, and a loop runs for i from 0 to codes.size() - 1, counting the codes where codes.get(i).isEmpty() is true; when codes grows from 10,000 to 20,000 codes, roughly how much more work does the loop do? Options: about the same; about twice as much; about four times as much; about 10,000 times as much. Answer: about four times as much. Each get(i) on a LinkedList starts at an end and steps toward position i, so each call costs more as the list grows: twice the calls, each about twice as long, is about four times the work, the doubling rule for quadratic code. The loop makes one call per code, so the work cannot stay the same; twice would hold only if each call cost the same at any size, as on an ArrayList; and doubling quadratic work multiplies it by about 4, not by thousands.

### explore

Practice editor. Starter, CheckIn.java: scans = List.of("kim", "ola", "kim", "bo", "ola", "kim"); log is a HashSet and roster an ArrayList, each under a TODO naming its need; a loop adds every scan to both, then both print. The starter prints log with each name once in no promised order, and roster with all six scans. Worked result: Collection<String> log = new ArrayList<>(); prints [kim, ola, kim, bo, ola, kim], and Collection<String> roster = new TreeSet<>(); prints [bo, kim, ola].

### explore

Practice editor. Starter, Readings.java: temps is a LinkedList of 18, 21, 19, 22, 24, 20 and 23, under a TODO asking for constant-time reads by position; a counting loop adds temps.get(i) to total and prints total 147; a second TODO asks for the middle reading. Worked result: List<Integer> temps = new ArrayList<>(List.of(18, 21, 19, 22, 24, 20, 23)); then System.out.println("middle " + temps.get(temps.size() / 2)); which prints middle 22 under total 147.

### explore

Practice editor. Starter, Parts.java: stock is a HashMap from part code to count, filled with m-12=4, b-07=9, s-30=2, b-01=6 and c-05=5, then printed; TODOs ask for sorted printing, a safe lookup of x-99 and a low-stock list. Worked result: Map<String, Integer> stock = new TreeMap<>(); prints {b-01=6, b-07=9, c-05=5, m-12=4, s-30=2}; System.out.println(stock.getOrDefault("x-99", 0)); prints 0; a loop over stock.entrySet() that adds each key whose value is under 5 to a new ArrayList, then prints it, gives [m-12, s-30]. get("x-99") alone prints null.
