# Review scenarios: collections and streams

## Objectives

- Choose the stack, queue, set and map implementations whose ordering and cost guarantees fit a described feature
- Predict the grouped map and the Optional results of stream pipelines over rows already loaded from a database
- Diagnose a stream collection that fails on a repeated key, and write the merge function that produces the intended per-key result

## Teaching

A structure is right for a feature when its documented operations keep the feature's rule, and keep it cheap at the size the app runs at.

So start from each need, not from a class name: say which item must come out or print first, and which question the app asks most often. Then check each option against the API documentation you met in this course: which end each method works on, which order a map promises, and the cost of the check the app repeats.

The app loaded five rows into a list of `Ticket(customer, level, minutes)` records, in this order:

| Row | customer | level | minutes |
| --- | --- | --- | --- |
| 1 | Ana | low | 30 |
| 2 | Cy | low | 45 |
| 3 | Ben | high | 10 |
| 4 | Ana | high | 20 |
| 5 | Ben | low | 25 |

One detail is new. `groupingBy` also has a three-argument form. Its middle argument is a map factory that supplies the empty map the groups go into, usually written as a constructor reference such as `TreeMap::new`, like `ArrayList::new` in method references. The map you choose decides the key order; the downstream collector decides what each group holds.

The report runs this code:

```java
Map<String, List<String>> byLevel =
    rows.stream().collect(
        Collectors.groupingBy(
            Ticket::level,
            TreeMap::new,
            Collectors.mapping(
                Ticket::customer,
                Collectors.toList())));
System.out.println(byLevel);

Optional<Ticket> longestHigh = rows
    .stream()
    .filter(t -> t.level()
        .equals("high"))
    .max(Comparator.comparingInt(
        Ticket::minutes));
System.out.println(longestHigh
    .map(Ticket::customer)
    .orElse("none"));

System.out.println(rows.stream()
    .filter(t -> t.minutes() > 60)
    .findFirst()
    .map(Ticket::customer)
    .orElse("none"));
```

A teammate wants each customer's longest single ticket, in minutes, from the same five rows. Their code compiles, but the run stops.

`Collectors.toMap(key, value)` builds one entry per key and throws `IllegalStateException` when a key repeats; the message names the key and both values. A third argument, a merge function, settles a repeat: `toMap` passes it the value already stored and the new value, and keeps whatever it returns. Any method that takes two `Integer` values and returns one fits, as a lambda or a method reference.

## Recap

- Pick a structure from the rule a feature must keep: which item leaves next, which order prints, and which check runs most often.
- Read a `groupingBy` call: the map factory chooses the map and its key order, and the downstream collector decides what each group holds.
- Follow an `Optional` that can be empty: `map` and `orElse` handle the empty case without an exception.
- Fix a repeated-key failure in `toMap` with a merge function that keeps the one value each key needs.

The Quick reference keeps the structures and collector shapes handy.

## Cheat sheet

The three needs, one at a time. For each need, name what must come out or print first: the newest item, the oldest item, or the first name in order. For the waiting tickets, also ask what one id check costs on each structure an option uses for it.

The `groupingBy` call first, then the two `Optional` chains. Which argument sets the order of the keys, and does the list collector reorder the names it receives? For each later line, does the stream reach `orElse` holding a value or empty?

The exception in Output: the key and the two values it names. Which one of those two values should that customer keep? Write a merge function that returns it for any two values. For the print, which map from Activity 3 keeps its keys sorted?

Quick reference Close Cheat sheet Structures and collectors reviewed on this page, with examples from an unrelated order system Command or syntaxWhat it doesExample `deque.push(x)`, `pop()`Adds and removes at the head: last in, first out`pages.push(url)` `deque.offer(x)`, `poll()`Adds at the tail, removes at the head: first in, first out`jobs.offer(job)` `set.contains(x)`Membership test; on a `HashSet`, constant expected time`paid.contains(id)` `new TreeMap<>(map)`A copy whose keys stay sorted`var byCity = new TreeMap<>(totals);` `groupingBy(key, mapFactory, downstream)`Groups into the map the factory supplies`groupingBy(Order::city, TreeMap::new, toList())` `toMap(key, value, merge)`One entry per key; merge(stored, new) returns the value to keep`toMap(Order::city, Order::total, Integer::sum)` `opt.map(f).orElse(d)`Transforms a value if present, else gives d`found.map(Order::id).orElse("n/a")` The practice compiler on this page reads small programs with collections, records, lambdas and streams. Real `javac` checks much more.

## Sources

Checked against these live sources for Java SE 25 on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- ArrayDeque, Java SE 25 API
- Deque, Java SE 25 API
- Stack, Java SE 25 API
- HashSet, Java SE 25 API
- HashMap, Java SE 25 API
- TreeMap, Java SE 25 API
- Collectors, Java SE 25 API
- Stream, Java SE 25 API
- Optional, Java SE 25 API
- Integer, Java SE 25 API

## Static interaction alternatives

### predict

Question: a teammate collects ticket rows into a map with Collectors.toMap, using the customer as key and the minutes as value, and Ana has two tickets. What happens when it runs? Options: it keeps Ana's first value; it keeps Ana's last value; it adds Ana's two values; it throws an exception. Answer: it throws an exception, an IllegalStateException, because toMap with only a key and a value function has no rule for a repeated key. It keeps, replaces or adds only when it is given a merge function that says so.

### mcq

Question: which option fits all three needs (undo the newest edit first; serve waiting tickets in arrival order, with thousands waiting and a check many times a second whether an id is still waiting; print customers with ticket counts alphabetically)? Option A: Stack with push and pop; ArrayDeque with offer and poll plus a HashSet of waiting ids kept in step; a HashMap. Option B: ArrayDeque with push and pop; ArrayDeque with offer and poll, using its own contains for the id check; a TreeMap. Option C: ArrayDeque with push and pop; ArrayDeque with offer and poll plus a HashSet of waiting ids kept in step; a TreeMap. Option D: ArrayDeque with push and pop; ArrayDeque with push and pop plus a HashSet; a TreeMap. Answer: C. push and pop work at the same end, so the newest edit is undone first; offer adds at the tail and poll removes from the head, so the oldest ticket is served first; the HashSet answers the id check in constant expected time when ids are added and removed together with their tickets; a TreeMap keeps keys sorted. A fails because the API documentation recommends a Deque over the legacy Stack class and a HashMap promises no iteration order. B fails because ArrayDeque's contains runs in linear time: each check may scan the whole line, so its cost grows with the number of waiting tickets. D fails because push and pop serve the newest ticket first.

### mcq

Question: what do the three println calls print for the five rows (Ana low 30, Cy low 45, Ben high 10, Ana high 20, Ben low 25)? Output A: {low=[Ana, Cy, Ben], high=[Ben, Ana]}, Ana, none. Output B: {high=[Ben, Ana], low=[Ana, Cy, Ben]}, Ana, none. Output C: {high=[Ana, Ben], low=[Ana, Ben, Cy]}, Ana, none. Output D: {high=[Ben, Ana], low=[Ana, Cy, Ben]}, Ana, NoSuchElementException. Answer: B. TreeMap::new makes the groups a TreeMap, which sorts its keys, so high prints before low; mapping with toList keeps the rows' order inside each list. Ana's high ticket (20 minutes) beats Ben's (10), so max holds Ana. No ticket is over 60 minutes, so findFirst is empty, map stays empty and orElse prints none. A has the keys in row order; C sorts the names, which toList does not do; D expects an exception, but nothing calls get.

### terminal

Practice editor. Starter, Longest.java: a record Ticket(customer, level, minutes) and five rows (Ana low 30, Cy low 45, Ben high 10, Ana high 20, Ben low 25). longest is built with Collectors.toMap(Ticket::customer, Ticket::minutes) and printed with System.out.println(longest). Run as given, it stops with java.lang.IllegalStateException: Duplicate key Ana (attempted merging values 30 and 20). A TODO above Ticket::minutes asks to keep each customer's longest ticket, and a TODO above the println asks to print the customers in name order. Worked result: add a merge function that returns the larger of the stored and the new value, and print new TreeMap<>(longest), so it prints {Ana=30, Ben=25, Cy=45}.
