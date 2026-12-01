---
title: Introduction to Mockito | Mock vs Spy | thenReturn vs thenAnswer | Injecting Mocks | Geekific
channel: Geekific
url: https://www.youtube.com/watch?v=PJNcxY4I1F8
runtimeMinutes: 7.4
embeddable: true
checkedAt: 2026-12-01
covers:
  - What Mockito is and when to replace a real dependency with a mock (chapter What is Mockito?, 0:10)
  - Creating a mock List and stubbing get(0) with when(...).thenReturn(...), then the @Mock annotation with @ExtendWith(MockitoExtension.class) (chapter Mocks, 1:04)
  - Verifying that a method was called, shown on a spy, and capturing the argument with @Captor (chapters Spies, 2:44, and Captors, 3:49)
  - Injecting mocks into a service with @InjectMocks (chapter Injecting Mocks and Testing Services, 4:20)
  - thenThrow on a mocked dependency to test an error path (5:25 to 5:52), then thenReturn against thenAnswer (chapter thenReturn vs thenAnswer vs thenThrow, 5:52)
gaps:
  - When a hand-written fake is clearer than a mock is not discussed (objective o3)
cautions:
  - Third-party educator channel (Geekific), published 2023-01-07; it adds Mockito alongside JUnit 5
  - The course uses Mockito 5.24.0 and JUnit 6.1.3; the when, thenReturn, verify, @Mock and MockitoExtension calls shown keep the same form
  - Watch 0:10 to 4:20 for objectives o1 and o2: verify is shown on a spy at 3:15 and with a captor at 4:02, and works the same way on a mock. Spies and captors, though inside that range, go beyond this topic, as do @InjectMocks (4:20), thenThrow (5:25) and thenAnswer (5:52)
  - Fit was judged from the creator's chapter markers, the description and the video's caption track; the video was not watched end to end
alternates: []
rejected: []
---

# Video: Introduction to Mockito

Geekific, 7:23 (443 s), https://www.youtube.com/watch?v=PJNcxY4I1F8.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its chapters and captions: a mock with `when(...).thenReturn(...)` and `@Mock` with `MockitoExtension` (1:04), `verify` and an argument captor (2:44 to 4:20), `@InjectMocks` (4:20), and `thenThrow` (5:25) and `thenAnswer` (5:52).
It matches objectives o1 and o2.

## Gaps against the objectives

- o1: covered.
- o2: covered, on a spy rather than a mock.
- o3: fakes against mocks are not discussed.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
