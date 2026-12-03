# Reading: common API security risks (OWASP)

## Objectives

- Identify three common risks for this course's API in described endpoints: broken object level authorization (API1), broken authentication (API2) and broken function level authorization (API5) from the OWASP API Security Top 10 2023; the full list is optional reference
- Identify broken object level authorization in a described endpoint and the ownership check that fixes it
- Connect earlier course practices (validation, DTOs, error bodies without internals, password hashing, role checks) to the risks they reduce

## Teaching

The OWASP API Security Top 10 2023 lists common API risks. For this course, focus on three:

| Id | Risk | Example |
| --- | --- | --- |
| API1 | Broken Object Level Authorization | Reading another user's order by id |
| API2 | Broken Authentication | Tokens with no expiry, or weak login |
| API5 | Broken Function Level Authorization | A normal user calling an admin endpoint |

Object level asks “this record, for this user?”. Function level asks “this action, for this role?”. Think of a hotel key that should open only your own room, while an ordinary guest should not walk into the manager's office: your room is an object-level rule, and the office is a function-level rule.

Earlier topics in this module each reduce one kind of risk:

| Earlier practice | What it reduces |
| --- | --- |
| Validation (Bean Validation on requests) | Bad input reaching your code |
| DTOs (DTOs and mapping) | Mass assignment and leaked fields |
| Safe errors (Standard error responses with ProblemDetail) | Error bodies that reveal internals |
| Password hashing | Weak login (API2) |
| Role checks (Role-protected endpoints) | A normal user reaching an admin action (API5) |

An object-level check needs the record's owner and the caller side by side, in the service or the query. A role check cannot supply that, because both users share the same role. This lookup filters by the customer as well as the id:

```
Invoice i = invoices.findByIdAndCustomer(id, customer)
    .orElseThrow(() -> new InvoiceNotFound(id));
```

A 404 for someone else's record also hides that the record exists.

## Recap

- API1, API2 and API5 are three risks to watch in this API.
- An object-level check needs the record and the caller; a role check is not enough.
- Validation, DTOs, safe errors, hashing and role checks each reduce a risk.

The Quick reference keeps the three risks handy.

## Cheat sheet

Use the two questions in the reading. Is the failing check about this record, this action, or who the caller is?

A role check answers who may call the endpoint, not whose record comes back. If every customer holds the role `USER`, what stops one customer from asking for another customer's order id?

The reading shows a lookup that takes the customer as well as the id. Which parameter of `get` does the plain lookup ignore?

Quick reference Close Cheat sheet The three OWASP API risks from this topic, with the question each asks IdRiskThe question it asks API1Broken Object Level Authorization (BOLA)This record, for this user? API2Broken AuthenticationIs the proof of identity sound? API5Broken Function Level Authorization (BFLA)This action, for this role? The practice editor checks code against the task's checklist; it does not compile or run it. The full list is the OWASP API Security Top 10 2023, an optional reference.

## Sources

Checked against these live sources on 2026-11-30.

- OWASP API Security Project
- OWASP API Security Top 10 2023

## Static interaction alternatives

### predict

Question: GET /orders/1042 returns any order to any logged-in user, and the handler checks only that the caller has a valid token. A user changes the number in the URL and sees someone else's order. What is missing? Options: a stronger signing key for the token, so it cannot be forged; rate limiting; HTTPS; an object-level check that this user owns order 1042. Answer: the object-level check. The token is valid, and the missing check is whether this record belongs to this user. This is broken object level authorization, API1 on the OWASP list.

### mcq

Question: a team adds hasRole("USER") to GET /orders/** and believes that closes the issue from Activity 1. Does it? Options: no, because every customer has the role USER, so each can still read the others' orders; yes, because a role check like this always covers access to each record as well; yes, if the token is short-lived; no, because hasRole is deprecated. Answer: the first. A role check answers the function question, not the object question.

### explore

Practice editor. Starter, OrderService.java: an OrderService class with an OrderRepository field set by its constructor, and a comment that the repository can look up by id, or by id and owner together. A TODO above the get method asks for a lookup by id and owner, not id alone. The method get(long id, String owner) returns the order found by id alone, or throws OrderNotFound. Run checks the code against the checklist item; it does not compile or run it.
