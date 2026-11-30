# Semantic HTML page structure

## Objectives

- Choose the semantic element (header, nav, main, article, section, aside, footer) that matches each region of a page
- Arrange headings h1-h6 into an outline without skipping levels
- Replace generic div wrappers in a page with semantic elements that keep the same layout

## Teaching

### Guess what header, nav and main give a screen reader

Two pages look identical on screen. Page A is built only from `div` elements, plain boxes that carry no meaning. Page B uses `header`, `nav`, `main` and `footer`.

A screen reader is software that reads a page aloud for people who cannot see the screen. What these elements change for its users has not been explained yet, so make your best guess. This prediction is practice and is not scored.

### Activity checks

In progress

Your prediction and confidence are in, and you have read why each option is right or wrong.

### Pick the element for each region of a news page

- `header`: introductory content, such as the logo and site name.
- `nav`: a major block of navigation links.
- `main`: the dominant content of the page; only one visible `main` per page.
- `article`: a self-contained item that would make sense on its own, such as a post or a story.
- `section`: a thematic group of content, usually with its own heading.
- `aside`: content only tangentially related to what is around it, such as a sidebar.
- `footer`: closing information for the page or its section, such as copyright and contact links.

Worked example, an online shop's product page: the strip with the logo is `header`, the category links are `nav`, everything about this product is `main`, the Reviews group with its own heading is a `section`, and the copyright line is `footer`.

### Activity checks

In progress

Each of the six news-page regions shows the element whose job matches its content.

### Fix the heading outline of a news story

The number in `h1` to `h6` is a level, not a font size; CSS decides the size.

- Give the page at least one level-1 heading, normally its title.
- Going down, move one level at a time: after an `h2` comes another `h2` or an `h3`, never an `h4`.
- Going back up, any jump is fine: an `h4` can be followed by an `h2`.

Screen reader users often move through a page by its headings, so the outline is their table of contents.

Worked example, a recipe site's outline: `h1` Recipes, then `h2` Soups with `h3` Lentil soup and `h3` Tomato soup under it, then `h2` Breads. Each step down is one level, and the jump back up from `h3` to `h2` is fine.

### Activity checks

In progress

The story's outline starts at `h1` and never skips a level on the way down.

### Swap divs for meaning in a recipe page

A `div` means nothing; it is a plain wrapper for styling. Replace it with the element whose job matches its content, and keep its `class` so your CSS still selects it.

Like `div`, these seven elements display as blocks by default, so the boxes stay where they were. The live layout check in the task panel asks this browser to confirm it.

Keep a `div` when a wrapper exists only for layout, such as two columns side by side.

Worked example: a blog's `<div class="related">` holds links to other posts beside the story. Its content is tangential, so it becomes `<aside class="related">`, closing tag included, and the CSS that selects `.related` still applies.

### On the job

Decision: Semantic element or plain `div` for this wrapper?

Use it when: You can name the content's job: introduction, navigation, the page's main content, a self-contained item, a themed group with a heading, a side note or closing information.

→ Choose something else when: The wrapper exists only to place things on screen, such as two columns side by side. Keep a `div` with a class for your CSS.

At work: On an accessibility ticket or in code review, a teammate may ask you to turn `<div class="menu">` into `<nav>` so screen reader users can jump to it.

In interviews: Expect “What is semantic HTML, and why does it matter?”, sometimes with a page of `div` elements and the question “Which of these would you change?”

### Activity checks

In progress

Each recipe-page wrapper is the element that fits its content, or stays a `div` when it only does layout, and the layout is unchanged.

### Mark up a help centre's Billing group

A help centre page has the `h1` Help centre. Under it sits a Billing group with two questions. Check both things you practised: the element that fits the content, and heading levels that never skip on the way down.

These are the two questions a reviewer asks about new markup in a pull request, and a common interview task is to mark up a small page like this one.

### Activity checks

In progress

You chose markup for the Billing group, rated your confidence and read why each option is right or wrong.

## Model

The page as regions and as an outline. The news and recipe pages are fictional.

A Site banner: logo and site name <div>

B Links to Home, World, Sport <div>

C Everything unique to this page <div>

D The news story <div>

E Related stories sidebar <div>

F Copyright and contact <div>

## Recap

- Choose an element by the job of its content: `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`.
- Heading levels form an outline: start at level 1, never skip a level going down, jump up freely.
- Replacing a `div` with a semantic element keeps the layout, because both display as blocks; keep the class for your CSS.
- Keep `div` for wrappers that exist only for layout.

## Cheat sheet

Where to act: The element buttons under the region's name.

Next step: Match the region to the job each element has in the teaching: introduction, major navigation, the one dominant content, a self-contained item, a themed group with a heading, tangential content or closing information.

Where to act: The −1 and +1 buttons beside each heading, then Check outline.

Next step: Start at the h1 and read down the outline. Each heading may be at most one level deeper than the heading before it; any jump back up is fine.

Where to act: The tags in the recipe markup, the element buttons, then Check markup.

Next step: For each div, ask what its content is: a self-contained item, a themed group with its own heading, or closing information. A wrapper that exists only to place things side by side stays a div.

|  |  |
| --- | --- |
| `header` | logo, site name, intro |
| `nav` | major navigation links |
| `main` | the page's dominant content, one visible per page |
| `article` | self-contained: post, story, comment |
| `section` | themed group, usually with a heading |
| `aside` | tangential: sidebar, related links |
| `footer` | copyright, contact, related links |
| `h1`-`h6` | levels: down by one, up by any |

## Sources

Checked against these live sources on 2026-10-13.

- WHATWG HTML Living Standard: sections (article, section, nav, aside, header, footer, headings and outlines)
- WHATWG HTML Living Standard: grouping content (main, div)
- MDN: HTML elements reference
- W3C: ARIA in HTML (header, nav, main and footer landmark roles)

## Static interaction alternatives

### predict

Prediction (practice, not scored): two pages look identical; page A uses only div elements, page B uses header, nav, main and footer. What can a screen reader user do on page B only? Options: jump to the navigation or the main content by landmark (correct: these elements are landmarks, named regions a screen reader can list and jump to); nothing different, identical layout means identical meaning (layout is visual, meaning comes from the element); hear class names such as nav announced as page regions (class names carry no meaning to a screen reader); see a different visual style (the elements look the same unless CSS changes them).

### drag

Steps: 1. Where to look: The news-page wireframe in the live panel below; the current region is outlined, and its name appears above the element buttons. 2. What to do: Press the element button that fits the outlined region. 3. What to expect: A right choice shows that tag in the wireframe and outlines the next region; a wrong choice explains why and lets you choose again. 4. How to know it is done: The counter under the buttons reads 6 of 6 regions done and Continue becomes available. Region sorter: choose the element for each region of a news page. Worked answer: A, the site banner with logo and site name, is header; B, the links to Home, World and Sport, is nav; C, everything unique to this page, is main; D, the news story, is article because it makes sense on its own; E, the related stories sidebar, is aside because it is tangential to the story; F, copyright and contact, is footer.

### explore

Steps: 1. Where to look: The outline in the live panel below: each heading is indented by its level, and any skip is marked in red. 2. What to do: Use the −1 and +1 buttons beside a heading to change its level, then press Check outline. 3. What to expect: The outline redraws as you change levels; Check outline lists any heading that still needs a change. 4. How to know it is done: Check outline says the outline is right and Continue becomes available. Heading activity: set heading levels for a news story. Worked answer: City council approves new bike lanes is h1; What changes is h2; Which streets come first and When work starts are h3 because they belong under What changes; Reactions is h2; From cyclists is h3. The starting levels jumped from h2 to h4, which skips h3.

### explore

Steps: 1. Where to look: The recipe markup and the live layout check in the panel below. 2. What to do: Press a tag in the markup (it highlights), then press the element it should become. Repeat for each tag, then press Check markup. 3. What to expect: The opening and closing tags change, and the live layout check lists this browser's default display for each element you chose. 4. How to know it is done: Check markup says the markup fits and Continue becomes available. Replace-the-div activity for a recipe page. Worked answer: div class masthead, holding the site name, becomes header; div class page, holding everything unique to the page, becomes main; div class recipe, the self-contained recipe, becomes article; div class cols, which only places the ingredients and method side by side, stays div; div class tips, a themed group headed Chef's tips, becomes section; div class legal, holding the copyright line, becomes footer. Each keeps its class, and all of these elements display as blocks by default, so the layout does not change.

### mcq

Apply question: a help centre page has the h1 Help centre, a Billing group, and two questions under Billing. Which markup is right? Options: section with h2 Billing and h3 questions (correct: a themed group with its heading one level below h1, questions one level below that); aside with h2 Billing and h3 questions (Billing is part of the main content, not tangential); section with h2 Billing and h4 questions (h2 to h4 skips level 3); nav with h2 Billing and h3 questions (nav is for major navigation links, not help content).
