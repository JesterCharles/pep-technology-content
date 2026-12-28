# Keeping sensitive data out of prompts

## Objectives

- Identify the personal and secret fields in a record that must not be sent to an external AI service
- Minimize a record before it goes into a prompt by dropping, masking or pseudonymizing those fields
- Keep secrets and personal data out of the logs and error messages that the enrichment step writes

## Teaching

Personal data identifies a person: names, emails, phone numbers, addresses, card numbers and free text that mentions them. Secrets, such as API keys, tokens and passwords, grant access and must never be sent.

Start from the task. To tag a ticket, the model needs the message, not the sender. Three tools, in order of preference:

| Tool | What it does | Use it when |
| --- | --- | --- |
| Drop | removes the field from the prompt | the task does not use it |
| Mask | replaces personal data inside text with a placeholder such as `[email]` | the task needs the text |
| Pseudonymize | swaps an internal key for a random reference; the mapping stays on your side | you must join the result back |

Follow your organization policy and your provider agreement on what may be sent at all.

A sensitive value can leave through the prompt, a retry, a debug print, an exception message, a saved reject record or a test fixture. Before shipping an enrichment step, follow one record through every place it is written, and keep rejects in access-controlled storage.

| Where a value is written | Keep it to |
| --- | --- |
| The prompt | what the task needs, masked |
| Retries and debug prints | references, counts and error types |
| Exception messages | no record values |
| Saved reject records | access-controlled storage |
| Tests and examples | made-up data |

Keep secrets in environment variables, never in prompts or source.

Minimizing the prompt is not enough if your logs keep the original. Log files are often copied, shared and stored for a long time. Log identifiers and counts, not records, prompts or tokens.

The same goes for exceptions: an error message built from a record copies it into every log and alert it reaches.

```
logger.info("loaded batch=%s rows=%s",
            batch_id, row_count)
```

| What you log about an error | What ends up in the log |
| --- | --- |
| `str(err)` | its message text, which can quote the record |
| `repr(err)` | its class and its message |
| `type(err).__name__` | its class name only, such as `TimeoutError` |
| `logger.exception(…)` | a traceback that ends with the message |

## Recap

- Identify personal fields and secrets. Free text can contain personal data too.
- Send only what the task needs: drop first, mask what remains, and pseudonymize to join results back, keeping the mapping on your side.
- Secrets are never sent. Check your organization policy and provider agreement for what may be sent at all.
- Keep logs and error messages to references, counts and error types, and follow one record through every place it is written.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The field choices in the simulator.

Next step: Start by dropping every field, then add back only what tagging a ticket really needs.

Where to act: The first `___`, in the success path.

Next step: List the two values worth keeping for later debugging, then pass them as logging arguments.

Another hint Hint 2 of 2 for Activity 4

Where to act: The second `___`, under `except`.

Next step: Ask what `str(e)` might contain, then log only what kind of error it was, with the reference.

- This practice editor checks the names it can see in each logger call in this function and traces them over a sample record; it is not a Python interpreter.
- A value formatted into the string before the call, or a renamed copy of the record, is not traced.
- Code in another valid form may still be flagged.

Quick reference Close Cheat sheet Data-minimizing patterns from this topic, with generic examples Command or syntaxWhat it doesExample `os.environ["API_TOKEN"]`Reads a secret from the environment, so it never sits in code or a prompt`token = os.environ["API_TOKEN"]` Drop a fieldLeaves an email, phone or card digits out of the prompt`{"message": rec["message"]}` MaskReplaces personal data inside free text with a placeholder`"call [phone]"` PseudonymizeSwaps an internal id for a random reference kept on your side`ref = make_ref(customer_id)` `logger.info("… %s", value)`Logs references and counts, passed as arguments`logger.info("loaded batch=%s", batch_id)`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- OWASP GenAI: LLM02 Sensitive Information Disclosure
- Claude Code docs: Data usage
- Python docs: Logging HOWTO
- Python docs: logging

## Static interaction alternatives

### predict

Question: record holds an id, an email, card_last4 and a message; prompt = f"Tag this support ticket: {record}" is passed to client.complete. What does the external service receive? Options: all of it, because the email and card digits are now in the prompt text; only message; only the id; nothing sensitive, because the client strips personal data. Answer: all of it. Formatting a dict writes every key and value into the string, and the string is what is sent.

### explore

Simulator: a support record has id, email, card_last4, api_token and message fields. The preview shows the prompt built from your choices and warns about any personal field or secret sent. The message also contains an email address, which masking replaces with a placeholder.

### mcq

Question: to tag a support ticket and join the tag back to the record, what should the prompt contain? Options: the message as is, with no changes; the whole record, because the provider is trusted; the message, emails masked, plus a random reference; only the random reference, without the message. Answer: the message with emails masked, plus a random reference. The task still works, the identity stays on your side, and the reference joins the result back.

### mcq

Question: the prompt is built with build_minimal_prompt(record) and is masked; on EnrichmentError the code calls logger.error("failed for %s", record) and re-raises. What is the most serious remaining leak? Options: the prompt is masked; the error log keeps the full record; the raise statement re-raises the exception; wrapping the call in a try block. Answer: the error log keeps the full record, so every failure copies personal data into the logs even though the prompt is clean.

### explore

Coding activity: finish tagging.py. Keep the tag function, its reference, prompt and try block. Replace the first placeholder with a logger call that logs the reference and the category; the second, under the except line, with a logger call that logs the reference and what kind of error it was, without its message or traceback. Run checks the values passed to each logger call; it never runs Python.
