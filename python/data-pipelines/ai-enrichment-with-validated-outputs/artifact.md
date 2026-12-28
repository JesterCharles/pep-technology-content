# AI enrichment with validated outputs

## Objectives

- Explain why model output is untrusted input, and design an enrichment step that requests JSON matching a declared schema
- Validate each model response against a Pydantic model and send invalid or failed responses to a retry or reject path instead of loading them
- Test the enrichment step offline with a fake model client that returns fixed valid and invalid responses

## Teaching

Declare the shape you want as a Pydantic model and ask the model for JSON matching `TicketTag.model_json_schema()`. Provider structured-output features make the shape more reliable, but refusals and cut-off replies can still miss it, and no schema can tell whether a value is true. So validate every reply, bound the retries, and send what still fails to a reject path.

| Reply | Validation, then path |
| --- | --- |
| `{"category": "billing", "confidence": 0.9}` | passes: load |
| `Sure! The category is billing.` | fails, not JSON: retry, then reject |
| `{"category": "billing"}` | fails, a field is missing: retry, then reject |
| `{"category": "billing", "confidence": "high"}` | fails, wrong type: retry, then reject |
| `{"category": "shipping", "confidence": 0.99}` about a billing message | passes: loads, but wrong |

Don't call a real model in tests: it costs money, needs a network and answers differently each time. The step you write next, `enrich_one(client, prompt)`, receives its client from the caller, so a test can hand it this fake, which returns fixed replies in order:

```
class FakeClient:
    def __init__(self, responses):
        self.responses = iter(responses)

    def complete(self, prompt):
        return next(self.responses)

def test_retry_then_valid():
    client = FakeClient(["not json", GOOD_JSON])
    tag = enrich_one(client, "tag this")
    assert tag is not None
```

The enrichment step calls the model, validates the text, and returns on the first valid result. A `for` loop with `range` bounds the attempts. `model_validate_json` raises `ValidationError` for invalid JSON as well as for a wrong shape, so one `except` covers both.

| Call | Gives |
| --- | --- |
| `client.complete(prompt)` | your pipeline's own client wrapper (not a provider SDK method): the model's reply text |
| `TicketTag.model_validate_json(text)` | a `TicketTag`, or a `ValidationError` for bad JSON or a wrong shape |
| `return None` after the loop | tells the caller to send the record to the reject path |

Here is the same shape on a different model, without the loop:

```
try:
    reading = Reading.model_validate_json(text)
except ValidationError:
    rejects.append(text)
```

Your task puts this shape inside the bounded loop: return the validated result on success, and let a failed attempt move on to the next one. A non-validation exception, such as a network failure, should get its own handling rather than being treated as a bad reply.

## Recap

- Model output is untrusted input. Declare the shape with a Pydantic model and ask for JSON matching its schema.
- Validate every response with `model_validate_json`. Bound the retries, then send failures to a reject path with the error.
- A schema checks shape, not truth, so review or sample the results for meaning.
- Let the step receive its client from the caller, so a fake with fixed responses can test it offline.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Fake reply choices in the simulator.

Next step: Run each reply once and note which ones reach load, then look closely at the one that loads with a poor value.

Where to act: The first `___` inside the `for` loop.

Next step: Get the reply text from the client, and keep it in a name the next lines can use.

Another hint Hint 2 of 2 for Activity 4

Where to act: Your `except` clause.

Next step: Decide which single exception class means a bad reply; the loop then needs no statement beyond a pass-through.

- This practice editor reads the call, validate, return and except shape inside the loop; it is not a Python interpreter and never calls a model.
- A passing file is traced with two fixed fake clients.
- Code in another valid form may still be flagged.

Quick reference Close Cheat sheet Pydantic and testing syntax from this topic, with generic examples Command or syntaxWhat it doesExample M`.model_json_schema()`The JSON Schema to ask the model for`schema = Reading.model_json_schema()` M`.model_validate_json(s)`Parses and validates; raises `ValidationError``r = Reading.model_validate_json(raw)` `for _ in range(n):`A bounded retry loop`for _ in range(3):` A fake clientFixed replies, in order, for offline tests`FakeClient(["not json", GOOD])`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- Pydantic: JSON Schema
- Pydantic: Models
- Claude docs: Structured outputs
- OpenAI docs: Structured outputs
- pytest: Get started

## Static interaction alternatives

### predict

Question: TicketTag declares category: str and confidence: float. A model returned text = '{"category": "billing", "confidence": "high"}'. What happens on result = TicketTag.model_validate_json(text)? Options: it raises json.JSONDecodeError on the bad value; result.confidence is the string "high"; result.confidence is 0.0, the closest float; it raises ValidationError, because "high" is not a number. Answer: it raises ValidationError. The JSON parses, but confidence fails float parsing, so the response is rejected before any code uses it.

### explore

Valid JSON loads; invalid JSON, a missing field and a wrong type fail validation, are retried up to the limit and then rejected; a well-formed but wrong category passes, because a schema cannot prove truth.

### mcq

Question: a reply still fails validation after your retry limit. What should the pipeline do? Options: load it anyway, because the model is usually right; send the record and its error to a reject path; retry until it succeeds, however long that takes; stop the whole pipeline for one bad response. Answer: send the record and its error to a reject path, so the bad output never reaches the table and a person can inspect or replay it.

### mcq

Question: FakeClient returns "not json" and then valid JSON, and test_retry_then_valid asserts enrich_one returns a result. What does a pass prove? Options: the provider will always return valid JSON; the real model returns the correct categories each time; your code retries bad text and accepts valid JSON; your API key is configured correctly for the provider. Answer: your code retries bad text and accepts valid JSON, because the fake fixes the inputs, so the test checks your control flow and validation, not the model.

### explore

Coding activity: finish enrich.py. Keep the TicketTag model, the enrich_one header, the bounded for loop and the final return None. Replace the first placeholder with a call that gets the reply text from the client; the second with a try block that validates the text and returns the result; the third with a handler for the validation error that lets the loop move on. Run checks the shape of these parts; it never runs Python or calls a model.
