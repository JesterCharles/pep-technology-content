# Calling the Spring Boot API from FastAPI: service URL, token and timeouts

## Objectives

- Call the Spring Boot API from a FastAPI route with httpx, reading the service base URL and bearer token from settings loaded from environment variables
- Set explicit timeouts and turn a timeout, connection error or non-2xx upstream response into a clear error response from your own API
- Test the outbound call without a running Spring Boot service by using an httpx mock transport

## Teaching

Keep the service URL and token out of your code. A settings class reads them from environment variables. Send the token as `Authorization: Bearer ...`, and set timeouts on purpose.

Each failure surfaces differently, and you decide what your API says for each. The Spring Boot RestClient topic answered 503 whenever the partner could not be reached; both are common, and this module uses 504 and 502. `TimeoutException` and `ConnectError` are both kinds of `httpx.TransportError`, and `TimeoutException` is the more specific one.

| Failure | What httpx raises | What your API answers |
| --- | --- | --- |
| Upstream slower than the read timeout | `httpx.TimeoutException` | 504 |
| Connection refused | `httpx.ConnectError` | 502 |
| Non-2xx response, after `raise_for_status` | `httpx.HTTPStatusError`; nothing is raised until you call it | 502 |

```
class Settings(BaseSettings):
    spring_base_url: str
    spring_token: str
settings = Settings()
client = httpx.Client(
    base_url=settings.spring_base_url,
    headers={
        "Authorization":
            f"Bearer {settings.spring_token}",
    },
    timeout=httpx.Timeout(5.0, connect=2.0),
)
```

`httpx.MockTransport(handler)` routes requests to your Python function instead of the network. The handler receives the request, so a test can check the URL and token, then return a fixed `httpx.Response` or raise a timeout.

```
def handler(request):
    sent = request.headers["Authorization"]
    assert sent == "Bearer test"
    raise httpx.ReadTimeout(
        "slow", request=request)
client = httpx.Client(
    transport=httpx.MockTransport(handler),
    base_url="http://spring.test",
    headers={"Authorization": "Bearer test"},
)
```

When a call can fail in several ways, give each failure you decided on its own handler. Python runs the first `except` whose class matches, and a class also matches its subclasses, so a more specific handler has to come before a broader one.

Raise `HTTPException` with a clear message, and do not echo the upstream body or your token to your own client.

```
try:
    stock = lookup(sku)
except KeyError:
    raise HTTPException(
        status_code=404,
        detail="Unknown SKU",
    )
```

## Recap

- Read the base URL and token from settings loaded from environment variables, and send `Authorization: Bearer token`.
- Set timeouts on purpose. httpx defaults to 5 seconds, and an uncaught timeout becomes a plain 500.
- Handle each failure you decided on, most specific first, and return clear errors without echoing upstream details.
- `httpx.MockTransport` tests the call with no running service.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The two timing lists in the simulator.

Next step: Set the upstream slower than the timeout and press Call, then reverse them.

Where to act: The `___` under the first TODO, inside the `try`.

Next step: Assign the response, then call the method that raises on a non-2xx status.

Another hint Hint 2 of 2 for Activity 4

Where to act: The order of your `except` clauses.

Next step: Decide which of the transport exceptions is the more specific one and make sure it comes first.

- This practice editor reads the client call, the status check and the order and content of your except clauses; it is not a Python interpreter.
- A passing file is traced over four recorded upstream outcomes made with httpx.MockTransport.
- It reads shape, not meaning: code in another valid form may still be flagged.

Quick reference Close Cheat sheet httpx and FastAPI syntax from this topic, with generic examples Command or syntaxWhat it doesExample `httpx.Timeout(`total`, connect=`c`)`Sets explicit timeouts on a client`httpx.Client(timeout=httpx.Timeout(10.0, connect=3.0))` `Authorization: Bearer`tokenSends a bearer credential`headers={"Authorization": f"Bearer {token}"}` `HTTPException(status_code=`n`, detail=`msg`)`Answers your own client with a clear error`raise HTTPException(status_code=404, detail="Not found")` `httpx.MockTransport(`handler`)`Routes requests to a function, with no network`httpx.Client(transport=httpx.MockTransport(handler))`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- httpx: Timeouts
- httpx: Exceptions
- httpx: Transports
- httpx: Quickstart
- FastAPI: Settings and environment variables
- RFC 6750: Bearer token usage
- RFC 9110: HTTP Semantics

## Static interaction alternatives

### predict

Question: a route calls httpx.get with no timeout set, and the upstream takes 12 seconds. What does the client of your API get? Options: a 422; the real data after 12 seconds; a 504 from FastAPI; a 500 because the 5-second default timeout fires uncaught. Answer: a 500. httpx has a default timeout of 5 seconds and raises ReadTimeout; uncaught, FastAPI answers with a plain 500.

### explore

Model: if the upstream is slower than the read timeout, httpx raises ReadTimeout and your API returns 504. If the connection is refused, httpx raises ConnectError and your API returns 502. With a rejected token, upstream 401 becomes HTTPStatusError after raise_for_status, and your API returns 502. Otherwise your API returns 200.

### mcq

Question: the upstream returns 401 and your code does not call raise_for_status(). What happens in client.get(...)? Options: a normal 401 Response and nothing is raised; it raises HTTPStatusError immediately; it raises TimeoutException; FastAPI turns it into a 401 for your client. Answer: a normal 401 Response. httpx raises nothing for a status code until raise_for_status() is called.

### mcq

Question: a test calls fetch_customer with a client that uses httpx.MockTransport and expects a 504. What does a pass prove? Options: the real Spring Boot API responds within 5 seconds; your code maps a timeout to 504; the real token is valid; the network between the services is healthy. Answer: your code maps a timeout to 504. The handler raises the timeout, so no real service, token or network is involved.

### explore

Coding activity: finish client_call.py. Keep the fetch_customer function and its return. Replace the placeholder inside the try with the customer request and the status check, then add three except clauses where the TODO comments are, each raising HTTPException with the status from the task. Run checks the shape of these parts; it never runs Python.
