# Grid

## Objectives

- Define columns and rows with grid-template-columns, the fr unit, repeat() and minmax()
- Place items into named areas with grid-template-areas
- Choose Grid or Flexbox for a described layout and justify the choice

## Teaching

### Guess how fr shares a grid's width

A grid container is 600px wide with no gap:

```
.page { display: grid; grid-template-columns: 200px 1fr 2fr; }
```

The unit `fr` has not been explained yet, so make your best guess. This prediction is practice and is not scored.

### Activity checks

In progress

Your prediction and confidence are in, and you have read why each option is right or wrong.

### Set column tracks for a list of cards

`display: grid` makes a container a grid. `grid-template-columns` lists one size per column; children fill the cells in order, row by row.

- `fr` is a share of the leftover space after fixed tracks: `1fr 2fr` splits it one third and two thirds.
- `repeat(3, 1fr)` is shorthand for `1fr 1fr 1fr`.
- `minmax(90px, 1fr)` means at least 90px, at most one share.
- `repeat(auto-fill, minmax(90px, 1fr))` fits as many columns of at least 90px as the width allows.

Worked example: in a 450px container, `grid-template-columns: 150px 1fr 1fr` gives 150px, then splits the leftover 300px into two 150px columns.

### Activity checks

In progress

- Goal 1: three equal columns filling the width not yet
- Goal 2: 100px sidebar, main takes the rest not yet
- Goal 3: as many columns of at least 90px as fit, at 300px and at 200px not yet

### Draw a page shell with named areas

`grid-template-areas` draws the layout as text: one quoted string per row, one name per cell. A name repeated in neighbouring cells spans them; `.` leaves a cell empty.

```
grid-template-areas: "head head" "side main";
```

Each child then takes its place with `grid-area: head;`. Every named area must be one filled rectangle; an L-shape or a split area makes the browser reject the whole declaration.

### Activity checks

In progress

Header, side, main and footer each fill one rectangle in the area map, and the browser places them.

### Choose Grid or Flexbox for five layouts

- Flexbox lays items out along one dimension at a time, often sized by their content, such as a toolbar, a set of tags or nav links. When items wrap, each flex line is laid out on its own, so items in different lines do not line up as shared columns.
- Grid is two-dimensional: rows and columns that line up with each other, such as a page shell, a gallery or a form with aligned labels and fields.

Ask: must things line up in both directions? Then Grid. Do items only need spacing along one axis? Then Flexbox. Many pages use both: Grid for the shell, Flexbox inside a header.

### On the job

Decision: Grid or Flexbox for this layout?

Use it when: Things must line up in both rows and columns: a page shell, a gallery, or a form with aligned labels and fields. Use Grid.

→ Choose something else when: Items only need spacing along one line, such as nav links, tags or a toolbar. Use Flexbox, from the previous topic.

At work: When you build a page from a design mock-up, you choose Grid or Flexbox for each section, and reviewers question a page shell built from nested flex rows that do not line up.

In interviews: Expect “When would you use Grid instead of Flexbox?”; activity 4 practises exactly that judgement.

### Activity checks

In progress

Each of the five layouts is matched with Grid or Flexbox for the right reason.

### Lay out a shop's product cards

A shop shows product cards that must line up in rows and columns, as many per row as fit, each card at least 200px wide.

### Activity checks

In progress

You chose a layout for the product cards, rated your confidence and read why each option is right or wrong.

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

## Cheat sheet

Where to act: The grid-template-columns buttons below the live panel.

Next step: Read the measured widths after each press. Equal columns need equal fr shares, a fixed sidebar needs a px track before 1fr, and as-many-as-fit needs repeat with auto-fill and minmax.

Where to act: The cells of the area map, the name buttons, then Apply areas.

Next step: Sketch the shell one row at a time. A name repeated in neighbouring cells spans them, and every name must form one filled rectangle, or the browser rejects the whole map.

Where to act: The Grid and Flexbox buttons under the described layout.

Next step: Ask whether the items must line up in both rows and columns. If they must, choose Grid; if they only need spacing along one axis, choose Flexbox.

|  |  |
| --- | --- |
| `display: grid` | make a grid container |
| `grid-template-columns: 200px 1fr` | fixed sidebar, flexible main |
| `repeat(3, 1fr)` | three equal columns |
| `repeat(auto-fill, minmax(200px, 1fr))` | as many 200px-plus columns as fit |
| `grid-template-areas: "head head" "side main"` | named rectangular areas |
| `grid-area: main` | place a child in an area |
| `gap: 16px` | space between rows and columns |

## Sources

Checked against these live sources on 2026-10-14. Every grid in the practice is laid out and measured by this browser.

- MDN: Basic concepts of grid layout
- W3C: CSS Grid Layout Module Level 2

## Static interaction alternatives

### predict

Prediction (practice, not scored): a 600px grid has grid-template-columns 200px 1fr 2fr and no gap. How wide is the third column? Options: about 267px (correct: leftover 400px splits into thirds, 2fr takes two thirds); about 400px (that is the whole leftover); about 200px (fr is not a pixel unit); about 300px (splits the full 600px into 3 shares).

### explore

Steps: 1. Where to look: The six cells in the live panel below and the grid CSS shown above them. 2. What to do: Press a grid-template-columns value below the live panel. 3. What to expect: The cells move, and the measured line under them lists the first-row column widths. 4. How to know it is done: All three goals in the list show done and Continue becomes available. Track builder on a real 300px grid with six cells. Goal 1, three equal columns: repeat(3, 1fr) or 1fr 1fr 1fr, each 100px. Goal 2, a 100px sidebar column and a main column taking the rest: 100px 1fr, giving 100px and 200px. Goal 3, as many columns of at least 90px as fit: repeat(auto-fill, minmax(90px, 1fr)), which gives 3 columns of 100px at 300px and 2 columns of 100px at 200px. repeat(3, 90px) stays three fixed columns at any width.

### explore

Steps: 1. Where to look: The 3-row, 2-column area map in the live panel below, and the grid under it. 2. What to do: Press a cell in the area map, then press a name for it; repeat for all six cells, then press Apply areas. 3. What to expect: The map shows your names; after Apply areas, the grid places header, side, main and footer, or reports that the browser rejected the map. 4. How to know it is done: Apply areas confirms the shell and Continue becomes available. Area map for a page shell in a real grid with columns 100px 1fr. Worked answer: grid-template-areas: "header header" "side main" "footer footer". Each child has grid-area set to its name. An L-shaped or split area, such as header in the top-left cell and the bottom-right cell, makes the browser reject the declaration.

### drag

Steps: 1. Where to look: The layout described above the two buttons; layouts appear one at a time. 2. What to do: Press Grid or Flexbox. 3. What to expect: A right choice shows the next layout; a wrong choice explains why and lets you choose again. 4. How to know it is done: The counter reads 5 of 5 sorted and Continue becomes available. Grid or Flexbox sorter. Worked answer: a page shell with header, sidebar, main and footer is Grid, because the regions line up in rows and columns; a set of tags of different widths that wraps is Flexbox, content-sized items along one axis whose wrapped lines need not share columns; a photo gallery whose photos line up in rows and columns is Grid; a nav bar with links on the left and a button on the right is Flexbox, items spaced along one axis; a form whose labels line up in one column and fields in another is Grid, because both columns must align across rows.

### mcq

Apply question: product cards must line up in rows and columns, as many per row as fit, each at least 200px. Options: Grid with repeat(auto-fill, minmax(200px, 1fr)), because rows and columns align (correct); Flexbox with justify-content space-between, because the cards form a row (wrapped flex lines are laid out independently, so cards would not line up in shared columns, and the last row spreads out); Grid with grid-template-columns 200px, because Grid is the tool meant for cards (that is one fixed column); Flexbox with flex-direction column, because cards stack (a single column, not as many as fit).
