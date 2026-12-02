# Streams over data loaded from the database

## Objectives

- Load rows from a JDBC ResultSet into a list of records, then process that list with a stream pipeline of filter, map, sorted and a collecting step
- Distinguish lazy intermediate operations from terminal operations, and predict the error when a stream is reused after its terminal operation
- Decide whether a given filter or aggregation belongs in the SQL query (WHERE, GROUP BY, HAVING) or in the stream, using the rule: reduce rows in SQL when the program needs only the reduced result; process in the stream when the rows are already loaded for another use or the logic exists only in Java

## Teaching

Copying rows into records keeps JDBC in one loop; the rest works with plain objects.

Loading `SELECT id, team, priority FROM tickets`, where `rs` is the `ResultSet` it returned:

```
record Ticket(String id, String team,
              int priority) {}

List<Ticket> rows = new ArrayList<>();
while (rs.next()) {
    rows.add(new Ticket(
        rs.getString("id"),
        rs.getString("team"),
        rs.getInt("priority")));
}
```

This is the `while (rs.next())` loop from SQL and JDBC Foundations; `getString` and `getInt` read a column by name. The editor has no database; its starter uses `List.of`.

| Step | Kind | What it does |
| --- | --- | --- |
| `filter(t -> …)` | Intermediate | Keeps the elements the test accepts |
| `sorted((a, b) -> …)` | Intermediate | Orders elements; negative means `a` first |
| `map(t -> …)` | Intermediate | Turns each element into another value |
| `toList()` | Terminal | Runs the pipeline and returns a list |

Intermediate steps are lazy: they only describe the work. Nothing is read until a terminal step runs the pipeline.

Over the same rows:

```
List<String> teams = rows.stream()
    .filter(t -> t.priority() > 1)
    .sorted((a, b) ->
        a.id().compareTo(b.id()))
    .map(t -> t.team())
    .toList();
```

Every row you load crosses the network and takes memory, so where a filter runs matters as much as how it is written.

Reduce rows in SQL when the program needs only the reduced result. Use the stream when the rows are already loaded for another use, or when the rule exists only in Java, such as a method SQL cannot call.

| Clause | What it reduces |
| --- | --- |
| `WHERE` | Single rows, before any grouping |
| `GROUP BY` | Rows into one row per group, with aggregates such as `COUNT(*)` or `AVG(priority)` |
| `HAVING` | The groups that `GROUP BY` formed |

Reusing a stream is an easy slip when one screen needs two results, and the compiler does not catch it: it fails only when the code runs.

A stream object takes one operation. Each `map`, `filter` or terminal call, such as `toList()` or `count()`, gives a new stream or a result, and the old stream cannot be used again. A second call on it may throw an exception, and the JDK does:

```
Exception in thread "main"
java.lang.IllegalStateException:
stream has already been operated
upon or closed
```

The list the stream came from is not used up; only the stream is.

## Recap

- Copy each `ResultSet` row into a record, then process the list with `filter`, `sorted`, `map` and `toList`.
- Tell intermediate steps, which only describe work, from the terminal step that runs the pipeline.
- Expect `IllegalStateException` when a stream is used again after its terminal step.
- Reduce rows in SQL when only the reduced result is needed; stream rows already loaded, or rules that exist only in Java.

The Quick reference keeps this syntax handy.

## Cheat sheet

The steps table and the `teams` example in the reading. Keep each step and change only its lambda. A `String` compares with `equals`. The comparator gets two tickets and should come out negative when the first one's priority is smaller.

The rule above the table in the reading. For each request, ask whether the rows are loaded anyway for something else. If not, ask whether one of the clauses in the table could return just what it needs.

The two TODO lines both need the urgent tickets, but `urgent` can run only one terminal operation. Let one terminal operation give you a result you can use twice, such as a list of the urgent tickets, then print from that.

Quick reference Close Cheat sheet Loading and stream syntax from this topic, with generic examples Command or syntaxWhat it doesExample `rs.next()`Moves the `ResultSet` to its following row`while (rs.next()) { … }` `rs.getString("col")`, `getInt`Reads a column of the current row by name`rs.getInt("qty")` `list.stream()`Starts a new stream over a list`items.stream()` `filter(test)`Keeps elements the test accepts`filter(x -> x.status().equals("open"))` `sorted(comparator)`Orders elements; negative means `a` first`sorted((a, b) -> a.qty() - b.qty())` `map(function)`Turns each element into another value`map(x -> x.name())` `toList()`Terminal: runs the pipeline, returns a list`names = s.toList();` `IllegalStateException`Thrown when a stream object is used a second time: each `map`, `filter` or terminal call gives a new stream or a result, and the old one cannot be used again`stream has already been operated upon or closed` The practice compiler on this page reads small programs with collections, records, lambdas and streams. It has no database; real JDBC code needs a driver and a connection.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- ResultSet (next, getString, getInt), Java SE 25 API
- Stream (filter, sorted, map, toList, count), Java SE 25 API
- java.util.stream package: stream operations and pipelines, Java SE 25 API
- PostgreSQL 18: Table Expressions (WHERE, GROUP BY, HAVING)

## Static interaction alternatives

### predict

Question: rows holds three loaded tickets, one with priority 1, and only this statement runs: Stream<Ticket> s = rows.stream().filter(t -> { System.out.println("check"); return t.priority() == 1; }); How many check lines print? Options: three, one per ticket; none; one, for the ticket that matches. Answer: none. filter is an intermediate operation, so it only adds a step; with no terminal operation, no ticket is read. When a terminal operation does run it, all three tickets print check, because the lambda prints before it decides.

### terminal

Practice editor. Starter, Triage.java: a nested record Ticket(String id, String team, int priority) and, in main, rows = List.of five tickets: T7 billing 3, T5 login 1, T8 billing 1, T4 billing 2, T9 login 2. Then List<String> queue = rows.stream() with three placeholder steps, each under a TODO: .filter(t -> true) (keep only billing tickets), .sorted((a, b) -> 0) (order by priority, 1 first), .map(t -> "?") (turn each ticket into its id), then .toList(), and queue is printed. The starter prints five question marks. Worked result: a filter on team equals billing, a comparator on priority and a map to the id, which prints [T8, T4, T7].

### mcq

Question: three requests reach the ticket service; which one should the Java stream handle, not the SQL query? Options: a nightly export that needs only the priority-1 tickets, with nothing else reading the rows; the queue page, which loaded every ticket for its table, with a badge that counts the urgent ones; a team chart that needs only the average priority of each team. Answer: the queue page badge. Its rows are already loaded for the table, so counting them in a stream avoids a second query. The export needs only some rows, so WHERE belongs in its query; the chart needs only one number per team, so GROUP BY with AVG belongs in its query.

### terminal

Practice editor. Starter, Badge.java: the same Ticket record and five rows as Triage.java, then Stream<Ticket> urgent = rows.stream().filter(t -> t.priority() == 1); followed by two TODOs with an empty line under each: print the urgent tickets' ids, then print how many are urgent. The starter prints nothing. Using urgent for both lines stops with IllegalStateException, because a stream runs only one terminal operation. Worked result: keep the urgent tickets in a list with one terminal operation, then print that list's ids and its size, which prints [T5, T8] and 2.
