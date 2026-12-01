---
title: How to use the PostgreSQL Generate Series function for numbers and date time ranges.
channel: Software Nuggets
url: https://www.youtube.com/watch?v=IuV_OGDJhtE
runtimeMinutes: 3.7
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o2 in part: generate_series(start, stop) and generate_series(start, stop, step) returning one row per number, with the step defaulting to 1, counting backwards with a negative step, steps of 10 and 2, and a WHERE clause on the series (chapter at 0:11)"
gaps:
  - "o2: generate_series is only ever SELECTed; it is never used in INSERT ... SELECT to add rows to a table (see the first alternate for INSERT ... SELECT)"
  - "o1: nothing on seed-script order, inserting parent rows before the child rows whose foreign keys point at them"
  - "o3: nothing on loading a CSV file with psql \\copy or how it differs from server-side COPY (see the second alternate)"
cautions:
  - "Software Nuggets, an independent channel, not an official PostgreSQL source; published 2021-10-27"
  - "PostgreSQL, version not stated (a 2021 recording); the course targets PostgreSQL 18, and generate_series over whole numbers works the same way, so the version does not matter for this topic"
  - "More than half the video goes beyond the lesson: fractional steps, timestamp series with intervals (from about 1:01), and a shorthand interval notation that starts with P, followed by quantities and date units, with T before time units (chapter at 1:25)"
  - "No wrong or misleading statements were found in the auto-generated caption track; it says the function has 'two functions', meaning two forms, with and without a step"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL INSERT Explained: Multi-Row VALUES, DEFAULT, RETURNING and INSERT ... SELECT (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=_qhpmpBWJFA
    reason: "9:02 (542 s). Independent, PostgreSQL 16; the INSERT ... SELECT half of o2, loading rows from a staging table with casts and checking the SELECT first (chapter at 4:56), but not with generate_series; foreign-key violation errors (4:09) touch o1; judged from the description and chapters"
  - title: "PostgreSQL - SQL Shell - Import csv file using cmd (Bhaskar Reddy Pulsani)"
    url: https://www.youtube.com/watch?v=L7hqG4S2b9I
    reason: "3:07 (187 s). Independent; o3 in part: the description gives the psql command \\COPY districts FROM 'Districts.csv' WITH (FORMAT CSV, HEADER) run from the SQL Shell; the difference from server-side COPY is not listed; published 2019, version not stated; judged from the description only, which has no chapters"
  - title: "How to Generate 1 Million Rows of Mock Data in PostgreSQL (Fast & Easy) (Software Nuggets)"
    url: https://www.youtube.com/watch?v=M07G9p-Svkg
    reason: "7:37 (457 s). Same channel as the chosen video; generating a million random transaction rows with a script, tagged generate_series, for o2; whether it uses INSERT ... SELECT is not stated, and random() and performance testing go beyond the lesson; judged from the description and chapters"
rejected: []
---

# Video: How to use the PostgreSQL Generate Series function for numbers and date time ranges.

Software Nuggets, 3:42 (222 s), https://www.youtube.com/watch?v=IuV_OGDJhtE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2021-10-27).

## What it covers

Per its chapter markers and caption track: `generate_series(start, stop)` and `generate_series(start, stop, step)` returning one row per number, with a default step of 1, a negative step to count backwards, and a `WHERE` clause on the series.
Matches the `generate_series` half of objective o2 only.
More than half the video goes beyond the lesson: fractional steps, timestamp series with intervals, and a shorthand interval notation written with P and T (1:25).

## Gaps against the objectives

- o2: `generate_series` is only selected, never used in `INSERT ... SELECT` to add rows; the first alternate covers `INSERT ... SELECT`.
- o1: nothing on inserting parent rows before child rows so every foreign key holds.
- o3: nothing on psql `\copy` or how it differs from server-side `COPY`; the second alternate shows `\copy`.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL INSERT Explained: Multi-Row VALUES, DEFAULT, RETURNING and INSERT ... SELECT (PostgreSQL)", https://www.youtube.com/watch?v=_qhpmpBWJFA, 9:02 (542 s). `INSERT ... SELECT` from a staging table (4:56), not with `generate_series`; judged from the description and chapters.
- Bhaskar Reddy Pulsani, "PostgreSQL - SQL Shell - Import csv file using cmd", https://www.youtube.com/watch?v=L7hqG4S2b9I, 3:07 (187 s). A psql `\COPY ... FROM 'Districts.csv' WITH (FORMAT CSV, HEADER)` load for o3; the difference from server-side `COPY` is not listed; judged from the description only.
- Software Nuggets, "How to Generate 1 Million Rows of Mock Data in PostgreSQL (Fast & Easy)", https://www.youtube.com/watch?v=M07G9p-Svkg, 7:37 (457 s). A script that generates a million random rows, tagged `generate_series`; whether it uses `INSERT ... SELECT` is not stated; judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 14-minute budget but covers only part of o2; searches for `INSERT ... SELECT` with `generate_series` and for psql `\copy` within 14 minutes found no candidate whose description confirms more (the million-row video may, but that is unconfirmed), so the gaps are recorded and the alternates fill them in part.
