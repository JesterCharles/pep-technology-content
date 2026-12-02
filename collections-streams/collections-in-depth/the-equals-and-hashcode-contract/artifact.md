# The equals and hashCode contract

## Objectives

- State the equals contract (reflexive, symmetric, transitive, consistent, and false for null) and the rule that equal objects must have equal hash codes
- Implement equals and hashCode for a value class with Objects.equals and Objects.hash, or use a record that provides them
- Diagnose a HashSet or HashMap bug caused by a missing hashCode or by changing a compared field of a stored key, and tell it apart from a harmless change

## Teaching

Collections assume `equals` follows five rules. For non-null references `x`, `y` and `z`:

| Rule | What it means |
| --- | --- |
| Reflexive | `x.equals(x)` is `true` |
| Symmetric | `x.equals(y)` exactly when `y.equals(x)` |
| Transitive | If `x` equals `y` and `y` equals `z`, then `x` equals `z` |
| Consistent | The same answer on every call, while the compared fields do not change |
| False for null | `x.equals(null)` returns `false` |

One more rule links the two methods: equal objects must have equal hash codes. Unequal objects may share a hash code; that is only slower. The safe habit is to build both methods from the same fields. A record, as in Records (Java foundations), does that for you: `record Seat(String row, int number) { }` gets `equals` and `hashCode` over all its components.

These bugs throw nothing: a lookup just comes back empty.

| Situation | What happens |
| --- | --- |
| `equals` without `hashCode` | Equal objects usually get different inherited hash codes, so the lookup looks in the wrong place and can fail |
| A compared field of a stored element changes | The set does not notice: the element stays where its old hash code filed it. The `Set` and `Map` documentation leaves the behaviour unspecified |
| `add(x)`, `remove(x)` | Each uses the hash code `x` has at the moment of the call, to decide where to file it or look for it |

The cure for the second bug is to keep the fields that define equality final, as a record does.

When a class cannot be a record, you write the pair yourself. An `equals` method usually begins with two guards:

```
// the very same object
if (this == o) return true;
// null, or another class
if (!(o instanceof Seat s)) return false;
```

Then compare each field that defines equality, and build the hash code from exactly that same field set:

| Helper | Use it for |
| --- | --- |
| `Objects.equals(a, b)` | A reference field that may be `null`: no exception |
| `a == b` | A primitive field such as an `int` |
| `Objects.hash(…)` | Combining the chosen fields into one hash code |

For a `String` field, `==` asks whether two references are the very same object; separate strings with the same text need `equals` or `Objects.equals`.

## Recap

- State the `equals` rules: reflexive, symmetric, transitive, consistent, and `false` for `null`; equal objects must have equal hash codes.
- Build `equals` with guards and `Objects.equals`, and `hashCode` with `Objects.hash`, over the same fields, or declare a record.
- Spot the two lookup bugs: a missing `hashCode`, and a compared field that changes while the object is stored; to change one, remove the object, change it, then add it back.

The Quick reference keeps this syntax handy.

## Cheat sheet

The last paragraph on the left: the safe habit. For each class, list the fields `equals` compares and the fields the hash code uses. Where do they differ?

The whole table on the left. For each approach, ask whether the stored seat still sits where the set filed it when the next lookup runs.

The top of `equals`, before comparing either field. Handle the same-object case, then reject anything that is not a `Course` before reading its fields.

Another hint Hint 2 of 2 for Activity 4

The last line of `equals`, and the body of `hashCode`. Compare each nullable field with the null-safe helper from the table, then combine exactly those two fields for the hash.

Quick reference Close Cheat sheet Syntax for equality and hash codes from this topic, with generic examples Command or syntaxWhat it doesExample `if (this == o) return true;`First guard in `equals`: the very same objectTop of `equals` `if (!(o instanceof T t)) return false;`Second guard: `null` or another class`o instanceof Seat s` `Objects.equals(a, b)`Compares two references; `null`-safe`Objects.equals(row, s.row)` `a == b`Compares primitives, or reference identity`number == s.number` `Objects.hash(…)`One hash code from the same fields as `equals``Objects.hash(row, number)` `record T(…) { }`Provides `equals` and `hashCode` over all components`record Seat(String row, int n)` The practice editor on this page checks the class `Course`: its `equals` and `hashCode`, with the fields and constructor as given. Real `javac` checks much more.

## Sources

Checked against these live sources on 2026-12-02, for Java SE 25. Not promised by Java: that a lookup fails after the bugs above. The failures shown are what OpenJDK 25 did; the specification leaves a changed key's behaviour unspecified, and identity hash codes are not guaranteed to differ.

- Object, Java SE 25 API
- Objects, Java SE 25 API
- Record, Java SE 25 API
- HashSet, Java SE 25 API
- Map, Java SE 25 API
- Dev.java, Collections Framework tutorial: choosing keys
- Dev.java, inheritance tutorial: Object as a superclass
- Dev.java, records tutorial
- Set, Java SE 25 API

## Static interaction alternatives

### predict

Question: a Seat class overrides equals, so two seats with the same row and number are equal, but it does not override hashCode. A HashSet gets new Seat("A", 1); what does contains(new Seat("A", 1)) print? Options: true; false, in practice; a compile error; an exception. Answer: false, in practice. The two equal seats usually get different inherited hash codes, so the set looks in another place and never calls equals. OpenJDK 25 printed false in 10,000 of 10,000 runs, though Java does not promise it.

### mcq

Question: which class breaks the rule that equal objects must have equal hash codes? Options: equals compares name and id, and the hash code is Objects.hash(name, id); equals compares name and id, and the hash code is always 0; equals compares only id, and the hash code is Objects.hash(name, id); record Member(String name, int id). Answer: equals compares only id while the hash code uses name and id, so two equal objects with different names get different hash codes. Matching fields keep the rule; a constant hash code keeps it but is slow; a record provides both methods from the same components.

### mcq

Question: Seat builds equals and hashCode from row and number; a booked seat is in a HashSet and the team must change its row; which approach keeps the set correct? Options: change row, then keep using contains(seat); remove the seat, change row, then add it back; change row, then call add(seat) again; change row and let the set refile the seat at the next lookup. Answer: remove the seat, change row, then add it back, which files it again under its new hash code. Changing row in place leaves the seat filed under its old hash code and the behaviour unspecified (OpenJDK 25 printed false for contains); adding it again after the change stores the same seat twice; a HashSet never notices a field change, so nothing refiles the seat.

### explore

Practice editor for one class. Starter, Course.java: final class Course with private final String fields code and term and a constructor that sets them; equals(Object o) returns false and hashCode() returns 0, each under TODOs: equals should return true or false for any argument, even one that is not a Course, and a course should equal itself; equals should return true exactly when code and term both match, either possibly null; hashCode should combine the same two fields. Run checks equality for matching and different courses, the same object, null, an object of another class and null fields, then the hash codes of equal courses and how many of four different courses get distinct hash codes.
