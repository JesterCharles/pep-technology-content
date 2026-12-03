# Reading: REST design recap

## Objectives

- Name resources with plural nouns and use HTTP methods for actions instead of verbs in paths
- Classify HTTP methods as safe and idempotent and choose the method for a described operation
- Choose consistent status codes and JSON error bodies across the endpoints of one API

## Teaching

Paths name resources, and the HTTP method says what happens. On a `/books` API:

| Intent | Method and path |
| --- | --- |
| List all books | `GET /books` |
| Read one book | `GET /books/12` |
| Create a book (the server picks its id) | `POST /books` |
| Replace a known book | `PUT /books/12` |
| Remove a book | `DELETE /books/12` |
| Add to one book's reviews | `POST /books/12/reviews` |

Paths are plural nouns: a verb in a path repeats the method or, as in Activity 1, hides what it does.

| Method | Safe | Idempotent |
| --- | --- | --- |
| `GET` | Yes | Yes |
| `PUT` | No | Yes |
| `DELETE` | No | Yes |
| `POST` | No | No |

RFC 9110 defines both. A safe method asks for no change on the server. An idempotent method has the same intended effect when repeated as when sent once.

A timeout tells the client nothing about whether the server acted, so only a request whose repeat changes nothing more can be resent blindly.

Clients handle errors well when every endpoint uses one body shape and the status that says what happened.

| Status | Use it when |
| --- | --- |
| `400` | The request itself is malformed or invalid |
| `404` | There is no such resource |
| `409` | The request is valid in itself, but clashes with the resource's current state (RFC 9110, section 15.5.10) |
| `500` | The server failed, not the client |

For example, `GET /playlists/99` answers `404` with `{"error":"playlist 99 not found"}`.

## Recap

- Paths name resources with plural nouns; the method says what happens, so verbs stay out of paths.
- GET must be safe: tools follow GET links freely, so a GET that changes data runs by accident.
- Safe methods ask for no change; idempotent methods (PUT, DELETE and every safe method) have the same effect when repeated; POST is neither by default.
- Resend automatically only idempotent requests.
- Every error uses one body shape and the status that says what happened.

The Quick reference keeps this syntax handy.

## Cheat sheet

Decide the method each operation needs first. Then ask whether the request targets the collection, one playlist, or something inside one.

Read the Idempotent column for each request's method. GET is in it too.

Ask what is wrong: the request, the target, or how the request meets the playlist's current contents. Then check the body against the API's one shape.

Quick reference Close Cheat sheet REST routes, method properties and the error body from this topic, with generic examples Command or syntaxWhat it doesExample `GET /things`Lists the collection`GET /badges` `GET /things/{id}`Reads one`GET /badges/3` `POST /things`Creates one; the server picks its id`POST /badges` `PUT /things/{id}`Replaces a known one`PUT /badges/3` `DELETE /things/{id}`Removes one`DELETE /badges/3` `POST /things/{id}/subthings`Adds to one thing's sub-collection`POST /badges/3/awards` A safe methodAsks for no change`GET` An idempotent methodRepeating it has the same intended effect as sending it once`PUT` An error bodyOne JSON shape, with the status that fits`{"error":"badge 3 not found"}` with 404 The questions on this page are practice checks of the reading; nothing here compiles or runs.

## Sources

Checked against these live sources on 2026-11-30.

- Spring guide: Building a RESTful Web Service
- Spring Framework reference: Mapping requests
- RFC 9110: HTTP Semantics

## Static interaction alternatives

### predict

Question: an admin page links each playlist to a handler mapped by @GetMapping("/playlists/{id}/delete") that calls service.delete(id), and a link-checking tool visits every link on the page overnight. What happens? Options: nothing changes, because a link checker only reads pages; every linked playlist is deleted; each link answers 405 because GET cannot delete; the app fails to start because Spring rejects a verb in a path. Answer: every linked playlist is deleted. Tools treat GET as safe and follow GET links freely, while the server runs whatever the handler does.

### mcq

Question: Which draft route does the review send back: POST /playlists to create, POST /playlists/7 to replace playlist 7, POST /playlists/7/songs to add a song, or DELETE /playlists/7 to delete? Answer: The replace route. Replacing one known playlist is PUT on its own path, so a repeat leaves the same result.

### mcq

Question: Which of GET /playlists/7, PUT /playlists/7, DELETE /playlists/7 and POST /playlists/7/songs may a client resend automatically after a timeout? Answer: The first three. Each is idempotent: sending it again has the same intended effect as sending it once. POST is not.

### mcq

Question: Every error in the playlist API is {"error": "…"} with the status that fits; adding song 12 to playlist 7 when it is already there should answer what? Answer: 409 with {"error":"song 12 is already in playlist 7"}: the request is valid in itself but clashes with what the playlist already holds, and the body keeps the API's one shape.
