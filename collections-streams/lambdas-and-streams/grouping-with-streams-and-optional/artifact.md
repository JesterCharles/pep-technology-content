# Grouping with streams and Optional

## Objectives

- Group and count with groupingBy, counting and mapping, and predict the map's shape
- Read an Optional with orElse, orElseThrow, map or ifPresent, not an unchecked get
- Use groupingBy, or toMap with a merge function, when keys can repeat

## Teaching

A count or list per key is the core of most reports.

`groupingBy(f)` keys each element by `f`; a downstream collector shapes each group:

| Call | Each group becomes |
| --- | --- |
| `groupingBy(f)` | A list of its elements |
| `groupingBy(f, counting())` | Its size |
| `groupingBy(f, mapping(g, toList()))` | A list of `g` of each element |

```
var idsByCity = orders.stream()
    .collect(Collectors.groupingBy(
        Order::city,
        Collectors.mapping(Order::id,
            Collectors.toList())));
```

The map promises no order; `new TreeMap<>(map)` is a copy sorted by key.

Code that assumes a result exists works until the first empty filter.

`max`, `min` and `findFirst` return an `Optional`: one value, or empty.

| Call | What it gives |
| --- | --- |
| `opt.get()` | The value; if empty, throws `NoSuchElementException` |
| `opt.orElse(x)` | The value, or `x` when empty |
| `opt.orElseThrow()` | Same as `get()`; the name warns it can throw |
| `opt.map(f)` | An `Optional` of `f(value)` |
| `opt.ifPresent(a)` | Runs `a` if there is a value |

`get()` is safe only after an `isPresent()` check.

Real data repeats keys, so a stream-built map needs a rule for them.

`toMap(keyFn, valueFn)` expects each key once, as the starter shows. A third argument, a merge function, gets the stored and the new value and returns the one to keep.

| Merge function | Keeps |
| --- | --- |
| `(a, b) -> a` | The first value |
| `(a, b) -> b` | The last value |
| `Math::max` | The larger value |

```
var biggest = orders.stream().collect(
    Collectors.toMap(Order::city,
        Order::items, Math::max));
```

## Recap

- Group with `groupingBy`, shaped by `counting()` or `mapping`.
- Read an `Optional` without an unchecked `get()`.
- Give `toMap` a merge function when keys can repeat.

## Cheat sheet

The table on the left, and the `idsByCity` example under it. Both maps group by the same key, the team, so the first argument is the same in both. Only the downstream collector differs: one counts, one turns each ticket into its id first.

The print line, where `longest` is read. For `db`, `longest` is empty. Find the row in the table that gives the value when there is one and a value you choose when there is not.

The merge function table on the left, and the print line from `Teams.java`. None of the table's rules keeps a total. A merge function gets the hours stored so far and the new ticket's hours: what should it return so nothing is lost?

Quick reference Close Cheat sheet Grouping collectors and Optional calls from this topic, with generic examples Command or syntaxWhat it doesExample `groupingBy(f)`A map from each key to a list of its elements`groupingBy(Order::city)` `groupingBy(f, down)`Each group shaped by a downstream collector`groupingBy(Order::city, counting())` `mapping(g, toList())`Downstream: a list of `g` of each element`mapping(Order::id, toList())` `toMap(k, v, merge)`One value per key; `merge` combines repeats`toMap(Order::city, Order::items, Math::max)` `new TreeMap<>(map)`A copy sorted by key`new TreeMap<>(idsByCity)` `opt.orElse(x)`The value, or `x` when empty`opt.orElse("n/a")` `opt.orElseThrow()`The value; throws when empty`opt.orElseThrow()` `opt.map(f)`Applies `f` to the value inside, if any`opt.map(String::length)` `opt.ifPresent(a)`Runs `a` only when there is a value`opt.ifPresent(System.out::println)` The practice compiler on this page reads small programs with collections, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-11-04, for Java SE 25, and every program output and exception on this page against a real JDK 25.0.5 run on 2026-12-02.

- Collectors (groupingBy, counting, mapping, toMap), Java SE 25 API
- Optional, Java SE 25 API
- Stream (max, findFirst), Java SE 25 API

## Static interaction alternatives

### predict

Question: tickets are collected with groupingBy(Ticket::team), and two of them have the team web; what does the map hold for web? Options: only the second web ticket; a list holding both web tickets; the number 2; nothing, it throws because web repeats. Answer: a list holding both web tickets. With no second argument, groupingBy collects each group into a list, in stream order. It adds to a key's group rather than replacing it, a count needs a downstream collector such as counting(), and repeated keys are how groups form, so nothing throws.

### terminal

Practice editor. Starter, Teams.java: a Ticket record with an id and a team, and five tickets: T1 web, T2 api, T3 web, T4 db, T5 web. Under two TODOs, var countByTeam = Map.of(); (count the tickets in each team) and var idsByTeam = Map.of(); (list the ticket ids in each team). Both maps print through new TreeMap<>(...), sorted by team. Worked result: group the tickets by Ticket::team, with counting() as the downstream collector for countByTeam and mapping(Ticket::id, toList()) for idsByTeam, which prints {api=1, db=1, web=3} and {api=[T2], db=[T4], web=[T1, T3, T5]}.

### terminal

Practice editor. Starter, Waits.java: waits maps each team to the hours its open tickets have waited: api 9 and 4, web 5 and 2, db none. A loop over teams, the list api, web and db, finds each team's longest wait as an Optional<Integer> with stream().max(Integer::compare), then prints team + " " + longest.get(). It prints api 9 and web 5, then stops with NoSuchElementException, because db has no tickets and its Optional is empty. A TODO above the print asks for 0 when a team has no tickets. Worked result: print longest.orElse(0) in place of longest.get(), which prints api 9, web 5, then db 0.

### terminal

Practice editor. Starter, Hours.java: a Ticket record with a team and hours, and five tickets: web 5, api 9, web 2, api 4, db 3. hoursByTeam is built with Collectors.toMap(Ticket::team, Ticket::hours), which stops with IllegalStateException at the second web ticket, because toMap has no merge function. One TODO asks to total the hours per team instead of failing on a repeat, another to print the totals sorted by team. Worked result: give toMap a third argument, a merge function that adds the stored and the new hours, and print new TreeMap<>(hoursByTeam), which prints {api=13, db=3, web=7}.
