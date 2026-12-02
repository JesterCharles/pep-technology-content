# How HashMap works

## Objectives

- Trace how a HashMap uses a key's hashCode to choose a bucket and equals to find the matching entry in it
- Explain how capacity, load factor and resizing keep get and put close to constant time, and why HashMap promises no iteration order
- Use getOrDefault, merge and computeIfAbsent to count and group values in a map

## Teaching

Every lookup follows these steps, which explain why a key is found or missed:

| Step | What happens |
| --- | --- |
| 1. Pick a bucket | The key's `hashCode()` chooses one bucket |
| 2. Compare | `equals` compares it with each key in that bucket |
| 3a. A match | `put` replaces that entry's value; `get` returns it |
| 3b. No match | `put` adds a new entry; `get` returns `null` |

Two different keys can share a bucket, a collision: `"Aa"` and `"BB"` both have hash code 2112. `equals` keeps them apart.

So a key needs the `equals` and `hashCode` contract from the previous topic. A `record` gets both from its components, so two `new` records with the same values are the same key:

```
record Room(String floor, int num) { }

Map<Room, String> held = new HashMap<>();
held.put(new Room("2", 7), "ivo");
held.get(new Room("2", 7));  // "ivo"
```

Buckets stay short because the map grows as you add entries.

| Term | Meaning | Default |
| --- | --- | --- |
| Capacity | The number of buckets | 16 |
| Load factor | How full the map may get before it grows | 0.75 |
| Threshold | Capacity × load factor | 12 entries |

When the number of entries exceeds the threshold, the map rehashes into about twice as many buckets. `new HashMap<>(n)` starts with at least n buckets (OpenJDK rounds up to a power of two, so 32 stays 32); the threshold is still capacity × 0.75.

Short buckets keep `get` and `put` close to constant time, and because rehashing moves entries, `HashMap` promises no order when you print or loop.

Counting, summing and grouping by key are among the most common map jobs, and three `Map` methods do each in one line, with no `null` check for a new key. You met `getOrDefault` in HashMap basics.

| Method | For a new key | For a key already there |
| --- | --- | --- |
| `getOrDefault` | Returns the default d | Returns the stored value |
| `merge` | Stores v | Stores f(old, v) |
| `computeIfAbsent` | Stores and returns f(k) | Returns the stored value |

Each one on words, as a count and as a group by length:

```
hits.put(w, hits.getOrDefault(w, 0) + 1);
hits.merge(w, 1, Integer::sum);
byLength
    .computeIfAbsent(w.length(),
        k -> new ArrayList<>())
    .add(w);
```

The fixed part of `Visits.java` calls your `add` once for each visit, then prints the three maps:

```
record Visit(String name, int minutes) { }
static Map<String, Integer> count =
    new HashMap<>();
static Map<String, Integer> total =
    new HashMap<>();
static Map<String, List<Integer>> times =
    new HashMap<>();
// visits: ana 30, ben 15, ana 45,
//         cy 20, ben 25, ana 10
for (Visit v : visits) add(v);
```

## Recap

- Trace a lookup: the hash code picks the bucket, then `equals` finds the key in it, even among colliding keys.
- Say when a map rehashes: once its entries exceed capacity × load factor, which keeps buckets short and `get` and `put` near constant time.
- Expect no iteration order from `HashMap`: rehashing can reorder it.
- Count with `getOrDefault` or `merge`, and group with `computeIfAbsent`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The table of steps on the left. Does the new key's hash code pick the same bucket? Then, which `equals` does `Seat` use to compare it with the stored key?

The table on the left and the sentence under it. Which row of the table tells you how many entries fit before the map grows, and does reaching that number already trigger it?

The three TODO comments inside `add`, from `count` to `total` to `times`. For `count`, read the old number with a default of `0`, add one, and `put` the result back under the same name.

Another hint Hint 2 of 2 for Activity 4

The function you give `merge`, and the one you give `computeIfAbsent`. For `total`, combine the old and new minutes. For `times`, create a list only when the name is new, then add the current minutes to the list you get back.

Quick reference Close Cheat sheet HashMap facts and Map methods from this topic, with generic examples Command or syntaxWhat it doesExample `new HashMap<>()`Capacity 16, load factor 0.75; rehashes once entries exceed capacity × load factor`new HashMap<>()` `new HashMap<>(n)`Starts with at least n buckets; rehashes past capacity × 0.75`new HashMap<>(64)` `record Key(…) { }`A key whose `equals` and `hashCode` come from its components`record Room(String floor, int num) { }` `m.getOrDefault(k, d)`The value under k, or d`m.getOrDefault("x", 0)` `m.merge(k, v, f)`Stores v for a new key, or f(old, v)`m.merge("x", 1, Integer::sum)` `m.computeIfAbsent(k, f)`Stores f(k) for a new key; returns the stored value`g.computeIfAbsent(3, k -> new ArrayList<>())` OrderNone promised for `HashMap`; use `LinkedHashMap` or `TreeMap` when it matters`new LinkedHashMap<>()` OpenJDK 25 details: the bucket table is created on the first insertion (`put`, `merge`, `computeIfAbsent` and similar), and many collisions in a small table may make it resize earlier. Activity 4 prints maps in OpenJDK 25's order for these names, which Java does not promise.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25, and every program output on this page against a real JDK 25.0.5 run on the same day. The bucket table created on the first insertion, earlier resizing under heavy collisions, and the printed orders are OpenJDK 25 implementation details, not part of the Java SE specification.

- HashMap, Java SE 25 API
- Map, Java SE 25 API
- Dev.java, Collections Framework tutorial: choosing keys
- Dev.java, Collections Framework tutorial: working with keys and values
- Dev.java, Collections Framework tutorial: maps and lambdas
- OpenJDK 25u source: HashMap.java

## Static interaction alternatives

### predict

Question: a HashMap m gets m.put(new String("ana"), 1) and then m.put(new String("ana"), 2), two separate String objects with the same text; what does printing m.size() + " " + m.get("ana") show? Options: 1 2; 2 1; 2 2; 1 1. Answer: 1 2. The two keys are different objects but equals says they are equal and their hash codes match, so the second put finds the first key and replaces its value: one entry, mapped to 2. A HashMap compares keys with equals, not by identity, and put replaces the value of a key already there.

### mcq

Question: a HashMap booked is keyed by a class Seat with fields row and num that overrides hashCode (Objects.hash(row, num)) but not equals; after booked.put(new Seat("B", 4), "lena"), what does booked.get(new Seat("B", 4)) return? Options: lena; null; it throws an exception; the stored Seat key. Answer: null. The new Seat has the same hash code, so get looks in the right bucket, but Seat keeps Object's equals, which is true only for the same object, so no stored key matches. Lena would need equals to match the stored key; a lookup that finds no equal key returns null instead of throwing; and get returns a value, never the key.

### mcq

Question: a cache made with new HashMap<>(32), holding keys whose hash codes spread well, has just taken its 25th entry; about how many buckets does it have now? Options: 32; 48; 64; 128. Answer: 64. Capacity 32 times load factor 0.75 is 24, and 25 entries exceed that threshold, so the map has rehashed into about twice as many buckets. It does not wait for one entry per bucket, so it is no longer 32; a rehash about doubles the buckets rather than adding half again, so not 48; and only one rehash has happened, so not 128.

### explore

Practice editor for one method. Starter, Visits.java: static void add(Visit v) with three TODOs: count one more visit for v.name() using getOrDefault; add v.minutes() to v.name()'s total using merge; append v.minutes() to v.name()'s list using computeIfAbsent. Run replays the six visits (ana 30, ben 15, ana 45, cy 20, ben 25, ana 10) and prints count, total and times; the targets are count ana 3, ben 2, cy 1; total ana 85, ben 40, cy 20; times ana [30, 45, 10], ben [15, 25], cy [20].
