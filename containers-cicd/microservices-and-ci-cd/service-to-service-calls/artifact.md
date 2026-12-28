# Service-to-service calls: tokens, timeouts and failed downstream calls

## Objectives

- Forward a bearer token in the Authorization header on a call from one service to another, with the token taken from the incoming request or configuration rather than hard-coded
- Set explicit connect and read timeouts on an outgoing call with HTTPX in the FastAPI service and with Spring’s RestClient, and compare them with each client’s documented default and with timeouts deliberately disabled when the downstream service hangs
- Turn a failed or timed-out downstream call into a clear error response, such as 502, 503 or 504, instead of a hang or an unhandled exception

## Teaching

A bearer token is a string that proves who is calling. It travels as `Authorization: Bearer <token>`, and anyone holding it can use it, so keep it out of code and logs. Here a service sends its own configured token, with limits:

```
headers = {"Authorization": f"Bearer {settings.api_token}"}limits = httpx.Timeout(10.0, connect=60.0, read=30.0)await client.get(url, headers=headers, timeout=limits)
```

The required first value sets every limit not named; `connect` limits connecting, `read` limits waiting for data. To forward the caller’s token instead, send the incoming `authorization` value unchanged: it already starts with `Bearer`.

Spring’s `RestClient` sets its timeouts on a request factory:

```
var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();var factory = new JdkClientHttpRequestFactory(http);factory.setReadTimeout(Duration.ofSeconds(3));var client = RestClient.builder().requestFactory(factory).build();
```

| Client | Nothing set | Turned off |
| --- | --- | --- |
| HTTPX | Gives up after five idle seconds | `timeout=None` waits forever |
| RestClient (JDK factory) | No read limit | Same: no read limit |

Turn a failed call into a clear status:

| Status | Meaning |
| --- | --- |
| `502 Bad Gateway` | The downstream sent an invalid response |
| `503 Service Unavailable` | A temporary refusal that should pass |
| `504 Gateway Timeout` | No timely response arrived |

```
if resp.status_code == 404:    raise HTTPException(404, "no such report")
```

For a refused connection, pick 502 or 503 consistently.

On call, requests to `reports` pile up whenever `api` hangs. This lookup handler is the one they wait in.

When a limit expires, HTTPX raises `httpx.TimeoutException`. This example from a shop service catches a different error, a reply it cannot parse. `HTTPException` sets the status the caller gets:

```
try:    stock = resp.json()except ValueError:    raise HTTPException(status_code=502, detail="Bad reply from stock")
```

## Recap

- Forward the request’s bearer token or read one from configuration; never hard-code it.
- Set explicit connect and read limits on HTTPX and RestClient; defaults differ, and off means none.
- Turn a failed call into a clear response: 504 timeout, 502 invalid reply, 503 temporary refusal.

## Cheat sheet

Where to act: Start with the arguments of `client.get`.

Next step: The handler already receives the token as a parameter. Look at what the example passes for headers.

Another hint Hint 2 of 2 for Activity 2

Where to act: Now look at the timeout argument.

Next step: Build a timeout object as the example does, and give it the connect and read values the checklist names.

Where to act: Set Downstream to the hanging option, and leave it there.

Next step: With that fixed, compare what each Setting does to the waiting time.

### Quick reference

Close

### Cheat sheet

| Term or setting | Means |
| --- | --- |
| `Authorization: Bearer` token | Carries the token that proves who is calling; never log it |
| `httpx.Timeout(`first`, connect=, read=)` | The first value covers every limit not named |
| `RestClient` (JDK factory) | Limits live on the request factory, not on the client |

Versions shown: HTTPX, FastAPI, Spring Framework RestClient.

## Static interaction alternatives

### predict

Question: reports calls api with httpx.AsyncClient(timeout=None). api accepts the call, then never answers. What does the caller of reports see? Answer: it waits, with no limit, because timeout=None means nothing ends the wait. An error after five seconds is wrong because the limit is turned off; a 502 is not sent automatically; an instant empty response is wrong because the call has not finished.

### terminal

Editor activity: complete main.py. Given: the owner handler for /reports/{report_id}/owner, which takes an authorization header and calls api with httpx. Under two TODO comments: give the client a 2 second connect and 3 second read limit; send the caller's token to api. In the editor, Tab indents by four spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.

### explore

State finder: choose a Client (HTTPX or RestClient with a JDK factory), a Setting (nothing set, turned off, or connect 2 s and read 3 s) and a Downstream (healthy, connects then hangs, or nothing listening). A result box shows how long the call waits. Against a hung service, nothing set or turned off keeps waiting or stops late, and explicit limits stop after about 3 seconds. Find a state that gives up in time.

### explore

Status rows: pick 502, 503 or 504 for each failure. 1: the read timeout of 3 seconds expired. 2: api replied with a body your code cannot parse. 3: you stopped calling api for 30 seconds after repeated failures.

### terminal

Editor activity: fix totals in main.py. Given: a handler that calls api with httpx.AsyncClient(timeout=None) and the caller's authorization header. Under two TODO comments: make the wait on api end; answer a timeout with a clear status. In the editor, Tab indents by four spaces and Shift+Tab outdents; press Escape, then Tab, to leave the editor.
