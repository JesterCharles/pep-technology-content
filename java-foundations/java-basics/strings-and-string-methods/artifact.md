# Strings and string methods

## Objectives

- Build strings with literals, concatenation and text blocks
- Use length, charAt, substring, indexOf, toUpperCase and strip, predicting zero-based indexes
- Explain that String objects are immutable: length, charAt and indexOf return a number or a character, and toUpperCase or strip return a String value without changing the original

## Teaching

`+` joins text, working from left to right. Once one side is a `String`, numbers are joined as text:

| Code | Gives | Why |
| --- | --- | --- |
| `"Row " + 4` | `Row 4` | Text plus a number joins them. |
| `"Row " + 4 + 2` | `Row 42` | Left to right: `"Row 4"`, then `"Row 42"`. |
| `4 + 2 + " rows"` | `6 rows` | Left to right: `4 + 2` is added first. |

A text block holds several lines between `"""` marks. The opening `"""` ends its own line, the spaces every line shares are removed, and a closing `"""` on its own line ends the text with a line break:

```
String note = """
            Gate 4
            Boarding 09:40
            """;
        System.out.print(note);
```

```
Gate 4
        Boarding 09:40
```

Each character has a position, counted from 0. For `String s = "Lovelace";`:

```
L o v e l a c e
        0 1 2 3 4 5 6 7
```

| Call | Gives |
| --- | --- |
| `s.length()` | `8`, the number of characters |
| `s.charAt(0)` | `'L'`, the character at position 0 |
| `s.indexOf("lace")` | `4`, where `"lace"` starts, or `-1` if it is not there |
| `s.substring(0, 4)` | `"Love"`: from 0 up to, not including, 4 |
| `s.substring(4)` | `"lace"`: from 4 to the end |
| `s.toUpperCase()` | `"LOVELACE"` |
| `" hi ".strip()` | `"hi"`, without spaces at either end |

A `String` never changes. `s.toUpperCase();` on its own line makes a new `String` and throws it away, so `s` still holds `"Lovelace"`. Keep the result in a variable: `String loud = s.toUpperCase();`

Real cleanup combines these methods. To split `"order-1234"` at its dash, find the dash, then take the parts on each side of it:

```
String code = "order-1234";
        int dash = code.indexOf("-");
        String kind = code.substring(0, dash);
        String id = code.substring(dash + 1);
```

That gives `dash` 5, `kind` `"order"` and `id` `"1234"`. The `+ 1` skips the dash itself.

## Recap

- Build text with `+`, which works left to right, or with a text block for several lines.
- Count positions from 0: `charAt(0)` is the first character, and `substring(b, e)` stops before `e`.
- `indexOf` finds where text starts, or gives `-1` when it is not there.
- A `String` never changes: keep what `strip()`, `toUpperCase()` and `substring` return.

The Quick reference keeps this syntax handy.

## Cheat sheet

Run it after each step and compare Output with the lines above the checklist. `label` joins five pieces with `+`: two variables, two bits of text and the seat number. The text block's lines go between the `"""` marks, each on its own line.

Run it first: the brackets in Output show where the spaces are. `name.strip()` already makes the clean text, but nothing keeps it. For the initials, look up which `substring` call gives the first three characters, then change their case.

Run it after each step; the check also tries a second address, so each part must come from `email`. Work as the `order-1234` example on the left does, with `@` in place of the dash, and keep the lowercase result in `user`.

Quick reference Close Cheat sheet Java String syntax and methods from this topic, with generic examples Command or syntaxWhat it doesExample `"text" + value`Joins text with another value, left to right`"Row " + 4` gives `Row 4` `"""` … `"""`A text block: several lines of text`String note = """`, the lines, then `""";` `s.length()`The number of characters`"cat".length()` is `3` `s.charAt(i)`The character at position i, counted from 0`"cat".charAt(0)` is `'c'` `s.indexOf(t)`Where t starts, or `-1``"cat".indexOf("t")` is `2` `s.substring(b, e)`From b up to, not including, e`"catalog".substring(0, 3)` is `"cat"` `s.substring(b)`From b to the end`"catalog".substring(3)` is `"alog"` `s.toUpperCase()`, `.toLowerCase()`A new `String` in capitals or small letters`"Cat".toUpperCase()` is `"CAT"` `s.strip()`A new `String` without spaces at the ends`" cat ".strip()` is `"cat"` The practice compiler on this page reads small programs that build and print `String` values with the methods above. Real Java's `String` has many more methods.

## Sources

Checked against these live sources on 2026-12-02, and every printed value and error on this page against a real JDK 25.0.5 run on the same day.

- Java SE 25 API: String
- Dev.java: Strings
- JEP 378: Text Blocks

## Static interaction alternatives

### predict

Question: String word = "Java"; then System.out.println(word.charAt(1)); What does it print? Options: J; a; v; an error when it runs. Answer: a. Positions in a String count from 0, so J is at 0 and a is at 1. Position 1 exists in a 4-letter word, so nothing goes wrong.

### explore

Practice editor. Starter, Label.java: String first = "Grace"; String last = "Hopper"; int seat = 12; then a TODO to build label from last, a comma and a space, first, " - seat " and seat, above String label = ""; and a print of label; then a TODO to make notice a text block of two lines, Gate 7 and then Boarding now, above String notice = ""; and a print of notice. Expected output: Hopper, Grace - seat 12, then Gate 7, then Boarding now. The check also runs the program with other names and a different seat, so the label must come from the variables. Worked result: String label = last + ", " + first + " - seat " + seat; and a text block with the two lines between triple quotes.

### explore

Practice editor. Starter, Username.java: String raw = "  ada.lovelace  "; String name = raw; then a TODO to keep the result so name has no spaces at either end, above name.strip(); then a TODO to set initials to name's first 3 letters in capitals, above String initials = ""; then it prints name in square brackets, and initials. Run as given, it prints [  ada.lovelace  ] and an empty line, because name.strip() makes a new String that nothing keeps. Expected output: [ada.lovelace], then ADA. The check also runs it with another username, so initials must come from name. Worked result: name = name.strip(); String initials = name.substring(0, 3).toUpperCase();

### explore

Practice editor. Starter, Email.java: String email = "Grace.Hopper@navy.mil"; then three TODOs, each above a line to change: set at to the position of the @ (int at = 0;), set user to the part before the @ in lowercase (String user = "";), and set domain to the part after the @ (String domain = "";); then it prints at, user and domain. Expected output: 12, grace.hopper and navy.mil, one per line. The check also runs it with another address, so each part must come from email. Worked result: int at = email.indexOf("@"); String user = email.substring(0, at).toLowerCase(); String domain = email.substring(at + 1);
