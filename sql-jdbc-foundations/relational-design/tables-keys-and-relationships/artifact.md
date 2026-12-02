# Tables, keys and relationships

## Objectives

- Identify a table's primary key and explain why its values must be unique and never null
- Predict which inserts and deletes a foreign key rejects when it links a child table to a parent table
- Classify a relationship between two entities as one-to-many or many-to-many, and name the junction table a many-to-many relationship needs

## Teaching

A table stores one kind of thing, and each row is one of them. The primary key is the column whose value identifies a row, like `authors.id`.

PostgreSQL requires every primary key value to be unique and not null. Two rows with the same id, or a row with no id, could not be told apart.

PostgreSQL calls rules like these constraints and names each one, such as `authors_pkey`. Its error messages say relation for a table.

```
CREATE TABLE authors (
    id   integer PRIMARY KEY,
    name text NOT NULL
);
```

`books.author_id` is a foreign key: it `REFERENCES authors (id)`. The table that holds the foreign key is the child, and the table it points at is the parent.

| Change | What PostgreSQL does |
| --- | --- |
| Add a book whose author does not exist | Rejects it: the link would point at nothing |
| Delete an author that a book still points at | Rejects it by default. Delete or change the book first |
| Delete a book | Allows it: nothing points at a book |
| Add a book whose `author_id` is `NULL` | Allows it, unless the column is also `NOT NULL` |

```
CREATE TABLE books (
    id        integer PRIMARY KEY,
    title     text NOT NULL,
    author_id integer NOT NULL REFERENCES authors (id)
);
```

Here `NOT NULL` makes the link mandatory, so every book must have an author.

To find the kind of relationship, ask two questions: can one X have many Y, and can one Y have many X?

| Kind | The answers | Where the link goes |
| --- | --- | --- |
| One-to-many | One author has many books; each book has one author | A foreign key on the many side: `books.author_id` |
| Many-to-many | A member borrows many books; a book is borrowed by many members | A junction table with a foreign key to each side: `loans (member_id, book_id)` |

No single column can hold many-to-many, because one column holds one value. In the junction table, each row is one pairing.

Both kinds of relationship in the library

One-to-many and many-to-many Top: authors, one, linked to books, many; the foreign key author_id sits in books. Bottom: members linked to books through the junction table loans; loans has member_id and book_id, a foreign key to each side, so each member has many loans and each book has many loans. authors books (author_id) 1 many members loans member_id, book_id books 1 many many 1

Text version: authors one-to-many books, through `books.author_id`. Members and books are many-to-many, through the junction table `loans (member_id, book_id)`.

Same rules, new tables. A shop links each order to the customer who placed it, and the link is mandatory.

```
CREATE TABLE customers (
    id   integer PRIMARY KEY,
    name text NOT NULL
);
CREATE TABLE orders (
    id          integer PRIMARY KEY,
    customer_id integer NOT NULL
                REFERENCES customers (id)
);
```

Starting rows of `customers`

| id | name |
| --- | --- |
| 1 | Ana |
| 2 | Ben |

Starting rows of `orders`

| id | customer_id |
| --- | --- |
| 5 | 1 |
| 7 | 2 |

An `INSERT` names the table and gives one value per column, in the table's column order. A `DELETE` names the table and the rows to remove:

```
INSERT INTO tags VALUES (9, 'sale');
DELETE FROM tags WHERE id = 4;
```

## Recap

- A primary key identifies each row, so its values must be unique and never null.
- A non-null foreign key value must match an existing parent row, so PostgreSQL refuses an orphan child and, by default, a parent delete while children still point at it. Add `NOT NULL` to make the link mandatory.
- One-to-many puts the foreign key on the many side; many-to-many needs a junction table with a foreign key to each side.

The Quick reference keeps this syntax handy.

## Cheat sheet

Where to act: The statement buttons, then the log under them.

Next step: Compare each statement's id with the ids already in `authors`. A primary key value must be new, and it cannot be `NULL`.

Where to act: The statement buttons, then the log under them.

Next step: Read each refusal. A book cannot point at an author who does not exist, and an author cannot go while a book still points at them.

Where to act: The options under each relationship.

Next step: Ask whether one X can have many Y, then ask the reverse. If both answers are yes, it is many-to-many and needs a junction table.

Where to act: The lines under the first TODO.

Next step: An order can only point at a customer who already exists, so the customer's row has to be stored before the order's row.

Another hint Hint 2 of 2 for Activity 5

Where to act: The lines under the second TODO.

Next step: Ben cannot go while order 7 still points at him. Remove the child row first, then the parent.

- Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. It enforces their primary keys, foreign keys and NOT NULL columns with PostgreSQL's own error wording.
- Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.
- ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.
- Anything else is marked Not in this practice editor. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands, transactions and CREATE TABLE are not available here.
- Run is deterministic and bounded: no network, no files and no real database.

Quick reference Close Cheat sheet Keys, links and the errors they raise, with generic examples Command or syntaxWhat it doesExample `PRIMARY KEY`Makes the column the row's identity: unique and never null`sku integer PRIMARY KEY` `REFERENCES` parent `(`column`)`Makes the column a foreign key: a non-null value must match a parent row`team_id integer REFERENCES teams (id)` `NOT NULL`Refuses a row with no value in that column, so a link becomes mandatory`team_id integer NOT NULL` `INSERT INTO` table `VALUES (`…`);`Adds one row, one value per column in the table's column order`INSERT INTO teams VALUES (4, 'Ops');` `DELETE FROM` table `WHERE` condition`;`Removes only the rows that match the condition`DELETE FROM teams WHERE id = 4;` junction tableHolds one row per pairing, with a foreign key to each side of a many-to-many relationship`enrolments (student_id, course_id)` `duplicate key value violates unique constraint`A repeated primary key value`"teams_pkey"` `is not present in table`A child points at a parent that does not exist`Key (team_id)=(9)` `is still referenced from table`A parent delete blocked by its children`Key (id)=(4)` You will meet options such as `ON DELETE CASCADE` later; they change what a parent delete does to its children.

## Sources

Checked against the official PostgreSQL 18 documentation on 2026-12-02. The statement buttons show error messages recorded from a real PostgreSQL 18 server; the practice editor uses PostgreSQL's wording for the same errors.

- PostgreSQL: Table Basics
- PostgreSQL: Constraints (primary keys, foreign keys)
- PostgreSQL tutorial: Foreign Keys
- PostgreSQL: Inserting Data
- PostgreSQL: Deleting Data

## Static interaction alternatives

### predict

Question: books.author_id links each book to an author. You add a book whose author_id is 14, but no author has id 14. What does PostgreSQL do? Options: rejects the insert with an error; inserts the book with an empty author; creates author 14 automatically; inserts the book and shows a warning. Answer: it rejects the insert. The foreign key requires every non-null author_id to match an existing author, so nothing is stored and nothing is created.

### explore

Statement activity on authors (ids 11 and 12 exist). INSERT INTO authors VALUES (12, 'Toni Morrison'); is rejected: ERROR: duplicate key value violates unique constraint "authors_pkey", DETAIL: Key (id)=(12) already exists. INSERT INTO authors VALUES (NULL, 'Toni Morrison'); is rejected: ERROR: null value in column "id" of relation "authors" violates not-null constraint. INSERT INTO authors VALUES (13, 'Toni Morrison'); is accepted: INSERT 0 1.

### explore

Statement activity. Authors 11 Octavia Butler, 12 Ursula K. Le Guin and 13 Toni Morrison exist; book 31, Kindred, references author 11. INSERT INTO books VALUES (32, 'Beloved', 14); is rejected: ERROR: insert or update on table "books" violates foreign key constraint "books_author_id_fkey", DETAIL: Key (author_id)=(14) is not present in table "authors". INSERT INTO books VALUES (32, 'Beloved', 13); is accepted. DELETE FROM authors WHERE id = 11; is rejected while Kindred still references author 11: ERROR: update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books", DETAIL: Key (id)=(11) is still referenced from table "books". An order that works: DELETE FROM books WHERE id = 31; then DELETE FROM authors WHERE id = 11;

### explore

Classification activity with answers. Department and employee, where each employee works in one department: one-to-many. Order and product, where an order lists several products: many-to-many. Customer and order, where each order belongs to one customer: one-to-many. Student and course enrollment: many-to-many. The department link goes in employees, as employees.department_id. Linking orders and products needs a junction table, order_lines (order_id, product_id).

### explore

Typed statements activity. account-changes.sql starts with two TODO comments. Under them, add customer 3, Kai, and his order 8 (customer_id 3), then remove customer 2, Ben, and his order 7. Each row that others point at has to exist before them and has to outlive them, so the order of the statements matters. A correct run leaves customers Ana and Kai, and orders 5 (Ana) and 8 (Kai).
