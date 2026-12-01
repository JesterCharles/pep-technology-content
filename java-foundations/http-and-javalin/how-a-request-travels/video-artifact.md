---
title: What happens when you type a URL into your browser?
channel: ByteByteGo
url: https://www.youtube.com/watch?v=AlkDbnbv7dk
runtimeMinutes: 5.3
embeddable: true
checkedAt: 2026-12-01
covers:
  - The parts of a URL as the video names them, scheme (http or https), domain, path and resource (0:22 to 1:27)
  - DNS lookup turning a domain name into an IP address, with browser, operating system and resolver caches (1:35 to 3:05)
  - Opening a TCP connection to that IP address, keep-alive reuse, and the extra TLS handshake for HTTPS (3:05 to 4:19)
  - Sending the HTTP request, the server's response, and the browser rendering the HTML and loading further resources (4:19 to 5:20)
gaps:
  - Ports and the query string are not named among the URL parts (objective o2, in part)
  - localhost and a server running on your own machine are not covered (objective o3)
cautions:
  - Third-party system-design channel (ByteByteGo), published 2022-06-14; language-neutral, no Java
  - It expands URL as "universal resource locator"; the standard name is Uniform Resource Locator
  - It splits the path into a path and a resource like a directory and a file; the page treats the whole path as one part
  - What it calls the domain is the host in the page's list of URL parts
  - Fit was judged from the description and the video's creator-provided English caption track; the video was not watched end to end
alternates: []
rejected: []
---

# Video: What happens when you type a URL into your browser?

ByteByteGo, 5:20 (320 s), https://www.youtube.com/watch?v=AlkDbnbv7dk.
Live, public and embeddable on 2026-12-01 (oEmbed HTTP 200, playability OK, playableInEmbed true, not unlisted).

## What it covers

Per its captions: the parts of a URL (0:22), DNS lookup and caching (1:35), the TCP connection and TLS handshake (3:05), and the HTTP request and response (4:19).
It matches objective o1 and, in part, o2.

## Gaps against the objectives

- o1: covered.
- o2: scheme, domain (the host) and path are named; port and query are not.
- o3: `localhost` and ports on your own machine are not covered.

## Alternates

None recorded; the workbook selected one candidate for this topic.

## Rejected

None.
