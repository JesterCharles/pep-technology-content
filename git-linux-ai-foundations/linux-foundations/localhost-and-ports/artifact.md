# Localhost and ports

## Objectives

- Explain what localhost (127.0.0.1) refers to
- Read the host and port in a URL such as http://localhost:8080
- Recognise "connection refused" and "address already in use" and what each means

## Teaching

`curl` sends a request to a URL and prints the reply. The URL `http://localhost:8000/about.txt` has four parts:

| Part | Picks |
| --- | --- |
| Scheme `http://` | How to talk to the server |
| Host `localhost` | The computer: this one, also called `127.0.0.1` |
| Port `8000` | One program on that computer |
| Path `/about.txt` | What to ask that program for |

With no port in the URL, `http` uses port `80` and `https` port `443`.

Ana reads the site's about page:

```
$ curl http://localhost:8000/about.txt
Plant shop: house plants, delivered.
```

When no program listens on a port, the machine refuses the connection at once. Linux calls this connection refused (`ECONNREFUSED`); `curl` 7.86 and later report it as `Failed to connect` … `Couldn't connect to server` (`Could not connect to server` from `curl` 8.9); older versions end the line with `Connection refused`.

To see which ports programs do listen on, run `ss -ltn`:

| Option | Shows |
| --- | --- |
| `-l` | Only listening sockets: programs waiting for connections |
| `-t` | Only TCP, which web traffic uses |
| `-n` | Port numbers instead of service names |

The port is the number after the colon under `Local Address:Port`. `0.0.0.0` there means every address of this machine, `localhost` included.

With one server running, on port `8800`:

```
$ ss -ltn
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5            0.0.0.0:8800      0.0.0.0:*
```

A real machine also lists system ports, such as `53` for name lookups; look for your app's port.

`python3 -m http.server` starts Python's built-in web server. It serves the folder you are in, on the port you name, or on `8000` if you name none.

Ana starts a server on `8800`:

```
$ python3 -m http.server 8800
Serving HTTP on 0.0.0.0 port 8800 (http://0.0.0.0:8800/) ...
```

Normally only one program at a time can listen on a port. Run the same command in a second terminal tab, and the new server stops with an error ending `OSError: [Errno 98] Address already in use`. Fix it with a free port, or stop the program holding this one.

A `localhost` link names the machine that opens it. On your machine, a teammate's link reaches whatever listens on that port here, or nothing.

Example only: these names are not in your terminal. Lee shares `http://localhost:8700/prices.txt`. Nothing listens on `8700` on Ana's machine, so she serves Lee's files there:

```
$ python3 -m http.server 8700
Serving HTTP on 0.0.0.0 port 8700 (http://0.0.0.0:8700/) ...
$ curl http://localhost:8700/prices.txt
fern 12.00
```

## Model

What your last command reached on this machine (simulated)

1. Nothing yet.

## Recap

- `localhost` and `127.0.0.1` name the machine you are on; the port in a URL picks one program on it.
- Connection refused (`curl`: `Couldn't` or `Could not connect to server`) means nothing listens on that port; `ss -ltn` lists the ports that are in use.
- Address already in use means another program already listens on that port: choose a free port or stop that program.

## Cheat sheet

Build the URL in order: scheme, host, a colon and the port, then the path. If `curl` cannot connect, check the port; if it replies with an error page, check the path.

You already know which program holds one listed port. The API must be on the other: build the URL as before.

Before you pick a port, recall which ports are already taken here. If the server stops with an error, read its last line.

Ask which program holds the link's port on your machine, not on Ben's. If that port is taken here, any free port works: change the port in the link to match.

Quick reference Close Cheat sheet Commands and messages from this topic, with generic examples Command or syntaxWhat it doesExample `curl` urlSends a request and prints the reply`curl http://localhost:8888/readme.txt` scheme`://`host`:`port/pathThe parts of a URL`http://127.0.0.1:8888/readme.txt` `localhost`, `127.0.0.1`This machine, by name and by address`curl http://127.0.0.1:8888/` `ss -ltn`Lists the TCP ports that programs listen on`ss -ltn` `python3 -m http.server` portServes the current folder on that port`python3 -m http.server 8888` `Couldn't` (or `Could not`) `connect to server``curl`'s report of a refused connection: nothing listens there`curl: (7) Failed to connect to localhost port 8888` … `Address already in use`Another program already listens on that port`OSError: [Errno 98] Address already in use` Error wording differs between tools and versions; what each error means does not.

## Sources

Partly checked against these live sources on 2026-12-02. Commands and messages follow Linux (bash, curl 8, Python 3.12 and iproute2 `ss`); other systems can differ.

- RFC 6761 section 6.3: localhost names
- RFC 6890 section 2.2.2: 127.0.0.0/8 loopback
- RFC 3986 section 3: URI components
- RFC 9110 section 4.2: http and https default ports
- curl manual: options and exit codes
- curl source: the Could not connect to server message (8.9)
- curl source: the connect failure line from 7.86
- Linux man-pages: ss(8)
- Python 3.12 docs: http.server command-line interface
- Linux man-pages: connect(2), ECONNREFUSED
- Linux man-pages: bind(2), EADDRINUSE
- Linux man-pages: errno(3), the two error names
- Linux man-pages: ip(7), 0.0.0.0 and ports below 1024

Not confirmed by these sources: the exact lines the practice terminal prints (`curl`'s error line, the server's start line and traceback, and the `ss` columns). They were checked by running curl 8.5.0, Python 3.12.3 and iproute2 6.1.0 on Ubuntu 24.04, and other versions word them differently.

## Static interaction alternatives

### predict

Question: curl http://localhost:8000/hello.txt prints Hello from the plant shop. What does curl http://127.0.0.1:8000/hello.txt print? Options: a page from the internet; the same line again; an error, because 127.0.0.1 is another computer; an error, because an address needs https. Answer: the same line again. 127.0.0.1 is this machine's own loopback address and localhost is its usual name, so both reach the same program on port 8000.

### terminal

Terminal activity: fetch version.txt from the site preview on port 8000 with curl http://localhost:8000/version.txt, then with curl http://127.0.0.1:8000/version.txt. Both print site 2.4.1, because localhost and 127.0.0.1 both name this machine. Without the port, curl http://localhost/version.txt uses port 80, where nothing listens, so the connection is refused.

### terminal

Terminal activity: curl http://localhost:8100/orders.json fails with curl: (7) Failed to connect to localhost port 8100 after 0 ms: Couldn't connect to server, because nothing listens on port 8100. ss -ltn lists two listening ports, 8000 (the site preview) and 9000. curl http://localhost:9000/orders.json prints the orders, so the API runs on port 9000.

### terminal

Terminal activity: python3 -m http.server with no port tries port 8000, which the site preview already holds, so it stops with OSError: [Errno 98] Address already in use. python3 -m http.server 8001 starts on a free port and prints Serving HTTP on 0.0.0.0 port 8001. curl http://localhost:8001/faq.txt then prints the help page.

### terminal

Terminal activity: curl http://localhost:9000/charge.json reaches your own orders API on port 9000, which has no charge.json and replies with a 404 error page. python3 -m http.server 9000 fails with Address already in use, because the orders API holds that port here. python3 -m http.server 9001 serves the mock on a free port, and curl http://localhost:9001/charge.json prints the charge.
