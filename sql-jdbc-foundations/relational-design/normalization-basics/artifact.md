# Normalization basics

## Objectives

- Spot repeated or multi-valued data in a table and describe the update, insert or delete anomaly it causes
- Split such a table into related tables so that each fact is stored once and linked by keys

## Teaching

Ana's email appears once per loan. It is one fact stored in two places, so every change must reach every copy, in exactly the same way.

Miss one copy and the sheet contradicts itself: which email is right? This is an update anomaly.

Repeated facts cause three kinds of anomaly, and a crowded cell causes a fourth problem.

| Problem | What goes wrong |
| --- | --- |
| Update anomaly | One fact in many rows must change everywhere, or the copies disagree |
| Insert anomaly | You cannot store one fact without another, such as a member with no loan |
| Delete anomaly | Removing one row also removes a fact you wanted to keep |
| Multi-valued cell | Several values crowd one cell, such as two titles; keep one value per cell, and give a repeating group rows of its own |

The loan sheet

| loan_id | member_name | member_email | book_title | due_on |
| --- | --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Kindred | 2026-11-01 |
| 2 | Ana | ana@example.com | Beloved | 2026-11-08 |
| 3 | Ben | ben@example.com | Kindred | 2026-11-03 |

Normalization moves each group of related facts into its own table, with a primary key, and links the tables with foreign keys.

To place a column, ask whose fact it is. A fact about a member goes in `members`, and a fact about a book goes in `books`. A fact about one loan stays in `loans`, which points at the member and the book by key.

The loan sheet before the split

| loan_id | member_name | member_email | book_title | due_on |
| --- | --- | --- | --- | --- |
| 1 | Ana | ana@example.com | Kindred | 2026-11-01 |
| 2 | Ana | ana@example.com | Beloved | 2026-11-08 |
| 3 | Ben | ben@example.com | Kindred | 2026-11-03 |

A small hotel keeps its bookings in one sheet. Mia has stayed twice, and room 12 has been booked twice, so her details and the room's type are each stored twice.

The hotel's bookings sheet

| booking_id | guest_name | guest_email | room_no | room_type | nights |
| --- | --- | --- | --- | --- | --- |
| 1 | Mia | mia@example.com | 12 | double | 2 |
| 2 | Leo | leo@example.com | 14 | single | 1 |
| 3 | Mia | mia@example.com | 12 | double | 3 |

The split keeps `bookings`, which already points at its room by `room_no`, and adds two tables: `guests`, keyed by a new `id`, and `rooms`, keyed by `room_no`.

## Recap

- A fact repeated in many rows causes update, insert and delete anomalies, and a cell holding several values hides facts.
- Split the table so each fact is stored once, in the table it describes, with one value per cell.
- Link the new tables with primary and foreign keys, so nothing is lost by the split.

The Quick reference keeps these rules handy.

## Cheat sheet

Where to act: The change buttons, then the sheet above them.

Next step: Try the one-row change first and compare Ana's two rows. Then put the sheet back and change every row.

Where to act: The options under each situation.

Next step: Ask what went wrong: a change that missed a copy (update), something you could not add (insert), something lost (delete), or two values in one cell.

Where to act: The options under each column.

Next step: Ask “whose fact is this?”: a member's, a book's, or one loan's.

Where to act: The select under each column.

Next step: Ask whose fact each column is: a guest's, a room's, or one booking's.

Another hint Hint 2 of 2 for Activity 5

Where to act: The `guest_id` column.

Next step: In a one-to-many link the foreign key goes on the many side. Ask: can one guest have many bookings, or can one booking have many guests?

Quick reference Close Cheat sheet Normalization problems and fixes, with generic examples PatternWhat it meansExample Update anomalyOne fact in many rows, so a change can miss a copyA supplier's phone on every product row Insert anomalyOne fact cannot be stored without anotherA supplier with no products yet Delete anomalyRemoving a row also removes a fact you needDeleting the last product loses its supplier Multi-valued cellSeveral values in one cell`'red, blue'` in a `colours` cell Split by whose fact it isEach table holds the facts about one kind of thing`suppliers (id, phone)` Link by keyThe many side stores the other table's key instead of a copy of its facts`products.supplier_id`

## Sources

Checked against these live pages on 2026-12-02. The names update, insert and delete anomaly are common teaching vocabulary; the Microsoft article describes the same problems without those names, so they are listed as unverified in this topic's review record.

- Microsoft Learn: Description of the database normalization basics
- PostgreSQL: Constraints (primary and foreign keys)
- PostgreSQL tutorial: Foreign Keys

## Static interaction alternatives

### predict

Question: in the library's loan sheet, loans 1 and 2 belong to Ana and both hold ana@example.com; loan 3 belongs to Ben. Ana changes her email address. How many cells must change? Options: one cell; two cells; three cells; none, it updates itself. Answer: two cells. Ana has two loans, and her email is copied into each loan row.

### explore

Sheet activity. Changing Ana's email in row 1 only leaves row 1 with ana@new.example and row 2 with ana@example.com, so the sheet contradicts itself. Changing it in every row where member_name is Ana changes 2 cells and both rows match. Put the sheet back restores the original emails.

### explore

Naming activity with answers. Ana's email is changed in row 1 but not in row 2: update anomaly. Chen joins but has borrowed nothing, so there is no loan row to put Chen in: insert anomaly. Loan 3 is deleted and Ben's email disappears with it: delete anomaly. If the sheet had one row per member with a book_titles cell holding Kindred, Beloved: multi-valued cell.

### explore

Split activity with answers. member_name goes in members. member_email goes in members. book_title goes in books. due_on stays in loans. A loan names its member with member_id, a foreign key to members.id, not with a copy of the name and email.

### explore

Split builder. Five columns to place in guests, rooms or bookings: guest_name and guest_email describe a guest, so they go in guests; room_type describes a room, so it goes in rooms; nights describes one booking, so it stays in bookings; guest_id, the link from a booking to its guest, goes in bookings as a foreign key to guests.id. The tables update as each column is placed, and Check my split marks each placement.
