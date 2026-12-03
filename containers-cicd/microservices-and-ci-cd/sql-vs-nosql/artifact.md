# Reading: SQL vs NoSQL

## Objectives

- Contrast a relational (SQL) store with document and key-value (NoSQL) stores on schema, querying and consistency
- Choose a store type for a described service's data and justify the choice from its access pattern
- Explain how database-per-service lets two services use different store types

## Teaching

| Store | Schema | Querying | Consistency |
| --- | --- | --- | --- |
| Relational | Declared up front | Rich SQL, joins | ACID: writes across rows succeed or fail together |
| Document | Flexible per document | By fields inside a document | Often narrower transaction scope |
| Key-value | None for the value | Mostly get and put by key | Varies; simple operations |

Start from how the data is read and written (its access pattern). For example, a feature flag is only looked up by its name: key-value.

Database per service has a side effect: each service can choose its own store type. Using several types in one system is called polyglot persistence.

Each store type is one more thing to learn, back up and run.

The `reports` service stores report results as nested records. Fields change between report versions, pages filter by region and date, and nothing joins to another service’s data.

## Recap

- Relational: declared schema, rich SQL, ACID across rows.
- Document: flexible fields and field queries. Key-value: simple, fast access by key.
- Database per service lets each service pick its own store type, at the cost of more to run.

## Cheat sheet

Where to act: Try the shared setup first, with different stores.

Next step: Ask what one shared database means for the store type each service can use.

### Quick reference

Close

### Cheat sheet

| Term | Meaning |
| --- | --- |
| Relational | Declared schema, queried with SQL |
| Document | JSON-like records, searched by field |
| Key-value | One value under one key |
| Access pattern | How the data is read and written |

## Static interaction alternatives

### predict

Question: the shop keeps a cart per browser session. Code only reads or replaces the whole cart, by session id, and carts expire after 30 minutes. Which kind of store would you pick for the shop’s carts? Options: a document store, because a cart is always best stored as JSON; a relational database, because all real data needs SQL; a key-value store, because each access is one key to one value; a spreadsheet file on the server. Answer: a key-value store, because every access is one key to one value.

### explore

Which store fits best? Row 1, orders saved together and joined by finance: relational. Row 2, a catalog with different fields per category: document. Row 3, a rate counter read and replaced by one key: key-value.

### explore

State finder: choose a Database setup (one shared database or database per service), an orders store and a catalog store (relational or document). A box says what each setup allows. With one shared database both services use one engine; with database per service, orders can stay relational for transactions and joins while catalog uses a document store for varying fields.

### mcq

Question: reports stores nested records whose fields change between versions; pages filter by region and date; nothing joins to another service’s data. Which choice would you defend in review? Options: document, because records nest and vary and pages filter by field; relational, because SQL is always the safer choice; key-value, because it has the lowest latency; reuse the Spring database to avoid running another database. Answer: document.
