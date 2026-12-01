# Workflow

Provenance: restates the quality process of the course-1 author contract, "Git/Linux/AI Foundations — local learner HTML authoring", and its source-freshness supplement, as adopted by the approved PEP technology-content plan.

This document defines how learner content is authored, criticized, reconciled, gated and delivered.

## 1. Scope

- In scope: learner content in the canonical `<course>/<module>/<topic>/` tree, its path-isomorphic metadata under `authoring/catalog/<course>/`, its evidence, and the repository tooling that validates it.
- Out of scope: Evolv platform code or configuration, platform-only material, syllabus changes, assessment policy, publication, upload and deployment.

## 2. Pipeline

### 2.1 Intake and source freeze

- Fix the course slice from the curriculum, the module map, the topic list and draft objectives.
- Decide artifact applicability per topic and the lab plan, following `authoring/docs/html-artifact-contract.md` and `authoring/docs/lab-contract.md`.
- Set minute budgets with the allocation policy in `authoring/docs/tools/validators.md`.
- Freeze the official source list per topic, version-specific, and record curriculum snapshot hashes.
- Intake ships manifests only, never placeholder artifacts.

### 2.2 Authoring

- Authoring standard: content is authored with Claude Opus 5.5.
- One author context per module writes topics in order, which keeps components consistent.
- The author runs the local gates but never approves its own output.
- An author's first output is never accepted.

### 2.3 Independent criticism

- Every new or materially changed artifact gets two fresh, independent critics, run in parallel:
  - Educational critic: objectives are observable and aligned to checks; context, light guess, teach, do and apply, with a context step that asks for nothing at the start of the page and each activity, and any guess light, unscored and not required; nothing used before it is taught; cognitive load; retrieval; feedback on every option, including why each other option is wrong after a correct pick, with no confidence step; commands, file names, paths, identifiers and output in prose set in `<code>` (keys in `<kbd>`); file trees drawn with decorative tree glyphs over an accessible nested list; beginner language; honest timing; accessible instructions; whether a lab or diagram earns its place; GIFT tests retention rather than recognition. For guidance-contract pages it explicitly judges whether a fit decision is meaningful/authentic, an anecdote is concrete and useful rather than a disguised restatement, hints strictly increase reasoning help, task wording is actionable, completion criteria align, and any answer is semantically disclosed despite scanner passes. Pages authored before 2026-12-01 keep their confidence step, opening and code and tree styling until they are next re-authored (`authoring/docs/html-artifact-contract.md` §4, transition), and critics raise no finding asking them to change before then. It also applies two explicit criteria:
    - Career relevance: the page ties concept and exercise to job, interview and career use, specific to this topic rather than generic. On path-anatomy pages this means the On the job card's **At work** and **In interviews** rows (mirrored in the topic's optional `career` object) name a concrete team situation and a likely interview probe, and the critic judges whether they are concrete, plausible and answer-free. The critic never records a career line as verified. Whether career lines need a recorded source, and whether an unsourced line is listed as unverified, is pending a captain decision.
    - Beginner language: no term, feature or notation is used that is undefined relative to the topic's `prerequisites` and the earlier topics in `topicOrder`, including in objectives, options, feedback, hints and On the job rows, unless the page explains it in plain words at or before first use.
  - Technology SME critic: every technical claim, command, flag, default and version behavior; simulator fidelity against the real tool, within the good-enough rules in `authoring/docs/html-artifact-contract.md` §5 (Good-enough practice checks): what the simulator shows must be true and the topic's core misconception must be caught, but the checker does not have to grade every wrong variant the real tool would reject; labs build and run on the real toolchain; security and privacy in examples; source freshness; every command, flag, file name, path, identifier and literal output in prose is in `<code>` and spelled exactly as the real tool expects, and a file tree matches the real project layout. For guidance-contract pages it explicitly judges fit truth and when-not-to-use boundaries, anecdote truth, representative practice, progressive-hint technical safety, and semantic answer leakage that target-aware syntax scanning cannot prove absent. On path-anatomy pages it also judges the technical truth of the On the job **At work** and **In interviews** rows.
    The SME critic grounds every finding in live official documentation fetched during review, recording URL, section, retrieval time and text hash.
- Practice checks are reviewed in both directions. A critic reviewing an in-page code or query activity runs a small fixed set of inputs against the page's own check code: at least three common beginner-correct variants, which must pass, and the topic's core misconception, which must fail. Severity follows harm to the learner:
  - correct code that gets a failure or near-miss verdict, a false reason, or "not supported" for a common form is at least `high`;
  - the core misconception passing is `high`;
  - a wrong variant outside the core misconception that passes is `low` at most, and is a known limit of the checker.
- Critics see only the artifact bytes, the manifests, the intake and the frozen source list, never the author's transcript.
- Each finding records an id, a severity (`critical`, `high`, `medium` or `low`), a location, the claim, its evidence, a recommendation and the sha256 of the bytes reviewed.
- If no independent critic is available, the work pauses; it is never self-reviewed.

### 2.4 Reconciliation

- A non-author reconciles every finding as `accept`, `reject-with-evidence` or `escalate`, with a rationale.
- A finding that only asks an in-page practice check to grade another wrong variant, beyond the topic's core misconception, is decided `reject-with-evidence`. The rationale cites `authoring/docs/html-artifact-contract.md` §5 (Good-enough practice checks) and names the variant as a known limit of the checker.
- The author fixes accepted findings in one correction loop at a time.
- A correction loop fixes false rejects (correct code refused, given a near-miss or given a false reason) in the same loop as false passes. It never defers one kind while landing the other. Every check it adds or tightens comes with the variant set from §2.3, run against the page's own check code before and after the change, and the results go in the reconciliation rationale or the pull request.
- Critics recheck their high and critical findings against the new bytes.
- A second correction loop is allowed once; a third escalates.

### 2.5 Machine gates

All gates run on the final bytes.
Every gate runs locally and in CI except the lab solved-run gate (part of gate 15), which needs uncommitted private staging; `authoring/docs/lab-contract.md` defines how it is recorded and how CI checks that record.

1. Schema: every manifest, lab, blueprint and evidence file validates.
2. Tree: no `topics/` directory; allowed filenames only; no empty or placeholder files; manifests and files match; absences carry reasons.
3. Lock: catalog `module.lock.json` and `course.lock.json` are byte-identical to regeneration. Each evidence binding records whether its reviewed hash is current; stale critic coverage is rejected by gate 18.
4. Forbidden content: no keys, rubrics, solutions, hidden tests or scoring secrets outside the formative GIFT and MCQ exception; secret scan; no remote fonts; no form-submission dependency. Declared answer-sensitive tasks receive document-element-and-descendant decoded text/attribute scanning (including head, styles and body content outside the enrolled main), document-wide comments, bounded static-JavaScript, QA and canonical base64/percent/hex scanning; Python comprehension targets use CPython tokenization plus recursive AST target/value matching, and Java targets use structural scanning that rejects a complete declared-target method implementation while trivial placeholder starters stay legal. Standalone comprehensions are scoped to answer-bearing surfaces so unrelated teaching stays legal. A page may declare several answer-sensitive tasks; HTML and QA declarations match one-to-one from a closed supported set, each declared language must truthfully match its task's editor, and `javascript-editor`/`jsx-editor` declarations use an explicit no-structural-scanner mode that relies on matched editor shape, the private runner's exact in-memory value comparison and mandatory independent review. Semantic leakage, renamed/reshaped/assembled/encoded leaks and opaque digest provenance remain education/SME judgments.
5. Standalone and offline: loads from `file://` with network and sibling-file requests blocked and zero console errors; every learner artifact meets the standalone rules in `authoring/docs/html-artifact-contract.md` (T09, T20). Enrolled no-JavaScript pages prove every ordered timeline/section and predecessor-back-link pair plus native nested disclosures. Every enrolled page prints complete teaching, activities, checks and disclosure/static content, hides navigation-only controls and exactly restores disclosure state.
6. Platform sandbox: every ordinary behavioral path completes in an iframe with `sandbox="allow-scripts"` only, tolerating storage failures. Answer-sensitive private-proof topics instead prove every committed public path remains incomplete and at zero credit; their successful sandbox path stays in the uncommitted overlay.
7. Behavior: success route, wrong-first and retry route, simulator edge cases, restart without duplicate credit, progress reaching 100%, and optional disclosures and hints excluded from required objective/progress/completion state. The explicit `answerSafety.privateSuccessProof: true` exception uses the same shared public assertions to prove starter, malformed, incomplete and accepted wrong-twice attempts do not complete or earn credit; overlay-owned postconditions are asserted after runtime value resolution, and gate-owned runner postconditions additionally require every declared answer-sensitive task to genuinely pass (completed, one credit, grade 1) with the enrolled page genuinely complete, so all-fail and mixed runs are refused even when page-level completion claims success. Guidance setup accepts a prior settled grade-zero activity in either coherent pair — completed with one credit (non-credit prediction) or incomplete with zero credit (failed required activity) — and directly rejects incoherent completion/credit pairs; setup coherence grants no completion or credit. Guidance enrollment is marker/spec exact and complete; an existing `guidance.hints` action array or `true` enrolls a page while owner-aware traversal remains harness-controlled, and author navigation arrays establish non-vacuous setup only. One harness-owned semantic procedure retains pre-setup authored controls and required time, validates coherent completion transitions, proves the current task and direct check content visibly rendered against structural hiding and bounded full-element transparency, compares navigation state, explicit destination focus, a direct locked-future activation/guarded fragment and monotonic frontier/no-navigation credit, and restores type-aware control divergence without submitting it. Attempted and prior completed current activities reset directly; the harness neither forces fresh completion nor reactivates settled disabled controls. Owner-aware hint/optional traversal reaches every unlocked activity through the public wrong-twice route. All checks run across top-level and sandbox pointer, keyboard and 320/390 touch contexts. Each sandbox child viewport must match the configured matrix dimensions before those invariants run; the transparency check does not claim arbitrary paint proof.
8. Accessibility: no serious or critical automated findings, the keyboard-only path reaches its declared public postcondition, visible focus, `aria-live`, reduced motion, contrast in both themes, and no hover-only navigation or guidance. Enrolled guidance keeps the canonical topic-bar/workspace and section token roles, 3:1 semantic rail contrast under common color-vision-deficiency transforms, visible non-color labels/boundaries, forced-colors operation and print role visibility. Objectives and every activity-owned sequential hint are exercised by keyboard, pointer and phone touch with unique names and correct keyboard focus.
9. Responsive and input: pages migrated with `data-pep-responsive` cover desktop, short desktop, 320/390 px phone portrait, practical phone landscape, 768 px tablet portrait and 200% zoom; no page-level horizontal overflow or clipped essentials; 44 px touch targets including ordinary anchors; wrapping topic/progress controls; usable Restart and Previous/Next; instructions before interactions; virtual-keyboard-safe fields; bounded editor/output regions without a scroll trap; and reachable Problems/Output with context. After the public wrong-twice route unlocks owners, Objectives and every activity-owned hint open at every viewport before geometry is rechecked. Unmigrated pages retain the prior 400 px matrix until re-authored; never add the marker without the responsive fix.
10. Timing: estimator within budget, contract-owned `data-section-skip` optional disclosures and hints excluded, the about-label covers the worst required path, and day totals fit their blocks.
11. Sources: every claim mapped, sources fresh, links live, and unverified items listed.
12. GIFT: parses, ASCII only, one correct answer, feedback on every option, category matches the topic.
13. Video: live, public, embeddable and within budget.
14. Markdown and PDF: heading and objective parity, static alternatives present, PDF renders with extractable text.
15. Private success proofs: lab solved runs follow `authoring/docs/lab-contract.md`. Answer-sensitive learner success runs require `answerSafety.privateSuccessProof: true` and authorized uncommitted staging against clean public commit P through the existing QA evidence boundary. Immediate evidence-only child R records exactly five approved public blob bindings; T06 refuses the opt-in without its current existing receipt, proves P→R lineage (an identical squash materialization of the receipt is accepted only while the original immediate P→R edge stays in HEAD's history and every reintroduction carries the same complete proof object) and current-byte identity and rejects dirty, stale, old, extra or missing bindings. Receipts never contain private inputs, resolved-value output or answer-derived hashes; CI runs public-safe negative/starter routes only.
16. Diagrams: inline SVG with title, description and text alternative.
17. Licensing: every third-party item has a license record.
18. Critic gate: both critic reports or rechecks cover the final bytes, zero open critical or high findings, and reconciliation by a non-author.
19. Answer bias (T26): correct-option positions are balanced in page-build topic sources (planned with `authoring/tools/html/answer-order.mjs`) and GIFT banks, and the share of questions whose correct option is the longest is reported. Position is reported until every page-build module is planned, then enforced; length stays report-only because rebalancing wording needs critic review.

The tooling under `authoring/tools/` implements these gates behind `npm run check`.

### 2.6 Evidence

- Topic evidence lives under `authoring/evidence/<course>/<module>/<topic>/`. Course evidence lives directly under `authoring/evidence/<course>/`; module assessment and lab evidence may live directly under `authoring/evidence/<course>/<module>/`.
- Topic critic filenames are `critic-education.json`, `critic-sme.json`, `critic-education-recheck.json`, `critic-sme-recheck.json` and `reconciliation.json`. Course- and module-level records prefix those names with the reviewed unit, for example `intake-critic-sme.json` and `intake-reconciliation.json`.
- Minimum acceptance profile (explicit per topic): a topic opts in only by committing `owner-essential-qa.json` (`authoring/schemas/owner-essential-qa.schema.json`) with `acceptanceProfile: "minimum"`, the implementation owner, provenance, the checks performed, `independentCriticApproval: "not-required-not-performed"` and a `reviewedPath`/`reviewedSha256` binding for every reviewable file. T25 then requires that record, current for every reviewable file, instead of education and SME critic coverage; a missing, invalid or stale record fails. It is never a critic verdict. Topics without it keep the full profile, and critic findings that exist are still reconciled and closed as usual.
- Module-scope lab deferral (minimum profile only): pre-existing `coding-lab/lab.json` or `coding-lab/README.md` files in a module that are explicitly outside a minimum-profile release may be listed in `authoring/evidence/<course>/<module>/deferred-reviewable.json` (`authoring/schemas/deferred-reviewable.schema.json`) with `acceptanceProfile: "minimum"`, `status: "deferred-excluded-not-counted"`, `independentCriticApproval: "not-performed"`, `ownerReleaseApproval: "not-granted"`, and a `deferredPath`/`deferredSha256`/`reason` entry per file. T25 then excludes only those exact current bytes from coverage and counting; any other path, a missing file, a stale hash or a non-minimum record fails and the file stays counted. A deferral never approves the file, and critic findings on it are still enforced.
- A critic report's optional `reviewedPath` names its repo-relative review target. A recheck names its original same-role report in `recheck.of`; each rechecked item records its finding id, `resolved` or `open` status, repo-relative file, current reviewed sha256 and a note. A recheck may have no new `findings`.
- For each `reviewedSha256` or `artifactSha256`, the binding target is the containing object's `reviewedPath`, then its `file`, then its `location.file`, then the nearest ancestor `reviewedPath`. Topic evidence otherwise defaults to that topic's `artifact.html`; evidence at other levels must name a target. `artifactHashes` retains its map-key-relative behavior.
- `authoring/tools/pep lock` records each in-scope evidence hash, resolved target and `current: true|false`. Stale hashes are retained rather than preventing regeneration. A target removed after immutable review evidence was recorded remains explicitly marked `current: false`, `historical: true`, and `missing: true`; it cannot provide current T25 coverage. T06 requires every lock to exist and be byte-identical to regeneration, while T25 rejects stale critic coverage.
  - `authoring/catalog/<course>/<module>/module.lock.json` covers that module's catalog metadata, learner files and `authoring/evidence/<course>/<module>/`.
  - `authoring/catalog/<course>/course.lock.json` covers only course-level files: catalog `course.json`, learner course assessments/labs and course-level evidence. A course evidence reference to module content or catalog metadata is a historical intake record: its bytes remain protected by the course evidence file record, but its target is excluded from current course-lock bindings so later module work cannot stale the shared lock.
- The per-module lock exists so parallel module PRs never edit one shared manifest.
- Screenshots, traces and browser profiles are CI artifacts or private local data, never committed.

## 3. Assessments and private staging

- Formative practice quizzes and MCQs may be committed, because they are low-stakes.
- Assessment answer keys, rubrics, reference solutions, hidden tests and scoring secrets never enter the repository, not even as hashes of short keys.
  The captain-approved exceptions are the four Foundation course-final MCQ banks at `<course>/assessments/<module-check>/final-mcq.gift` (2026-11-10) and, under the captain's public-answer consent (2026-11-19), the cumulative Standard/Fast final checkpoint bank at `containers-cicd/assessments/standard-fast-final-checkpoint/checkpoint-mcq.gift`; their intrinsic GIFT keys are tracked, and the exceptions do not extend to key or source files, practical keys, rubrics, solutions or hidden tests.
- Assessment blueprints may hold identity, objectives covered, item counts, durations and learner-facing instructions only.
- Temporary uncommitted private staging outside the repository is allowed for validation and platform handoff, and is retired after confirmed upload.

## 4. Branch scope and delivery

- Module branch: one focused branch and PR per module, editing `<course>/<module>/`, `authoring/catalog/<course>/<module>/` and `authoring/evidence/<course>/<module>/`.
- Course branch: course-wide assembly or shared course metadata, in a separate branch and PR after module integration, editing course-level learner, catalog and evidence files only.
- Tooling branch: repository-wide tooling in its own branch and PR, editing schemas, tools, fixtures, shared components, current docs, CI and root config; a catalog migration may atomically move metadata without changing learner bytes.
- Never mix these scopes in one branch, and never let parallel workers edit the same manifest or lock.
- Content and mixed changes run full validation; internal tooling may use a direct PR.
- Every merge requires approval.
