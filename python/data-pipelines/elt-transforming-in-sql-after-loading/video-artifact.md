---
title: "ETL vs ELT: Powering Data Pipelines for AI & Analytics"
channel: IBM Technology
url: https://www.youtube.com/watch?v=KIv2Na2-u24
runtimeMinutes: 6.9
embeddable: true
checkedAt: 2026-12-01
covers:
  - Data integration as a water filtration system, with ETL and ELT differing in where the cleaning happens (0:00 to 0:29)
  - "ETL: extract, transform in a separate processing engine, then load clean data; when it fits, including removing personal data before it lands (0:29 to 2:43)"
  - "ELT: extract, load raw data into the warehouse, then transform it there with the warehouse's SQL engine (2:43 to 4:24)"
  - "Trade-offs in cost, performance and compliance, and why ELT needs governance because raw data lands first (4:24 to 5:36)"
  - TETL, a light transform at the source before extraction, and choosing a strategy (5:36 to 6:51)
gaps:
  - "o1: the ETL and ELT difference and why to transform after loading are covered; why this pipeline transforms inside PostgreSQL is not mentioned"
  - "o2: INSERT ... SELECT, CREATE TABLE AS and common table expressions are not shown"
  - "o3: running the transform from Python in one transaction is not covered"
cautions:
  - First-party IBM Technology explainer (published 2025-07-03). It talks about cloud data warehouses and lakehouses; the course applies the same ELT idea inside one PostgreSQL database
  - "TETL is a term used by IBM in this video, not a standard pattern name; the course does not use it"
  - The video's description says AI was used to create its transcript and metadata. The watch page carries no YouTube altered or synthetic content label on 2026-12-01, and the presenter is a person
  - Fit was judged from the video's chapters, description and caption track; the video was not watched end to end
alternates:
  - title: ETL vs ELT | Modern Data Architectures (Kahan Data Solutions)
    url: https://www.youtube.com/watch?v=_Nk0v9qUWk4
    reason: "4:42 (282 s). ETL and ELT compared, per its chapters (o1); published 2022; captions not reviewed"
  - title: What Is ETL and ELT? (What It Looks Like in Real Projects) (Data with Baraa)
    url: https://www.youtube.com/watch?v=C9sS1GdVEPU
    reason: "5:43 (343 s). ETL and ELT in real projects, per its chapters (o1); captions not reviewed"
rejected: []
---

# Video: ETL vs ELT: Powering Data Pipelines for AI & Analytics

IBM Technology, 6:51 (411 s), https://www.youtube.com/watch?v=KIv2Na2-u24.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, an IBM presenter compares two ways to move and clean data, using a water filtration analogy:

- ETL extracts data, transforms it in a separate processing engine and loads only clean data. That suits complex data and lets personal data be removed before it reaches the target (0:29).
- ELT extracts data, loads it raw into the warehouse and transforms it there with the warehouse's SQL engine (2:43).
- The trade-offs: ETL can save warehouse compute and helps compliance, while ELT is fast to load but needs governance and quality checks because raw data lands first (4:24).
- TETL adds a light transform at the source before extraction (5:36).

It matches most of objective o1.

## Gaps against the objectives

- o1: the ETL and ELT difference is covered; why this pipeline transforms inside PostgreSQL is not mentioned.
- o2: `INSERT ... SELECT`, `CREATE TABLE AS` and common table expressions are not shown.
- o3: running the transform from Python in one transaction is not covered.

## Alternates

- Kahan Data Solutions, "ETL vs ELT | Modern Data Architectures", https://www.youtube.com/watch?v=_Nk0v9qUWk4, 4:42 (282 s). It compares ETL and ELT (o1).
- Data with Baraa, "What Is ETL and ELT? (What It Looks Like in Real Projects)", https://www.youtube.com/watch?v=C9sS1GdVEPU, 5:43 (343 s). It shows both in real projects (o1).

## Rejected

- None. The workbook's pick is kept.
