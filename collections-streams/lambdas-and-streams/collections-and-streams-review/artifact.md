# Review: collections and streams

## Objectives

- Retrieve, without notes, the collection, operation cost and equality rule that fit a described scenario
- Rewrite a loop that filters and groups data as a stream pipeline, and a pipeline as a loop
- Diagnose a collection or stream bug from its symptom: a missing hashCode, a ConcurrentModificationException, a reused stream or an unchecked Optional.get

## Teaching

Teams move code between loops and pipelines all the time, and doing it stage by stage keeps the result the same.

| In the loop | In the pipeline |
| --- | --- |
| `for (x : list)` | `list.stream()` |
| An `if` that keeps some items | `.filter(test)` |
| A value worked out from each item | `.map(f)` |
| `merge(key, 1L, Long::sum)` | `.collect(groupingBy(key, counting()))`, with both from `Collectors` |

Going the other way is just as common: a loop is easier to step through in a debugger, or needs an early exit.

Read the pipeline left to right and give each stage a place: create the result list before the loop; inside the loop, test like `filter`, work out the value like `map`, and `add` it; after the loop, sort like `sorted()`, with `Collections.sort(list)` or `list.sort(null)`.

A bug report gives you a symptom, not a cause, so recognising the four classic collection and stream bugs saves real debugging time.

| Symptom | Cause and repair |
| --- | --- |
| `ConcurrentModificationException` in a for-each | The loop changed its own collection: use `removeIf` or the iterator's `remove` |
| `IllegalStateException` on a stream's second terminal call | A stream works once: keep its result, or make a new stream |
| `NoSuchElementException: No value present` | `get()` on an empty `Optional`: use `orElse` or `ifPresent` |

Knowing the repair is only half the job; applying it without breaking the rest is the other half.

`Report.java` stops twice. Read each exception in Output, find its row in the table in Activity 4, and change only the line it names.

## Recap

- Pick a collection by what must stay true: unique, ordered, sorted, or found by key.
- Move between a loop and a pipeline stage by stage, in both directions, with the same result.
- Name a bug from its symptom: a missing `hashCode`, a change during iteration, a reused stream or an unchecked `get()`, and apply its repair.

The Quick reference keeps the stages and repairs handy.

## Cheat sheet

Each line of the loop, matched to a row of the table on the left. Which part of the loop decides which accounts count, and which part names the key the count goes under?

The three stages in the comment, and the order in the reading on the left. Which stages happen inside the loop for each account, and which one waits until the loop has finished?

The symptom: nothing throws, but the set disagrees with `equals`. A `HashSet` asks each element two questions before it compares with `equals`. What is the first one?

The first exception in Output, then the second once the first is fixed. For the count, what already holds the long names after `toList()`? For the empty result, which `Optional` method takes a default?

Quick reference Close Cheat sheet Collection and stream syntax reviewed on this page, with generic examples Command or syntaxWhat it doesExample `list.stream().filter(p)`Keeps the items that pass a test`.filter(o -> o.paid())` `.map(f)`Turns each item into a value`.map(Order::id)` `Collectors.groupingBy(k, Collectors.counting())`Counts items per key, as a map`groupingBy(Order::city, counting())` `Collections.sort(list)`Sorts a list in natural order`Collections.sort(ids)` `opt.orElse(d)`The value, or d when empty`found.orElse("n/a")` `list.removeIf(p)`Removes matching items safely`ids.removeIf(i -> i < 0)` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources for Java SE 25, and every program output on this page against a real JDK 25.0.5 run.

- Dev.java, Collections Framework tutorial: introduction
- HashSet, Java SE 25 API
- ArrayList, Java SE 25 API
- Object (equals and hashCode), Java SE 25 API
- ConcurrentModificationException, Java SE 25 API
- java.util.stream package, Java SE 25 API
- Optional, Java SE 25 API

## Static interaction alternatives

### predict

Question: a program keeps club members unique and checks membership often; order does not matter. Which collection fits? Options: ArrayList; HashSet; ArrayDeque; TreeMap. Answer: HashSet, which keeps each member once and checks membership in expected constant time. A list keeps duplicates and scans; an ArrayDeque works at its ends; a TreeMap stores values under sorted keys, which this need does not ask for.

### terminal

Practice editor. Starter, Teams.java: a record Account(name, team, active), five accounts (Rae web active, Ali data inactive, Bo web active, Cy data active, Di ops inactive), and a loop that counts active accounts per team into totals with merge. A TODO asks for the same counts as one stream pipeline in streamTotals, which starts as Map.of(); the program prints streamTotals.equals(totals), false at first. Worked result: accounts.stream().filter(Account::active).collect(Collectors.groupingBy(Account::team, Collectors.counting())), which equals {web=2, data=1}, so it prints true.

### terminal

Practice editor. Starter, Idle.java: the same five accounts, a comment showing the pipeline accounts.stream().filter(a -> !a.active()).map(Account::name).sorted().toList(), and an empty loopNames list under a TODO asking to fill it with the same names using a for-each loop and no stream; it prints []. Worked result: for (Account a : accounts) if (!a.active()) loopNames.add(a.name()); then Collections.sort(loopNames) (or loopNames.sort(null)), which prints [Ali, Di].

### mcq

Question: two equal Member objects are both kept in a HashSet, and contains with a third equal member is false; what is the cause? Options: Member overrides equals but not hashCode; the set was changed while a loop read it; a stream was used twice; an Optional was read with get() while empty. Answer: equals without hashCode, so equal members land in different buckets. Repair: override hashCode from the same fields. Changing a set during a loop throws ConcurrentModificationException, a reused stream throws IllegalStateException, and get() on an empty Optional throws NoSuchElementException.

### terminal

Practice editor. Starter, Report.java: longNames is a stream of names longer than 2 characters; kept = longNames.toList() prints [Rae, Ali, Cyan]; then longNames.count() reuses the stream and throws IllegalStateException; then firstZ, the first name starting with Z, is printed with get(), which throws NoSuchElementException because no name matches. TODOs ask to count without reusing the stream and to print none when nothing matches. Worked result: long count = kept.size(); (or a new names.stream() pipeline) and System.out.println(firstZ.orElse("none")); which print [Rae, Ali, Cyan], 3 and none.
