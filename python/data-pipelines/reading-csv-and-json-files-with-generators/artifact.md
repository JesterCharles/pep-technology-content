# Reading CSV and JSON files with generators

## Objectives

- Read rows with csv.DictReader and records from JSON Lines (json.loads per line) or a small JSON document (json.load), opening each file in a with block with an explicit encoding
- Write a generator function with yield that streams records one at a time, and say when memory stays bounded
- Chain generators into read, parse and filter steps, and predict what a second pass over a generator does

## Teaching

Calling a generator function returns a generator and runs none of its body. Each `next()`, or each pass of a `for` loop, resumes the body until the next `yield`, then pauses with the file still open.

`csv.DictReader` over an open file parses one row per pass; each row is a dict of strings keyed by the header. For JSON Lines, iterate over the file and call `json.loads` on each line.

| Source | How the generator reads it |
| --- | --- |
| `csv.DictReader` over the open file | One row per `next()` |
| JSON Lines, `json.loads` per line | One line per `next()` |
| `json.load` on the whole document | Parses the full document in one call |

This JSON Lines reader streams one record per `next()`. The `with` block, like Java's try-with-resources, keeps the file open while the generator is paused and closes it when the generator finishes.

```
import json

def read_events(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)
```

Generators chain: a read step feeds a parse step, which feeds a filter. Nothing runs until the last step is iterated, and one record moves through at a time.

A generator is single-use. Once exhausted, iterating it again yields nothing and raises no error, so a second loop silently sees zero records. For another pass, call the generator function again to get a fresh generator.

Round brackets around a comprehension make a generator expression: like a generator function, it hands out one value at a time and is used up after one pass. Here `read_events` is activity 2's reader.

```
lines = read_events("a.jsonl")
paid = (e for e in lines if e["paid"])
# sum pulls the rows
total = sum(e["amount"] for e in paid)
```

Activity 2's `read_events` shows the pattern. The `with` block keeps the file open while the generator is paused and closes it when the generator finishes.

For CSV, open the file with `newline=""` as the csv docs recommend, wrap the file in `csv.DictReader`, and yield each row. Always name the encoding: before Python 3.15 the default depends on the machine, so naming it keeps the read the same everywhere.

## Recap

- Calling a generator function runs nothing; each `next()` or `for` pass resumes to the next `yield`.
- Open files in a `with` block and name the encoding. `csv.DictReader` gives one dict of strings per row; JSON Lines needs `json.loads` per line.
- Memory stays bounded only when the source is also read record by record. `json.load` has already read the whole document.
- Chain generators into read, parse and filter steps. A generator is one-shot: a second pass silently sees nothing.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Records held in memory number in the simulator.

Next step: Compare that number after the first press for each of the three sources.

Where to act: The two `sum` lines, where the generators are pulled.

Next step: Count the records the filter keeps on the first pass, then ask what the same generator still holds for the second.

Where to act: The first `___`, inside `read_orders`.

Next step: Start from activity 2's `read_events` pattern; only the reader in the middle changes.

Another hint Hint 2 of 2 for Activity 4

Where to act: The loop inside your `with` block.

Next step: Decide which object the `for` loop iterates over, and what each pass hands back with `yield`.

- This lesson simulator does not run Python. It reads one generator-function shape (`with open`, `csv.DictReader`, a `for` loop or `yield from`, `yield`) and traces it over a three-row sample.
- Code in another form may show a problem even when it is valid Python.

Quick reference Close Cheat sheet Python file-reading and generator syntax from this topic, with generic examples Command or syntaxWhat it doesExample `with open(`p`, encoding="utf-8") as f:`Opens a text file and closes it when the block ends`with open("app.log", encoding="utf-8") as log:` `csv.DictReader(`f`)`Reads an open CSV file; each row is a dict of strings keyed by the header`people = csv.DictReader(src)` `json.loads(`text`)`Parses one JSON string, such as one JSON Lines line`event = json.loads(line)` `yield` valueHands back one value and pauses the function`yield event` `next(`it`)`Resumes to the next `yield`; `StopIteration` when used up`first = next(events)` `(`x `for` x `in` items `if` test`)`A generator expression: one value at a time, one pass`paid = (e for e in events if e["paid"])`

## Sources

Checked against these official Python pages on 2026-11-04.

- Python docs: csv (DictReader, newline)
- Python docs: json (load, loads)
- Python docs: Functional programming HOWTO (generators)
- Python tutorial: Generators and generator expressions
- Python docs: Built-in functions (open, next)

## Static interaction alternatives

### predict

Question: read_lines prints opening and the path, then yields json.loads of each line of a file. The program calls lines = read_lines("events.jsonl") and then prints made lines. What does it print? Options: opening events.jsonl then made lines; opening events.jsonl, every record, then made lines; only made lines; a TypeError because read_lines has no return. Answer: only made lines. Calling a generator function builds a generator and runs none of its body.

### explore

Simulator with three sources over a six-record file. CSV rows and JSON Lines hold one record at a time: each next reads one record and yields it. json.load reads all six records on the first next, then yields them one by one while still holding all six. After the last record, next raises StopIteration.

### mcq

Question: your input is a 10 GB export. Which approach keeps the number of records in memory bounded? Options: json.load then yield each item; read CSV or JSON Lines record by record in a generator; list(read_lines(path)); any function that uses yield.

### mcq

Question: orders = read_events("orders.jsonl") over three records with units 2, 5 and 1; big = (o for o in orders if o["units"] > 1); print(sum(1 for _ in big)) runs twice. What prints? Options: 2 then 2; 3 then 0; 2 then a StopIteration crash; 2 then 0.

### explore

Coding activity: finish read_orders so that it opens path in a with block with an explicit encoding, loops over a csv.DictReader on the open file, and yields each row one at a time.
