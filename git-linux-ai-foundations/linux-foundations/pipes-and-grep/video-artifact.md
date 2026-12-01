---
title: "Linux Pipes & Grep: Standard Streams Explained"
channel: TechTooniya
url: https://www.youtube.com/watch?v=lUd_rxHCiNI
runtimeMinutes: 2.8
embeddable: true
checkedAt: 2026-12-01
covers:
  - "o1: stdin, stdout and stderr, and the pipe that takes one command's stdout into the next command's stdin, with stderr kept separate (0:00 to 0:42)"
  - "o2: filtering lines with grep in pipelines, such as /etc/passwd filtered for root, ps aux piped into grep bash, and ls /usr/bin piped into grep zip (1:29 to 2:09 and 2:25 to 2:49)"
  - "o2 in part: inverting a match with grep -v (2:09 to 2:25)"
gaps:
  - "o2: grep -i (ignore case) is not mentioned in the transcript"
  - "o3: counting matches by piping into wc -l is not mentioned in the transcript"
cautions:
  - "Labeled 'Made with AI' on its YouTube watch page ('Sounds or visuals were altered or fully generated'); its full auto-generated transcript was read on 2026-12-01 and its statements about streams, pipes, grep and grep -v are accurate and match the learner page; at 1:34 and 2:09 to 2:25, 'the root user' loosely means every line that contains root anywhere, which can include other accounts whose home directory is /root"
  - Third-party channel, not an official source
  - Very new, low-audience channel (published 2026-06-08; 20 views on 2026-12-01)
  - "Fit was judged from the full auto-generated transcript (read 2026-12-01) and the 2026-10-07 legacy storyboard-frame and description review; the video was not watched end to end"
  - Also uses clear and ls -l /etc | head to show five lines, beyond the page
alternates:
  - title: "Pipes, Grep, Sort Commands: Linux Tutorial 9 (Guru99)"
    url: https://www.youtube.com/watch?v=VgbnndezHbw
    reason: 5:58 in search results. Third-party; under budget; not reviewed for fit
rejected:
  - title: How to Use Redirection and Pipelines in Bash [11 of 20] | Bash for Beginners (Microsoft Developer)
    url: https://www.youtube.com/watch?v=l2kodNMKroQ
    reason: first-party, but 9:50 (590 s) exceeds the 7-minute budget, and pipelines start only at 7:10
  - title: Using grep, sed, and awk in the real world | Into the Terminal 200 (Red Hat Enterprise Linux)
    url: https://www.youtube.com/watch?v=pWJq5vyMSaI
    reason: first-party, but 1:08:09 exceeds the budget
---

# Video: Linux Pipes & Grep

TechTooniya, 2:49 (169 s), https://www.youtube.com/watch?v=lUd_rxHCiNI.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its transcript: an animated explanation of stdin, stdout and stderr and of a pipe passing stdout into the next command's stdin, then terminal demos that filter `/etc/passwd` for `root`, pipe `ps aux` into `grep bash`, invert a match with `grep -v`, pipe `ls /usr/bin` into `grep zip`, and pipe `ls -l /etc` into `head` to show five lines.
Matches objective o1 and most of o2.

## Gaps against the objectives

- o2: `grep -i` is not mentioned.
- o3: `grep ... | wc -l` is not mentioned.

## Cautions

Labeled "Made with AI" on its YouTube watch page. Its full auto-generated transcript was read on 2026-12-01, and its statements about streams, pipes, `grep` and `grep -v` are accurate and match the learner page; at 1:34 and 2:09 to 2:25, "the root user" loosely means every line that contains `root` anywhere, which can include other accounts whose home directory is `/root`.
Third-party channel, not an official source.
No first-party video within the 7-minute budget was found (see rejected).

## Alternates

- Guru99, "Pipes, Grep, Sort Commands: Linux Tutorial 9", https://www.youtube.com/watch?v=VgbnndezHbw, 5:58 in search results. Third-party; under budget; not reviewed for fit.

## Rejected

- Microsoft Developer, "How to Use Redirection and Pipelines in Bash [11 of 20] | Bash for Beginners", https://www.youtube.com/watch?v=l2kodNMKroQ: first-party, but 9:50 (590 s) exceeds the 7-minute budget, and pipelines start only at 7:10.
- Red Hat Enterprise Linux, "Using grep, sed, and awk in the real world | Into the Terminal 200", https://www.youtube.com/watch?v=pWJq5vyMSaI: first-party, but 1:08:09 exceeds the budget.
- Nir Lichtman, "Linux Pipes Explained in 3 Minutes": shows the C pipe() system call, not shell pipelines (legacy review).
