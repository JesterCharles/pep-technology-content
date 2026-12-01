---
title: "SQL HAVING vs WHERE: Filtering Before and After GROUP BY (PostgreSQL, with Query Plans)"
channel: "Prateek Goel | GrowAsEngineers"
url: https://www.youtube.com/watch?v=uw77TvnJdxA
runtimeMinutes: 9.73
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: the logical order FROM, WHERE, GROUP BY, aggregates, HAVING, SELECT, ORDER BY (chapter at 0:38), then GROUP BY customer with one COUNT per group (chapter at 1:32)"
  - "o2: HAVING keeps or drops whole groups using finished aggregates (chapter at 2:07), WHERE and HAVING together and how moving a condition changes the answer (chapter at 2:43), and the error for an aggregate in WHERE, because no groups exist yet when WHERE runs (chapter at 3:53)"
gaps:
  - "o3: the rule that every selected column must be grouped or aggregated is not taught here; the 3:53 chapter shows only its mirror, a plain row column in HAVING, and refers back to the grouping rule from the channel's previous lesson (see the first alternate)"
cautions:
  - "Prateek Goel | GrowAsEngineers, an independent channel, not an official PostgreSQL source; published 2026-10-16"
  - "Shown on PostgreSQL 16 per its description; the course targets PostgreSQL 18, and the WHERE, GROUP BY and HAVING rules taught here are the same in both, so the difference does not matter for this topic"
  - "Goes beyond the lesson: aggregate FILTER (inside the 2:43 chapter), EXPLAIN ANALYZE plans on 100,000 generated rows (4:47), HAVING without GROUP BY (6:35) and alias rules by dialect (7:10); on PostgreSQL 18, EXPLAIN ANALYZE also prints Buffers lines by default and shows fractional row counts, so those plans look slightly different from the video's PostgreSQL 16 output"
  - "At 4:27 and 8:02 to 8:19 it contrasts PostgreSQL with 'the site's in-browser engine, which is SQLite underneath'; that means the growasengineers.com practice editor, not this course's practice editor, and its looser behaviour (running a plain column in HAVING, accepting aliases in WHERE) is not PostgreSQL's"
  - "No wrong or misleading statements about PostgreSQL were found in the auto-generated caption track"
  - "Fit was judged from the chapter markers, the description and the auto-generated English caption track; the video was not watched end to end"
alternates:
  - title: "SQL GROUP BY Explained: Groups, Multiple Columns, NULL Groups and the Grouping Rule (PostgreSQL) (Prateek Goel | GrowAsEngineers)"
    url: https://www.youtube.com/watch?v=gZ8O5S-Kw00
    reason: "11:10 (670 s). Same channel, PostgreSQL 16; o1 and o3: GROUP BY group by group (1:08), the one-row-per-group rule and bare columns (2:59), and NULL forming one group; grouping by expressions and functional dependency on a primary key go beyond the lesson; its description also compares PostgreSQL with the channel's in-browser engine; judged from the description and chapters"
rejected: []
---

# Video: SQL HAVING vs WHERE: Filtering Before and After GROUP BY (PostgreSQL, with Query Plans)

Prateek Goel | GrowAsEngineers, 9:44 (584 s), https://www.youtube.com/watch?v=uw77TvnJdxA.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted; published 2026-10-16).

## What it covers

Per its chapter markers and caption track: the logical order in which `WHERE`, `GROUP BY`, `HAVING` and `SELECT` run, a `GROUP BY` that counts each customer's paid orders, `HAVING` filtering whole groups, both clauses in one query, and why PostgreSQL rejects an aggregate in `WHERE`.
Matches objectives o1 and o2, on PostgreSQL 16 (the course targets PostgreSQL 18; this behaviour is the same).
Beyond the lesson: `FILTER`, query plans, `HAVING` without `GROUP BY`, and alias rules by dialect.
When it mentions "the site's in-browser engine" (4:27 and 8:02), it means the growasengineers.com editor, which is SQLite, not this course's practice editor.

## Gaps against the objectives

- o3: fixing a selected column that is neither grouped nor aggregated is not taught here; the alternate covers it.

## Alternates

- Prateek Goel | GrowAsEngineers, "SQL GROUP BY Explained: Groups, Multiple Columns, NULL Groups and the Grouping Rule (PostgreSQL)", https://www.youtube.com/watch?v=gZ8O5S-Kw00, 11:10 (670 s). o1 and o3, including the one-row-per-group rule for bare columns (2:59); judged from the description and chapters.

## Rejected

None. The workbook's candidate fits the 13-minute budget and covers o1 and o2.
