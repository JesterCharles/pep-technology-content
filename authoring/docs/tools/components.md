# Shared components

`components/<name>/` holds the version 1 reference fragments for the learner interface. Each directory has
`component.html`, `component.css`, `component.js` and `component.json`. The metadata records the authoritative
course-1 source page, its SHA-256, exact source line ranges, the three module variants, and why that variant was
selected. A component derived from another one records `derivedFrom` and its `changes` instead.

These are reference fragments, not runtime dependencies. A standalone learner page copies only the fragments
it needs. Page-specific data and behavior stay outside the marked blocks.

## Embed a fragment

Use HTML comments around HTML and block comments around CSS or JavaScript:

```html
<!-- pep:component progress@1 html -->
...exact component.html bytes...
<!-- /pep:component progress html -->
```

```css
/* pep:component progress@1 css */
...exact component.css bytes...
/* /pep:component progress css */
```

```js
/* pep:component progress@1 js */
...exact component.js bytes...
/* /pep:component progress js */
```

The opening marker carries the version. The closing marker repeats the name and fragment kind. Preserve the
fragment's final newline before the closing marker. Add the same version to the topic manifest under `authoring/catalog/<course>/<module>/<topic>/topic.json`:

```json
{
  "components": {
    "progress": "1"
  }
}
```

A declaration requires at least one marked fragment. Every marker requires a declaration. A page with no
markers and an empty `components` object is valid.

## Editor syntax colouring

`code-highlight@1` has `css` and `js` fragments only and reads the `--pep-*` tokens directly, not the older bridge names.
It upgrades every `<textarea data-pep-highlight="<language>">` on the page and leaves the page's own editor engine
untouched; DESIGN.md "Editor syntax colouring" holds the visual rules and `authoring/tests/code-highlight.test.mjs` the
tokenizer fixtures and the headless overlay checks. Other scripts can read `pepCodeHighlight.tokenize(language, source)`
and `pepCodeHighlight.pairs(tokens)`; tokens always join back to the exact source.

## Check drift

Run:

```sh
npm run check -- --only T24
```

T24 compares every marked block byte-for-byte with the named fragment, rejects unknown or duplicate blocks,
and verifies marker versions against both `component.json` and the joined catalog `topic.json`.

The terminal reference comes from the Linux Evolv terminal repair. It intentionally uses direct click and
Enter dispatch, not form submission, so it works in `sandbox="allow-scripts"` without `allow-forms`.

## Change a component

A component directory holds exactly one version, and T24 requires each page marker's version to equal it.
Changing a fragment in place, or raising its version in place, would break every page that embeds it. To change
a component's behavior, publish a new component under a new name at version 1, record `derivedFrom` and the
changes in its `component.json`, and leave the old directory untouched for the pages that still embed it.

| For new and re-authored pages | Replaces | What changed |
| --- | --- | --- |
| `mcq@1` | `mcq-with-confidence@1` | No confidence step. A settled answer shows the correct answer first, then why each other option is wrong, also after a correct pick. Learner wording drops "settled". |
| `predict-choice@1` | `predict@1` | No confidence step and no button of its own: the activity's Continue button reads Check while an option is picked (`data-pep-next-mode`), then Continue again after feedback. The legend is the question itself, with no "not scored" wording. |

The replaced components stay for existing pages until each page is next re-authored
(`authoring/docs/html-artifact-contract.md` §4, transition).
