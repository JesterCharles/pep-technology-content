# Flexbox

## Objectives

- Lay out items in a row or column with display: flex and flex-direction
- Distribute and align items with justify-content, align-items and gap
- Predict how flex-grow, flex-shrink and flex-basis share leftover space

## Teaching

### Guess how flex-grow shares spare width

A container is 600px wide and has `display: flex`. It holds three items, A, B and C, each with `flex-basis: 100px`, its starting width. Only B has `flex-grow: 1`, which lets it grow; A and C have `flex-grow: 0`. There is no gap or padding.

How the spare width is shared has not been explained yet, so make your best guess. This prediction is practice and is not scored.

### Activity checks

In progress

Your prediction and confidence are in, and you have read why each option is right or wrong.

### Lay out nav cards in a row or a column

`display: flex` on a container turns its direct children into flex items and lays them out along one axis, the main axis.

- `flex-direction: row` (the default): items sit side by side, in source order.
- `flex-direction: column`: items stack top to bottom.
- The cross axis runs across the main axis: vertical for a row, horizontal for a column.

Without `display: flex`, `flex-direction` does nothing.

Worked example: `.menu { display: flex; }` puts a menu's links side by side, because `row` is the default. Adding `flex-direction: column;` stacks them top to bottom.

### Activity checks

In progress

- Goal 1: side by side, in source order not yet
- Goal 2: stacked top to bottom, with flex on not yet

### Centre and pack badges with justify and align

- `justify-content` places items along the main axis: `flex-start` (default), `center`, `space-between`.
- `align-items` places items along the cross axis: `stretch` (default, items fill the height of a row), `center`, `flex-start`.
- `gap` sets a fixed space between neighbouring items, never at the outer edges.

In a row, centring horizontally is `justify-content` and centring vertically is `align-items`.

Worked example, a loading spinner centred in a 200px-tall box:

```
.box { display: flex; height: 200px; justify-content: center; align-items: center; }
```

### On the job

Decision: Which property moves it: `justify-content` or `align-items`?

Use it when: In a row, `justify-content` places items left to right and `align-items` places them top to bottom. In a column the two swap.

→ Choose something else when: You need items placed in rows and columns at the same time, such as a card grid. Use CSS Grid instead, which lays items out on two axes at once (the next topic).

At work: Centring a dialog, spacing out a nav bar or pushing a button to the right of a header are everyday front-end tickets, and each is one flex container with the right alignment property.

In interviews: “How do you centre an element horizontally and vertically?” is one of the most common front-end interview questions; activity 3 practises the flexbox answer.

### Activity checks

In progress

- Goal 1: centred horizontally and vertically not yet
- Goal 2: packed at the top left, 16px between badges not yet

### Predict item widths when a row shares space

Each item starts at its `flex-basis`. In the simple case used here, with no padding, border, gap, margins or min and max sizes, leftover space is the container's width minus all the bases.

- With space left over, items grow in proportion to `flex-grow`; an item with `flex-grow: 0` keeps its basis.
- If the bases overflow, items shrink in proportion to `flex-shrink` (weighted by basis); `flex-shrink: 0` never shrinks.

Example: 400px container, bases 100px each, grow 1, 0 and 3: leftover 100px splits 25px and 75px, so the widths are 125px, 100px and 175px. Real layouts also account for padding, borders, gaps and margins, and min and max sizes can stop growing or shrinking.

### Activity checks

In progress

For each of the three setups, your predicted width matches the width this browser measured.

### Build a search bar whose field fills the row

A search bar holds a text field and a Search button in a flex row. The field should take all spare width; the button should keep its own size. Almost every site header has a bar like this.

### Activity checks

In progress

You chose CSS for the search bar, rated your confidence and read why each option is right or wrong.

## Model

A flex container lays its items along a main axis and aligns them on the cross axis. Every box here is a real element laid out by this browser.

Main and cross axis of a rowA container with three items in a row. A horizontal arrow labelled main axis runs left to right through the items; a vertical arrow labelled cross axis runs top to bottom. main axis cross axis

1 Home

2 Shop

3 Help

New

Sale

Hot

A

B

C

## Recap

- `display: flex` lays the children out on one main axis; `flex-direction` picks row (default) or column.
- `justify-content` works along the main axis, `align-items` across it, and `gap` spaces neighbours.
- Items start at `flex-basis`; leftover space goes out by `flex-grow`, overflow is taken back by `flex-shrink` weighted by basis. That simple sum assumes no padding, border, gap, margins or min and max sizes; real layouts account for those too.

## Cheat sheet

Where to act: The display and flex-direction buttons below the live panel.

Next step: flex-direction does nothing until display is flex. Turn flex on first, then pick the direction that keeps source order for Goal 1 and the one that stacks for Goal 2.

Where to act: The justify-content, align-items and gap buttons.

Next step: In a row, justify-content works along the width and align-items along the height. The default stretch fills the height, so change it before aiming for either goal.

Where to act: The predicted width field and the Measure button.

Next step: Add the three bases and compare the total with 300px. Space left over is shared by flex-grow; an overflow is taken back from the items whose flex-shrink is not 0, weighted by basis.

|  |  |
| --- | --- |
| `display: flex` | children become flex items in a row |
| `flex-direction: column` | stack top to bottom |
| `justify-content: center` | centre on the main axis |
| `justify-content: space-between` | first and last at the edges |
| `align-items: center` | centre on the cross axis |
| `gap: 16px` | 16px between neighbours |
| `flex: 1` | grow into spare space (grow 1, shrink 1, basis 0) |
| `flex-shrink: 0` | never shrink below the basis |

## Sources

Checked against these live sources on 2026-10-14. Every layout in the practice is a real flex container laid out and measured by this browser.

- W3C: CSS Flexible Box Layout Module Level 1
- W3C: CSS Box Alignment Module Level 3 (justify-content, align-items, gap)

## Static interaction alternatives

### predict

Prediction (practice, not scored): a 600px flex container holds A, B and C, each with flex-basis 100px; only B has flex-grow 1. How wide is B? Options: 400px (correct: leftover 600 minus 300 is 300px, and all of it goes to B, the only item that grows); 200px (splits the leftover across all three, but A and C have flex-grow 0); 300px (that is the leftover alone, without B's 100px basis); 100px (B would keep its basis only with flex-grow 0).

### explore

Steps: 1. Where to look: The three cards in the live panel below and the container CSS shown above them. 2. What to do: Press the display and flex-direction buttons below the live panel. 3. What to expect: The cards move as you press, and the CSS above them changes to match. 4. How to know it is done: Both goals in the list show done and Continue becomes available. Direction builder on three real cards. Goal 1, side by side in source order: display flex with flex-direction row. row-reverse also puts them side by side but in reverse order, so it does not meet the goal. Goal 2, stacked with flex: display flex with flex-direction column. display block also stacks them, but without flex, so flex-direction has no effect and the goal asks for flex.

### explore

Steps: 1. Where to look: The three badges in the 120px-tall box in the live panel below. 2. What to do: Press the justify-content, align-items and gap buttons. 3. What to expect: The badges move, and the measured line under them describes their positions. 4. How to know it is done: Both goals in the list show done and Continue becomes available. Alignment builder on three real badges in a 120px-tall flex row. Goal 1, centred both ways: justify-content center and align-items center. align-items stretch, the default, makes the badges fill the height instead. Goal 2, packed top left with 16px between: justify-content flex-start, align-items flex-start and gap 16px. space-between pushes the badges to the edges instead of keeping 16px between them.

### explore

Steps: 1. Where to look: The 300px flex container and its CSS in the live panel below; the items stay hidden until you measure. 2. What to do: Type the width you expect, in pixels, in the predicted width field, then press Measure or Enter. 3. What to expect: The items appear with the widths this browser measured; a matching prediction moves you to the next setup. 4. How to know it is done: The counter reads All three setups done and Continue becomes available. Leftover space predictions in a real 300px flex container. Setup 1: bases 50px each, flex-grow 1, 2 and 0: leftover 150px splits 50 and 100, so B is 150px. Setup 2: bases 100px each, flex-grow 1 each: no leftover, so A is 100px. Setup 3: bases 150px each, flex-shrink 1, 1 and 0: the bases overflow by 150px, C does not shrink, A and B each lose 75px, so A is 75px.

### mcq

Apply question: in a flex row, a text field should take all spare width and the Search button keep its size. Options: flex-grow 1 on the field, the button left at flex-grow 0 (correct: only the field receives leftover space); justify-content space-between on the bar (moves the button to the right edge but the field does not grow); align-items stretch on the bar (works on the cross axis, the height, not the width); flex-grow 1 on both (they would share the spare width, so the button would grow too).
