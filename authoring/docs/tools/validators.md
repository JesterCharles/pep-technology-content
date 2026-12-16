# Curriculum, timing, GIFT, link, and video validators

These validators back offline gates T14-T17 and T19. Network access is always explicit: `npm run check`
never performs HTTP requests.

## Schema validation (T01)

Video artifact front matter supports scalar values and YAML block lists. Block-list keys such as `covers`, `gaps`,
and `cautions` are validated as arrays by `authoring/schemas/video-artifact.frontmatter.schema.json`.

Every blueprint objective is an exact, course-qualified `<course>/<module>/<topic>#<objective-id>` reference that
must resolve to exactly one objective across all repository catalog manifests. A blueprint may reference another
course's objective; unresolved and ambiguous references fail. The optional `objectiveFormats` object maps those same
references to non-empty, unique arrays of formats declared by the blueprint. T01 checks both the catalog `topic.json`
reference and the map's keys and values.

## Curriculum snapshot (T19)

The frozen inputs are in `curriculum/snapshot/`. `pep-curriculum.json` is copied byte for byte from the
source workspace. `pep-calendar.json` is canonical JSON extracted from the calendar's single `const J = {...}`
assignment. `curriculum/curriculum.lock.json` binds source and snapshot hashes, source paths, curriculum version,
and extraction-tool version.

Re-extract when an approved curriculum update is received:

```sh
node authoring/tools/curriculum/extract-calendar.mjs /path/to/pep-calendar.html /tmp/pep-calendar.json
```

`curriculum/curriculum.lock.json` binds the extractor's exact bytes. Its embedded help still contains the frozen
string `Usage: node tools/curriculum/extract-calendar.mjs <calendar.html> [output.json]`; do not edit that string
just to reflect the move. This exact file and string are the sole stale-root-path allowlist exception. Contributor
documentation uses the current command above, while T19 narrowly resolves the historical locked path to the moved,
byte-identical extractor.

T19 compares the local source when its locked absolute path is available. On CI, where it is not available, T19
verifies the committed files against the lock and `SHA256SUMS`. It always proves that all 105 calendar topic lists
equal the simplified curriculum topic lists in order.

## Reading time (T14)

`authoring/tools/timing/estimate_reading.py` is frozen at SHA-256
`0deca96bf5e367aeae51a82abdbd4b6ce0d0289ecc9868c9eff3701016edf96f`. Do not alter its cost table to make a
page pass. T14 runs it with Python 3 on every present `artifact.html`. The recorded `modeledP50` must match the
estimator P50 within 0.01. The estimator P90 is informational only: it is not the worst required path. Authors model the worst route a learner must take per interactive unit—two wrong
graded attempts and wrong-first explores before settling—and record that model and its evidence in the non-empty
`minutes.basis`. `modeledWorstPath` must be at least `modeledP50`, and the about label must cover it.

For every new course, set each integer topic budget to at least
`ceil(max(estimator P50, modeledWorstPath))`. Do not divide a day pool into weighted shares and then lower a topic
below that minimum; this replaces the former core/reading weighted-share rule, including on Practice days. Each
budget remains capped at 15 minutes. T14 sums the declared topic budgets mapped to a calendar day and compares that
sum with the day type's complete block total. When the honest minimums do not fit, T14 reports the total and overflow;
it never caps or proportionally compresses topic budgets. That failure requires an explicit pacing decision outside
the gate.

Course 1 (`git-linux-ai-foundations`) is the sole exception. Its approved labels remain authoritative when
`minutes.basis` starts with `legacy-label:`. T14 uses each such `aboutLabel` for P50 coverage and calendar-day totals,
leaving the legacy `budget` unchanged. No other course can select this basis.

Run it directly while authoring:

```sh
python3 authoring/tools/timing/estimate_reading.py path/to/artifact.html
```

## Formative GIFT (T16)

Validate one topic quiz directly:

```sh
node authoring/tools/gift/validate.mjs path/to/artifact.gift course-id/module-id/topic-id
```

The validator implements the Moodle GIFT importer paths documented in `authoring/tools/gift/PROVENANCE.md`. A quiz must be
ASCII, contain no `<` or `>`, use `$CATEGORY: course/module/topic`, title every question, have exactly one `=`
correct option, and give every option `#` feedback beginning `Correct.` or `Not quite.`. Escape literal GIFT
control characters with a backslash.

The quiz is the only traceable measure of a topic, so T16 also checks that each topic bank
(`<course>/<module>/<topic>/artifact.gift`) measures the topic (`authoring/tools/gift/quiz-measure.mjs`):

- **Objective coverage (enforced).** Every question title starts with the objective it tests: `oN <words>` or
  `<topic-id> oN <words>`, where `oN` is an objective id from the topic's `topic.json` (schema pattern
  `^o[1-9][0-9]*$`), followed by a space. Every objective has at least one question, and every title names one of the
  topic's objectives. A title with no such prefix, a title naming an objective the topic does not have, and an objective
  with no question each fail T16. All 237 topic banks on main passed when the check landed (2026-12-01), so it is
  enforced from the start (`ENFORCE_COVERAGE` in `T16-gift.mjs`).
- **Page repeats (report-only).** A quiz question must not repeat one of the page's own questions near-verbatim, so it
  measures understanding rather than memory of the page. T16 prints `T16 report:` lines and passes
  (`ENFORCE_REPEATS` is `false`), because rewording a question needs critic review.
  - Page questions are the choice groups in the topic's `artifact.html` (a radio group, or the checkboxes of one
    element):
    - under an element with `data-interaction="mcq"` or `"predict"`, or
    - in a fieldset outside every interaction element, such as a retry variant or a review item.
  - These are not page questions:
    - choice groups inside another interaction (`explore`, `drag`, `slider`, `terminal`), which are activity controls;
    - confidence ratings: a marked fieldset or group, or options that are all confidence words (Low, Medium, High;
      Guessing, Fairly sure, Certain).
  - A page question's text is any of:
    - its legend;
    - the elements its inputs, fieldsets or interaction element name in `aria-describedby` or `aria-labelledby`;
    - the nearest `data-pep-task` before its first option;
    - the code and prompt between that task and the first option;
    - the question's code: the code blocks after the previous question's options, often in the reading column, or
      the previous question's code when two questions share it. Each block counts on its own and joined to each short
      prompt;
    - the `Question:` part of `data-static-alt`.
  - Option text is the label's own words, without the letter key, verdict tags, hidden parts or per-option feedback.
    Inline code joins its neighbours, so `ResponseEntity.notFound()` stays one word.
  - Questions drawn only by script are not seen. `--report` counts `mcq` and `predict` elements that hold no choice
    input, which was 0 on main. Drag, explore and terminal activities are never compared.
  - Text is normalized: lower case, straight quotes, collapsed whitespace, and `. , ; : ! ?` dropped at the end of a
    word. Code punctuation is kept, so `cd ../notes` and `cd ~/notes` stay different.
  - Similarity is word-level: 1 minus the word edit distance over the longer text's word count. Changing one word in
    five gives 0.8.
  - A **stem repeat** is a quiz stem at 0.8 or above against any page-question text, when both have at least 5 words.
  - An **option repeat** is a quiz question whose every option pairs with a different option of one page question at 0.8
    or above, in any order. Option sets under 12 words in all count only when the quiz stem is also at least 0.5
    similar to that same page question. A shared vocabulary set (the four ACID properties; Step Into, Step Over,
    Step Out, Resume) asked under a new stem is not a repeat.
  - The thresholds were tuned on every topic bank on main (2026-12-01, `77e41cf7`; 1,301 quiz questions, 607 page
    questions):
    - The only stems at 0.8 or above were two re-asked page questions: health-checks o1 at 0.83 and
      navigating-the-shell o2 at exactly 0.80, which is the same question with new paths.
    - The next closest was 0.64: the same question sentence asked about a different scenario.
    - Option sets either matched exactly as shared vocabulary under unrelated stems, or reached at most 0.67.
    - As a recall check, a stem built by copying each page question's nearest code block and its question sentence
      reached 0.8 in 424 of 441 cases.

List the per-course counts and every finding, or dump each quiz question's closest page match when retuning:

```sh
node authoring/tools/gift/quiz-measure.mjs --report
node authoring/tools/gift/quiz-measure.mjs --pairs
```

### Question tags

Every GIFT bank is uploaded to the learning platform, so every question carries filter tags (`authoring/tools/gift/tags.mjs`).
The line directly above each `::title::` is one comment line that holds only that question's tags. Each tag sits in its own
`[tag:...]` bracket, and the brackets are separated by single spaces. The importer reads these tags from the comment, and learners never see them.

```
// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:jdbc-data-access] [tag:prepared-statements-and-sql-injection]
::o1 - ...::Stem{ ... }
```

- Every question carries its course's tier first:
  - `foundational` in the Foundation courses (java-foundations, git-linux-ai-foundations, sql-jdbc-foundations, collections-streams);
  - `standard-fast` in the Standard/Fast courses (spring-boot, python, html-css-js, react, containers-cicd) and the Standard/Fast final checkpoint.
  - A question that carries the other tier fails.
- It carries exactly one of `graded` or `practice`:
  - `graded` on the banks under `<course>/assessments/`;
  - `practice` on the topic quizzes (`artifact.gift`).
- It carries its course, module and topic ids, at least one of each. Module ids and topic ids are each unique across courses, and `*-project` milestone topics are never tags.
- Two ids are both a module and a topic (java's `classes-and-objects` module holds a topic of the same name, and java's `exceptions-and-logging` module shares its id with a python topic). A tag is read as a module or topic only within the question's own course tags, and an id that is both module and topic of the same question is written once.
- A topic quiz tags exactly its own course, module and topic.
- A graded question tags the topics it tests, primary first. Its course and module tags must be exactly the courses and modules of those topics.
- The cumulative Standard/Fast final checkpoint (`containers-cicd/assessments/standard-fast-final-checkpoint/checkpoint-mcq.gift`) is its own graded unit, `standard-fast-final-checkpoint`. It draws topics from the five courses it samples and is tagged and enforced apart from containers-cicd.
- Every checkpoint question also carries `final-checkpoint` right after `graded`. The course finals tag the same courses, so this is the one tag that tells the two apart on the platform. A question in any other bank that carries `final-checkpoint` fails.
- Tags are lowercase hyphenated names. A `[tag:]` anywhere else in the bank fails.

Enforcement:
- T16 checks the topic quizzes and `authoring/tests/gift-tags.test.mjs` checks every bank.
- Both enforce a course as soon as any of its banks carries a tag, and every course once `REQUIRE_TAGS` in `tags.mjs` is `true`.
- On 2026-12-03 the course owner retired Firstmate decisions 009-011 for tags. Under those decisions, committed files did not say which topic a graded item keys; graded questions now tag their topics openly.

Check a course, or tag its topic quizzes. `--write` keeps the topic tags already on graded questions and reorders them canonically:

```sh
node authoring/tools/gift/tags.mjs sql-jdbc-foundations
node authoring/tools/gift/tags.mjs --write sql-jdbc-foundations
```

The four course-final MCQ banks (`<course>/assessments/<module-check>/final-mcq.gift`) that use Moodle's `[html]`
text format are checked with `--html` (`validateGift(bytes, category, { html: true })`), not by T16. After GIFT
unescaping, every stem must start with `[html]`. Stems, options and feedback may use only bare, balanced `<p>`,
`<pre>` and `<code>` tags. A literal `<` or `>` in code must be written as `&lt;` or `&gt;`. Any entity must be one
of `&lt;`, `&gt;`, `&amp;`, `&quot;` or `&nbsp;`, or a numeric reference. Titles stay free of `<` and `>`.
Code inside `<pre>` uses literal line breaks rather than numeric newline references. Because the upstream importer trims
physical lines and treats blank or `//`-prefixed lines specially, use `authoring/tools/gift/code-newlines.mjs` to produce
the indentation-safe form. Topic quizzes keep the plain-text rule. `authoring/tests/course-final-gift.test.mjs` validates
the four shipped files as they are.

## Source link receipts (T15)

Create `authoring/evidence/<course>/<module>/<topic>/sources.json` with source URLs and non-empty `sectionsUsed` arrays,
then refresh it over the network:

```sh
node authoring/tools/net/check-links.mjs course-id/module-id/topic-id
```

The command performs a GET, follows redirects, records final HTTP status, retrieval time, response SHA-256, and the
current HTML SHA-256. A failed request is written to the receipt and makes the command fail. T15 runs offline and
requires HTTP 200, current artifact bytes, and dates no older than 30 days. Example receipt shape:

```json
{
  "schemaVersion": 1,
  "reviewedSha256": "<artifact sha256>",
  "checkedAt": "2026-10-08T00:00:00.000Z",
  "sources": [
    {
      "url": "https://example.com/official-doc",
      "retrievedAt": "2026-10-08T00:00:00.000Z",
      "status": 200,
      "finalUrl": "https://example.com/official-doc",
      "sha256": "<response sha256>",
      "sectionsUsed": ["Named section"]
    }
  ]
}
```

## Video receipts (T17)

After authoring a schema-valid `video-artifact.md`, run:

```sh
node authoring/tools/net/check-video.mjs course-id/module-id/topic-id
```

The command uses the provider's JSON oEmbed endpoint to establish public availability and embeddability. It obtains
runtime from oEmbed when provided, or from YouTube's public player metadata, and writes
`authoring/evidence/<course>/<module>/<topic>/video.json`. T17 runs offline and requires a receipt bound to the current video
file, no older than 30 days, with successful oEmbed and runtime no greater than the catalog `topic.json` minute budget.
