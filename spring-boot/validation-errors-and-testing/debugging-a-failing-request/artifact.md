# Debugging a failing request

## Objectives

- Trace a failing request through the controller, service and repository using the response status, the server log and the stack trace
- Reproduce the failure in a MockMvc test before fixing it
- Classify a failure as a client error (4xx) or a server error (5xx) and locate the layer responsible

## Teaching

Debug in this order, and let each step narrow the next:

| Step | What it tells you |
| --- | --- |
| Status | Who to suspect: 4xx is a client problem, and 5xx is a server problem |
| Log | What happened during that request |
| Stack trace | Where: the top frame in your own package is usually the first place to look |

The frames also name the layers a request passes through. To see request handling in the log, set `logging.level.org.springframework.web=debug` in development.

| Layer | Question |
| --- | --- |
| Controller | Did the request match and bind? |
| Service | Did a rule or a null fail? |
| Repository | Did the SQL fail? |

A repeating failure leaves the same exception in the log each time. Read three things in each entry:

| Part | What it tells you |
| --- | --- |
| Exception class | What kind of failure it is |
| Message | Which value or constraint was involved |
| First frame in your code | Where the failure surfaced |

Once you suspect a cause, write a test that fails the same way before changing code. Then the fix has proof, and the bug cannot quietly come back.

```
@Test
void duplicateEmailReturns409() throws Exception {
  mvc.perform(post("/users")
      .contentType(APPLICATION_JSON)
      .content("{\"email\":\"taken@b.c\"}"))
    .andExpect(status().isConflict());
}
```

Run it, see the failure, fix the code, and run it again. When the bug is in the real service, start the whole app with `@SpringBootTest`; `@AutoConfigureMockMvc` adds `MockMvc` to it.

## Recap

- Debug in order: status says who to suspect, the log says what happened, and the stack trace says where.
- A 4xx points to the input or route; a 5xx points to a server-side layer.
- A known conflict that surfaces as a 5xx is reproduced in a test, then mapped to a status the client can act on.
- Reproduce a bug with a failing test before you fix it.

The Quick reference keeps this syntax handy.

## Cheat sheet

Read the status first in each row. A 4xx suggests the input or route; a 5xx suggests a server-side failure, and the frame names the layer.

The log names a constraint on a column, and the 500s repeat for the same input. Is this a known, repeatable failure? Which response keeps the data rule and still gives the client something it can act on?

Replace the `___` in the last line. The example's last line names its status with a method on `status()`. Which method names the status in your ticket?

Quick reference Close Cheat sheet Status classes, log settings and test syntax from this topic, with generic examples Command or syntaxWhat it doesExample `4xx`The client's input or route is the likely cause`400, 404, 405` `5xx`A server-side failure: read the stack trace`500` First frame in your packageUsually the first place to look in a stack trace`at com.acme.TeamService.find` `logging.level.org.springframework.web=debug`Shows request handling in the logIn `application.properties`, for development `409 Conflict`A request that clashes with existing dataA duplicate email on a unique column `mvc.perform(post("`/path`")...)`Sends the request that reproduces the bug`mvc.perform(post("/teams"))` `.andExpect(status().`isX`())`Demands the status your fix must produce`.andExpect(status().isConflict())` The practice editor on this page checks code against the task's checklist; it does not compile or run it.

## Sources

Checked against these live sources on 2026-11-30.

- Spring Boot reference: Logging
- Spring Boot reference: Servlet web applications
- Spring Framework reference: MockMvc
- RFC 9110: HTTP Semantics

## Static interaction alternatives

### predict

Question: POST /bookings returns 500 and the log shows a NullPointerException, Cannot invoke Workshop.isFull(), at BookingService.book line 31 called from BookingController.create line 18. Where do you look first? Options: the client, because 500 means a bad request; the database, because all 500s are database errors; BookingController.java line 18, because controllers always cause errors; BookingService.java line 31, the top frame from your code. Answer: BookingService.java line 31. The first frame in your own code is where the failure surfaced; a 5xx means the server failed, the message is a null reference in Java code, and the controller frame is only the caller.

### mcq

Question: the log shows a ConstraintViolationException on the bookings.email_unique constraint, the UNIQUE constraint from SQL, at BookingRepository.save, whenever someone books twice with the same email, and clients see intermittent 500s. What is the best next step? Options: a known conflict surfacing as 5xx, so reproduce it in a test and then map it to 409; catch Exception and return 200; remove the unique constraint; restart the service every time. Answer: reproduce it in a test, then map it to 409. The client can act on a 409 and the test proves it; catching everything hides a real failure, removing the constraint removes a rule the data depends on, and a restart does not stop the next duplicate failing the same way.

### explore

Practice editor. Starter, BookingWebTest.java: a @SpringBootTest class with @AutoConfigureMockMvc, an autowired MockMvc and a comment that BODY is the JSON that books workshop 99. The unknownWorkshopIsNotFound test posts BODY to /bookings as JSON, then a TODO above the last line asks for the status the ticket asks for, written as andExpect with a ___ placeholder. Run checks the code against the one checklist item; it does not compile or run it.
