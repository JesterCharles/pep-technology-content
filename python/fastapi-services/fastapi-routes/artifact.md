# FastAPI routes

## Objectives

- Define GET and POST routes with path and query parameters and a Pydantic request body, and run the app locally
- Predict the status code and error body FastAPI returns when a path parameter, query parameter or request body fails validation
- Test routes with FastAPI's TestClient and pytest

## Teaching

A decorator binds a method and path to a function. FastAPI decides where each parameter comes from by how you declare it. In Spring Boot a failed `@Valid` check answered 400.

| Where the value comes from | FastAPI form | Spring Boot form |
| --- | --- | --- |
| In the path, such as `/parcels/7` | A function parameter whose name appears in the path template | `@PathVariable` |
| After the `?` in the URL | Any other simple parameter; required unless it has a default | `@RequestParam` |
| In the JSON request body | A parameter typed as a Pydantic model | `@RequestBody` |

FastAPI validates all of them before your function runs. A failure returns 422 with a `detail` list, where `loc` says where the problem is, such as `["query", "size"]`. Run locally with `fastapi dev main.py`, then browse the docs at `/docs`.

```
class ParcelIn(BaseModel):
    sku: str
    qty: int

@app.get("/parcels/{parcel_id}")
def read_parcel(
    parcel_id: int, size: int = 10,
): ...

@app.post("/parcels", status_code=201)
def create_parcel(parcel: ParcelIn): ...
```

`TestClient(app)` lets pytest send requests straight to your app, with no server or network. Assert on `status_code` and `json()`, and test failures as well as successes. A test for a 422 proves your interface rejects bad input.

```
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_rejects_non_integer_id():
    response = client.get("/boxes/abc")
    assert response.status_code == 422
    error = response.json()["detail"][0]
    assert error["loc"] == ["path", "box_id"]
```

Write the decorator, then the signature; FastAPI builds the validation from them. Set the success code on the decorator with `status_code=201` when a route creates something.

This example has a path parameter, an optional query parameter and a body on two routes. Yours use different names.

```
@app.get("/users/{user_id}")
def read_user(user_id: int, active: bool = True):
    return {"id": user_id, "active": active}

@app.post("/users", status_code=201)
def create_user(user: UserIn):
    return user
```

## Recap

- A path name is a path parameter, a simple parameter is a query parameter, and a Pydantic-typed parameter is the JSON body.
- FastAPI validates before your function runs. A failure returns 422, and `detail[].loc` says where.
- Run locally with `fastapi dev main.py`, and browse `/docs`.
- `TestClient(app)` lets pytest test routes with no server. Assert on failures as well as successes.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `loc` value in the response body.

Next step: Send the request with `size=x` and read the first item in `loc`.

Where to act: The first `___` line, above the return.

Next step: Write the decorator with the path template, then the `def` line with both parameters and their types.

Another hint Hint 2 of 2 for Activity 4

Where to act: The second `___` line.

Next step: Set the success code on the decorator, and type the parameter with the model so FastAPI reads the body.

- This practice editor reads the @app.get and @app.post decorators with a def line, then simulates four requests with responses recorded from FastAPI; it is not a Python interpreter.
- Code in any other form is not assessed and may be flagged even when it is valid.

Quick reference Close Cheat sheet FastAPI syntax from this topic, with generic examples Command or syntaxWhat it doesExample `@app.get("/`path`/{`name`}")`A GET route; a name in braces is a path parameter`@app.get("/books/{book_id}")` name`: T =`defaultA query parameter, optional because it has a default`def read(book_id: int, page: int = 1): ...` name`:`ModelThe JSON request body, validated by the model`def create(book: BookIn): ...` `status_code=`n`on the decorator`The success code for that route`@app.post("/books", status_code=201)` `TestClient(app)`Calls the app in a test, with no server`client.get("/books/abc").status_code == 422` `detail[].loc` in a 422Where the request failed`["query", "page"]`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- FastAPI: First steps
- FastAPI: Path parameters
- FastAPI: Query parameters
- FastAPI: Request body
- FastAPI: Testing

## Static interaction alternatives

### predict

Question: parcel_id is declared as an int on GET /parcels/{parcel_id}. What does GET /parcels/abc return? Options: a 404, because no such parcel exists; a 500, because int("abc") crashes the function; a 422, naming the parameter and the problem; a 200, with {"id": "abc"}. Answer: a 422. FastAPI validates the parameter before your function runs and reports what failed; a path mismatch would give 404, and the function never runs.

### explore

Request console with responses recorded from FastAPI. GET /parcels/7?size=3 returns 200. GET /parcels/abc returns 422 with loc path, parcel_id. GET /parcels/7?size=x returns 422 with loc query, size. POST /parcels with a body of sku A and qty "2" returns 201 with qty 2. POST /parcels with no qty returns 422 with loc body, qty. DELETE /parcels/7 returns 405.

### mcq

Question: a 422 response has loc ["body", "qty"] and type "missing". What does it mean? Options: a query parameter named body is missing; the JSON body has no qty field; the server lost the row with this qty; the route function raised KeyError. Answer: the JSON body has no qty field. loc gives the location and type gives the failure; nothing ran in your function.

### mcq

Question: a test posts {"sku": "A", "qty": "2"} to POST /parcels (status_code=201, body model with sku: str and qty: int), asserts status 201, then asserts the response qty equals "2". What does pytest report? Options: it fails on the last assert: qty is now the int 2; it passes, because the response repeats the request; it fails on the first assert, because "2" is not an int; it errors, because TestClient needs a running server. Answer: it fails on the last assert. The status is 201, but Pydantic converted "2" to 2.

### explore

Coding activity: finish main.py. Keep the app, the ItemIn model and the two return lines. Replace the first placeholder with a GET route for /items/{item_id} and its def line; the second with a POST route for /items and its def line. Run checks the shape of these parts; it never runs Python.
