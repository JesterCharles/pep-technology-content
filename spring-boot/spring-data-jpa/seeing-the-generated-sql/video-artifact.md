---
title: Hibernate's Best Logging Configuration
channel: Thorben Janssen
url: https://www.youtube.com/watch?v=tsJRRzeC9ak
runtimeMinutes: 10.88
embeddable: true
checkedAt: 2026-12-01
covers:
  - Hibernate's log categories, including org.hibernate.SQL for the executed SQL statements (chapter 3:04 to 4:59; per the captions the discussion starts at 2:32)
  - "The bound parameter values: org.hibernate.type.descriptor.sql in Hibernate 4 and 5, org.hibernate.orm.jdbc.bind since Hibernate 6 (3:25 to 4:19, caption times)"
  - Why it advises against the show_sql setting, which writes to standard out and bypasses the logging framework, and logging org.hibernate.SQL at DEBUG and the bind category at TRACE instead (4:59 to 6:48)
  - A development configuration that also turns on Hibernate statistics to show the number of executed queries, and the slow query log (6:48 to 8:54)
  - A production configuration (8:54 to 9:20)
gaps:
  - "o1: it configures the categories through a Log4j 2 file and persistence.xml, not Spring Boot's spring.jpa.show-sql or logging.level properties"
  - "o2: matching each logged statement to the repository call that issued it is not covered"
  - "o3: spotting an unexpected extra query is supported by the statistics it turns on, but not shown as a worked example"
cautions:
  - Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2022-04-28; it covers Hibernate 4, 5 and 6, and the course targets Hibernate ORM 7.4
  - "It discourages show_sql; the page names spring.jpa.show-sql as the quick option and also calls the org.hibernate.SQL logger the better choice, so the two agree"
  - The logging-framework overview, the slow query log and the production configuration go beyond this topic
  - Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end
alternates: []
rejected: []
---

# Video: Hibernate's Best Logging Configuration

Thorben Janssen, 10:53 (653 s), https://www.youtube.com/watch?v=tsJRRzeC9ak.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapter markers, description and English captions:

- Hibernate's log categories, including `org.hibernate.SQL` for the executed SQL statements (chapter 3:04 to 4:59; per the captions the discussion starts at 2:32).
- The bound parameter values: `org.hibernate.type.descriptor.sql` in Hibernate 4 and 5, `org.hibernate.orm.jdbc.bind` since Hibernate 6 (3:25 to 4:19, caption times).
- Why it advises against `show_sql`, which writes to standard out and bypasses the logging framework, and logging `org.hibernate.SQL` at DEBUG and the bind category at TRACE instead (4:59 to 6:48).
- A development configuration that also turns on Hibernate statistics to show the number of executed queries, and the slow query log (6:48 to 8:54).
- A production configuration (8:54 to 9:20).

The part that matches this topic runs from 3:04 to about 8:54; the slow query log inside 6:48 to 8:54 can be skipped. Times inside chapters come from the captions. It matches objective o1 and supports o3.

## Gaps against the objectives

- o1: it uses a Log4j 2 file and `persistence.xml`, not Spring Boot's properties.
- o2: matching statements to repository calls is not covered.
- o3: an extra query is not shown as a worked example.

## Cautions

- Thorben Janssen, an independent Hibernate and JPA consultant and trainer, published 2022-04-28; it covers Hibernate 4, 5 and 6, and the course targets Hibernate ORM 7.4.
- It discourages show_sql; the page names spring.jpa.show-sql as the quick option and also calls the org.hibernate.SQL logger the better choice, so the two agree.
- The logging-framework overview, the slow query log and the production configuration go beyond this topic.
- Fit was judged from the chapter markers, the description and the creator-uploaded English captions; the video was not watched end to end.

## Alternates

None recorded.

## Rejected

None. The workbook candidate is live, embeddable and within the 13-minute budget.
