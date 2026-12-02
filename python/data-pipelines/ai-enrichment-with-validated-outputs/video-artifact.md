---
title: "Validate and Retry LLM Output with Pydantic: The Loop That Fixes Bad JSON (AI Engineering #2)"
channel: ZeroManual Labs
url: https://www.youtube.com/watch?v=-dvldhuZyVo
runtimeMinutes: 5.6
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Why model output is untrusted: a reply with a sentence before the JSON, a total written as words and a missing due date (0:23 to 1:10)"
  - Checking at the boundary, so a bad value fails where it entered instead of three functions later (0:50 to 1:10)
  - "A Pydantic model for the expected shape, lax versus strict mode, extra fields, and a field validator for a business rule (1:10 to 1:58)"
  - "model_validate_json parses and validates in one call, and every failure becomes one ValidationError (1:58 to 2:22)"
  - Sending the validation error back to the model for a bounded number of retries, with a worked two-attempt example (2:22 to 3:57)
  - "After the last attempt: log the raw output, raise, and send the item to a person or a dead-letter queue instead of loading a half-filled object (3:57 to 4:21)"
  - Why provider structured outputs still need validation, and the whole loop (4:21 to 5:16)
gaps:
  - "o1: covered for the untrusted-input reason and a declared schema; requesting JSON with model_json_schema() is not shown"
  - "o2: covered (validate, bounded retry, reject path)"
  - "o3: testing the step offline with a fake model client is not covered"
cautions:
  - "Very small channel (4 subscribers on 2026-12-01; published 2026-10-17). The narration is scripted and its voice may be synthetic, but the watch page carries no YouTube altered or synthetic content label on 2026-12-01"
  - "The code is pseudo-Python, as its description says: llm(), user(), assistant() and log stand in for a real client, message helpers and logger, so it will not run as shown"
  - "It sends the validation error back to the model for another try; the page's exercise only loops and moves on to the next attempt. Both are bounded retries"
  - Its provider details are about Anthropic's API and the Instructor library; the page does not depend on either
  - Fit was judged from the video's chapters, description and auto-generated captions; the video was not watched end to end
alternates:
  - title: "OpenAI Responses API: Structured Outputs with Pydantic (No Manual JSON) (Leon van Zyl)"
    url: https://www.youtube.com/watch?v=3Z03fwH1I7s
    reason: "4:49 (289 s). Passing a Pydantic class as the response schema per its chapters (o1); OpenAI-specific; captions not reviewed"
rejected:
  - title: Pydantic Crash Course - Build Reliable Python & AI Applications (Dave Ebbelaar)
    url: https://www.youtube.com/watch?v=PkQIREapb9o
    reason: "The workbook's pick (segment 70:17 to 80:18). The whole video runs 82:22 (4942 s), over the 13-minute budget that T17 applies to the full runtime"
  - title: "Taming LLMs with Pydantic Parsing, Validating, and Guarding output — Manish Sinha (PyBay 2025) (SF Python)"
    url: https://www.youtube.com/watch?v=eIy2aBPIg2g
    reason: "11:50 (710 s). Per its captions it is mostly Pydantic basics, Pydantic AI's Agent class and a company use case; it shows no retry or reject path (o2)"
  - title: "Claude Structured Output Validation: Pydantic, Zod and Retry With the Error (CCAR-F) (Software Engineering Unpacked)"
    url: https://www.youtube.com/watch?v=7OF3t2XuZ-o
    reason: "4:11 (251 s). A close fit for o1 and o2 per its chapters (captions not reviewed), but its watch page carried YouTube's altered or synthetic content label on 2026-12-01"
---

# Video: Validate and Retry LLM Output with Pydantic: The Loop That Fixes Bad JSON (AI Engineering #2)

ZeroManual Labs, 5:33 (333 s), https://www.youtube.com/watch?v=-dvldhuZyVo.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, the video follows one invoice extractor through a validate-and-retry loop:

- A model reply that looks like JSON but is not: text before the opening brace, a total in words and a missing field. A bad value caught at the boundary fails in one place instead of later in the program (0:23).
- A Pydantic model for the shape. It notes that Pydantic converts a string like "12.5" to a float by default and ignores extra fields, and that strict mode and `extra="forbid"` change that. A field validator raises `ValueError` for a business rule, which Pydantic reports as a validation error (1:10).
- `model_validate_json` parses and validates in one step, so broken JSON, a missing field, a wrong type or a failed rule all become one `ValidationError` (1:58).
- Each retry sends the error back to the model; a worked example fails once with two errors and then validates (2:22).
- The loop is capped, transport retries are kept separate, and after the last attempt the step logs the raw output, raises and sends the item to a person or a dead-letter queue. It never returns a half-filled object (3:10).
- Provider structured outputs reduce format failures but do not remove the need to validate (4:21).

It matches objectives o1 and o2.

## Gaps against the objectives

- o1: the untrusted-input reason and the declared schema are covered; asking for JSON with `model_json_schema()` is not shown.
- o2: covered.
- o3: testing the step offline with a fake model client is not covered.

## Alternates

- Leon van Zyl, "OpenAI Responses API: Structured Outputs with Pydantic (No Manual JSON)", https://www.youtube.com/watch?v=3Z03fwH1I7s, 4:49 (289 s). It passes a Pydantic class as the response schema (o1). It is specific to OpenAI.

## Rejected

- Dave Ebbelaar, "Pydantic Crash Course - Build Reliable Python & AI Applications", https://www.youtube.com/watch?v=PkQIREapb9o: the workbook's pick, but 82:22 exceeds the 13-minute budget.
- SF Python, "Taming LLMs with Pydantic Parsing, Validating, and Guarding output" (PyBay 2025), https://www.youtube.com/watch?v=eIy2aBPIg2g: 11:50, but it shows no retry or reject path.
- Software Engineering Unpacked, "Claude Structured Output Validation: Pydantic, Zod and Retry With the Error (CCAR-F)", https://www.youtube.com/watch?v=7OF3t2XuZ-o: 4:11 and a close fit for o1 and o2 per its chapters, but YouTube labels it as altered or synthetic content.
