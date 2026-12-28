# Serving pipeline results as an API

## Objectives

- Expose loaded pipeline results through read-only endpoints with a response model that limits the fields returned
- Return 404 with HTTPException for a missing record, and page results with limit and offset query parameters
- Provide the database connection to routes as a dependency, and replace it in tests with a dependency override

## Teaching

Serving results means read-only `GET` routes over tables your pipeline has already loaded. `response_model` limits what leaves, so internal columns stay internal, even if your query returns them.

In Spring Boot, a DTO kept internal columns out and `Pageable` carried page and size; `response_model` and `limit` / `offset` do those jobs here.

Page with `limit` and `offset` query parameters, and bound them with `Query` (`ge=1` means at least 1, `le=50` at most 50; a value outside gets 422), so one request cannot ask for everything. Pass them to SQL as parameters: `LIMIT %s OFFSET %s`. For one record that does not exist, the route stops with an HTTP error: a 404 status and a clear detail.

```
@app.get("/results",
         response_model=list[ResultOut])
def list_results(
    limit: int = Query(25, ge=1, le=50),
    offset: int = Query(0, ge=0),
):
    ...
```

`Depends(get_db)` tells FastAPI to call `get_db` for each request and pass in the result. A generator dependency can open a connection, `yield` it, and close it after the response.

In tests, `app.dependency_overrides[get_db] = fake_db` replaces it, so no database runs. Clear the overrides after the test, so they cannot leak into the next one.

```
def get_db():
    url = os.environ["DATABASE_URL"]
    with psycopg.connect(url) as conn:
        yield conn

app.dependency_overrides[get_db] = (
    lambda: FakeDb())
try:
    response = client.get("/results/9")
    assert response.status_code == 404
finally:
    app.dependency_overrides.clear()
```

A missing record is a normal outcome, and the client should learn it clearly. An `HTTPException` stops the function and sends its status code and detail as the response. Returning `None` would instead attempt a validation of nothing against your response model.

Fetch with a parameter, not a formatted string. The `db` argument below comes from a dependency, covered in activity 3. This example limits the fields; the exception line shows the form for a different case.

```
@app.get("/users/{user_id}",
         response_model=UserOut)
def read_user(user_id: int, db=Depends(get_db)):
    row = db.fetch_user(user_id)
    return row

if account.frozen:
    raise HTTPException(
        status_code=409, detail="Account frozen")
```

## Recap

- Serve loaded results through read-only `GET` routes, and let `response_model` limit which fields leave.
- Bound `limit` and `offset` with `Query`, and pass them to SQL as parameters.
- Signal a missing record with an `HTTPException` that carries the right status and a clear detail.
- Provide the connection through `Depends(get_db)`, and replace it in tests with `app.dependency_overrides`, clearing it afterwards.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Limit and Offset choices.

Next step: Set Limit to 2, then try Offset 0, 2 and 4, and note which ids come back.

Where to act: The first `___` line, above the `def`.

Next step: Write the GET decorator with its path template, then add the argument that limits the returned fields.

Another hint Hint 2 of 2 for Activity 4

Where to act: The second `___` line, after the fetch.

Next step: Test whether the fetch found nothing, then stop the function by raising rather than returning.

- This practice editor parses the decorator and the missing-row check, then simulates two requests with responses recorded from FastAPI; it is not a Python interpreter.
- Code in any other form is not assessed and may be flagged even when it is valid.

Quick reference Close Cheat sheet Serving syntax from this topic, with generic examples Command or syntaxWhat it doesExample `response_model=`ModelLimits which fields leave`@app.get("/reports", response_model=list[ReportOut])` `Query(`default`, ge=`a`, le=`b`)`Bounds a query parameter; outside gets 422`size: int = Query(25, ge=1, le=50)` `LIMIT %s OFFSET %s`Pages the SQL, with parameters in that order`cur.execute(sql, (size, start))` `db=Depends(`dep`)`FastAPI calls the dependency and passes the result`def read(db=Depends(get_db)): ...` `raise HTTPException(status_code=`n`, detail=`text`)`Stops the function with an error response`raise HTTPException(status_code=409, detail="Account is frozen")` `app.dependency_overrides[`dep`] =`fakeSwaps a dependency in a test; clear it afterwards`app.dependency_overrides[get_db] = lambda: FakeDb()`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- FastAPI: Response model
- FastAPI: Handling errors
- FastAPI: Dependencies
- FastAPI: Testing
- PostgreSQL: SELECT (LIMIT and OFFSET)

## Static interaction alternatives

### predict

Question: a route declares response_model=ReportOut, which has id and sku, but returns a dict with id, sku and notes. What does GET /reports/1 return? Options: all three keys; only id and sku; a 500, because the dict has an extra key; a 422, because the response is invalid. Answer: only id and sku. FastAPI filters the returned data through the response model, so the extra key is dropped.

### explore

Console over five result rows with ids 1 to 5. limit and offset select a slice: limit 2, offset 2 returns ids 3 and 4. limit below 1 returns 422 with type greater_than_equal. Without a response model, each row also shows a notes field. A missing id returns 404 with the detail Result not found.

### mcq

Question: with ids 1 to 5, what does GET /results?limit=2&offset=2 return? Options: the row with id 2 only; the rows with ids 2 and 3; the rows with ids 1 and 2; the rows with ids 3 and 4. Answer: the rows with ids 3 and 4. Offset 2 skips ids 1 and 2, then limit 2 takes the next two.

### mcq

Question: read_result declares response_model=ResultOut with only id and sku and stops with a 404 when the fetch finds no row. The override replaces get_db with a fake whose only row has id 1, with extra field notes. What do print(client.get("/results/1").json()) and print(client.get("/results/2").status_code) print? Options: a connection error; the full row then 404; {'id': 1, 'sku': 'A'} then 404, with no database needed; {'id': 1, 'sku': 'A'} then 200. Answer: {'id': 1, 'sku': 'A'} then 404.

### explore

Coding activity: finish results.py. Keep the read_result function and its fetch. Replace the first placeholder with the GET decorator for /results/{result_id} with a response model; the second with a check, after the fetch, that stops the function with a 404 and a detail when no row came back. Run checks the shape of these parts; it never runs Python.
