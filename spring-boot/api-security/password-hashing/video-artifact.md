---
title: "Spring Boot Tutorial 22: Spring Security basics: the filter chain, users, passwords"
channel: Shaaban Ebrahim
url: https://www.youtube.com/watch?v=XsmeVpDb7Tg
runtimeMinutes: 7.18
embeddable: true
checkedAt: 2026-12-01
covers:
  - "Never store passwords, store hashes: the same password hashed twice with bcrypt gives two different hashes because of the salt stored inside each hash, so precomputed tables are useless, and matches still returns true; bcrypt is slow on purpose, and each step of strength doubles the work, which hurts someone guessing billions of passwords (3:44 to 4:18)"
  - The delegating password encoder hashes with bcrypt and writes the algorithm id in curly braces in front, so old hashes keep working when the default changes; a {noop}-prefixed plain-text password, which upgradeEncoding flags for re-hashing at the user's next login (4:18 to 4:48)
gaps:
  - "o2: encryption and fast digests such as SHA-256 are not contrasted by name; the reason given is salt plus deliberate slowness"
cautions:
  - Shaaban Ebrahim, published 2026-11-18, episode 22 of a free Spring Boot 4 course (Spring Security 7); 6 views when checked, a small new channel
  - "YouTube labels this video \"AI: Content was made with AI\" (seen 2026-12-01); the claims in 3:44 to 4:48 were checked against its transcript and the Spring Security 7.1 password-storage reference and are accurate and current for Spring Boot 4.1 and Spring Security 7"
  - The assigned minute sits inside a wider episode; its users come from PostgreSQL through a UserDetailsService, which this course does not use
  - Outside the segment, at about 5:04, the episode says ignoring CSRF is fine for clients that send credentials in a header; its episode 26 (1:58 to 2:26) adds that this holds only for non-browser clients, because a browser resends HTTP Basic credentials automatically
  - Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end
alternates:
  - title: How NOT to Store Passwords! - Computerphile (Computerphile)
    url: https://www.youtube.com/watch?v=8ZtInClXe1Q
    reason: 9:24, 2013. Why passwords are salted and hashed rather than stored (o2); no Spring; captions not reviewed
  - title: "Spring Security PasswordEncoder Explained | Hashing, Salt & BCrypt | Video #16 (Rishabh Sharma)"
    url: https://www.youtube.com/watch?v=Zh2VbbVjixs
    reason: 6:26, 2026. Captions not reviewed
rejected:
  - title: #34 Spring Security | Bcrypt Password Encoder (Telusko)
    url: https://www.youtube.com/watch?v=RI3UpqUZq50
    reason: 18:35 (1115 s) exceeds the 13-minute budget. Workbook pick (segment 2:16 to 13:58)
  - title: Spring security password encoding and DelegatingPasswordEncoder (Design 2 Deploy)
    url: https://www.youtube.com/watch?v=l6RYnUHaYMk
    reason: 13:55 exceeds the 13-minute budget
---

# Video: Spring Boot Tutorial 22: Spring Security basics: the filter chain, users, passwords

Shaaban Ebrahim, 7:11 (431 s), https://www.youtube.com/watch?v=XsmeVpDb7Tg.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

This video is optional. The topic page teaches every objective without it, and nothing in the page or its activities depends on watching it.

## Assigned segment

Watch 3:44 to 4:48 of the 7:11 video: 1.07 optional watch minutes. The rest of the episode (the filter chain, users from a database and two CSRF and error-page traps) is extra. It is dense, about one minute; pause on the hash table at about 4:28 to read the {bcrypt} and {noop} prefixes.

## What it covers

Per the chapter markers on its YouTube watch page, its description and the transcript shown on that page:

- Never store passwords, store hashes: the same password hashed twice with bcrypt gives two different hashes because of the salt stored inside each hash, so precomputed tables are useless, and matches still returns true; bcrypt is slow on purpose, and each step of strength doubles the work, which hurts someone guessing billions of passwords (3:44 to 4:18).
- The delegating password encoder hashes with bcrypt and writes the algorithm id in curly braces in front, so old hashes keep working when the default changes; a {noop}-prefixed plain-text password, which upgradeEncoding flags for re-hashing at the user's next login (4:18 to 4:48).

## Gaps against the objectives

- o2: encryption and fast digests such as SHA-256 are not contrasted by name; the reason given is salt plus deliberate slowness.

## Cautions

- Shaaban Ebrahim, published 2026-11-18, episode 22 of a free Spring Boot 4 course (Spring Security 7); 6 views when checked, a small new channel.
- YouTube labels this video "AI: Content was made with AI" (seen 2026-12-01); the claims in 3:44 to 4:48 were checked against its transcript and the Spring Security 7.1 password-storage reference and are accurate and current for Spring Boot 4.1 and Spring Security 7.
- The assigned minute sits inside a wider episode; its users come from PostgreSQL through a UserDetailsService, which this course does not use.
- Outside the segment, at about 5:04, the episode says ignoring CSRF is fine for clients that send credentials in a header; its episode 26 (1:58 to 2:26) adds that this holds only for non-browser clients, because a browser resends HTTP Basic credentials automatically.
- Fit was judged from the chapter markers on the YouTube watch page, its description and the transcript shown on that page; the video was not watched end to end.

## Alternates

- Computerphile, "How NOT to Store Passwords! - Computerphile", https://www.youtube.com/watch?v=8ZtInClXe1Q: 9:24, 2013. Why passwords are salted and hashed rather than stored (o2); no Spring; captions not reviewed.
- Rishabh Sharma, "Spring Security PasswordEncoder Explained | Hashing, Salt & BCrypt | Video #16", https://www.youtube.com/watch?v=Zh2VbbVjixs: 6:26, 2026. Captions not reviewed.

## Rejected

- Telusko, "#34 Spring Security | Bcrypt Password Encoder", https://www.youtube.com/watch?v=RI3UpqUZq50: 18:35 (1115 s) exceeds the 13-minute budget. Workbook pick (segment 2:16 to 13:58).
- Design 2 Deploy, "Spring security password encoding and DelegatingPasswordEncoder", https://www.youtube.com/watch?v=l6RYnUHaYMk: 13:55 exceeds the 13-minute budget.
