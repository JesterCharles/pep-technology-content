# Lists, dicts, sets and tuples

## Objectives

- Choose a list, dict, set or tuple for a described data need and justify the choice by ordering, uniqueness, mutability and lookup by key
- Add, look up, update and remove entries in a list and a dict, using dict.get to handle a missing key without a KeyError
- Iterate over a dict with items() and unpack each key-value pair into two variables

## Teaching

| Type | Example | Ordered | Duplicates | Changeable | Find by |
| --- | --- | --- | --- | --- | --- |
| list | `["a", "b"]` | yes | yes | yes | position |
| tuple | `(4.2, 7.1)` | yes | yes | no | position |
| set | `{"a", "b"}` | no | no | yes | membership |
| dict | `{"mug": 3}` | insertion | unique keys | yes | key |

A dict maps unique keys to values, like Java's `HashMap`. Keys must be hashable, meaning Python can compute a fixed hash code for them, as Java's `hashCode()` does: strings and numbers work, and a tuple works only when all its elements are hashable; a list or a tuple containing a list does not.

A list changes in place, and so does a dict. Reading a missing key with square brackets is an error; `get` is the safe read.

| Write | Does | Missing key or value |
| --- | --- | --- |
| `queue.append(x)` | Adds at the end | — |
| `queue.pop(0)` | Removes and returns the first item | `IndexError` if empty |
| `queue.remove(x)` | Deletes the first `x` | `ValueError` |
| `shelf[k] = v` | Adds or updates | — |
| `del shelf[k]` | Removes the key | `KeyError` |
| `shelf[k]` | Reads | `KeyError` |
| `shelf.get(k, d)` | Reads | Returns `d` (or `None`) |

`pop(0)` is fine for short lists; for a long queue, `collections.deque`, a queue type built for adding and removing at both ends, removes from the front faster.

`d.items()` gives each entry as a `(key, value)` tuple, such as `('soup', 4)` from `menu = {"soup": 4}`.

Two names on the left of `=` unpack one pair: `code, price = pair` sets `code` to the key and `price` to the value.

Looping over the dict itself gives only its keys; `.values()` gives only its values.

## Model

The values now

- **queue**: ['kai', 'lee']
- **shelf**: {'mug': 3}

## Recap

- list: ordered, repeats, changeable. tuple: ordered, fixed. set: unique, fast membership. dict: key to value.
- `append`, `pop` and `remove` change a list; assigning to a key and `del` change a dict.
- Square brackets raise `KeyError` for a missing key; `get` returns a default instead.
- Looping a dict gives its keys; ask the dict for pairs when you need both.

The Quick reference keeps this syntax handy.

## Cheat sheet

Quick reference Close Cheat sheet Python collection syntax from this topic, with generic examples Command or syntaxWhat it doesExample `[a, b]`List: ordered, repeats, changeable`todo = ["ship", "test"]` `(a, b)`Tuple: a fixed record, usable as a dict key`origin = (0, 0)` `{a, b}`Set: unique items, fast membership`seen = {3, 7}` `{k: v}`Dict: a value by key`ages = {"kim": 31}` xs`.append(`x`)`Adds at the end`todo.append("ship")` xs`.pop(0)` / xs`.remove(`x`)`Takes the first item / deletes the first x`first = todo.pop(0)` d`[`k`] =`v / `del` d`[`k`]`Adds or updates / removes a key`ages["kim"] = 32` d`.get(`k`,`default`)`Reads without a `KeyError``n = hits.get(url, 0)` x `in` sMembership test`found = code in valid`

## Sources

Checked against these live official Python 3 documentation pages on 2026-10-13. Error text shown is from Python 3.14 and can differ slightly in older versions.

- Python tutorial: Data structures
- Built-in types: lists, tuples, sets and dict

## Static interaction alternatives

### predict

Question: In Java, map.get("B2") on a missing key returns null. With seats = {"A1": "Ana"}, what does print(seats["B2"]) do? Options: it prints None; KeyError: 'B2'; it prints an empty string; it adds "B2" and prints nothing. Answer: KeyError: 'B2'. Square-bracket lookup of a missing key raises KeyError; seats.get("B2") would return None instead.

### drag

Sorting activity. Rows read from a file and added one at a time, kept in order, duplicates possible: list (ordered, allows repeats, can grow). The unit price for each product code: dict (lookup by key). Every distinct email that signed up, checked often for membership: set (unique items, fast membership test). One (latitude, longitude) pair that must never change and is used as a dict key: tuple (immutable, so it can be a key; a list cannot). Tasks waiting to run, added at the end and removed from the front: list (ordered and changeable). Seat assignments: seat label to attendee name: dict (look up a value by a unique key).

### explore

Statements activity starting from queue = ["kai", "lee"] and shelf = {"mug": 3}. Real Python 3 behaviour: queue.append("mo") gives ['kai', 'lee', 'mo']. queue.pop(0) returns 'kai' and removes it. queue.remove("lee") deletes the value 'lee', or raises ValueError: list.remove(x): x not in list if it is gone. queue[0] reads the first item (IndexError on an empty list). shelf["mug"] = 5 updates mug; shelf["jar"] = 2 adds jar. del shelf["mug"] removes mug (KeyError: 'mug' if absent). shelf["lid"] raises KeyError: 'lid'. shelf.get("lid") returns None and shelf.get("lid", 0) returns 0, with no error. for item, qty in shelf.items(): print(item, qty) prints each key and its value on one line, for example mug 5 then jar 2.

### mcq

Question: prices = {"tea": 2, "jam": 5}. Which loop prints tea 2 then jam 5? Options: for k, v in prices: print(k, v) (looping a dict gives keys; unpacking the string "tea" into two names raises ValueError: too many values to unpack); for k, v in prices.items(): print(k, v) (correct: items() yields (key, value) pairs that unpack into k and v); for v in prices.values(): print(v, prices[v]) (the values 2 and 5 are not keys, so prices[2] raises KeyError); for k, v in prices.keys(): print(k, v) (keys are strings, the same unpacking error).

### mcq

Second form: fill the gap so each pass gets a city and its temperature: for city, temp in temps.____(): Answer: items, which yields (key, value) pairs; keys and values give single items, and get needs a key argument.
