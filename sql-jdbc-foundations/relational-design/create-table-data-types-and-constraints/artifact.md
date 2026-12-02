# CREATE TABLE: data types and constraints

## Objectives

- Write a CREATE TABLE statement that chooses a suitable data type for each column (integer, numeric, text or varchar, boolean, date or timestamp)
- Enforce a design's rules with PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK and DEFAULT
- Predict which INSERT a constraint rejects and identify the violated constraint from the error message

## Teaching

`CREATE TABLE` names the table, then lists each column with a data type, separated by commas. PostgreSQL refuses a value its type cannot hold.

```
CREATE TABLE kits (
    sku      integer,
    label    text
);
```

| Type | Holds |
| --- | --- |
| `integer` | Whole numbers, such as ids and counts |
| `numeric(6,2)` | Exact decimals: up to 6 digits, 2 after the point. Use it for money |
| `text` | Strings of any length |
| `varchar(n)` | Strings of at most n characters |
| `boolean` | `true` or `false` |
| `date` | A calendar day, such as `'2026-09-01'` |
| `timestamp` | A day plus a time of day |

From Java: `integer` is like `int`, `numeric` like `BigDecimal`, `text` and `varchar` like `String`, `boolean` like `boolean`, and `date` like `LocalDate`.

Constraints go after a column's type, and a column can have several. Each one turns a rule from the design into a rule PostgreSQL enforces.

| Constraint | Enforces | Example |
| --- | --- | --- |
| `PRIMARY KEY` | The column identifies each row: unique and never null | `sku integer PRIMARY KEY` |
| `REFERENCES` t `(`c`)` | A non-null value must match a row in another table | `REFERENCES teams (id)` |
| `NOT NULL` | A value is required | `label text NOT NULL` |
| `UNIQUE` | No two rows share the value; empty values are allowed | `code text UNIQUE` |
| `CHECK (`…`)` | The condition must not be false | `CHECK (stock >= 0)` |
| `DEFAULT` value | Fills in the value when an insert leaves the column out | `DEFAULT true` |

`members` already exists, with Ana as member 1. A foreign key checks only a value that is there, so a link that must always be given needs `NOT NULL` as well.

The library's tables now hold every rule. `members` also gained a library card number, which no two members share:

| Column of members | Rule |
| --- | --- |
| `id` | Identifies each member |
| `email`, `name` | Always given |
| `card_no` | Always given, and no two members share it |
| `joined_on` | Today's date, unless the insert gives one |

`loans` holds the rules from activity 3. Member 1, Ana, with card `C-1001`, is the only member, and there are no loans yet.

An `INSERT` can name the columns it fills, as in `INSERT INTO t (a, b) VALUES (1, 2);`. A column it leaves out gets its `DEFAULT`, or null if it has none.

A refused insert stores nothing. Its `ERROR` line names the broken rule, and the `DETAIL` line shows the value. PostgreSQL calls these rules constraints. If you do not name one, it chooses a name that joins the table, the column (none for a primary key) and the kind of rule:

| Name ends in | Kind of rule | Example |
| --- | --- | --- |
| `_pkey` | Primary key | `loans_pkey` |
| `_key` | `UNIQUE` | `members_card_no_key` |
| `_check` | `CHECK` | `loans_fine_check` |
| `_fkey` | Foreign key | `loans_member_id_fkey` |

A `NOT NULL` refusal names the column instead, and a value the type cannot hold is refused by the type itself. In an error, “relation” means a table.

A delivery app needs a table for parcels. Its depots already exist:

Rows of `depots` (`id` is its primary key)

| id | city |
| --- | --- |
| 1 | Leeds |
| 2 | York |

The design for `parcels`, column by column:

| Column | Rule |
| --- | --- |
| `id` | A whole number that identifies each parcel |
| `depot_id` | The depot the parcel is at; always given, and it must exist |
| `tracking` | At most 12 characters, always given, and never shared by two parcels |
| `weight_kg` | An exact weight with two decimal places, more than zero |
| `delivered` | `true` or `false`, and `false` unless the insert says otherwise |

When you run your file, the practice editor also tries a few test parcels against your table and tells you which rule let one through.

## Recap

- Choose a type per column: `integer`, `numeric` for exact money, `text` or `varchar(n)`, `boolean`, `date` or `timestamp`.
- `PRIMARY KEY`, `REFERENCES`, `NOT NULL`, `UNIQUE`, `CHECK` and `DEFAULT` turn a design's rules into rules the database enforces.
- A refused insert stores nothing; the `ERROR` line names the rule and the `DETAIL` line shows the value.

The Quick reference keeps this syntax handy. Next, practise it for real in the module's coding lab.

## Cheat sheet

Where to act: The line under each TODO, after the column's name.

Next step: Write the type between the name and the comma. Match each TODO to a row of the type table: whole number, any length, at most 80, a day.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. A statement the editor cannot read is shown as a syntax error with the line where it stopped, so check that line and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The end of the line under each TODO, before its comma.

Next step: Match each TODO to a row of the constraint table: “identify” is one constraint, “must exist and always be given” is two, “unless the insert says otherwise” fills in a value, and “never below zero” is a condition.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. A statement the editor cannot read is shown as a syntax error with the line where it stopped, so check that line and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The options under each insert.

Next step: Compare each insert with the rules: is an identity or a card number repeated, a required column left out, a value outside a condition, a link to a missing row, or a value its type cannot hold?

Where to act: The empty line under each TODO.

Next step: Write one column per line: its name, its type, then its constraints, and a comma after every column but the last.

Another hint Hint 2 of 2 for Activity 5

Where to act: The `weight_kg` line.

Next step: “More than zero” leaves out zero itself, unlike activity 3's “never below zero”.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. A statement the editor cannot read is shown as a syntax error with the line where it stopped, so check that line and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet CREATE TABLE syntax, types and constraints, with generic examples Command or syntaxWhat it doesExample `CREATE TABLE` t `(`column type, …`);`Creates a table; one column per line, commas between them`CREATE TABLE teams (id integer, label text);` `integer`, `numeric(p,s)`Whole numbers; exact decimals, s digits after the point`total numeric(7,2)` `text`, `varchar(n)`Strings of any length; strings of at most n characters`code varchar(4)` `boolean`, `date`, `timestamp`True or false; a day; a day and a time`opened_on date` `PRIMARY KEY`Identifies each row: unique and not null`id integer PRIMARY KEY` `REFERENCES` t `(`c`)`A non-null value must match a row in t`team_id integer REFERENCES teams (id)` `NOT NULL`, `UNIQUE`A value is required; no two rows share it`badge text NOT NULL UNIQUE` `CHECK (`…`)`Refuses a row that makes the condition false`CHECK (stock >= 0)` `DEFAULT` valueUsed when an insert leaves the column out`active boolean DEFAULT true` Without a `DEFAULT`, a column left out of an insert is null.

## Sources

Checked against the official PostgreSQL 18 documentation on 2026-12-02. The error lines quoted in activity 4 follow messages recorded from a real PostgreSQL 18 server; the card-number line uses the same wording for its own column. The practice editor uses PostgreSQL's wording and default constraint names, and leaves out psql's LINE and caret lines. The manual says only that the system chooses a constraint's name, so the naming pattern is listed as unverified in this topic's review record.

- PostgreSQL reference: CREATE TABLE
- PostgreSQL: Data Types
- PostgreSQL: Numeric Types
- PostgreSQL: Character Types
- PostgreSQL: Date/Time Types
- PostgreSQL: Boolean Type
- PostgreSQL: Default Values
- PostgreSQL: Constraints

## Static interaction alternatives

### predict

Question: the library's loans table has a rule that a fine can never be below zero. You insert a loan with a fine of -2.50. What happens? Options: it refuses the row; it stores 0.00 in place of -2.50; it stores -2.50 with a warning; it stores 2.50 without the sign. Answer: it refuses the row. The rule is false for -2.50, so PostgreSQL refuses the whole row and stores nothing.

### explore

Typed CREATE TABLE activity. members.sql starts as CREATE TABLE members with the columns id, email, name and joined_on, each under a TODO and with no type. Give id a whole-number type, email a type for strings of any length, name a type for at most 80 characters and joined_on a type for a calendar day. A correct run prints CREATE TABLE.

### explore

Typed constraints activity. loans.sql starts as CREATE TABLE loans with id integer, member_id integer, due_on date NOT NULL, returned boolean NOT NULL and fine numeric(6,2) NOT NULL DEFAULT 0, with a TODO above id, member_id, returned and fine. Make id identify each loan, require a member who exists, make returned false unless stated, and keep fine from going below zero. The practice editor then tries test rows against your table.

### explore

Prediction activity with answers. Member 1 is Ana with card C-1001; loans is empty. Inserting member 1 again (Kai) is refused by members_pkey, the primary key. Inserting Ben with card C-1001 is refused by members_card_no_key, the UNIQUE rule on card_no. Inserting Chen with no email is refused by NOT NULL on email. A loan with a fine of -2.50 is refused by loans_fine_check, the CHECK rule on fine. A loan for member 7 is refused by loans_member_id_fkey, the foreign key. A loan due 'soon' is refused by the date type. Loan 100 for member 1 is stored, and its defaults fill in returned (false) and fine (0.00).

### explore

Typed CREATE TABLE activity. parcels.sql starts as CREATE TABLE parcels with five TODO comments and an empty line under each. Under them, write the columns id, depot_id, tracking, weight_kg and delivered with the types and constraints the design in the reading column asks for. The practice editor then tries test parcels against your table: a missing depot, an unknown depot, a long, empty or shared tracking code, a zero or negative weight, and a parcel that leaves delivered out.
