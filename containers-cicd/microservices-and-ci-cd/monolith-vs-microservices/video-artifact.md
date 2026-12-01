---
title: What Are Microservices Really All About? (And When Not To Use It)
channel: ByteByteGo
url: https://www.youtube.com/watch?v=lTAcCNbJ7KE
runtimeMinutes: 4.75
embeddable: true
checkedAt: 2026-12-01
covers:
  - Microservices as loosely coupled services, one per domain, talking through small interfaces that limit the blast radius of a failure (0:22 to 1:00)
  - How services call each other through RPC, event streaming or message brokers, and the isolation trade-off between them (1:00 to 1:27)
  - Deploying and scaling each service independently (1:27 to 1:51)
  - "Information hiding: splitting the monolithic database so each service keeps its own data hidden, and the lost foreign keys and referential integrity this costs (1:51 to 2:41)"
  - When not to use microservices; the building and running cost and the overhead for small teams (3:35 to 4:34)
gaps:
  - "o1: the monolith is described only by contrast; the video does not compare the two for a described system"
  - "o2: the rule that one service must not read another service's tables directly is implied by information hiding rather than stated"
cautions:
  - ByteByteGo, published 2022-10-11; an animated system-design explainer
  - The API gateway, identity provider and service discovery part (2:41 to 3:35) belongs to the later API gateways topic; the last 10 seconds promote the channel's books and newsletter
  - Fit was judged from the chapter markers on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end
alternates:
  - title: What are Microservices? (IBM Technology)
    url: https://www.youtube.com/watch?v=CdBtNQZH8a4
    reason: 6:38 (398 s), 2019. A lightboard comparison of a monolithic ticketing application with microservices; judged from its description and chapter titles only
  - title: "Monolithic vs Microservice Architecture: Which To Use and When? (Alex Hyett)"
    url: https://www.youtube.com/watch?v=NdeTGlZ__Do
    reason: 10:42 (642 s), 2023. Chapters on the advantages and disadvantages of each side and on which to choose; judged from its chapter titles only
rejected:
  - title: Microservices explained - the What, Why and How? (TechWorld with Nana)
    url: https://www.youtube.com/watch?v=rv4LlmLmVWk
    reason: Workbook candidate (segment 0:43 to 10:40). The whole video runs 18:30 (1110 s), over the 12-minute budget that T17 applies to the full runtime
---

# Video: What Are Microservices Really All About?

ByteByteGo, 4:45 (285 s), https://www.youtube.com/watch?v=lTAcCNbJ7KE.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch the whole video, 0:00 to 4:45: 4.75 optional watch minutes.

## What it covers

Per the chapter markers on its YouTube watch page and its transcript:

- Microservices as loosely coupled services, one per domain, talking through small interfaces that limit the blast radius of a failure (0:22 to 1:00).
- How services call each other through RPC, event streaming or message brokers, and the isolation trade-off between them (1:00 to 1:27).
- Deploying and scaling each service independently (1:27 to 1:51).
- Information hiding: splitting the monolithic database so each service keeps its own data hidden, and the lost foreign keys and referential integrity this costs (1:51 to 2:41).
- When not to use microservices; the building and running cost and the overhead for small teams (3:35 to 4:34).

This touches all three objectives: deployment, scaling and failure isolation (o1), a database per service (o2) and the costs (o3).

## Gaps against the objectives

- o1: the monolith is described only by contrast; the video does not compare the two for a described system.
- o2: the rule that one service must not read another service's tables directly is implied by information hiding rather than stated.

## Cautions

- ByteByteGo, published 2022-10-11; an animated system-design explainer.
- The API gateway, identity provider and service discovery part (2:41 to 3:35) belongs to the later API gateways topic; the last 10 seconds promote the channel's books and newsletter.
- Fit was judged from the chapter markers on the YouTube watch page and from the transcript panel (the video's English caption track); the video was not watched end to end.

## Alternates

- IBM Technology, "What are Microservices?", https://www.youtube.com/watch?v=CdBtNQZH8a4: 6:38 (398 s), 2019. A lightboard comparison of a monolithic ticketing application with microservices; judged from its description and chapter titles only.
- Alex Hyett, "Monolithic vs Microservice Architecture: Which To Use and When?", https://www.youtube.com/watch?v=NdeTGlZ__Do: 10:42 (642 s), 2023. Chapters on the advantages and disadvantages of each side and on which to choose; judged from its chapter titles only.

## Rejected

- TechWorld with Nana, "Microservices explained - the What, Why and How?", https://www.youtube.com/watch?v=rv4LlmLmVWk: workbook candidate (segment 0:43 to 10:40). The whole video runs 18:30 (1110 s), over the 12-minute budget that T17 applies to the full runtime.
