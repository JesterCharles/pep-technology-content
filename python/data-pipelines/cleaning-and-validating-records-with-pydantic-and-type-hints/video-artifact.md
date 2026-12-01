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
  - The REPL in the video is bpython; the same code runs in the standard Python REPL, as the narrator says
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "Why Your Python App Needs Pydantic Validation (with Laís Carvalho) (PyCharm, a JetBrains IDE)"
    url: https://www.youtube.com/watch?v=lJHI_4sAewA
    reason: "3:18 (198 s). With a Pydantic team member: validation aliases, field constraints and a field_validator, per its captions (o1, o3). Published 2026-12-01; the PyCharm features shown need PyCharm 2026.3"
  - title: Pydantic is Awesome in Python (Indently)
    url: https://www.youtube.com/watch?v=lQIV_u8_P3Q
    reason: "10:31 (631 s). field_validator with mode before, then Annotated validators, per its captions (o3). Its remark that Pydantic did not yet support Python 3.14 dates from 2025-12"
rejected:
  - title: "Python Pydantic Tutorial: Complete Data Validation Course (Used by FastAPI) (Corey Schafer)"
    url: https://www.youtube.com/watch?v=M81pfi64eeM
    reason: "The workbook's pick. 89:25 (5365 s) exceeds the 14-minute topic budget; its 7:50 to 21:44 segment cannot be linked on its own"
  - title: Pydantic Tutorial • Solving Python's Biggest Problem (pixegami)
    url: https://www.youtube.com/watch?v=XIdQ6gO3Anc
    reason: "11:07 (667 s), but per its captions it teaches Pydantic 1 names (the validator decorator, .json(), .dict() and parse_raw) that Pydantic 2 replaced"
---

# Video: Data Validation in Python With Pydantic

Real Python, 11:36 (696 s), https://www.youtube.com/watch?v=ySCtmCTm1lE.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, this preview of a Real Python course introduces Pydantic models with an HR employee record:

- What Pydantic adds to dynamic typing, and that you can choose lax conversion (an integer accepted for a float) or strict types (1:28).
- Installing Pydantic into a virtual environment (4:35).
- An `Employee` model that inherits from `BaseModel`. Its fields are type-hinted, and its ID gets a default from `uuid4` (6:31).
- A valid record: Pydantic converts the date string to a `date` and the department string to an enum member (9:25).
- An invalid record: Pydantic reports every failing field with what it expected and what it received (10:20).

It matches objective o1, and parts of o2 and o3.

## Gaps against the objectives

- o1: required and defaulted fields are covered; an optional field that allows `None` is not shown.
- o2: the error details are shown, but catching `ValidationError` to split accepted rows from rejected rows is not.
- o3: conversion of a date string and an enum value is shown; field validators are left to the rest of the course.

## Alternates

- PyCharm, a JetBrains IDE, "Why Your Python App Needs Pydantic Validation (with Laís Carvalho)", https://www.youtube.com/watch?v=lJHI_4sAewA, 3:18 (198 s). It covers validation aliases, field constraints and a field validator (o1, o3).
- Indently, "Pydantic is Awesome in Python", https://www.youtube.com/watch?v=lQIV_u8_P3Q, 10:31 (631 s). It covers field validators and `Annotated` validators (o3).

## Rejected

- Corey Schafer, "Python Pydantic Tutorial: Complete Data Validation Course (Used by FastAPI)", https://www.youtube.com/watch?v=M81pfi64eeM: the workbook's pick, but 89:25 exceeds the 14-minute budget.
- pixegami, "Pydantic Tutorial • Solving Python's Biggest Problem", https://www.youtube.com/watch?v=XIdQ6gO3Anc: it teaches Pydantic 1 method names.
