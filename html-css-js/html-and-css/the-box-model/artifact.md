# The box model

## Objectives

- Label the content, padding, border and margin areas of a box
- Calculate an element's rendered width under box-sizing content-box and border-box
- Predict when adjacent vertical margins collapse

## Teaching

### Guess how wide a padded card renders

A card has this CSS and nothing else that sets its size:

```
.card { width: 200px; padding: 20px; border: 5px solid; }
```

`padding` is space inside the card's edge line, and `border` is that line. How these add up has not been explained yet, so make your best guess. This prediction is practice and is not scored.

### Activity checks

In progress

Your prediction and confidence are in, and you have read why each option is right or wrong.

### Name the four areas of a box

- Content: the text or image itself. `width` and `height` size it by default.
- Padding: space between the content and the border. The background shows through it.
- Border: the line around the padding.
- Margin: transparent space outside the border that pushes other boxes away. It is not part of the box's size.

Worked example, a button styled `padding: 8px 16px; border: 1px solid; margin: 4px;`: the word Save is the content, the coloured space around it is padding, the 1px line is the border, and the 4px of clear space outside the line is margin. Browser developer tools draw the same four rings for any element you inspect.

### Activity checks

In progress

All four rings are named, from the content out to the margin.

### Size a card to exactly 300px both ways

With the default `box-sizing: content-box`, `width` is the content only, so padding and border are added on top:

rendered width = width + left and right padding + left and right border

With `box-sizing: border-box`, `width` already includes padding and border; the content shrinks to fit. Margin is outside the box in both models, so it never counts.

Worked example: padding 10px and border 2px on each side, target 200px. With `content-box`, width = 200 − 10 − 10 − 2 − 2 = 176px. With `border-box`, width = 200px.

The practice box in the task panel is a real element; this browser measures its width.

### On the job

Decision: Should this component use `box-sizing: border-box`?

Use it when: You size cards, sidebars and inputs to exact widths from a design. Many teams set it once for every element at the top of the stylesheet.

→ Choose something else when: The existing stylesheet relies on the default `content-box`, and switching would resize other boxes. Keep it, and subtract padding and border from `width` instead.

At work: An early front-end bug ticket: “the card overflows its column by a few pixels”. The cause is often padding and border added on top of `width`, which you confirm in the browser's box-model view.

In interviews: Expect “Explain the CSS box model” and “What does `box-sizing: border-box` change?”, sometimes with a width to work out as in activity 3.

### Activity checks

In progress

- content-box at 300px: not yet
- border-box at 300px: not yet

### Predict the gap between stacked blocks

In normal block layout, when the bottom margin of one block adjoins the top margin of its next sibling, with no border, padding or clearance between them and no new formatting context, two positive margins collapse into one the size of the larger.

- 24px below and 12px above gives a 24px gap, not 36px.
- Horizontal margins never collapse.
- Flex and grid items keep both margins: their margins do not collapse.
- Negative margins and a parent's margin meeting its child's follow other rules, not covered here.

The two blocks in the task panel are real paragraphs; this browser measures the gap.

### Activity checks

In progress

For each of the three setups, your predicted gap matches the gap this browser measured.

### Size a 320px sidebar from a design

A design needs a sidebar that is exactly 320px wide on screen, including its padding and border. The sidebar has padding 20px and border 2px on each side. Use what you know about both box models.

This is the calculation a reviewer checks when a layout comes out a few pixels too wide.

### Activity checks

In progress

You chose CSS for the 320px sidebar, rated your confidence and read why each option is right or wrong.

## Model

One box, four areas: margin outside, then border, padding and content. The practice boxes are real elements measured by this browser.

Box model ringsFour nested rectangles. Ring 1 is the outermost transparent space, ring 2 is the line, ring 3 is the space just inside the line, ring 4 is the centre holding the text. 1 2 3 4 text

Ring 1: outermost, transparent. Ring 2: the line. Ring 3: just inside the line, background shows. Ring 4: the centre, holding the text.

content

Block A

Block B

## Recap

- A box is content, then padding, then border, then margin, from the inside out.
- content-box (the default): rendered width = width + padding + border.
- border-box: rendered width = width; padding and border fit inside it.
- Margin is never part of the rendered width.
- Adjoining positive vertical margins of sibling blocks in normal flow, with nothing between them, collapse to the larger one; horizontal margins and flex or grid item margins do not. Negative and parent-child margins follow other rules.

## Cheat sheet

Where to act: The Content, Padding, Border and Margin buttons.

Next step: Count the rings from the inside out: the content, then the space the background still shows through, then the line, then the transparent space outside the line.

Where to act: The two box-sizing buttons, the width field and Measure.

Next step: Padding 24px and border 6px add 60px across the two sides. With content-box, width counts the content only; with border-box, width already includes padding and border.

Where to act: The predicted gap field and the Measure button.

Next step: In normal block layout, two touching positive vertical margins collapse to the larger one; flex and grid items keep both margins.

|  |  |
| --- | --- |
| `box-sizing: content-box` | width + 2 × padding + 2 × border |
| `box-sizing: border-box` | width is the whole box |
| Common reset | `*, *::before, *::after { box-sizing: border-box; }` |
| Collapse | 30px and 20px vertical margins between blocks: 30px gap |
| No collapse | horizontal margins; flex and grid items |

## Sources

Checked against these live sources on 2026-10-13. The measurements in the practice boxes come from this browser.

- MDN: The box model
- W3C: CSS Box Model Module Level 4
- W3C: CSS Box Sizing Module Level 3 (box-sizing)
- W3C: CSS Flexible Box Layout Module Level 1 (flex item margins)

## Static interaction alternatives

### predict

Prediction (practice, not scored): a card has width 200px, padding 20px and a 5px border. How wide is it on screen? Options: 250px (correct: with the default content-box, 200 + 20 + 20 + 5 + 5); 200px (true only with box-sizing border-box); 225px (adds padding and border once instead of on both sides); 240px (adds the padding but forgets the border).

### drag

Steps: 1. Where to look: The box drawing in the live panel below; the current ring is outlined, and its description appears above the buttons. 2. What to do: Press Content, Padding, Border or Margin. 3. What to expect: A right choice outlines the next ring; a wrong choice explains why and lets you choose again. 4. How to know it is done: The counter reads 4 of 4 named and Continue becomes available. Ring naming: four nested rings of a box. Worked answer: ring 4, the centre holding the text, is content; ring 3, just inside the line where the background shows, is padding; ring 2, the line, is border; ring 1, the outermost transparent space, is margin.

### explore

Steps: 1. Where to look: The practice box in the live panel below and the measured width under it. 2. What to do: Choose box-sizing with the two buttons, type a width in pixels in the width field, then press Measure or Enter. 3. What to expect: The panel shows the width this browser measured, and the goal list marks each box-sizing value you have matched. 4. How to know it is done: Both goals in the list show done and Continue becomes available. Width builder on a real element with padding 24px and border 6px. Worked answer: with box-sizing content-box, set width to 240px, because 240 + 24 + 24 + 6 + 6 = 300; with box-sizing border-box, set width to 300px, because padding and border fit inside the width. The browser's measured width confirms 300 in both cases.

### explore

Steps: 1. Where to look: The setup described above the field; the two real blocks in the live panel stay hidden until you measure. 2. What to do: Type the gap you expect, in pixels, in the predicted gap field, then press Measure or Enter. 3. What to expect: The blocks appear with the gap this browser measured; a matching prediction moves you to the next setup. 4. How to know it is done: The counter reads All three setups done and Continue becomes available. Margin gap predictions on two real paragraphs. Setup 1: Block A margin-bottom 30px, Block B margin-top 20px, in normal block layout: the gap is 30px, because the margins collapse to the larger one. Setup 2: the same margins inside a flex column container: the gap is 50px, because flex item margins do not collapse. Setup 3: both margins 16px in block layout: the gap is 16px.

### mcq

Apply question: a sidebar with padding 20px and border 2px must be exactly 320px wide on screen. Options: box-sizing border-box with width 320px (correct: padding and border fit inside); width 320px with the default content-box (renders 364px); box-sizing border-box with width 276px (that is the content-box arithmetic; renders 276px); width 320px with margin -22px (margin moves the box, it does not change its rendered width).
