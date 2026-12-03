# The box model

## Objectives

- Label the content, padding, border and margin areas of a box
- Calculate an element's rendered width under box-sizing: content-box and border-box
- Predict when adjacent vertical margins collapse

## Teaching

| Area | What it is | In the box's size? |
| --- | --- | --- |
| Content | The text or image itself; `width` and `height` size it by default | Yes |
| Padding | Space between the content and the border; the background shows through it | Yes |
| Border | The line around the padding | Yes |
| Margin | Transparent space outside the border that pushes other boxes away | No |

A Save button styled `padding: 8px 16px; border: 1px solid; margin: 4px;` has the word Save as content, coloured space around it as padding, a 1px line and 4px of clear space outside. Browser developer tools draw the same four rings for any element you inspect.

With the default `box-sizing: content-box`, `width` is the content only, so padding and border are added on top: rendered width = width + left and right padding + left and right border.

With `box-sizing: border-box`, `width` already includes padding and border, and the content shrinks to fit. Margin is outside the box in both, so it never counts.

Padding 10px and border 2px on each side, target 200px: `content-box` needs `width: 176px` (200 − 10 − 10 − 2 − 2); `border-box` needs `width: 200px`.

In normal block layout, when one block's bottom margin meets the next block's top margin with nothing between them, two positive margins collapse into one the size of the larger: 24px below and 12px above gives a 24px gap, not 36px.

Horizontal margins never collapse, and items in a flex or grid container (later topics) keep both margins. Negative margins and a parent's margin meeting its child's follow other rules, not covered here.

The design for a filter sidebar says:

- exactly 320px wide on screen, with padding 20px and a 2px border;
- 16px between the two filter cards.

A teammate's `styles.css` renders it too wide, and the cards too far apart. Fix it in the editor; the preview below it is a real page that this browser measures.

## Model

Practice boxes: real elements, measured by this browser.

Box model ringsFour nested rectangles. Ring 1 is the outermost transparent space, ring 2 is the line, ring 3 is the space just inside the line, ring 4 is the centre holding the text. 1 2 3 4 text

Ring 1: outermost, transparent. Ring 2: the line. Ring 3: just inside the line, background shows. Ring 4: the centre, holding the text.

content

Block A

Block B

## Recap

- Name a box's areas from the inside out: content, padding, border, margin.
- Work out a rendered width: with `content-box` it is width + padding + border; with `border-box` it is the width. Margin never counts.
- Predict that touching vertical margins of blocks collapse to the larger one, while flex and grid items keep both.

The Quick reference keeps these rules handy.

## Cheat sheet

Use the Content, Padding, Border and Margin buttons.

Count from the inside out: the content, the space the background still shows through, the line, then the clear space outside it.

Use the two box-sizing buttons and the width field; the box resizes as you type.

Padding 24px and border 6px add 60px across the two sides.

Use the predicted gap field, then Check.

Touching positive vertical margins collapse to the larger one in block layout; flex items keep both.

Look at the `.sidebar` rule, then the `.card` rule.

Decide which `box-sizing` you want first. Then ask whether the cards' margins can collapse inside this sidebar.

<!-- No TODO in this file: the work is in styles.css. --> <aside class="sidebar"> <h2>Filters</h2> <div class="card">Price</div> <div class="card">Size</div> </aside>

.sidebar { /* TODO: Make .sidebar measure exactly 320px wide. */ width: 320px; /* TODO: Keep this padding at 20px and the border at 2px. */ padding: 20px; border: 2px solid #5b3fd6; display: flex; flex-direction: column; } .sidebar h2 { margin: 0; font: 600 16px/24px sans-serif; } .card { /* TODO: Put 16px between the two .card boxes. */ margin: 16px 0; padding: 8px 12px; border: 1px solid #737c8a; }

Starter: styles.css gives .sidebar width: 320px, padding: 20px, a 2px border and display: flex in a column, and gives each .card margin: 16px 0. It renders the sidebar 364px wide and the cards 32px apart. Change styles.css until the sidebar renders 320px wide with the same padding and border, and the cards sit 16px apart.

Quick reference Close Cheat sheet CSS box model syntax from this topic, with generic examples SyntaxWhat it doesExample `width:` lengthSets the content width (or the whole box under `border-box`)`width: 240px;` `padding:` lengthSpace inside the border, on every side`padding: 12px;` `padding:` block inlineTop and bottom, then left and right`padding: 8px 16px;` `border:` width style colourDraws the line around the padding`border: 1px solid gray;` `margin:` lengthClear space outside the border; not part of the box's size`margin: 0 0 24px;` `box-sizing: content-box`The default: rendered width = width + padding + border`box-sizing: content-box;` `box-sizing: border-box`Rendered width = width; padding and border fit inside`box-sizing: border-box;` `*, *::before, *::after {` … `}`Applies a rule to every element, often to set `border-box` once`* { box-sizing: border-box; }` Vertical margins between blocks collapse to the larger one; horizontal margins, and flex and grid items, keep both.

## Sources

Checked against these live sources on 2026-10-13. The measurements in the practice boxes and the preview come from this browser.

- MDN: The box model
- W3C: CSS Box Model Module Level 4
- W3C: CSS Box Sizing Module Level 3 (box-sizing)
- W3C: CSS Flexible Box Layout Module Level 1

## Static interaction alternatives

### predict

Question: a card has width 200px, padding 20px and a 5px border; how wide is it on screen, from the outer edge of one border to the other? Options: 200px; 225px; 250px; 240px. Answer: 250px. With the default content-box, width is only the content: 200 + 20 + 20 + 5 + 5 = 250px.

### drag

Ring naming. Worked answer: ring 4, the centre holding the text, is content; ring 3, just inside the line where the background shows, is padding; ring 2, the line, is border; ring 1, the outermost transparent space, is margin.

### explore

Width builder on a real element with padding 24px and border 6px. Worked answer: with content-box, width 240px (240 + 24 + 24 + 6 + 6 = 300); with border-box, width 300px.

### explore

Margin gap predictions on two real paragraphs. Setup 1: Block A margin-bottom 30px, Block B margin-top 20px, in normal block layout: the gap is 30px. Setup 2: the same margins in a flex column: 50px. Setup 3: margin-bottom 40px and margin-top 10px in block layout: 40px.

### terminal

Starter: styles.css gives .sidebar width: 320px, padding: 20px, a 2px border and display: flex in a column, and gives each .card margin: 16px 0. It renders the sidebar 364px wide and the cards 32px apart. Change styles.css until the sidebar renders 320px wide with the same padding and border, and the cards sit 16px apart.
