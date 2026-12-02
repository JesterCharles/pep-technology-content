# Sorting with Comparator

## Objectives

- Sort a list by one or more keys with List.sort and Comparator.comparing, thenComparing and reversed
- Tell a class's natural ordering (Comparable.compareTo) from a supplied Comparator, and place null values with Comparator.nullsFirst or nullsLast

## Teaching

Every sort keeps asking "which of these two comes first?" You need to know who answers.

`list.sort(null)` and `Collections.sort(list)` use natural ordering: the element class's own `compareTo`, from `Comparable`. `list.sort(cmp)` uses the `Comparator` you pass, without changing the class.

Numbers order by value and `String` by character code, so `"Zed"` comes before `"amy"`. It fails in two ways: elements without `Comparable` make the sort throw `ClassCastException`, and a `null` element makes it throw `NullPointerException`.

| Method | Orders |
| --- | --- |
| `naturalOrder` | By natural ordering |
| `reverseOrder` | Natural ordering, backwards |
| `nullsFirst` | `null` first, then by the comparator you pass |
| `nullsLast` | `null` last, then by the comparator you pass |

Here a `Movie` record has a `title`, a `year` and a `director` that may be `null`:

```
movies.sort(Comparator.comparing(
    Movie::director,
    Comparator.nullsLast(
        Comparator.naturalOrder())));
// Moss (Bell), Kite (Ito), Tide (null)
```

Most sorts are "by this field": `Comparator.comparing` builds the comparator from a key, here on the `Movie` record.

| Method | Orders the movies |
| --- | --- |
| `comparing` | By one key, lowest first: `comparing(Movie::year)` is oldest first |
| `reversed` | Everything built so far, flipped |
| `thenComparing` | Breaks ties with the next key |

`Movie::year` is short for the lambda `m -> m.year()`. Two whole sorts:

```
// newest first
movies.sort(Comparator
    .comparing(Movie::year)
    .reversed());
// oldest first; same year: title A to Z
movies.sort(Comparator
    .comparing(Movie::year)
    .thenComparing(Movie::title));
```

Where `reversed()` sits matters: before `thenComparing` it flips only the first key; at the end it flips the tie-breaker too. To flip only the tie-breaker, pass a reversed comparator: `.thenComparing(Comparator.comparing(Movie::title).reversed())`. `List.sort` is stable: elements that compare as equal keep their previous order, and `reversed()` flips the comparator, not the list, so ties still keep it.

Ranking with ties is where sort bugs show up, so here you combine a direction and a tie-breaker. The list holds `record Seller(String name, int sales)`, and your statement runs on both lists:

| List | Before | Target |
| --- | --- | --- |
| List 1 | kai 80, rio 95, eve 80, max 70 | rio 95, eve 80, kai 80, max 70 |
| List 2 | zed 90, ida 60, jon 90, max 60 | jon 90, zed 90, ida 60, max 60 |

Keys may be method references or typed lambdas such as `(Seller s) -> s.sales()`. An untyped lambda such as `s -> s.sales()` cannot be followed by `.reversed()`: Java then treats `s` as `Object`.

## Recap

- Sort by one key with `list.sort(Comparator.comparing(key))`, lowest first.
- Flip an order with `reversed()`, and break ties with `thenComparing`; where `reversed()` sits decides what it flips.
- Rely on `List.sort` being stable: ties keep their order unless a later key breaks them.
- Say where natural ordering comes from (`Comparable.compareTo`, used by `sort(null)`) and place `null` values with `nullsFirst` or `nullsLast`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The paragraphs above the table on the left. Who answers "which comes first?" for `sort(null)`, and what happens when the class cannot answer?

The first example on the left, and the line under the first TODO. Flip the comparator the starter builds, not the list. For the second listing, sort again with the title as the key, then call `show`.

Inside the parentheses of `sellers.sort(…)`. Both targets put the most sales first, so keep sales as the first key but run it the other way.

Another hint Hint 2 of 3 for Activity 4

Directly after `.comparing(Seller::sales)`. `comparing` sorts lowest first. Chain the method that flips the order built so far, before you add any second key.

Another hint Hint 3 of 3 for Activity 4

At the end of the chain, after the flip. `List.sort` is stable, so tied sellers still keep their starting order. Chain the tie-breaking method with the name as its key, so only the ties are ordered A to Z.

Quick reference Close Cheat sheet Sorting syntax from this topic, with generic examples Command or syntaxWhat it doesExample `list.sort(null)`Sorts by natural ordering (`compareTo`)`tags.sort(null)` `Collections.sort(list)`Sorts by natural ordering`Collections.sort(tags)` `Comparator.comparing(key)`Orders by one key, lowest first`Comparator.comparing(Movie::year)` `cmp.reversed()`Flips everything built so far`byYear.reversed()` `cmp.thenComparing(key)`Breaks ties with the next key`byYear.thenComparing(…)` `Comparator.reverseOrder()`Natural ordering, backwards`tags.sort(Comparator.reverseOrder())` `Comparator.nullsFirst(cmp)`, `nullsLast(cmp)`Puts `null` first or last; cmp orders the rest`Comparator.nullsFirst(byYear)` The Activity 3 editor runs small programs with a practice compiler. The Activity 4 editor reads one sort statement and applies it to the two lists.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- List, Java SE 25 API
- Comparator, Java SE 25 API
- Comparable, Java SE 25 API
- Collections, Java SE 25 API
- Dev.java, Lambda expressions tutorial: writing and combining comparators

## Static interaction alternatives

### predict

Question: a list of strings holds "10", "9" and "100" and is sorted with sizes.sort(null); what does printing it show? Options: [9, 10, 100]; [10, 100, 9]; [10, 9, 100]; [100, 10, 9]. Answer: [10, 100, 9]. sort(null) uses natural ordering, and for String that compares character by character: 10 and 100 start with 1, which comes before 9, and the shorter 10 comes first. Numeric order would need numbers, not strings; sort(null) does sort; and natural ordering runs smallest first, not reversed.

### mcq

Question: teams.sort(null) runs on a list of Team records, and Team does not implement Comparable; what happens? Options: it sorts the teams by name; it throws ClassCastException; it leaves the list unchanged; it throws NullPointerException. Answer: it throws ClassCastException. sort(null) asks for natural ordering, and a Team cannot be compared without compareTo. Java never guesses a field to sort by; sort(null) does try to sort; NullPointerException would need a null element, and none is null here.

### explore

Practice editor. Starter, Charts.java: a record Song(String title, int plays) and a list Kite 120, Dusk 340, Bloom 120, Arc 95; songs.sort(Comparator.comparing(Song::plays)) under a TODO to put the most-played song first, then show(songs), which prints each song and a -- line; a second TODO asks for a sort by title A to Z and a second show. Worked result: songs.sort(Comparator.comparing(Song::plays).reversed()); prints Dusk 340, Kite 120, Bloom 120, Arc 95, keeping the tied Kite and Bloom in their starting order; then songs.sort(Comparator.comparing(Song::title)); show(songs); prints Arc 95, Bloom 120, Dusk 340, Kite 120. Reversing the list instead of the comparator puts Bloom before Kite.

### explore

Practice editor for one statement. Starter, Sellers.java: a comment naming record Seller(String name, int sales), then sellers.sort(Comparator .comparing(Seller::sales) ); over four lines, with a TODO above .comparing (put the most sales first) and a TODO above the closing ); (order tied sales by name A to Z). Run sorts List 1 (kai 80, rio 95, eve 80, max 70) and List 2 (zed 90, ida 60, jon 90, max 60) and compares them with the targets rio 95, eve 80, kai 80, max 70 and jon 90, zed 90, ida 60, max 60.
