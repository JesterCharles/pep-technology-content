# Designing tables from a user story

## Objectives

- Extract the entities, attributes and relationships a user story names
- Turn them into a table design with a primary key for every table and a foreign key for every one-to-many relationship
- Check a table design against the story's acceptance criteria and find a missing table, column or key

## Teaching

Read the story for three kinds of part. Each becomes something different in the database.

| Part | What it is | Becomes |
| --- | --- | --- |
| Entity | A kind of thing the story keeps many of, such as members | A table |
| Attribute | A fact about one of those things, such as a member's email, or a fact about a link between them, such as when a loan was returned | A column |
| Relationship | A verb that links two kinds of thing, such as “signs up for” | A key |

The acceptance criteria list what must be stored. The person using the system is not data unless a criterion asks for it.

The club story

Story: As a club organiser, I want members to sign up for events, so that I know who is coming to each event.

- Each member has a name and an email address.
- Each event has a title, a date and a capacity.
- A member can sign up for many events, and an event can have many members.
- The organiser can see when each sign-up was made.

Each part of the story has a usual place in the design.

| The story has | The design gets |
| --- | --- |
| An entity | A table with a primary key, usually `id` |
| An attribute | A column in its entity's table |
| One X with many Y | A foreign key in Y's table that points at X |
| Many X with many Y | A junction table holding two foreign keys, one row per pairing |
| A fact about the link itself | A column in the junction table |

Signing up is many-to-many: a member signs up for many events, and an event has many members. So the club design needs a junction table, called `registrations` here.

Read each acceptance criterion and point to the table and column that store it. If you cannot point to one, something is missing: a column, a table or a key.

Check one more rule too: every table needs a primary key, including a junction table. A junction table's key can be its pair of foreign keys, which also stops the same pairing being stored twice.

```
PRIMARY KEY (player_id, team_id)
```

A new story, and a design that already works for part of it. The design is a sketch of names and keys; a real `CREATE TABLE` also gives each column a type, in the next topic.

The teacher's story

Story: As a teacher, I want each assignment to belong to a course, so that I can list a course's assignments.

- Each course has a name.
- Each assignment belongs to exactly one course, and a course has many assignments.
- Each assignment has a due date.
- Each grade records one student's mark on one assignment.

```
students (id PRIMARY KEY, name)
assignments (id PRIMARY KEY, title)
grades (
    student_id REFERENCES students (id),
    assignment_id REFERENCES assignments (id),
    PRIMARY KEY (student_id, assignment_id)
)
```

## Recap

- Read a story for entities, attributes and relationships: they become tables, columns and keys.
- Give every table a primary key, put each one-to-many foreign key on the many side, and give many-to-many a junction table.
- Check each acceptance criterion against the design and name what is missing: a column, a table or a key.

The Quick reference keeps these rules handy.

## Cheat sheet

Where to act: The options under each part.

Next step: Ask “does the story keep many of these?” (entity), “is it one fact about one thing?” (attribute), or “does it connect two things?” (relationship).

Where to act: The options under each decision.

Next step: Many members and many events means neither table can hold a single link column, so the link and anything about it live in `registrations`.

Where to act: The draft, then the options under each criterion.

Next step: For each criterion, name the exact table and column that would store it. A table with no line saying `PRIMARY KEY` breaks the rule.

Where to act: The first two columns in the builder.

Next step: Does a course have facts of its own that many assignments share? What does a design give a kind of thing like that?

Another hint Hint 2 of 2 for Activity 5

Where to act: The `course_id` column.

Next step: In a one-to-many relationship the foreign key goes on the many side. Ask which side has many.

Quick reference Close Cheat sheet From a user story to a table design, with generic examples The story hasWhat it becomesExample A kind of thing it keeps many ofA table with a primary key`pets (id PRIMARY KEY, …)` A fact about one thingA column in that thing's table`pets.birth_date` One X with many YA foreign key in Y, pointing at X`pets.owner_id` Many X with many YA junction table with two foreign keys`visits (pet_id, vet_id)` A fact about the linkA column in the junction table`visits.visited_on` A junction table's keyThe pair of foreign keys, so a pairing is stored once`PRIMARY KEY (pet_id, vet_id)` The examples are sketches of names and keys; a real `CREATE TABLE` also gives each column a type.

## Sources

Checked against the official PostgreSQL 18 documentation on 2026-12-02. The user story format and the words entity and attribute are common design vocabulary, not PostgreSQL documentation terms; they are listed as unverified in this topic's review record.

- PostgreSQL: Table Basics
- PostgreSQL: Constraints (primary and foreign keys, many-to-many example)
- PostgreSQL tutorial: Creating a New Table

## Static interaction alternatives

### predict

Question: how many tables does the club story need? Story: as a club organiser, I want members to sign up for events, so that I know who is coming to each event. Criteria: each member has a name and an email address; each event has a title, a date and a capacity; a member can sign up for many events, and an event can have many members; the organiser can see when each sign-up was made. Options: one table for everything; two, members and events; three, adding sign-ups; four, adding organisers and sign-ups. Answer: three. Members and events are the two kinds of thing, and because both sides of signing up are many, the sign-ups need a table of their own. No criterion asks to store organisers.

### explore

Tagging activity with answers. member: entity, a table. event: entity, a table. email address: attribute, a column in members. date of an event: attribute, a column in events. signs up for: relationship, it links members and events. when each sign-up was made: attribute, a fact about the sign-up link itself.

### explore

Design decisions with answers. Primary key of members: id, because two members can share a name. Primary key of events: id, because titles can repeat. Members and events link through a junction table, registrations. registrations.member_id is a foreign key to members.id. registered_at goes in registrations, one value per sign-up.

### explore

Review activity with answers. The draft is members (id PRIMARY KEY, name), events (id PRIMARY KEY, title, event_date), registrations (member_id REFERENCES members (id), event_id REFERENCES events (id)). Criterion 1, name and email: missing a column, email. Criterion 2, title, date and capacity: missing a column, capacity. Criterion 3, many-to-many sign-ups: met by the junction table. Criterion 4, when each sign-up was made: missing a column, registered_at in registrations. Primary key rule: missing a key, registrations has none; its pair of foreign keys can serve as its primary key.

### explore

Design builder. Five new columns to place in students, assignments, grades or a new courses table: id, the primary key of a course; name, a course's name; course_id, the link from an assignment to its course; due_on, an assignment's due date; mark, one student's mark on one assignment. The design updates as each column is placed, and Check my design marks each placement.
