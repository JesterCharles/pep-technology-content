# Responsive, mobile-first layout

## Objectives

- Write base styles for a narrow screen and add min-width media queries for wider screens
- Explain what the viewport meta element changes on a mobile browser
- Adapt a layout so it has no horizontal scrolling at 400 px width

## Teaching

Mobile-first CSS starts with the base styles, outside any media query, for the narrowest screen: usually one column. Then each `@media (min-width: Npx)` block adds changes for screens at least that wide.

| Screen width | What the browser does |
| --- | --- |
| Below the smallest query width (a breakpoint) | No query matches, so only the base styles apply |
| At a query's width or wider | A `min-width` query matches at its width and everything wider |
| Two queries match at once | The later rule wins, so write the queries from small to large |

Worked example, a nav that stacks on phones and becomes a row from 768px:

```
.nav { display: flex; flex-direction: column; }
@media (min-width: 768px) {
  .nav { flex-direction: row; }
}
```

Without it, a mobile browser lays the page out as if the screen were about 980px wide, then shrinks the result to fit. Text becomes tiny, and your wide `min-width` queries match on a phone.

```
<meta name="viewport" content="width=device-width, initial-scale=1">
```

This tells the mobile browser to use the device's own width for layout, at normal zoom, so your narrow base styles apply. Desktop browsers ignore it, which is why the phone in the task panel is a drawn simulation.

Horizontal scrolling at 400px almost always comes from something wider than the column:

| Cause | Fix |
| --- | --- |
| A fixed width such as `width: 450px` | Use `width: auto`, a percentage or `max-width` |
| A fixed-width video player or other media at its natural size | Give it `max-width: 100%; height: auto;` |
| Long unbroken text such as a URL | Add `overflow-wrap: anywhere;` |

Hiding the scrollbar with `overflow-x: hidden` is not a fix: it cuts the content off.

A blog shows its posts in one column on phones, two columns from 600px, and adds a sidebar column from 1000px. Pick the mobile-first CSS.

## Model

One stylesheet, many widths: base styles for the narrowest screen, then min-width queries that add columns as the screen widens.

Mobile-first breakpointsA width scale from narrow to wide. Below 600px: base styles, one column. From 600px: the first min-width query adds a second column. From 1000px: the second query adds a third column. narrow wide base: 1 ≥600px: 2 ≥1000px: 3

## Recap

- Mobile first: base styles for the narrow screen, then `min-width` media queries from small to large for wider screens.
- The viewport meta element makes a mobile browser lay the page out at the device width instead of about 980px, so the base styles apply at normal zoom.
- To avoid horizontal scrolling at 400px, remove fixed widths, give media `max-width: 100%` and let long text wrap; never just hide the overflow.

The Quick reference keeps these rules handy.

## Cheat sheet

Use the media-query block buttons under the frames.

The base styles give one column, and each min-width block adds columns from its width upward. When two blocks match, the later one wins, so order them from small to large.

Press the viewport meta element button, then the statement choices.

Read the layout width in the phone's caption with and without the element. Without it, the phone lays out at about 980px, so the wide min-width queries match.

Press the fix buttons under the 400px container.

Find what is wider than 400px: a fixed width, media at its natural size or a long unbroken string. `overflow-x: hidden` only cuts content off, so leave that rule off.

Compare the order of the rules in each option.

Mobile-first means the narrow layout is the base. Then ask: at 1000px, which matching rule comes last?

Quick reference Close Cheat sheet Responsive layout syntax from this topic, with generic examples SyntaxWhat it doesExample `<meta name="viewport" content="width=device-width, initial-scale=1">`Makes a mobile browser lay the page out at the device width`<meta name="viewport" content="width=device-width, initial-scale=1">` `@media (min-width: Npx) { … }`Applies its rules at that width and wider`@media (min-width: 600px) { .nav { flex-direction: row; } }` Order of queriesWrite small breakpoints first; when two match, the later rule wins`@media (min-width: 600px)` then `@media (min-width: 1000px)` `max-width: 100%; height: auto;`Keeps media from growing wider than its container`video { max-width: 100%; height: auto; }` `overflow-wrap: anywhere;`Lets long words and URLs break across lines`.address { overflow-wrap: anywhere; }` Device-mode checkTest at a narrow width: there should be no sideways scrollBrowser developer tools, device mode, 400px

## Sources

Checked against these live sources on 2026-10-14. The breakpoint frames are simulated: this page decides which @media blocks match each frame's width, then this browser lays out the cards. The overflow check uses a real 400px container measured by this browser. The phone with and without the viewport meta element is a drawn simulation, because desktop browsers ignore that element.

- MDN: Responsive web design
- CSS Working Group: CSS Viewport Module Level 1 (viewport meta element)
- W3C: Media Queries Level 4 (width, min-width)

## Static interaction alternatives

### predict

Question: base CSS gives .posts one column; a min-width 700px media query gives three columns; the page has the viewport meta element. How many columns on a 400px phone? Options: one (correct: 400px is below 700px, so only the base styles apply); three (min-width 700px means 700px and wider, not narrower); two (nothing in the CSS gives two columns); it depends on the phone's pixel count (the viewport meta element makes layout use the device width in CSS pixels).

### explore

Breakpoint builder on three simulated frames. The base rule gives .posts one column. Worked answer: switch on @media (min-width: 600px) with two columns and @media (min-width: 1000px) with three columns, in that order, and leave the max-width 1000px block off. Then the 360px frame shows 1 column, the 600px frame 2 and the 1000px frame 3. If the 1000px block comes first, the 1000px frame shows 2 columns, because both queries match and the later one wins. The max-width block gives the 360px frame two columns.

### explore

Viewport meta simulation of a 360px-wide phone. With the viewport meta element, the page is laid out at 360px and the base one-column styles apply at normal size. Without it, the phone lays the page out at about 980px, where the 600px min-width query matches and two columns appear, then shrinks everything to fit, so the text is tiny. The correct explanation: without the element the phone lays out at about 980px and scales down; with width=device-width it lays out at its own width.

### explore

Overflow fixer in a real 400px column. Three things are wider than 400px: a promo video player with width 600px, a sidebar with width 450px, and a long unbroken URL. Worked answer: switch on video max-width 100% with height auto, sidebar width auto, and overflow-wrap anywhere on the URL; leave body overflow-x hidden off, because it only hides the scrollbar and cuts content off. The measured content width then drops to 400px or less.

### mcq

Question: one column on phones, two from 600px, three from 1000px, mobile-first. Options: a base of one column, then min-width 600px two columns, then min-width 1000px three columns (correct); a base of three columns, then max-width 999px two columns, then max-width 599px one column (works, but desktop-first); a base of one column, then min-width 1000px three columns, then min-width 600px two columns (at 1000px both match and the later two-column rule wins); a base of one column and min-width 600px two columns only (never reaches three).
