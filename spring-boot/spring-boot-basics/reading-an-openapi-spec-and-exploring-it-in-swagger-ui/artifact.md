# Reading an OpenAPI spec and exploring it in Swagger UI

## Objectives

- Read an OpenAPI document to find an operation's path, parameters, request body schema and response codes
- Add the springdoc-openapi library to a Boot project and open the generated OpenAPI document and Swagger UI locally
- Send a request from Swagger UI and compare its documented and actual responses

## Teaching

An OpenAPI document is organised by path, then by HTTP method, and each operation is described by a few parts.

| Part | What it holds |
| --- | --- |
| `paths` | Each path, then each HTTP method under it, such as `/rooms/{id}` then `get` |
| `parameters` | Values sent outside the body: `in: path` for a path segment, `in: query` for a query value, `in: header` for a header, with `required` |
| `requestBody` | The body the operation takes: its content type and schema |
| `responses` | What the operation can answer, keyed by status code, with its headers |
| `components/schemas` | Named JSON shapes, reached from anywhere in the document with `$ref` |

An operation names its body schema with a `$ref`:

```
requestBody:
  content:
    application/json:
      schema:
        $ref: "#/components/schemas/NewRoom"
```

The third-party `springdoc-openapi` library generates the document from your controllers and serves Swagger UI; pick the starter for your kind of app.

| Starter | What it serves |
| --- | --- |
| `-webmvc-ui` | The document and Swagger UI, for a Spring MVC app |
| `-webmvc-api` | Only the document, for a Spring MVC app |
| `-webflux-ui` | The document and Swagger UI, for a WebFlux app |

Pin the version that springdoc's compatibility table lists for your Boot line:

| Spring Boot | springdoc line |
| --- | --- |
| 4.0 | `3.0.x` |
| 4.1 | `3.1.x` to `3.2.x` |
| 4.2 | `3.2.1` to `3.3.x` |

A Spring MVC app on Boot 4.0 adds `org.springdoc:springdoc-openapi-starter-webmvc-ui:3.0.0` (group:artifact:version). The document is then at `/v3/api-docs` and Swagger UI at `/swagger-ui.html`. A controller that declares its 404 with an `@ApiResponse` annotation gets that response listed in the generated document.

Swagger UI's Try it out panel sends a real request and shows the real response next to the documented ones.

| Part | What it shows or does |
| --- | --- |
| Try it out, then Execute | Unlocks the parameter fields, then sends a real request to the running app |
| The curl it prints | The exact request Swagger UI sent, ready to paste into a terminal |
| Server response | The real status code and body the app answered with |
| Responses | The statuses the document lists for the operation |

Swagger UI can check a value against the schema before it sends, but other clients send whatever they like.

## Recap

- Read an operation by path, then method, then parameters, body and responses.
- Named shapes live in `components/schemas` and are reached by `$ref`.
- The springdoc `-webmvc-ui` starter, at the line for your Boot version, serves `/v3/api-docs` and `/swagger-ui.html`.
- Try it out sends a real request; compare its response with the documented ones.
- A response the document does not list is a gap to fix in the docs or the code.

The Quick reference keeps this syntax handy.

## Cheat sheet

Use the teaching panel to find each section name. Decide whether the question is about a value in the URL, the request body, the possible status codes or the fields of a named type.

Start with the dependency, then read the documented and actual responses described above. Match the starter to the web stack the app runs on, and the version to the Boot line in the compatibility table.

The document above lists two responses for this operation. The fragment says what type `id` is. What could a client send that is not that type?

Quick reference Close Cheat sheet OpenAPI and springdoc syntax from this topic, with generic examples Command or syntaxWhat it doesExample `paths:` then `/path:` then `method:`One operation`/rooms/{id}: get:` `in: path` or `in: query`Where a parameter is sent`- name: size, in: query` `requestBody`The body an operation takes`$ref: "#/components/schemas/NewTeam"` `responses`The statuses an operation can answer, with headers`"201": …` `org.springdoc:springdoc-openapi-starter-webmvc-ui`The document and Swagger UI for Spring MVCVersion from springdoc's table `/v3/api-docs` and `/swagger-ui.html`The document and Swagger UI`localhost:8080/swagger-ui.html` The practice terminal answers with canned responses; the multiple-choice questions check what you picked.

## Sources

Checked against these live sources on 2026-11-30.

- springdoc-openapi documentation
- OpenAPI Specification (Swagger)
- OpenAPI Specification v3.1.1
- Swagger UI

## Static interaction alternatives

### predict

Question: an OpenAPI document contains a fragment for GET /workshops/{id}, with a required path parameter id of type integer and responses 200 (found) and 404 (missing). What does the fragment tell a client developer? Options: the Java method body that handles the request; a database table named workshops; a guarantee that the server will always behave as this fragment says; GET /workshops/{id} needs a path id and may answer 200 or 404. Answer: the last one. An OpenAPI document describes operations, parameters and responses. It describes the HTTP contract, not the implementation or storage, and a document can drift from behaviour, which is why you compare it with actual responses.

### terminal

Practice terminal for the workshops API on localhost:8080, with canned responses and the same fragment as Activity 1 above it. curl localhost:8080/workshops/2 prints {"id":2,"name":"Spring intro","seats":12}. An id of 1 to 3 gives a workshop; a whole number outside 1 to 3, such as 99, gives 404 with an empty body. An id that is not a whole number, such as two or 2.5, gives 400 Bad Request with an error body. Both of those first two outcomes are listed in the document; the 400 is not. A request to /workshop/2, with the path misspelled, gives 404 with an error body.
