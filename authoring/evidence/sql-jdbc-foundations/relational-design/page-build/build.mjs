#!/usr/bin/env node
// Assembles each relational-design artifact.html from shared module bytes and the topic's own sources:
//   shell.css       the page stylesheet: the approved context-first path page (DESIGN.md), the lesson-editor skin and
//                   this module's live-table, statement-runner and sorter widgets;
//   controller.js   the page controller shared by every topic of this module (context step, runner, sorter, SQL editor);
//   engine.js       the lesson-editor@3 shell.js block and the sql-practice@1 adapter, copied unchanged from
//                   crud-aggregates-and-joins/page-build; embedded only when the topic's TOPIC.sql has editor tasks;
//   sqlchk.js       the SQL check helpers shared with crud-aggregates-and-joins (embedded with engine.js);
//   src/<topic>.body.html  the topic's learner markup (main and the no-JavaScript banner);
//   src/<topic>.topic.js   the topic's TOPIC data (and SQL_TABLES when it has editor tasks).
// Editor pages also embed components/code-highlight@1 and must declare it in topic.json.
// Body macros:
//   {{MINUTES}}                 the topic's aboutLabel;
//   <!--pep:before-->           the lesson-path before-slot that opens every reading column;
//   <!--pep:after-->            the lesson-path after-region that closes every activity;
//   <!--pep:actions-->          the slot the activity navigation moves into;
//   <!--pep:nav-->              the activity navigation group (Restart, Previous, Continue);
//   <!--pep:editor n="5" file="x.sql" alt="..." task="..." expect="..."-->  one SQL editor and its no-JavaScript exercise.
// Run from the repository root:
//   node authoring/evidence/sql-jdbc-foundations/relational-design/page-build/build.mjs [--check] [topic...]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "sql-jdbc-foundations";
const moduleId = "relational-design";
const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));
const lf = (s) => s.replace(/\r\n/g, "\n");
const read = async (f) => lf(await readFile(path.join(here, f), "utf8"));
const json = async (f) => JSON.parse(await readFile(path.join(root, f), "utf8"));
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const css = await read("shell.css");
const controller = await read("controller.js");
const engine = await read("engine.js");
const sqlchk = await read("sqlchk.js");
const ddl = await read("ddl.js");
const hlCss = lf(await readFile(path.join(root, "components/code-highlight/component.css"), "utf8")).trimEnd();
const hlJs = lf(await readFile(path.join(root, "components/code-highlight/component.js"), "utf8")).trimEnd();
const moduleJson = await json(`authoring/catalog/${course}/${moduleId}/module.json`);

const LIMITS = `<details class="le-limits" data-section-skip><summary>What this practice editor can and cannot do</summary><ul><li>Runs SELECT (with JOIN or LEFT JOIN ... ON, WHERE, GROUP BY, HAVING, ORDER BY and DISTINCT), INSERT with VALUES or a SELECT, UPDATE and DELETE, each with optional RETURNING, on the sample tables shown on this page. It enforces their primary keys, foreign keys and NOT NULL columns with PostgreSQL's own error wording.</li><li>Every Run starts again from the starting rows. Statements run in order, like a script file in psql: an ERROR stops only its own statement.</li><li>ERROR and DETAIL lines use PostgreSQL's own wording; psql's LINE pointer and most HINT lines are left out.</li><li>Anything else is marked <em>Not in this practice editor</em>. The same mark appears when the editor cannot read a statement, so check the line it names and the end of the line before it: a typo or a missing comma, bracket or semicolon there is a mistake to fix. psql commands, transactions and CREATE TABLE are not available here.</li><li>Run is deterministic and bounded: no network, no files and no real database.</li></ul></details>`;

const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const LIMITS_DDL = `<details class="le-limits" data-section-skip><summary>What this practice editor can and cannot do</summary><ul><li>Runs CREATE TABLE with the types integer, smallint, bigint, numeric(p,s), real, double precision, text, varchar(n), char(n), boolean, date and timestamp, and the constraints NOT NULL, PRIMARY KEY, UNIQUE, CHECK, DEFAULT and REFERENCES, written on a column or as table constraints.</li><li>Then runs INSERT ... VALUES and SELECT ... FROM one table, with an optional ORDER BY, against the tables it created and the page's own tables, enforcing every type and constraint with PostgreSQL's own error wording and default constraint names.</li><li>Every Run starts again from the page's own tables. Statements run in order, like a script file in psql: an ERROR stops only its own statement.</li><li>Anything else is marked <em>Not in this practice editor</em>. A statement the editor cannot read is shown as a syntax error with the line where it stopped, so check that line and the end of the line before it.</li><li>Run is deterministic and bounded: no network, no files and no real database.</li></ul></details>`;
function editor({ n, file, alt, task, expect, limits }, starter) {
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
      ${limits === "ddl" ? LIMITS_DDL : LIMITS}
      </fieldset>
      </div>
      <noscript data-pep-no-js data-section-skip><section class="nojs-static nojs-editor"><h3>Static editor exercise</h3><p>JavaScript is off, so Run is unavailable. ${task}</p><pre class="code">${escText(starter.trimEnd())}
</pre><p>To compare, run your statements in psql against a copy of the sample rows: ${expect} The starter does not contain the finished statements.</p></section></noscript>`;
}

const NAV = `<div class="pep-activity-actions pep-js-only" role="group" aria-label="Activity navigation" data-pep-activity-nav>
  <button type="button" class="ghost" id="reset" data-pep-reset>Restart activity</button>
  <button type="button" class="ghost" id="previous-activity" data-pep-previous disabled>Previous activity</button>
  <button type="button" class="primary" id="next-activity" data-pep-next data-pep-next-mode="continue">Continue</button>
</div>`;
const BEFORE = `<ol class="pep-path pep-path--before" data-pep-path data-pep-path-slot="before" aria-label="Lesson path"></ol>`;
const AFTER = `<div class="pep-region pep-region--after"><ol class="pep-path pep-path--after" data-pep-path data-pep-path-slot="after" aria-label="Later in this topic"></ol></div>`;
const ACTIONS = `<div class="pep-actions-slot" data-pep-actions-slot></div>`;

let failed = false;
for (const topicId of moduleJson.topicOrder) {
  if (only.length && !only.includes(topicId)) continue;
  let body, data;
  try {
    body = await read(`src/${topicId}.body.html`);
    data = await read(`src/${topicId}.topic.js`);
  } catch {
    console.log(`skip ${topicId}: no page-build sources`);
    continue;
  }
  const topic = await json(`authoring/catalog/${course}/${moduleId}/${topicId}/topic.json`);
  const box = {};
  vm.runInNewContext(`${data}\nthis.TOPIC = TOPIC;`, box);
  const hasSql = Boolean(box.TOPIC.sql && Object.keys(box.TOPIC.sql).length);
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
      return editor(at, box.TOPIC.sql[at.n].starter);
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
${css}${hasSql ? `/* pep:component code-highlight@1 css */\n${hlCss}\n/* /pep:component code-highlight css */\n` : ""}</style>
</head>
`;
  const scripts = `<script>
${hasSql ? engine : ""}${box.TOPIC.ddl ? ddl : ""}${data.trimEnd()}
${hasSql ? sqlchk : ""}${controller}</script>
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
