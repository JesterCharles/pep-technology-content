# Review scenarios: data pipeline and FastAPI service

## Objectives

- Predict how many model replies a generator-fed Pydantic validation step accepts and rejects, and what a second pass over the same generator yields
- Choose the load step that is safe to rerun, leaves no partial batch when it fails, updates a changed record through an upsert and keeps personal data out of logs
- Predict the status codes a FastAPI service returns for an invalid path parameter, a missing record and an upstream call that exceeds its httpx timeout

## Teaching

The model's replies were saved one per line in `replies.jsonl`:

```
{"ticket_id": "12", "label": "billing"}
{"ticket_id": 13.5, "label": "login"}
{"ticket_id": 14}
not json
```

The enrichment step reads the file with a generator and validates each reply in Pydantic's default lax mode:

```
from pydantic import BaseModel, ValidationError


class Tag(BaseModel):
    ticket_id: int
    label: str


def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line


replies = read_lines("replies.jsonl")
accepted, rejected = [], []
for text in replies:
    try:
        tag = Tag.model_validate_json(text)
        accepted.append(tag)
    except ValidationError:
        rejected.append(text)

print(len(accepted), len(rejected),
      len(list(replies)))
```

Revisit: Reading files with generators; Validating records with Pydantic.

Accepted customer records are loaded into PostgreSQL. The `customers` table has a unique constraint on `email`, and each record holds an email and a plan. The load must:

- be safe to rerun: yesterday's file sometimes arrives twice;
- leave nothing half-loaded when it fails partway;
- update a customer's plan when the file has a new one;
- keep personal data, such as emails, out of the logs.

The load starts from this code. `rows` is a list of `(email, plan)` tuples, `batch_id` names the file, `DATABASE_URL` is the connection string, and each option changes the SQL, the log line or the loop.

```
with psycopg.connect(DATABASE_URL) as conn:
    with conn.cursor() as cur:
        cur.executemany(SQL, rows)
logger.info("loaded batch=%s rows=%s",
            batch_id, len(rows))
```

Revisit: Loading with upserts; Keeping sensitive data out of prompts.

The FastAPI service serves the loaded customers and asks the Spring Boot API for their orders. Its outbound client is configured from settings:

```
spring = httpx.Client(
    base_url=settings.spring_base_url,
    headers={"Authorization":
             f"Bearer {settings.spring_token}"},
    timeout=httpx.Timeout(5.0, connect=2.0))


@app.get("/customers/{customer_id}",
         response_model=CustomerOut)
def read_customer(customer_id: int,
                  db=Depends(get_db)):
    row = db.fetch_customer(customer_id)
    if row is None:
        raise HTTPException(
            status_code=404, detail="Not found")
    return row


@app.get("/customers/{customer_id}/orders")
def customer_orders(customer_id: int):
    try:
        url = f"/customers/{customer_id}/orders"
        response = spring.get(url)
        response.raise_for_status()
    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504, detail="Timed out")
    except (httpx.TransportError,
            httpx.HTTPStatusError):
        raise HTTPException(
            status_code=502, detail="Failed")
    return response.json()
```

Three requests arrive:

1. `GET /customers/abc`
2. `GET /customers/99`, and customer 99 is not in the database.
3. `GET /customers/7/orders`, while the Spring Boot API takes 30 seconds to answer.

Revisit: FastAPI routes; Calling the Spring Boot API from FastAPI.

## Recap

- A generator is single-use: once a loop has exhausted it, another pass yields nothing and raises no error. Call the generator function again for a fresh pass.
- Model output is untrusted input. `model_validate_json` raises `ValidationError` for invalid JSON, a missing required field or a lossy conversion; default lax mode still converts safe values.
- A unique key with an `ON CONFLICT` upsert, inside one connection block, makes a load rerunnable and all or nothing. Log batch names and counts, never records.
- FastAPI checks typed parameters before your function runs, and `HTTPException` sends the status you choose. Set an httpx timeout and catch `TimeoutException` before `TransportError`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The `ticket_id` values on the first two lines.

Next step: For each one, decide whether lax mode can turn it into an `int` without losing anything, or must reject it.

Another hint Hint 2 of 2 for Activity 2

Where to act: The last two lines of the file and the final `list(replies)`.

Next step: Ask what `model_validate_json` does with a reply that lacks a required field and with text that is not JSON. Then ask what a generator yields once a `for` loop has already run it to the end.

Where to act: The SQL statement and the logging line in each option.

Next step: For each option, ask what happens to a customer who is already in the table, and what text ends up in the log file.

Another hint Hint 2 of 2 for Activity 3

Where to act: The option that calls `conn.commit()` inside its loop.

Next step: Picture the run failing on the 500th row of 1,000. Decide which rows are already committed and which are rolled back, compared with one `with` block around the whole batch.

Where to act: Request 1 and the type of `customer_id`.

Next step: Decide whether FastAPI can turn `abc` into an `int`, and which status it returns before your function runs when a path parameter fails validation.

Another hint Hint 2 of 2 for Activity 4

Where to act: Request 3, the `timeout` on the client and the order of the `except` clauses.

Next step: Decide what httpx raises when no reply comes within 5 seconds, then walk down the `except` clauses and stop at the first one that matches that exception.

Quick reference Close Cheat sheet Python data-pipeline and service syntax from these scenarios, with generic examples Command or syntaxWhat it doesExample `yield` valueA generator function: it produces values one pass at a time`def read_rows(path):` Model`.model_validate_json(`text`)`Parses and validates one JSON string; raises `ValidationError``item = Item.model_validate_json(line)` `ON CONFLICT (`key`) DO NOTHING` / `DO UPDATE SET`Skips or overwrites a row whose key already exists`... ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty` `with psycopg.connect(`url`) as conn:`Commits when the block ends cleanly, rolls back on an exception`with psycopg.connect(dsn) as conn:` `logger.info("%s",`name`)`Logs variable data through arguments, not string joins`logger.info("loaded batch=%s", batch_id)` `@app.get("/items/{`item_id`}")`Declares a typed path parameter`def read_item(item_id: int):` `raise HTTPException(status_code=`n`, detail=`text`)`Sends the status you choose`raise HTTPException(status_code=409, detail="Duplicate")` `except httpx.TimeoutException:`Catches an httpx timeout error`except httpx.HTTPStatusError:`

## Sources

Checked against these live official documentation pages on 2026-11-19. Behaviour was not run in this review; see the page's freshness note.

- Python: Functional programming HOWTO
- Python: json
- Pydantic: Models
- Pydantic: Conversion table
- Pydantic: Validation errors
- PostgreSQL: INSERT
- psycopg 3: Transactions management
- psycopg 3: Cursor classes
- Python: Logging HOWTO
- FastAPI: Path parameters
- FastAPI: Handling errors
- HTTPX: Timeouts
- HTTPX: Exceptions

## Static interaction alternatives

### predict

Question: json.loads('{"id": 7}') returns what? Options: a dict {'id': 7}; the same text as a str; a list ['id']; None. Answer: a dict {'id': 7}. A JSON object becomes a Python dict.

### mcq

Question: what does the script print? Options: A 2 2 0; B 1 3 4; C 0 4 0; D 1 3 0. Answer: D. Lax mode turns "12" into 12, so only the first reply is accepted; 13.5 has a fractional part, the third reply lacks label, and not json is invalid JSON, so three raise ValidationError. The loop exhausted the generator, so the last count is 0.

### mcq

Question: which load meets all four requirements? Options: A the ON CONFLICT (email) DO NOTHING upsert; B the ON CONFLICT (email) DO UPDATE SET plan = EXCLUDED.plan upsert with the rest as shown; C the DO UPDATE upsert with the log line logger.info("loaded %s", rows); D the DO UPDATE upsert with no with block and a commit after each row. Answer: B. It inserts new customers and updates existing plans, the connection block commits the batch once or rolls it back, and the log line holds only the batch name and a count.

### mcq

Question: which status codes do the three requests get, in order? Options: A 400, 404, 504; B 422, 404, 502; C 422, 404, 504; D 422, 404, then a 200 after 30 seconds. Answer: C. abc is not an int, so validation returns 422 before read_customer runs; the missing row raises the 404 HTTPException; the 5-second timeout raises TimeoutException, which the first except turns into 504.
