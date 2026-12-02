# Review: collections and streams

## Objectives

- Retrieve, without notes, the collection, operation cost and equality rule that fit a described scenario
- Rewrite a loop that filters, transforms and groups data as an equivalent stream pipeline, and rewrite a stream pipeline as a loop
- Diagnose a collection or stream bug from its symptom: a missing hashCode, a ConcurrentModificationException, a reused stream or an unchecked Optional.get

## Teaching

Translate one stage at a time, and the result stays the same.

| In the loop | In the pipeline |
| --- | --- |
| `for (Account a : accounts)` | `accounts.stream()` |
| An `if` that keeps some items | `.filter(test)` |
| A value worked out from each item | `.map(f)` |
| `merge(key, 1L, Long::sum)` | `.collect(Collectors.groupingBy(key, Collectors.counting()))` |

A loop is easier to step through in a debugger. Read the pipeline left to right and give each stage a place: create the result list before the loop; inside the loop, test like `filter`, work out the value like `map`, and `add` it; after the loop, sort like `sorted()`, with `Collections.sort(list)` or `list.sort(null)`.

A bug report gives a symptom, not a cause. These three bugs usually show up as an exception; others fail silently.

| Symptom | Cause and repair |
| --- | --- |
| `ConcurrentModificationException` in a for-each | The loop changed its collection: use `removeIf` or the iterator's `remove` |
| `IllegalStateException` when a used stream is used again | A stream works once: keep its result, or make a new stream |
| `NoSuchElementException: No value present` | `get()` on an empty `Optional`: use `orElse` or `ifPresent` |

A reviewer asks for the collection, the cost of the operation your code repeats, and any order the output needs.

`Report.java` stops twice. Read each exception in Output, find its repair below, and change only the line it names.

| Symptom | Repair |
| --- | --- |
| `IllegalStateException` when a used stream is used again | Keep the stream's result, or make a new stream |
| `NoSuchElementException` from `get()` on an empty `Optional` | Give a default with `orElse` |

## Recap

- Pick a collection by what must stay true, and name its cost.
- Move between a loop and a pipeline, stage by stage.
- Name a bug from its symptom and apply its repair.

## Cheat sheet

Each line of the loop, matched to a row of the table in the reading. Which part of the loop decides which accounts count, and which part names the key the count goes under?

The three stages in the comment, and the order in the reading. Which stages happen inside the loop for each account, and which one waits until the loop has finished?

The symptom: nothing throws, but the set disagrees with `equals`. A `HashSet` asks each element two questions before it compares with `equals`. What is the first one?

The two needs: an update for every order, and alphabetical output. Which collection keeps its keys sorted, and what does each update cost in it?

The first exception in Output, then the second once the first is fixed. For the count, what already holds the long names after `toList()`? For the empty result, which `Optional` method takes a default?

Quick reference Close Cheat sheet Collection and stream syntax reviewed on this page, with generic examples Command or syntaxWhat it doesExample `list.stream().filter(p)`Keeps the items that pass a test`.filter(o -> o.paid())` `.map(f)`Turns each item into a value`.map(Order::id)` `Collectors.groupingBy(k, Collectors.counting())`Counts items per key, as a map`Collectors.groupingBy(Order::city, Collectors.counting())` `Collections.sort(list)`Sorts a list in natural order`Collections.sort(ids)` `opt.orElse(d)`The value, or d when empty`found.orElse("n/a")` `list.stream()` againA stream works once; a used one throws `IllegalStateException`, so keep its result or make a new one`long n = ids.stream().count();` `list.removeIf(p)`Removes matching items safely`ids.removeIf(i -> i < 0)` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources for Java SE 25 on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- Dev.java, Collections Framework tutorial: introduction
- HashSet, Java SE 25 API
- ArrayList, Java SE 25 API
- HashMap, Java SE 25 API
- TreeMap, Java SE 25 API
- Object (equals and hashCode), Java SE 25 API
- ConcurrentModificationException, Java SE 25 API
- java.util.stream package, Java SE 25 API
- Optional, Java SE 25 API

## Static interaction alternatives

### predict

Question: a program keeps club members unique and checks membership often; order does not matter. Which collection fits? Options: ArrayList; HashSet; ArrayDeque; TreeMap. Answer: HashSet, which keeps each member once and checks membership in expected constant time. A list keeps duplicates and scans; an ArrayDeque works at its ends; a TreeMap stores values under sorted keys, which this need does not ask for.

### terminal

Practice editor. Starter, Teams.java: a record Account(name, team, active), five accounts (Rae web active, Di ops inactive, Ali data inactive, Bo web active, Cy data active), and a loop that counts active accounts per team into totals with merge. A TODO asks for the same counts as one stream pipeline in streamTotals, which starts as Map.of(); the program prints streamTotals.equals(totals), false at first. Worked result: accounts.stream().filter(Account::active).collect(Collectors.groupingBy(Account::team, Collectors.counting())), which equals {web=2, data=1}, so it prints true.

### terminal

Practice editor. Starter, Idle.java: the same five accounts (the inactive ones are Di, then Ali), a comment showing the pipeline accounts.stream().filter(a -> !a.active()).map(Account::name).sorted().toList(), and an empty loopNames list under a TODO asking to fill it with the same names using a for-each loop and no stream; it prints []. Worked result: for (Account a : accounts) if (!a.active()) loopNames.add(a.name()); then Collections.sort(loopNames) (or loopNames.sort(null)), which prints [Ali, Di]; without the sort the loop prints [Di, Ali].

### mcq

Question: two equal Member objects are both kept in a HashSet, and contains with a third equal member is false; what is the cause? Options: Member overrides equals but not hashCode; the set was created with too small an initial capacity; the set was changed while a loop read it; a stream was used twice; an Optional was read with get() while empty. Answer: equals without hashCode, so equal members usually land in different buckets. Repair: override hashCode from the same fields. A HashSet grows as it fills, so capacity never changes which elements are equal; changing a set during a loop throws ConcurrentModificationException, a reused stream throws IllegalStateException, and get() on an empty Optional throws NoSuchElementException.

### mcq

Question: orders arrive all day; a report keeps a count for each city and prints the cities in alphabetical order; which collection and cost fit? Options: a HashMap from city to count, each update expected O(1), cities sorted; a TreeMap from city to count, each update O(log n), cities sorted; an ArrayList of city counts, finding a city O(1); a HashSet of cities, each update expected O(1), keeping each count. Answer: the TreeMap, which keeps its keys sorted and costs O(log n) per get or put. A HashMap makes no promise about key order, finding a city in an ArrayList is an O(n) scan, and a set holds no counts.

### terminal

Practice editor. Starter, Report.java: longNames is a stream of names longer than 2 characters; kept = longNames.toList() prints [Rae, Ali, Cyan]; then longNames.count() reuses the stream and throws IllegalStateException; then firstZ, the first name starting with Z, is printed with get(), which throws NoSuchElementException because no name matches. TODOs ask to count without reusing the stream and to print none when nothing matches. Worked result: long count = kept.size(); (or a new names.stream() pipeline) and System.out.println(firstZ.orElse("none")); which print [Rae, Ali, Cyan], 3 and none.
