# How HashMap works

## Objectives

- Trace how a HashMap uses a key's hashCode to choose a bucket and equals to find the matching entry in it
- Explain how capacity, load factor and resizing keep get and put close to constant time, and why HashMap promises no iteration order
- Use getOrDefault, merge and computeIfAbsent to count and group values in a map

## Teaching

Every lookup you write follows the same path, so knowing it tells you why a key is found or missed. A `HashMap` keeps an array of buckets:

| Step | What happens |
| --- | --- |
| 1. Pick a bucket | The key's `hashCode()` chooses one bucket |
| 2. Compare | Inside that bucket, `equals` compares the key with each stored key |
| 3a. A match | `put` replaces that entry's value; `get` returns it |
| 3b. No match | `put` adds a new entry to the bucket; `get` returns `null` |

Two different keys can share a bucket, a collision; `equals` keeps them apart. The exact bucket formula is an OpenJDK implementation detail.

So a key works only if equal keys have equal hash codes. A `record` gets `equals` and `hashCode` from its components, so two `new` records with the same values are the same key:

```
record Room(String floor, int num) { }

Map<Room, String> held = new HashMap<>();
held.put(new Room("2", 7), "ivo");
held.get(new Room("2", 7));  // "ivo"
```

Buckets stay short only because the map grows as you add entries, and that growth is also why its printed order can change.

| Term | Meaning | Default |
| --- | --- | --- |
| Capacity | The number of buckets | 16 |
| Load factor | How full the map may get before it grows | 0.75 |
| Threshold | Capacity × load factor | 12 entries |

When the number of entries exceeds the threshold, the map rehashes into about twice as many buckets. `new HashMap<>(n)` starts with at least n buckets (OpenJDK rounds up to a power of two, so 32 stays 32); the threshold is still capacity × 0.75.

Short buckets mean `get` and `put` compare only a few keys, so they stay close to constant time when the hash codes spread well. Rehashing moves entries to new buckets, so the order you see when you print or loop can change: `HashMap` makes no promise about order.

Two OpenJDK 25 details: the bucket table is created on the first `put`, and when many keys collide in a small table, OpenJDK may resize earlier. The rule above holds for keys whose hash codes spread well.

Counting, summing and grouping by key are among the most common map jobs, and three `Map` methods do each in one line, with no `null` check for a new key.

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

- Trace a lookup: the hash code picks the bucket, then `equals` finds the key inside it; colliding keys share a bucket and stay separate.
- Say when a map rehashes: once its entries exceed capacity × load factor, 12 for a default map, which keeps buckets short and `get` and `put` near constant time.
- Expect no iteration order from `HashMap`: rehashing can reorder it.
- Count with `getOrDefault` or `merge`, and group with `computeIfAbsent`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The `Room` example on the left. Follow the table's steps: does the new key's hash code pick the same bucket, and does `equals` match the stored key?

The Threshold row of the table on the left. Work out 32 × 0.75, then remember the count must go past it.

The three TODO comments inside `add`, from `count` to `total` to `times`. For `count`, read the old number with a default of `0`, add one, and `put` the result back under the same name.

Another hint Hint 2 of 2 for Activity 4

The function you give `merge`, and the one you give `computeIfAbsent`. For `total`, combine the old and new minutes. For `times`, create a list only when the name is new, then add the current minutes to the list you get back.

Quick reference Close Cheat sheet HashMap facts and Map methods from this topic, with generic examples Command or syntaxWhat it doesExample `new HashMap<>()`Capacity 16, load factor 0.75: rehashes past 12 well-spread entries`new HashMap<>()` `new HashMap<>(n)`Starts with at least n buckets; rehashes past capacity × 0.75`new HashMap<>(64)` `record Key(…) { }`A key whose `equals` and `hashCode` come from its components`record Room(String floor, int num) { }` `m.getOrDefault(k, d)`The value under k, or d`m.getOrDefault("x", 0)` `m.merge(k, v, f)`Stores v for a new key, or f(old, v)`m.merge("x", 1, Integer::sum)` `m.computeIfAbsent(k, f)`Stores f(k) for a new key; returns the stored value`g.computeIfAbsent(3, k -> new ArrayList<>())` OrderNone promised for `HashMap`; use `LinkedHashMap` or `TreeMap` when it matters`new LinkedHashMap<>()` The Activity 4 editor runs only the method `add` on six visits: `put`, `getOrDefault`, `merge`, `computeIfAbsent` and `get(…).add`. Its printed map order is what OpenJDK 25 produces for these names, which Java does not promise.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25, and every program output on this page against a real JDK 25.0.5 run on the same day. The bucket table created on the first `put`, earlier resizing under heavy collisions, and the printed orders are OpenJDK 25 implementation details, not part of the Java SE specification.

- HashMap, Java SE 25 API
- Map, Java SE 25 API
- Dev.java, Collections Framework tutorial: choosing keys
- Dev.java, Collections Framework tutorial: working with keys and values
- Dev.java, Collections Framework tutorial: maps and lambdas
- OpenJDK 25u source: HashMap.java

## Static interaction alternatives

### predict

Question: the strings Aa and BB are different but both have the hash code 2112; a HashMap gets put("Aa", 1) and put("BB", 2); what does printing m.size() + " " + m.get("Aa") show? Options: 1 2; 2 1; 2 2; an exception for the collision. Answer: 2 1. Both keys share a bucket, equals keeps them apart, so the map holds two entries and Aa still maps to 1.

### mcq

Question: a HashMap booked is keyed by a record Seat(String row, int num); after booked.put(new Seat("B", 4), "lena"), what does booked.get(new Seat("B", 4)) return? Options: lena; null; it throws an exception; Seat[row=B, num=4]. Answer: lena. A record's equals and hashCode come from its components, so the new Seat has the same hash code, reaches the same bucket, and equals matches the stored key. null is what a class without its own equals and hashCode would give, because two separate objects would not be equal; a missing key never throws; and get returns the value, not the key.

### mcq

Question: a cache is made with new HashMap<>(32) and filled with keys whose hash codes spread well; adding which entry first makes it rehash? Options: the 24th; the 25th; the 32nd; the 33rd. Answer: the 25th. Capacity 32 times load factor 0.75 is 24, and the map rehashes when its entries exceed that threshold. At 24 entries it is exactly at the threshold, not past it; the load factor makes it grow well before one entry per bucket, so neither the 32nd nor the 33rd.

### explore

Practice editor for one method. Starter, Visits.java: static void add(Visit v) with three TODOs: count one more visit for v.name() using getOrDefault; add v.minutes() to v.name()'s total using merge; append v.minutes() to v.name()'s list using computeIfAbsent. Run replays the six visits (ana 30, ben 15, ana 45, cy 20, ben 25, ana 10) and prints count, total and times; the targets are count ana 3, ben 2, cy 1; total ana 85, ben 40, cy 20; times ana [30, 45, 10], ben [15, 25], cy [20].
