# Grid

## Objectives

- Define columns and rows with grid-template-columns, the fr unit, repeat() and minmax()
- Place items into named areas with grid-template-areas
- Choose Grid or Flexbox for a described layout and justify the choice

## Teaching

`display: grid` makes a container a grid. `grid-template-columns` lists one size per column; children fill the cells in order, row by row.

| Value | What it means |
| --- | --- |
| `1fr 2fr` | `fr` is a share of the leftover space after fixed tracks: this splits it one third and two thirds |
| `repeat(3, 1fr)` | Shorthand for `1fr 1fr 1fr` |
| `minmax(90px, 1fr)` | At least 90px, at most one share |
| `repeat(auto-fill, minmax(90px, 1fr))` | Fits as many columns of at least 90px as the width allows |

Worked example: in a 450px container, `grid-template-columns: 150px 1fr 1fr` gives 150px, then splits the leftover 300px into two 150px columns.

`grid-template-areas` draws the layout as text: one quoted string per row, one name per cell. A name repeated in neighbouring cells spans them; `.` leaves a cell empty.

```
grid-template-areas: "head head" "side main";
```

Each child then takes its place with `grid-area: head;`. Every named area must be one filled rectangle; an L-shape or a split area makes the browser reject the whole declaration.

- Flexbox lays items out along one dimension at a time, often sized by their content, such as a toolbar, a set of tags or nav links. When items wrap, each flex line is laid out on its own, so items in different lines do not line up as shared columns.
- Grid is two-dimensional: rows and columns that line up with each other, such as a page shell, a gallery or a form with aligned labels and fields.

Ask: must things line up in both directions? Then Grid. Do items only need spacing along one axis? Then Flexbox. Many pages use both: Grid for the shell, Flexbox inside a header.

A shop shows product cards that must line up in rows and columns, as many per row as fit, each card at least 200px wide.

## Model

A grid has rows and columns that line up in both directions; Flexbox works along one dimension at a time. Every grid here is a real element laid out by this browser.

One dimension and two dimensionsLeft: Flexbox, three boxes of different widths with an arrow along their single axis. Right: Grid, a two by three grid of equal cells with arrows along both the rows and the columns. Flexbox: one axis Grid: rows and columns

1

2

3

4

5

6

header

side

main

footer

## Recap

- `grid-template-columns` lists column sizes; `fr` shares the leftover space after fixed tracks.
- `repeat()` shortens a list; `minmax(min, max)` sets a range; `repeat(auto-fill, minmax(…))` fits as many columns as the width allows.
- `grid-template-areas` names rectangular areas; children use `grid-area`.
- Choose Grid when items must line up in two dimensions, Flexbox when items only need laying out along one axis; wrapped flex lines do not share columns.

The Quick reference keeps these rules handy.

## Cheat sheet

The grid-template-columns buttons below the live panel.

Read the measured widths after each press. Equal columns need equal fr shares, a fixed sidebar needs a px track before 1fr, and as-many-as-fit needs repeat with auto-fill and minmax.

The cells of the area map, the name buttons, then Apply areas.

Sketch the shell one row at a time. A name repeated in neighbouring cells spans them, and every name must form one filled rectangle, or the browser rejects the whole map.

The Grid and Flexbox buttons under the described layout.

Ask whether the items must line up in both rows and columns. If they must, choose Grid; if they only need spacing along one axis, choose Flexbox.

Compare what each option does with rows and columns.

Must the cards line up down columns as well as across rows? And how do you ask for as many columns as fit?

Quick reference Close Cheat sheet CSS Grid syntax from this topic, with generic examples SyntaxWhat it doesExample `display: grid`Makes the element a grid container`.page { display: grid; }` `grid-template-columns`Lists one size per column`grid-template-columns: 200px 1fr;` `repeat(`n`, 1fr)`Writes n equal columns in short form`grid-template-columns: repeat(4, 1fr);` `repeat(auto-fill, minmax(`min`, 1fr))`Fits as many columns of at least min as the width allows`grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));` `grid-template-areas`Draws the layout as one quoted row of names per line`grid-template-areas: "head head" "side main";` `grid-area`Places a child in a named area`.menu { grid-area: side; }` `gap`Space between rows and columns`gap: 16px;`

## Sources

Checked against these live sources on 2026-10-14. Every grid in the practice is laid out and measured by this browser.

- MDN: Basic concepts of grid layout
- W3C: CSS Grid Layout Module Level 2

## Static interaction alternatives

### predict

Question: a 600px grid has grid-template-columns 200px 1fr 2fr and no gap. How wide is the third column? Options: about 267px (correct: leftover 400px splits into thirds, 2fr takes two thirds); about 400px (that is the whole leftover); about 200px (fr is not a pixel unit); about 300px (splits the full 600px into 3 shares).

### explore

Track builder on a real 300px grid with six cells. Goal 1, three equal columns: repeat(3, 1fr) or 1fr 1fr 1fr, each 100px. Goal 2, a 100px sidebar column and a main column taking the rest: 100px 1fr, giving 100px and 200px. Goal 3, as many columns of at least 90px as fit: repeat(auto-fill, minmax(90px, 1fr)), which gives 3 columns of 100px at 300px and 2 columns of 100px at 200px. repeat(3, 90px) stays three fixed columns at any width.

### explore

Area map for a page shell in a real grid with columns 100px 1fr. Worked answer: grid-template-areas: "header header" "side main" "footer footer". Each child has grid-area set to its name. An L-shaped or split area, such as header in the top-left cell and the bottom-right cell, makes the browser reject the declaration.

### drag

Grid or Flexbox sorter. Worked answer: a month calendar with seven day columns and one row per week is Grid, because each day lines up under its weekday and beside its week; a breadcrumb trail in one line is Flexbox, links along one axis; a phone keypad of three rows of three is Grid, because the keys line up across and down; a card footer with Cancel and Save pushed to the right is Flexbox, two buttons spaced along one axis; a dashboard of equal tiles, three per row, is Grid, because the tiles align across rows and down columns.

### mcq

Question: product cards must line up in rows and columns, as many per row as fit, each at least 200px. Options: Grid with repeat(auto-fill, minmax(200px, 1fr)), because rows and columns align (correct); Flexbox with justify-content space-between, because the cards form a row (wrapped flex lines are laid out independently, so cards would not line up in shared columns, and the last row spreads out); Grid with grid-template-columns 200px, because Grid is the tool meant for cards (that is one fixed column); Flexbox with flex-direction column, because cards stack (a single column, not as many as fit).
