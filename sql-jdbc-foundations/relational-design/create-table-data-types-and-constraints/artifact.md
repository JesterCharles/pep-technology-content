# CREATE TABLE: data types and constraints

## Objectives

- Write a CREATE TABLE statement that chooses a suitable data type for each column (integer, numeric, text or varchar, boolean, date or timestamp)
- Enforce a design's rules with PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK and DEFAULT
- Predict which INSERT a constraint rejects and identify the violated constraint from the error message

## Teaching

`CREATE TABLE` names the table, then lists each column with a data type, separated by commas. PostgreSQL refuses a value its type cannot hold.

```
CREATE TABLE products (
    sku      integer,
    label    text
);
```

| Type | Holds |
| --- | --- |
| `integer` | Whole numbers, such as ids and counts |
| `numeric(6,2)` | Exact decimals: up to 6 digits, 2 after the point. Use it for money |
| `text` | Strings of any length |
| `varchar(80)` | Strings of at most 80 characters |
| `boolean` | `true` or `false` |
| `date` | A calendar day, such as `'2026-09-01'` |
| `timestamp` | A day plus a time of day |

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

A refused insert stores nothing. The ERROR line names the rule that was broken, and the DETAIL line shows the value.

PostgreSQL calls these rules constraints. If you do not name one, PostgreSQL chooses a name that joins the table, the column and the kind of rule:

| Name ends in | Kind of rule | Example |
| --- | --- | --- |
| `_pkey` | Primary key | `loans_pkey` |
| `_key` | `UNIQUE` | `members_email_key` |
| `_check` | `CHECK` | `loans_fine_check` |
| `_fkey` | Foreign key | `loans_member_id_fkey` |

A NOT NULL refusal names the column instead, and a value the type cannot hold is refused by the type itself. In an error, “relation” means a table.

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
| `delivered` | Yes or no, and no unless the insert says otherwise |

When you run your file, the practice editor also tries a few test parcels against your table and tells you which rule let one through.

## Recap

- Choose a type per column: `integer`, `numeric` for exact money, `text` or `varchar(n)`, `boolean`, `date` or `timestamp`.
- `PRIMARY KEY`, `REFERENCES`, `NOT NULL`, `UNIQUE`, `CHECK` and `DEFAULT` turn a design's rules into rules the database enforces.
- A refused insert stores nothing; the ERROR line names the rule and the DETAIL line shows the value.

The Quick reference keeps this syntax handy. Next, practise it for real in the module's coding lab.

## Cheat sheet

Where to act: The line under each TODO, after the column's name.

Next step: Write the type between the name and the comma. Match each TODO to a row of the type table: whole number, any length, at most 80, a day.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The end of the line under each TODO, before its comma.

Next step: Match each TODO to a row of the constraint table: “identify” is one constraint, “must exist and always be given” is two, “unless the insert says otherwise” fills in a value, and “never below zero” is a condition.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Where to act: The statement buttons, then the log under them.

Next step: Run each statement once and match the ending of the constraint name in its ERROR line to the table in the reading column.

Where to act: The empty line under each TODO.

Next step: Write one column per line: its name, its type, then its constraints, and a comma after every column but the last.

Another hint Hint 2 of 2 for Activity 5

Where to act: The `weight_kg` line.

Next step: “More than zero” leaves out zero itself, unlike activity 3's “never below zero”.

- Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.
- Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.
- Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet CREATE TABLE syntax, types and constraints, with generic examples Command or syntaxWhat it doesExample `CREATE TABLE` t `(`column type, …`);`Creates a table; one column per line, commas between them`CREATE TABLE teams (id integer, label text);` `integer`, `numeric(p,s)`Whole numbers; exact decimals, s digits after the point`price numeric(8,2)` `text`, `varchar(n)`Strings of any length; strings of at most n characters`code varchar(4)` `boolean`, `date`, `timestamp`True or false; a day; a day and a time`opened_on date` `PRIMARY KEY`Identifies each row: unique and not null`id integer PRIMARY KEY` `REFERENCES` t `(`c`)`A non-null value must match a row in t`team_id integer REFERENCES teams (id)` `NOT NULL`, `UNIQUE`A value is required; no two rows share it`email text NOT NULL UNIQUE` `CHECK (`…`)`Refuses a row that makes the condition false`CHECK (stock >= 0)` `DEFAULT` valueUsed when an insert leaves the column out`active boolean DEFAULT true` Without a `DEFAULT`, a column left out of an insert is null.

## Sources

Checked against current official PostgreSQL documentation on 2026-12-02. The statement buttons show error messages recorded from a real PostgreSQL 18 server; the practice editor uses PostgreSQL's wording and default constraint names for the same errors. The manual says only that the system chooses a constraint's name, so the naming pattern is listed as unverified in this topic's review record.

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

Question: loans.fine is declared numeric(6,2) CHECK (fine >= 0). You insert a loan with a fine of -2.50. What happens? Options: PostgreSQL rejects the row with an error; it stores 0.00 instead; it stores -2.50 with a warning; it stores 2.50. Answer: it rejects the row. The CHECK is false for -2.50, so the whole row is refused and nothing is stored.

### explore

Typed CREATE TABLE activity. members.sql starts as CREATE TABLE members with the columns id, email, name and joined_on, each under a TODO and with no type. Give id a whole-number type, email a type for strings of any length, name a type for at most 80 characters and joined_on a type for a calendar day. A correct run prints CREATE TABLE.

### explore

Typed constraints activity. loans.sql starts as CREATE TABLE loans with id integer, member_id integer, due_on date NOT NULL, returned boolean NOT NULL and fine numeric(6,2) NOT NULL DEFAULT 0, with a TODO above id, member_id, returned and fine. Make id identify each loan, require a member who exists, make returned false unless stated, and keep fine from going below zero. The practice editor then tries test rows against your table.

### explore

Statement activity on members (member 1 is Ana, ana@example.com) and loans (empty). INSERT INTO members (id, email, name) VALUES (2, 'ana@example.com', 'Ben'); is refused by members_email_key, the UNIQUE rule. INSERT INTO members (id, name) VALUES (3, 'Chen'); is refused because email is NOT NULL. INSERT INTO loans (id, member_id, due_on, fine) VALUES (101, 1, '2026-11-01', -2.50); is refused by loans_fine_check. INSERT INTO loans (id, member_id, due_on) VALUES (102, 7, '2026-11-01'); is refused by loans_member_id_fkey. INSERT INTO loans (id, member_id, due_on) VALUES (103, 1, 'soon'); is refused by the date type. INSERT INTO loans (id, member_id, due_on) VALUES (100, 1, '2026-11-01'); is stored, with returned false and fine 0.00 from their defaults.

### explore

Typed CREATE TABLE activity. parcels.sql starts as CREATE TABLE parcels with five TODO comments and an empty line under each. Under them, write the columns id, depot_id, tracking, weight_kg and delivered with the types and constraints the design in the reading column asks for. The practice editor then tries test parcels against your table: a missing depot, an unknown depot, a long, empty or shared tracking code, a zero or negative weight, and a parcel that leaves delivered out.
