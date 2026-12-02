# Sorting with Comparator

## Objectives

- Sort a list by one or more keys with List.sort and Comparator.comparing, thenComparing and reversed
- Tell a class's natural ordering (Comparable.compareTo) from a supplied Comparator, and place null values with Comparator.nullsFirst or nullsLast

## Teaching

Every sort keeps asking one question, "which of these two comes first?", and you need to know who answers it before you can change the order.

`list.sort(null)` and `Collections.sort(list)` use natural ordering: the element class's own `compareTo`, from `Comparable`. `list.sort(cmp)` uses the `Comparator` you pass instead, without changing the class.

Numbers order by value and `String` by character code, so `"Zed"` comes before `"amy"`. Natural ordering fails in two ways: elements that do not implement `Comparable` make the sort throw `ClassCastException`, and a `null` element makes it throw `NullPointerException`.

| Method | Gives a comparator that orders |
| --- | --- |
| `naturalOrder` | By natural ordering: `naturalOrder()` |
| `reverseOrder` | By natural ordering, backwards: `reverseOrder()` |
| `nullsFirst` | `null` first, the rest by another comparator: `nullsFirst(cmp)` |
| `nullsLast` | `null` last, the rest by another comparator: `nullsLast(cmp)` |

Each is a static method of `Comparator`, so in code it reads `Comparator.reverseOrder()`.

Most sorts in real code are "by this field", so `Comparator.comparing` builds the comparator from a key, here on a record `Movie(String title, int year)`.

| Method | Orders the movies |
| --- | --- |
| `comparing` | By one key, lowest first: `comparing(Movie::year)` is oldest first |
| `reversed` | Everything built so far, flipped: `.reversed()` |
| `thenComparing` | Breaks ties with the next key: `.thenComparing(Movie::title)` |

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

Where `reversed()` sits matters: before `thenComparing` it flips only the first key; at the end it flips the tie-breaker too. `List.sort` is stable: elements that compare as equal keep their previous order, and `reversed()` flips the comparator, not the list, so ties still keep it.

A ranking with ties is where sort bugs show up, so this time you combine a direction and a tie-breaker in one comparator. The list holds `record Player(String name, int score)`, and your statement runs on both lists:

| List | Before | Target |
| --- | --- | --- |
| List 1 | ben 80, dee 95, ana 80, cy 70 | dee 95, ana 80, ben 80, cy 70 |
| List 2 | zed 90, al 60, bo 90, cy 60 | bo 90, zed 90, al 60, cy 60 |

The editor reads one `players.sort(…)` or `Collections.sort(players, …)` statement that starts with `Comparator.comparing` or `comparingInt`. Keys may be method references or explicitly typed lambdas such as `(Player p) -> p.score()`. In Java 25 an implicit lambda such as `p -> p.score()` cannot be followed directly by `reversed()` or `thenComparing`, because the chained call sees its parameter as `Object`.

## Recap

- Sort by one key with `list.sort(Comparator.comparing(key))`, lowest first.
- Flip an order with `reversed()`, and break ties with `thenComparing`; where `reversed()` sits decides what it flips.
- Rely on `List.sort` being stable: ties keep their order unless a later key breaks them.
- Say where natural ordering comes from (`Comparable.compareTo`, used by `sort(null)`) and place `null` values with `nullsFirst` or `nullsLast`.

The Quick reference keeps this syntax handy.

## Cheat sheet

The first table on the left, and the sentence under it. Find who decides the order for `sort(null)`, then ask what `Team` is missing for that.

The first example on the left, and the line under the first TODO. Flip the comparator the starter builds, not the list. For the second listing, sort again with the title as the key, then call `show`.

Inside the parentheses of `players.sort(…)`. Both targets put the highest score first, so keep the score as the first key but run it the other way.

Another hint Hint 2 of 3 for Activity 4

Directly after `Comparator.comparing(Player::score)`. `comparing` sorts lowest first. Chain the method that flips the order built so far, before you add any second key.

Another hint Hint 3 of 3 for Activity 4

At the end of the chain, after the flip. Tied scores still keep their starting order, such as `ben` before `ana` in List 1. Chain the tie-breaking method with the name as its key, so only the ties are ordered A to Z.

Quick reference Close Cheat sheet Sorting syntax from this topic, with generic examples Command or syntaxWhat it doesExample `list.sort(null)`Sorts by natural ordering (`compareTo`)`tags.sort(null)` `Collections.sort(list)`Sorts by natural ordering`Collections.sort(tags)` `Comparator.comparing(key)`Orders by one key, lowest first`comparing(Movie::year)` `cmp.reversed()`Flips everything built so far`byYear.reversed()` `cmp.thenComparing(key)`Breaks ties with the next key`byYear.thenComparing(…)` `Comparator.reverseOrder()`Natural ordering, backwards`tags.sort(reverseOrder())` `Comparator.nullsFirst(cmp)`, `nullsLast(cmp)`Puts `null` first or last; cmp orders the rest`nullsFirst(byYear)` The Activity 3 editor runs small programs with a practice compiler. The Activity 4 editor reads one sort statement and applies it to the two lists.

## Sources

Checked against these live sources on 2026-12-02, and every program output on this page against a real JDK 25.0.5 run on the same day.

- List, Java SE 25 API
- Comparator, Java SE 25 API
- Comparable, Java SE 25 API
- Collections, Java SE 25 API
- Dev.java, Lambda expressions tutorial: writing and combining comparators

## Static interaction alternatives

### predict

Question: a list holds pear, Fig and apple and is sorted with words.sort(null); what does printing it show? Options: [apple, Fig, pear]; [Fig, apple, pear]; [pear, Fig, apple]; NullPointerException. Answer: [Fig, apple, pear]. A null comparator means natural ordering, which compares character codes, and uppercase letters come before lowercase ones.

### mcq

Question: teams.sort(null) runs on a list of Team records, and Team does not implement Comparable; what happens? Options: it sorts the teams by name; it throws ClassCastException; it leaves the list unchanged; it throws NullPointerException. Answer: it throws ClassCastException. sort(null) asks for natural ordering, and a Team cannot be compared without compareTo. Java never guesses a field to sort by; sort(null) does try to sort; NullPointerException would need a null element, and none is null here.

### explore

Practice editor. Starter, Charts.java: a record Song(String title, int plays) and a list Kite 120, Dusk 340, Bloom 120, Arc 95; songs.sort(Comparator.comparing(Song::plays)) under a TODO to put the most-played song first, then show(songs), which prints each song and a -- line; a second TODO asks for a sort by title A to Z and a second show. Worked result: songs.sort(Comparator.comparing(Song::plays).reversed()); prints Dusk 340, Kite 120, Bloom 120, Arc 95, keeping the tied Kite and Bloom in their starting order; then songs.sort(Comparator.comparing(Song::title)); show(songs); prints Arc 95, Bloom 120, Dusk 340, Kite 120. Reversing the list instead of the comparator puts Bloom before Kite.

### explore

Practice editor for one statement. Starter, Players.java: a comment naming record Player(String name, int score), two TODOs (put the highest score first; order tied scores by name A to Z), then players.sort(Comparator.comparing(Player::score));. Run sorts List 1 (ben 80, dee 95, ana 80, cy 70) and List 2 (zed 90, al 60, bo 90, cy 60) and compares them with the targets dee 95, ana 80, ben 80, cy 70 and bo 90, zed 90, al 60, cy 60.
