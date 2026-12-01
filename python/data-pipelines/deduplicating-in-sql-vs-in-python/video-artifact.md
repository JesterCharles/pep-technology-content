---
title: 3 Ways to Remove Duplicate Rows in SQL
channel: Database Guide
url: https://www.youtube.com/watch?v=Y2mNQ3adNKw
runtimeMinutes: 2.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - Why a query that selects only some columns can return identical rows (0:00 to 0:47)
  - "SELECT DISTINCT, which compares whole rows (0:47 to 1:01)"
  - "GROUP BY on the selected columns, with COUNT to show how many rows each group collapsed (1:01 to 1:24)"
  - "PostgreSQL's DISTINCT ON, which keeps one row for each value of a chosen column, compared with plain DISTINCT (1:24 to 2:09)"
gaps:
  - "o1: removing duplicates in Python with a set or a dict is not covered"
  - "o2: DISTINCT ON is covered; ROW_NUMBER() over a partition is not"
  - "o3: choosing between Python before loading and SQL after loading is not covered"
cautions:
  - "The video says DISTINCT ON kept the first matching row it found. PostgreSQL keeps an unpredictable row from each group unless an ORDER BY sorts the rows; the course page adds ORDER BY so the latest record wins"
  - Short and SQL-only; the example is a small dogs table, not pipeline records
  - Fit was judged from the video's description and auto-generated captions (it has no chapters); the video was not watched end to end
alternates:
  - title: Find and Remove Duplicate Rows in SQL using Windows Functions (Essential SQL)
    url: https://www.youtube.com/watch?v=GMS9cPiT7UU
    reason: "4:38 (278 s). ROW_NUMBER() over a partition to find and remove duplicates, per its title (o2); captions not reviewed"
  - title: "SQL Window Functions | Clearly Explained | PARTITION BY, ORDER BY, ROW_NUMBER, RANK, DENSE_RANK (Maven Analytics)"
    url: https://www.youtube.com/watch?v=rIcB4zMYMas
    reason: "7:52 (472 s). PARTITION BY, ORDER BY and ROW_NUMBER, per its chapters (o2); captions not reviewed"
rejected: []
---

# Video: 3 Ways to Remove Duplicate Rows in SQL

Database Guide, 2:25 (145 s), https://www.youtube.com/watch?v=Y2mNQ3adNKw.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its description and captions, the video removes duplicate rows from a small table of dogs:

- Selecting only first name and age returns two identical rows for two different dogs (0:19).
- `SELECT DISTINCT` compares whole rows and drops repeats (0:47).
- `GROUP BY` collapses duplicates too, and `COUNT` shows how many rows each group held (1:01).
- PostgreSQL's `DISTINCT ON` keeps one row for each first name while still returning other columns, unlike plain `DISTINCT` (1:24). Without `ORDER BY`, PostgreSQL keeps an unpredictable row from each group; the course page adds `ORDER BY` so the latest record wins.

It matches part of objective o2.

## Gaps against the objectives

- o1: removing duplicates in Python with a set or a dict is not covered.
- o2: `DISTINCT ON` is covered; `ROW_NUMBER()` over a partition is not.
- o3: choosing where to deduplicate is not covered.

## Alternates

- Essential SQL, "Find and Remove Duplicate Rows in SQL using Windows Functions", https://www.youtube.com/watch?v=GMS9cPiT7UU, 4:38 (278 s). It uses `ROW_NUMBER()` over a partition (o2).
- Maven Analytics, "SQL Window Functions | Clearly Explained", https://www.youtube.com/watch?v=rIcB4zMYMas, 7:52 (472 s). It covers `PARTITION BY`, `ORDER BY` and `ROW_NUMBER` (o2).

## Rejected

- None. The workbook's pick is kept.
