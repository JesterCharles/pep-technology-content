---
title: Removing PII is not anonymization
channel: Probably Private
url: https://www.youtube.com/watch?v=g6zSr25R7EQ
runtimeMinutes: 12.6
embeddable: true
checkedAt: 2026-12-01
covers:
  - Why removing names and email addresses from text did not remove the other private information in it (0:00 to 1:56)
  - "PII as a narrow US legal term (name, email, address) versus personal data as the GDPR uses it, which also covers location and IP address (1:56 to 5:38)"
  - "Free text from a user may contain personal data, and a person can be identified by linking other details in it (5:38 to 7:26)"
  - LLMs that remember people and can re-identify supposedly anonymous text at scale (7:26 to 11:16)
  - "The conclusion: remove PII as a baseline, but never treat it as making text anonymous (11:16 to 12:37)"
gaps:
  - "o1: covered: personal data reaches well beyond obvious fields; secrets such as API keys are not discussed"
  - "o2: why dropping or masking fields is only a start is covered; how to drop, mask or pseudonymize fields in code is not"
  - "o3: keeping secrets and personal data out of logs and error messages is not covered"
cautions:
  - The presenter is a privacy engineer and the talk is opinionated. It argues that removing PII is a baseline, not that it is useless
  - It is conceptual and shows no code; the course page shows the code
  - "It cites research findings (a re-identification study of 60 to 80 percent, not finally confirmed, as the presenter says); treat those numbers as that study's, not as a general rate"
  - "The workbook picked the same channel's 13:50 Presidio mini-course, which is over budget; this shorter video from the same presenter was used instead"
  - Fit was judged from the video's chapters, description and caption track; the video was not watched end to end
alternates:
  - title: Protect sensitive data with Azure AI Language PII Redaction (Microsoft Developer)
    url: https://www.youtube.com/watch?v=ZDaog_MJGS8
    reason: "4:14 (254 s). Detecting PII in text and masking it with a managed Azure service, per its chapters (o2); vendor-specific; captions not reviewed"
  - title: "Can Your AI Use Sensitive Data Safely? 5 Capabilities You Need (IBM Technology)"
    url: https://www.youtube.com/watch?v=jnP9AgtX0qo
    reason: "11:35 (695 s). Classifying sensitive data, access control and audit trails for AI systems, per its chapters (o1); organization-level rather than code; captions not reviewed"
rejected:
  - title: "AI Security Mini-Course: Prompt Sanitization with Microsoft Presidio (Probably Private)"
    url: https://www.youtube.com/watch?v=RfxnD00xxwo
    reason: "The workbook's pick. 13:50 (830 s) exceeds the 13-minute topic budget; its 0:32 to 10:48 segment cannot be linked on its own"
  - title: "Redacting PII From Prompts (Presidio + OpenAI Privacy Filter) (Paul Zuradzki)"
    url: https://www.youtube.com/watch?v=Vox-sUXKUn0
    reason: "9:01 (541 s). Per its captions it is an unscripted demo of a private tool, with a failed first run and a model-generated comparison the presenter says may be wrong"
---

# Video: Removing PII is not anonymization

Probably Private, 12:37 (757 s), https://www.youtube.com/watch?v=g6zSr25R7EQ.
Live, public and embeddable on 2026-12-01 (playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions, privacy engineer Katharine Jarmul argues that removing PII is a starting point, not privacy:

- When she removed names and email addresses from a text dataset, other private information was still in it (0:28).
- PII is a narrow US legal term for things like a name, email or address. The GDPR speaks of personal data, which also covers location and IP address (1:56).
- Free text from a user may contain personal data, and a person can be identified by linking other details, such as how they talk or a date (4:36).
- LLMs can remember people and can link supposedly anonymous text back to them at scale (7:26).
- Remove PII as a baseline, but never call the result anonymous (11:04).

It matches objective o1 and the reason behind o2.

## Gaps against the objectives

- o1: covered; secrets such as API keys are not discussed.
- o2: why dropping or masking is only a start is covered; doing it in code is not.
- o3: keeping secrets and personal data out of logs and error messages is not covered.

## Alternates

- Microsoft Developer, "Protect sensitive data with Azure AI Language PII Redaction", https://www.youtube.com/watch?v=ZDaog_MJGS8, 4:14 (254 s). It detects and masks PII with an Azure service (o2).
- IBM Technology, "Can Your AI Use Sensitive Data Safely? 5 Capabilities You Need", https://www.youtube.com/watch?v=jnP9AgtX0qo, 11:35 (695 s). It covers classifying and controlling sensitive data for AI (o1).

## Rejected

- Probably Private, "AI Security Mini-Course: Prompt Sanitization with Microsoft Presidio", https://www.youtube.com/watch?v=RfxnD00xxwo: the workbook's pick, but 13:50 exceeds the 13-minute budget.
- Paul Zuradzki, "Redacting PII From Prompts (Presidio + OpenAI Privacy Filter)", https://www.youtube.com/watch?v=Vox-sUXKUn0: an unscripted demo of a private tool.
