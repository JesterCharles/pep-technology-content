# Cleaning and validating records with Pydantic and type hints

## Objectives

- Define a Pydantic model with type-hinted required, optional and defaulted fields for one input record
- Validate raw records, separating accepted rows from rejected rows by catching ValidationError and recording its error details
- Normalize a field with a field validator and predict which raw inputs Pydantic converts and which it rejects

## Teaching

A Pydantic model turns type hints into checks that run on every record.

| Field | Declared as | When the key is absent |
| --- | --- | --- |
| Required | `email: str` | a `ValidationError` of type `missing` |
| Optional | `age: int \| None = None` | `None` |
| Defaulted | `vip: bool = False` | `False` |

In the default lax mode, Pydantic converts values when the conversion is safe: `"12"` becomes `12`. It rejects lossy or unparseable values with a `ValidationError` naming the field, the error type and a message.

`@field_validator("email")` with `@classmethod` runs your function for that field. `@classmethod` makes the method belong to the class, so its first parameter is the class (`cls`), not an object (`self`). By default it runs after the type check, so `v` is already a `str`. Return the value you want stored. Raising `ValueError` turns into a `ValidationError` for that field.

```
class Contact(BaseModel):
    email: str

    @field_validator("email")
    @classmethod
    def normalize(cls, v):
        v = v.strip().lower()
        if "@" not in v:
            raise ValueError("email needs @")
        return v
```

One bad record should not stop a pipeline. Validate inside the loop, catch only the validation error, and keep the raw record with its details so someone can inspect or replay it. `err.errors()` returns a list of dicts with `loc`, `type` and `msg`.

| Row | Where it goes |
| --- | --- |
| Valid | becomes an `Order` and carries on |
| Fails validation | set aside with the raw row and its error details |
| Raises anything else | not caught: a bug should stop the run |

## Recap

- A field with no default is required; `T | None = None` makes it optional; a value after `=` is its default.
- The default lax mode converts safe values and rejects lossy ones with a `ValidationError`.
- Validate per record, catch only the validation error, and keep the raw row with its details.
- `@field_validator` returns the value to store; a `ValueError` inside it becomes a `ValidationError`.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The raw `qty` values in the simulator.

Next step: Try each value in turn and note which ones produce an error type rather than a number.

Where to act: The `___` under the first TODO in the loop.

Next step: Start a `try` block, and in it build the model from `raw` using keyword unpacking.

Another hint Hint 2 of 2 for Activity 4

Where to act: Your `except` clause.

Next step: Name the exact exception class and bind it, so you can read its error details when you record the reject.

- This practice editor reads the coupon field line and the try, except and append shape inside the loop; it is not a Python interpreter.
- A passing file is traced over three sample rows with recorded Pydantic results.
- It reads shape, not meaning, and does not read imports: code in another valid form may still be flagged.

Quick reference Close Cheat sheet Pydantic syntax from this topic, with generic examples Command or syntaxWhat it doesExample `class` M`(BaseModel):`Declares a model from type hints`class Customer(BaseModel):` name`: T | None = None`An optional field`age: int | None = None` M`(**d)`, M`.model_validate(d)`Builds and validates from a dict`Customer(**record)` err`.errors()`A list of dicts with `loc`, `type` and `msg``[{"loc": ("age",), "type": "int_parsing", …}]` `@field_validator("f")` + `@classmethod`Normalizes one field`def tidy(cls, v): return v.strip()` `qty: int` given `"12"`, `12.5`, `"x"`Lax-mode results`12`, `int_from_float`, `int_parsing`

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- Pydantic: Models
- Pydantic: Validators
- Pydantic: Validation errors
- Python docs: typing

## Static interaction alternatives

### predict

Question: an Order model declares qty as int and is built with qty="12". What does print(repr(order.qty)) print? Options: a ValidationError, because a string is not an int; '12'; 12; a TypeError from Python itself. Answer: 12. Pydantic converts a clean numeric string to int in its default lax mode; strict mode would reject it, and Python itself does not enforce type hints.

### explore

Results for qty: int, recorded from Pydantic 2. Accepted: "12" gives 12, " 7 " gives 7, 12.0 gives 12. Rejected: 12.5 gives int_from_float, "12.5" and the empty string give int_parsing, None gives int_type, a missing key gives missing.

### mcq

Question: with qty: int in the default mode, which raw value is rejected? Options: the string "12.5"; the string "12"; the float 12.0; the string " 7 ". Answer: the string "12.5". It cannot parse as an integer, so Pydantic reports int_parsing; "12" and 12.0 convert to 12, and " 7 " becomes 7.

### mcq

Question: Contact's field validator strips and lowercases email and raises ValueError when there is no @. What do Contact(email="  Ada@X.org ").email and Contact(email="  nobody  ") do? Options: both raise TypeError, because normalize is a classmethod; the first gives "  Ada@X.org " and the second "  nobody  "; the first gives "ada@x.org" and the second raises a plain ValueError; the first gives "ada@x.org" and the second raises ValidationError. Answer: the first gives "ada@x.org"; the second raises ValidationError, because Pydantic wraps a ValueError raised inside a validator.

### explore

Coding activity: finish validate.py. Keep the Order model and the split_orders function. Replace the first placeholder with an optional coupon field that may be absent; the second with a try block that builds an Order from raw and adds it to good; the third with a handler for the validation error that adds the raw row and its error details to bad. Run checks the shape of these parts; it never runs Python.
