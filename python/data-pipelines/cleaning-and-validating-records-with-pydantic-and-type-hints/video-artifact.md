---
title: Data Validation in Python With Pydantic
channel: Real Python
url: https://www.youtube.com/watch?v=ySCtmCTm1lE
runtimeMinutes: 11.6
embeddable: true
checkedAt: 2026-12-01
covers:
  - "What Pydantic is for: validating and converting data with type hints, with a choice between lax conversion and strict types (1:28 to 4:35)"
  - "Installing Pydantic with pip in a virtual environment, plus the optional email extra and the separate pydantic-settings package (4:35 to 6:31)"
  - "A model that inherits from BaseModel, with type-hinted fields and a field that gets a default from uuid4 (6:31 to 9:25)"
  - "Creating a valid instance: Pydantic converts a date string to a date and a string to an enum member (9:25 to 10:20)"
  - "Invalid input: one detailed error for each failing field, saying what was expected and what was received (10:20 to 11:20)"
gaps:
  - "o1: covered for required and defaulted fields; an Optional field (a type that allows None) is not shown"
  - "o2: the error details are shown, but catching ValidationError in a loop to split accepted rows from rejected rows is not"
  - "o3: conversion of a date string and an enum value is shown; field validators are named as later course content and are not shown"
cautions:
  - This is the free preview of a longer Real Python course, so it ends where the course moves on to custom validators
  - "Published 2024-09-05. It installs settings support as the separate pydantic-settings package, which places it in Pydantic 2; the course targets Pydantic 2.14"
  - "The video's example of lax conversion, an integer accepted for a float (3:03), is also accepted in strict mode in Pydantic 2. A numeric string such as \"12.5\" for a float is a conversion that only lax mode allows"
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "Why Your Python App Needs Pydantic Validation (with Laís Carvalho) (PyCharm, a JetBrains IDE)"
    url: https://www.youtube.com/watch?v=lJHI_4sAewA
    reason: "3:18 (198 s). With a Pydantic team member: validation aliases, field constraints and a field_validator, per its captions (o1, o3). Published 2026-12-01, when its title was still changing (also seen as 'Catch Python Errors Early: Pydantic Validation in PyCharm Tutorial'), so the URL is the stable reference. It also promotes PyCharm 2026.3's Pydantic support (2:52)"
  - title: Pydantic is Awesome in Python (Indently)
    url: https://www.youtube.com/watch?v=lQIV_u8_P3Q
    reason: "10:31 (631 s). field_validator with mode before, then Annotated validators, per its captions (o3). Its remark that Pydantic did not yet support Python 3.14 (3:10) was out of date by its publish date: Pydantic 2.12 (2025-10-07) added initial Python 3.14 support, and the course uses Pydantic 2.14 on CPython 3.14"
  - title: How to Handle ValidationError in Pydantic (Yash Jain)
    url: https://www.youtube.com/watch?v=SIC-huNwsf8
    reason: "10:39 (639 s). What ValidationError is, reading its messages and catching it with try/except, per its description (o2); auto-generated caption tracks in English, Hindi and Bengali; captions not reviewed"
rejected:
  - title: "Python Pydantic Tutorial: Complete Data Validation Course (Used by FastAPI) (Corey Schafer)"
    url: https://www.youtube.com/watch?v=M81pfi64eeM
    reason: "The workbook's pick (segment 7:50 to 21:44). The whole video runs 89:25 (5365 s), over the 14-minute budget that T17 applies to the full runtime"
  - title: Pydantic Tutorial • Solving Python's Biggest Problem (pixegami)
    url: https://www.youtube.com/watch?v=XIdQ6gO3Anc
    reason: "11:07 (667 s), but per its captions it teaches Pydantic 1 names (the validator decorator, .json(), .dict() and parse_raw) that Pydantic 2 replaced"
---

# Video: Data Validation in Python With Pydantic

Real Python, 11:36 (696 s), https://www.youtube.com/watch?v=ySCtmCTm1lE.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, this preview of a Real Python course introduces Pydantic models with an HR employee record:

- What Pydantic adds to dynamic typing, and that you can choose lax conversion or strict types (1:28).
- Installing Pydantic into a virtual environment (4:35).
- An `Employee` model that inherits from `BaseModel`. Its fields are type-hinted, and its ID gets a default from `uuid4` (6:31).
- A valid record: Pydantic converts the date string to a `date` and the department string to an enum member (9:25).
- An invalid record: Pydantic reports every failing field with what it expected and what it received (10:20).

It matches most of objective o1 (not optional fields), and parts of o2 and o3.

## Gaps against the objectives

- o1: required and defaulted fields are covered; an optional field that allows `None` is not shown.
- o2: the error details are shown, but catching `ValidationError` to split accepted rows from rejected rows is not.
- o3: conversion of a date string and an enum value is shown; field validators are left to the rest of the course.

## Alternates

- PyCharm, a JetBrains IDE, "Why Your Python App Needs Pydantic Validation (with Laís Carvalho)", https://www.youtube.com/watch?v=lJHI_4sAewA, 3:18 (198 s). It covers validation aliases, field constraints and a field validator (o1, o3). Its title was still changing on 2026-12-01, so use the link. It also promotes PyCharm features.
- Indently, "Pydantic is Awesome in Python", https://www.youtube.com/watch?v=lQIV_u8_P3Q, 10:31 (631 s). It covers field validators and `Annotated` validators (o3).
- Yash Jain, "How to Handle ValidationError in Pydantic", https://www.youtube.com/watch?v=SIC-huNwsf8, 10:39 (639 s). Per its description it shows catching and reading `ValidationError` (o2); its captions were not reviewed.

## Rejected

- Corey Schafer, "Python Pydantic Tutorial: Complete Data Validation Course (Used by FastAPI)", https://www.youtube.com/watch?v=M81pfi64eeM: the workbook's pick, but 89:25 exceeds the 14-minute budget.
- pixegami, "Pydantic Tutorial • Solving Python's Biggest Problem", https://www.youtube.com/watch?v=XIdQ6gO3Anc: it teaches Pydantic 1 method names.
