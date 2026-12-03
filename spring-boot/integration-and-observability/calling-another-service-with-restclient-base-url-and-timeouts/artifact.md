# Calling another service with RestClient: base URL and timeouts

## Objectives

- Call another HTTP service with RestClient built from the auto-configured RestClient.Builder, with the base URL read from configuration
- Set connect and read timeouts and turn a timeout, connection error or 4xx or 5xx response into a clear error from your own API
- Test the client without the other service running by using MockRestServiceServer

## Teaching

Boot auto-configures a prototype `RestClient.Builder`. Inject it, and set a base URL from configuration so each environment can point somewhere different.

```
@Service
class InventoryClient {
  private final RestClient http;
  InventoryClient(RestClient.Builder b,
      @Value("${inventory.url}") String url) {
    this.http = b.baseUrl(url).build();
  }
  Stock stock(long id) {
    return http.get().uri("/stock/{id}", id)
        .retrieve().body(Stock.class);
  }
}
```

In current Boot, add `spring-boot-starter-restclient` if your starters do not already bring it.

Set timeouts with global client properties:

```
spring.http.clients.connect-timeout=2s
spring.http.clients.read-timeout=3s
```

A failure surfaces as an exception thrown by your client:

| What happens | What your client throws |
| --- | --- |
| The partner answers with a 4xx status | A `RestClientResponseException` subclass, `HttpClientErrorException` |
| The partner answers with a 5xx status | A `RestClientResponseException` subclass, `HttpServerErrorException` |
| The read times out, or the connection fails | `ResourceAccessException` |

You can handle chosen statuses yourself with `onStatus`. Catch these at the client boundary and raise your own exception, so your API answers clearly, such as 502 or 503 (502 Bad Gateway when the partner answered with an error; 503 Service Unavailable when you got no answer from it at all).

You want to test `PartnerClient` with no partner running and no network. `MockRestServiceServer` binds to the `RestClient.Builder` and returns canned responses with no network.

```
RestClient.Builder b = RestClient.builder();
MockRestServiceServer server =
    MockRestServiceServer.bindTo(b).build();
server.expect(requestTo("https://stock.example/items/7"))
    .andRespond(withSuccess("{\"left\":3}",
        MediaType.APPLICATION_JSON));
```

Bind the server before you build the client from that builder. To test real timeouts, the Framework now recommends a mock web server (a small test server on your own machine).

## Recap

- Build from the auto-configured `RestClient.Builder`, with a base URL read from configuration.
- Set connect and read timeouts with global client properties.
- Catch `ResourceAccessException` and response exceptions at the client boundary, and answer clearly: 503 for no answer, 502 for a bad answer.
- Test with `MockRestServiceServer`, with no network.

The Quick reference keeps this syntax handy.

## Cheat sheet

Work through the TODOs from the top, with the inventory example beside you. One constructor parameter is the builder Boot gives you and the other is a value read from a property: what does the builder offer for the URL before it builds?

A partner can fail by answering with an error status or by not answering at all. Which of these four leaves your client with an exception instead of an HTTP status to look at?

Work through the two TODOs from the top, with the stock example beside you. The first line gives the mock server the same builder the client is made from; the second says which request to expect and what canned answer to give.

Quick reference Close Cheat sheet Client, timeout and test pieces from this topic, with generic examples Command or syntaxWhat it doesExample `spring.http.clients.connect-timeout`Global limit for opening a connection`spring.http.clients.connect-timeout=2s` `spring.http.clients.read-timeout`Global limit for waiting on a response`spring.http.clients.read-timeout=3s` `ResourceAccessException`A timeout or connection failureA partner that does not answer `RestClientResponseException`A 4xx or 5xx response, unless handled with `onStatus``HttpServerErrorException` for a 5xx `RestClient.Builder`A prototype bean: each injection gets its own`RestClient.Builder builder` `@Value("${key}")`Reads a configuration property into a parameter`@Value("${shop.url}") String url` `MockRestServiceServer`Answers a client's requests with canned responses, with no networkBound to the `RestClient.Builder` in a test The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Externalized configuration
- Spring Boot reference: Calling REST services
- Spring Framework reference: Testing client applications
- Spring Framework reference: REST clients
- RFC 9110: HTTP semantics

## Static interaction alternatives

### predict

Question: your service calls a partner API, the partner stops responding, no timeout is configured and your endpoint keeps calling it. What happens as requests keep arriving? Options: nothing, because HTTP clients give up after about one second; your service restarts itself; the JVM marks the partner as down and answers from a cache; waiting requests hold their threads and your service runs out of capacity. Answer: the last. A call with no timeout can wait a long time, tying up a thread.

### explore

Practice editor. Starter, PartnerClient.java: a @Service class PartnerClient with a private final RestClient field. Two TODOs sit above the constructor, to add a RestClient.Builder parameter and a String read from partner.base-url. The constructor body has a TODO to build the client from them, above the line this.client = RestClient.create("https://partner.example"). Run checks the code against the three checklist items; it does not compile or run it.

### mcq

Question: which partner behavior should your API report as 503? Options: the partner answers 200 with a quote; the partner answers 404 not found; the partner answers 500 server error; the partner gives no answer because the read times out or the connection is refused. Answer: the last. That surfaces as ResourceAccessException and is answered with 503 here (some teams answer a read timeout with 504). A partner 500 is 502 territory, and a partner 404 may be a meaningful 404 for your own API.

### explore

Practice editor. Starter, PartnerClientTest.java: a test class PartnerClientTest with one test, readsAQuote. It makes a RestClient.Builder named builder. A TODO below it asks for a MockRestServiceServer bound to the builder. Then the test makes a PartnerClient from the builder and the URL https://partner.example. A second TODO asks the server to expect a request to https://partner.example/quote and answer it with a success response. The test ends by asserting that the client returns the quote 42. Run checks the code against the two checklist items; it does not compile or run it.
