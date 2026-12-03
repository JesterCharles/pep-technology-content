#!/usr/bin/env node
// Assembles the sql-jdbc-course-review artifact.html pages from shared bytes and each topic's own sources. Every page
// names its engine set in PAGES below: sql-review-joins-grouping-window-functions uses the SQL set, jdbc-review the JDBC set.
// The SQL set (page-build root), copied byte-identical from reporting-indexes-and-review's page-build:
//   shell.css       the page stylesheet (crud-aggregates-and-joins' context-first path page, lesson-editor skin; byte-identical
//                   to jdbc-data-access's shell.css plus the optional Anecdote/Challenge rules, so a JDBC page can share it);
//   controller.js   crud-aggregates-and-joins' page controller (predict, sorter, runner, terminal and SQL editor tasks);
//   engine.js       the lesson-editor@3 shell.js block and the sql-practice@1 adapter with WITH queries, subqueries in FROM,
//                   window functions, LIMIT/OFFSET, a date type, CREATE/DROP INDEX, EXPLAIN and transactions (engine-usage.md);
//   sqlchk.js       the SQL check helpers (embedded with engine.js);
//   src/<topic>.body.html  the topic's learner markup (main and the no-JavaScript banner);
//   src/<topic>.topic.js   the topic's SQL_TABLES and TOPIC data (TOPIC.sql holds the editors);
//   src/<topic>.css        optional page-specific styles appended after shell.css (jdbc-review's live explorer).
// The JDBC set (jdbc/), used by jdbc-review:
//   jdbc/engine.js and jdbc/jdbcchk.js are byte-identical copies of jdbc-data-access's (sql-jdbc worktree): the lesson-editor@3
//   shell block and the jdbc-practice@1 reader and adapter. jdbc/controller.js is that module's controller (JE-2 attempt
//   rule kept) plus two kinds: mcq (main's question and retry) and live (a typed value with a debounced preview and a
//   separate Check). jdbcEditor and JDBC_LIMITS below are that build's editor() and LIMITS, unchanged apart from the names.
//   In PAGES, files are embedded before the topic data and after (optional) right after it, both only on pages with
//   editors; controller follows; key names the TOPIC field that holds the editors (sql or code); editor expands
//   <!--pep:editor ...-->. Probes: node notes/new-flow-sweep/sql-jdbc-foundations/tools/probe/e7-java.cjs <this dir> jdbc-review
//   notes/new-flow-sweep/sql-jdbc-foundations/sql-jdbc-course-review/probe/jdbc-review.cjs (it finds jdbcchk.js in jdbc/).
// Editor pages also embed components/code-highlight@1 and must declare it in topic.json.
// Body macros:
//   {{MINUTES}}                 the topic's aboutLabel;
//   <!--pep:before-->           the lesson-path before-slot that opens every reading column;
//   <!--pep:after-->            the lesson-path after-region that closes every activity;
//   <!--pep:actions-->          the slot the activity navigation moves into;
//   <!--pep:nav-->              the activity navigation group (Restart, Previous, Continue);
//   <!--pep:editor n="5" file="x.sql" alt="..." task="..." expect="..."-->  one editor and its no-JavaScript exercise.
// Run from the repository root:
//   node authoring/evidence/sql-jdbc-foundations/sql-jdbc-course-review/page-build/build.mjs [--check] [topic...]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "sql-jdbc-foundations";
const moduleId = "sql-jdbc-course-review";
const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));
const lf = (s) => s.replace(/\r\n/g, "\n");
const read = async (f) => lf(await readFile(path.join(here, f), "utf8"));
const json = async (f) => JSON.parse(await readFile(path.join(root, f), "utf8"));
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const css = await read("shell.css");
const hlCss = lf(await readFile(path.join(root, "components/code-highlight/component.css"), "utf8")).trimEnd();
const hlJs = lf(await readFile(path.join(root, "components/code-highlight/component.js"), "utf8")).trimEnd();
const moduleJson = await json(`authoring/catalog/${course}/${moduleId}/module.json`);

const LIMITS = `<details class="le-limits" data-section-skip><summary>What this practice editor can and cannot do</summary><ul><li>Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY, DISTINCT, LIMIT and OFFSET), subqueries in WHERE, in the select list and in FROM, non-recursive WITH queries, and the window functions row_number, rank, dense_rank, count, sum, avg, min and max with OVER (PARTITION BY ... ORDER BY ...) and the default frame. It also runs INSERT, UPDATE and DELETE with optional RETURNING, CREATE INDEX and DROP INDEX for B-tree indexes on plain columns, and BEGIN, COMMIT and ROLLBACK, all on the sample tables shown on this page.</li><li>EXPLAIN draws a practice plan for one statement without subqueries, WITH queries or window functions. It shows node types and conditions only, as <code>EXPLAIN (COSTS OFF)</code> prints them, and it picks an index by a fixed rule: a WHERE condition that compares the index's first column with a constant. A real server compares cost estimates instead, so on tables this small it often reads every row anyway. EXPLAIN ANALYZE runs the statement and adds actual row counts, but no timings.</li><li>Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement, and inside a transaction it makes later statements fail until ROLLBACK.</li><li>ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.</li><li>Anything else is marked <em>Not in this practice editor</em>. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands such as <code>\copy</code>, CREATE TABLE, WITH RECURSIVE, window frames and named windows are not available here.</li><li>Text sorts by character code here; a real server sorts by its collation, so mixed-case text can sort differently.</li><li>Run is deterministic and bounded: no network, no files and no real database.</li></ul></details>`;

const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
function sqlEditor({ n, file, alt, task, expect }, starter) {
  if (!n || !file || !alt || !task || !expect) throw new Error("pep:editor needs n, file, alt, task and expect");
  const id = `ed${n}`;
  return `<div class="pep-js-only">
      <fieldset class="le" id="${id}" data-interaction="explore" data-pep-explore aria-describedby="task-${n}-lead" data-lesson-editor="3" data-lesson-editor-adapter="sql-practice@1" data-lesson-editor-source="head" data-le-state="loading" data-static-alt="${alt}">
      <legend>Write the statements</legend>
      <div class="le-bar"><span class="le-file">${file}</span><span class="le-badge">Practice editor: imitates PostgreSQL on this page's sample tables, without a real server</span></div>
      <div class="le-main"><pre class="le-gutter" aria-hidden="true">1</pre><label class="vh" for="${id}-code">Code editor for ${file}</label><textarea id="${id}-code" class="le-code" data-pep-highlight="sql" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-describedby="${id}-keys"></textarea></div>
      <div class="le-actions"><button type="button" class="primary le-run" id="${id}-run">Run</button><button type="button" class="ghost le-reset" id="${id}-reset">Reset code</button><p class="le-keys" id="${id}-keys">In the editor: <kbd>Tab</kbd> indents, <kbd>Shift</kbd>+<kbd>Tab</kbd> outdents, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (<kbd>Cmd</kbd>+<kbd>Enter</kbd> on a Mac) runs. To leave it, press <kbd>Esc</kbd>, then <kbd>Tab</kbd>.</p></div>
      <div class="le-tabs" role="tablist" aria-label="Editor panels for ${file}"><button type="button" role="tab" id="${id}-tab-p" aria-controls="${id}-p" aria-selected="true">Problems</button><button type="button" role="tab" id="${id}-tab-o" aria-controls="${id}-o" aria-selected="false" tabindex="-1">Output</button></div>
      <div class="le-problems" role="tabpanel" id="${id}-p" aria-labelledby="${id}-tab-p" tabindex="0"><ul><li class="p-none">Loading the editor...</li></ul></div>
      <div class="le-output" role="tabpanel" id="${id}-o" aria-labelledby="${id}-tab-o" tabindex="0" hidden><pre>Loading the editor...</pre></div>
      <div class="le-status"><span class="le-pos">Ln 1, Col 1</span><span class="le-count"></span><span>Spaces: 4</span><span>SQL practice editor</span><span class="le-escnote">Tab now leaves the editor</span><span class="le-live" aria-live="polite"></span></div>
      ${LIMITS}
      </fieldset>
      </div>
      <noscript data-pep-no-js data-section-skip><section class="nojs-static nojs-editor"><h3>Static editor exercise</h3><p>JavaScript is off, so Run is unavailable. ${task}</p><pre class="code">${escText(starter.trimEnd())}
</pre><p>To compare, run your statements in psql against a copy of the sample rows: ${expect} The starter does not contain the finished statements.</p></section></noscript>`;
}

// jdbc-review's Java editor and limits text, ported unchanged from jdbc-data-access's build.mjs (renamed so they do not
// collide with the SQL set's LIMITS and sqlEditor).
const JDBC_LIMITS_TEXT = "This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.";
const JDBC_LIMITS = `<details class="le-limits" data-section-skip><summary>What this practice editor can and cannot do</summary><ul><li>${JDBC_LIMITS_TEXT}</li><li>Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.</li></ul></details>`;

function jdbcEditor({ n, file, alt, task, expect }, starter) {
  if (!n || !file || !alt || !task || !expect) throw new Error("pep:editor needs n, file, alt, task and expect");
  const id = `ed${n}`;
  return `<div class="pep-js-only">
      <fieldset class="le" id="${id}" data-interaction="explore" data-pep-explore aria-describedby="task-${n}-lead" data-lesson-editor="3" data-lesson-editor-adapter="jdbc-practice@1" data-lesson-editor-source="head" data-le-state="loading" data-static-alt="${alt}">
      <legend>Edit the method</legend>
      <div class="le-bar"><span class="le-file">${file}</span><span class="le-badge">Practice editor: reads your Java and simulates the database, without a JVM or a server</span></div>
      <div class="le-main"><pre class="le-gutter" aria-hidden="true">1</pre><label class="vh" for="${id}-code">Code editor for ${file}</label><textarea id="${id}-code" class="le-code" data-pep-highlight="java" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-describedby="${id}-keys"></textarea></div>
      <div class="le-actions"><button type="button" class="primary le-run" id="${id}-run">Run</button><button type="button" class="ghost le-reset" id="${id}-reset">Reset code</button><p class="le-keys" id="${id}-keys">In the editor: <kbd>Tab</kbd> indents, <kbd>Shift</kbd>+<kbd>Tab</kbd> outdents, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (<kbd>Cmd</kbd>+<kbd>Enter</kbd> on a Mac) runs. To leave it, press <kbd>Esc</kbd>, then <kbd>Tab</kbd>.</p></div>
      <div class="le-tabs" role="tablist" aria-label="Editor panels for ${file}"><button type="button" role="tab" id="${id}-tab-p" aria-controls="${id}-p" aria-selected="true">Problems</button><button type="button" role="tab" id="${id}-tab-o" aria-controls="${id}-o" aria-selected="false" tabindex="-1">Output</button></div>
      <div class="le-problems" role="tabpanel" id="${id}-p" aria-labelledby="${id}-tab-p" tabindex="0"><ul><li class="p-none">Loading the editor...</li></ul></div>
      <div class="le-output" role="tabpanel" id="${id}-o" aria-labelledby="${id}-tab-o" tabindex="0" hidden><pre>Loading the editor...</pre></div>
      <div class="le-status"><span class="le-pos">Ln 1, Col 1</span><span class="le-count"></span><span>Spaces: 4</span><span>Java practice editor</span><span class="le-escnote">Tab now leaves the editor</span><span class="le-live" aria-live="polite"></span></div>
      ${JDBC_LIMITS}
      </fieldset>
      </div>
      <noscript data-pep-no-js data-section-skip><section class="nojs-static nojs-editor"><h3>Static editor exercise</h3><p>JavaScript is off, so Run is unavailable. ${task}</p><pre class="code">${escText(starter.trimEnd())}
</pre><p>To compare, run the method in your project against a local PostgreSQL with this page's sample rows: ${expect} The starter does not contain the finished method.</p></section></noscript>`;
}

const NAV = `<div class="pep-activity-actions pep-js-only" role="group" aria-label="Activity navigation" data-pep-activity-nav>
  <button type="button" class="ghost" id="reset" data-pep-reset>Restart activity</button>
  <button type="button" class="ghost" id="previous-activity" data-pep-previous disabled>Previous activity</button>
  <button type="button" class="primary" id="next-activity" data-pep-next data-pep-next-mode="continue">Continue</button>
</div>`;
const BEFORE = `<ol class="pep-path pep-path--before" data-pep-path data-pep-path-slot="before" aria-label="Lesson path"></ol>`;
const AFTER = `<div class="pep-region pep-region--after"><ol class="pep-path pep-path--after" data-pep-path data-pep-path-slot="after" aria-label="Later in this topic"></ol></div>`;
const ACTIONS = `<div class="pep-actions-slot" data-pep-actions-slot></div>`;

// One entry per page this build owns: dir holds the set's files, files are embedded before the topic data on editor
// pages, controller follows the data, key is the TOPIC field holding the editors, editor expands the editor macro.
const SQL = { dir: ".", files: ["engine.js"], after: ["sqlchk.js"], controller: "controller.js", key: "sql", editor: sqlEditor };
const JDBC = { dir: "jdbc", files: ["engine.js", "jdbcchk.js"], controller: "controller.js", key: "code", editor: jdbcEditor };
const PAGES = {
  "sql-review-joins-grouping-window-functions": SQL,
  "jdbc-review": JDBC,
};

let failed = false;
for (const topicId of moduleJson.topicOrder) {
  if (only.length && !only.includes(topicId)) continue;
  const set = PAGES[topicId];
  if (!set) { console.log(`skip ${topicId}: no engine set in PAGES`); continue; }
  const pre = (await Promise.all(set.files.map((f) => read(path.join(set.dir, f))))).join("");
  const post = (await Promise.all((set.after || []).map((f) => read(path.join(set.dir, f))))).join("");
  const controller = await read(path.join(set.dir, set.controller));
  let body, data;
  try {
    body = await read(`src/${topicId}.body.html`);
    data = await read(`src/${topicId}.topic.js`);
  } catch {
    console.log(`skip ${topicId}: no page-build sources`);
    continue;
  }
  // Optional page-specific styles (src/<topic>.css), appended after shell.css; absent for the SQL review page.
  const pageCss = await read(`src/${topicId}.css`).catch(() => "");
  const topic = await json(`authoring/catalog/${course}/${moduleId}/${topicId}/topic.json`);
  const box = {};
  vm.runInNewContext(`${data}\nthis.TOPIC = TOPIC;`, box);
  const hasSql = Boolean(box.TOPIC[set.key] && Object.keys(box.TOPIC[set.key]).length);
  if (hasSql !== Boolean(topic.components?.["code-highlight"])) {
    throw new Error(`${topicId}: editor pages, and only they, declare components.code-highlight`);
  }
  body = body
    .replaceAll("{{MINUTES}}", String(topic.minutes.aboutLabel))
    .replaceAll("<!--pep:before-->", BEFORE)
    .replaceAll("<!--pep:after-->", AFTER)
    .replaceAll("<!--pep:actions-->", ACTIONS)
    .replace("<!--pep:nav-->", NAV)
    .replace(/<!--pep:editor ([^>]*?)-->/g, (_, a) => {
      const at = attrs(a);
      return set.editor(at, box.TOPIC[set.key][at.n].starter);
    });
  // Every comparison table scrolls inside a focusable region named by its caption, so a keyboard can reach what overflows.
  body = body.replace(/<div class="pep-table-wrap"><table class="pep-table">(\s*)<caption class="vh">([^<]*)<\/caption>/g,
    (m, ws, cap) => `<div class="pep-table-wrap" tabindex="0" role="region" aria-label="${escAttr(cap)}"><table class="pep-table">${ws}<caption class="vh">${cap}</caption>`);
  const left = body.match(/\{\{[A-Z]+\}\}|<!--pep:[a-z]+/);
  if (left) throw new Error(`${topicId}: unexpanded macro ${left[0]}`);
  const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="pep:course" content="${course}">
<meta name="pep:module" content="${moduleId}">
<meta name="pep:topic" content="${escAttr(topic.title)}">
<meta name="pep:topic-id" content="${topicId}">
<meta name="pep:budget-minutes" content="${topic.minutes.budget}">
<meta name="pep:source" content="authoring/evidence/${course}/${moduleId}/${topicId}/sources.json">
<title>${escText(topic.title)} · ${escText(moduleJson.title)}</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
${css}${pageCss}${hasSql ? `/* pep:component code-highlight@1 css */\n${hlCss}\n/* /pep:component code-highlight css */\n` : ""}</style>
</head>
`;
  const scripts = `<script>
${hasSql ? pre : ""}${data.trimEnd()}
${hasSql ? post : ""}${controller}</script>
${hasSql ? `<script>\n/* pep:component code-highlight@1 js */\n${hlJs}\n/* /pep:component code-highlight js */\n</script>\n` : ""}`;
  const html = `${head}${body.trimEnd()}\n${scripts}</body>\n</html>\n`;
  if (!html.includes("</main>\n")) throw new Error(`${topicId}: body must end with </main>`);
  const out = path.join(root, course, moduleId, topicId, "artifact.html");
  if (check) {
    const cur = lf(await readFile(out, "utf8").catch(() => ""));
    if (cur !== html) { console.log(`stale ${topicId}`); failed = true; }
    else console.log(`ok ${topicId}`);
  } else {
    await writeFile(out, html);
    console.log(`wrote ${topicId} ${html.length} bytes sha256 ${createHash("sha256").update(html).digest("hex").slice(0, 12)}`);
  }
}
if (failed) process.exit(1);
