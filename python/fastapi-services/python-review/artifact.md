# Python review

## Objectives

- Retrieve and apply Python syntax, collections, mutability, exceptions and pytest on mixed practice tasks without new material
- Trace a small extract, validate, load and serve flow end to end and locate where a described defect (aliasing, missing validation or missing timeout) would surface

## Teaching

Catch the narrowest exception you can handle, and let the rest propagate. In pytest, a plain `assert` reports both sides when it fails, and `pytest.raises` checks that an exception is raised inside its block.

The course built one flow: extract with generators, validate with Pydantic, load with upserts, serve with FastAPI, and call Spring Boot with httpx. A defect often surfaces later than where it was written, so ask which stage should have caught it.

A default value is evaluated once, when `def` runs, so a list used as a default is then shared by every call that leaves it out. Two names for one list, the way `base` and `copy` shared one in the opening question, are the same effect at a smaller scale.

## Recap

- Passing a list shares one object. A mutable default is shared across calls too.
- An exception caught inside a function never reaches a caller or `pytest.raises`.
- A record moves through extract, validate, load, serve, and an API may call upstream. Locate a defect by the stage that should have caught it.
- Missing validation belongs to validate, and a missing timeout belongs to the outbound call, even if each first surfaces elsewhere.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The Trace output in the simulator.

Next step: Start from the missing validation defect, and look at the first stage where bad data could have been refused.

Where to act: The `def` line of `add_record`.

Next step: Choose a default that is not a mutable object.

Another hint Hint 2 of 2 for Activity 4

Where to act: The first line inside `add_record`.

Next step: Test for that default, and only then make a new list.

- This practice editor reads the default, the check for it and the append and return; it is not a Python interpreter.
- A passing file is traced over two fresh calls and one call that passes its own list.
- It reads shape, not meaning: code in another valid form may still be flagged.

Quick reference Close Cheat sheet Where a defect likely lives, and which page to revisit Command or syntaxWhat it doesExample Rows change togetherExtract or shared objectMutability and aliasing Bad values reach a tableValidateCleaning and validating records with Pydantic and type hints Duplicates after a rerunLoadLoading into a staging table with upserts Empty second passExtractReading CSV and JSON files with generators Requests hang or give 500Call upstreamCalling the Spring Boot API from FastAPI

## Sources

Sources checked on 2026-11-04. This page was checked against these official pages.

- Python FAQ: Why are default values shared between objects?
- Python reference: Function definitions
- pytest: Assertions
- Python tutorial: Errors and exceptions
- FastAPI: Response model
- httpx: Timeouts

## Static interaction alternatives

### predict

Question: add_tag appends to the list it is given and returns it. After copy = add_tag(base, "paid") with base = ["new"], what does print(base, copy is base) print? Options: ['new', 'paid'] False; ['new'] False; ['new', 'paid'] True; ['new'] True. Answer: ['new', 'paid'] True. The function receives a reference to the same list, so append changes base and it returns that same object.

### mcq

Question: parse_qty returns int(text) and returns 0 when it catches ValueError; a test expects pytest.raises(ValueError) around parse_qty("two"). What does pytest report? Options: the test passes because 0 counts as a failure; the test passes because int("two") raises ValueError; the test errors with NameError; the test fails because parse_qty catches ValueError. Answer: the test fails. The except returns 0, so nothing is raised inside the pytest.raises block.

### explore

Model of the flow extract, validate, load, serve, call. A shared list reused across records belongs to extract or validate code and shows as rows changing together. A missing validation lets a bad value load, and it surfaces at serve as a response-model error or wrong data. A missing timeout belongs to the outbound call and surfaces as requests failing with a 500 or hanging.

### mcq

Question: staging holds qty values like "two", and later a results route returns 500 errors for those rows. Which stage should have refused them? Options: validate, with a model that has qty as int; serve, by catching the 500 and returning an empty list; extract, by converting every value; call upstream, by retrying. Answer: validate. Rejection belongs before loading, with the row and its errors recorded.

### explore

Coding activity: fix collect.py. Keep the name add_record, its parameters record and seen, seen.append(record) and return seen. Change the default for seen, and add a check inside the function that makes a new list when none was passed. Run checks the shape of these parts; it never runs Python.
