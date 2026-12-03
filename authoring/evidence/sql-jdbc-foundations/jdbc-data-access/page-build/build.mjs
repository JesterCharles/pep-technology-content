#!/usr/bin/env node
// Usage note for the next drafter (topics 4 and 5 reuse this engine as is):
//  1. Add src/<topic>.body.html (copy a sibling: context activity 1, then runner or editor activities) and src/<topic>.topic.js.
//  2. topic.js defines TOPIC = {predict, tasks, code}. tasks[n] is a button runner: {prompt, init(), render(state, esc),
//     stmts:{key:{sql: label shown, run(state, section) -> {out:[[cls, text]], note}}}, goals(state) -> {goal: bool}, plain:true}.
//  3. code[n] is a Java editor: {file, method, goals:[...], starter, starterNote?, fallback, limits?(u, H) -> [{line, msg}], check(u, H)
//     -> {done:{goal:bool}, notes:[html], near, out:[lines], limit?}}. H is JDBCHK (jdbcchk.js): read() gives u.calls, u.defs,
//     u.tries (res, body, catches, fin), u.ctl (if/while/for/do; a braceless body is one statement), u.rets, u.throws_, u.params;
//     H.value(u, a, b) folds literals, +, locals, System.getenv, String.format and formatted; H.render(value, env, vars) prints it.
//  4. Body macros: {{MINUTES}}, <!--pep:before-->, <!--pep:after-->, <!--pep:actions-->, <!--pep:nav-->, and
//     <!--pep:editor n="4" file="X.java" alt="..." task="..." expect="..."--> for one Java editor plus its no-JavaScript exercise.
//  5. Keep misconceptions out of limits(): a limit is Not run (it counts toward the 2-run Continue rule but never gives credit);
//     only code the reader truly cannot follow goes there.
//  6. Write probes in notes/new-flow-sweep/sql-jdbc-foundations/jdbc-data-access/probe/<topic>.cjs and run
//     node notes/new-flow-sweep/sql-jdbc-foundations/tools/probe/e7-java.cjs <this page-build> <topic> <probe file>.
//  7. Build from the worktree root: node authoring/evidence/sql-jdbc-foundations/jdbc-data-access/page-build/build.mjs [--check] [topic...]
// Files: shell.css (crud/relational-design page stylesheet, unchanged), engine.js (the lesson-editor@3 shell block of crud's
// engine.js, unchanged), jdbcchk.js (jdbc-practice@1 reader and adapter), controller.js (crud's controller with Java editors).
// Editor pages embed components/code-highlight@1 (Java grammar); Phase B must declare it in each topic.json.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "sql-jdbc-foundations";
const moduleId = "jdbc-data-access";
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
const jdbcchk = await read("jdbcchk.js");
const hlCss = lf(await readFile(path.join(root, "components/code-highlight/component.css"), "utf8")).trimEnd();
const hlJs = lf(await readFile(path.join(root, "components/code-highlight/component.js"), "utf8")).trimEnd();
const moduleJson = await json(`authoring/catalog/${course}/${moduleId}/module.json`);

export const LIMITS_TEXT = "This practice editor reads the text of one Java method and checks the JDBC calls this activity is about. It does not compile or run Java, and there is no PostgreSQL server here: Output is simulated from what your code says it does, using this page's sample rows, and driver and server messages are shortened from pgJDBC and PostgreSQL. A slip that javac would reject, such as a missing semicolon, can still pass here. Correct code written in a very different shape may be reported as not readable here; that is a limit of this editor, not a mistake in your code.";
const LIMITS = `<details class="le-limits" data-section-skip><summary>What this practice editor can and cannot do</summary><ul><li>${LIMITS_TEXT}</li><li>Every Run starts again from the starting data. Run is deterministic and bounded: no network, no files and no real database.</li></ul></details>`;

const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
function editor({ n, file, alt, task, expect }, starter) {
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
      ${LIMITS}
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
  const hasCode = Boolean(box.TOPIC.code && Object.keys(box.TOPIC.code).length);
  if (hasCode && !topic.components?.["code-highlight"]) console.log(`note ${topicId}: topic.json does not declare components.code-highlight yet (Phase B)`);
  body = body
    .replaceAll("{{MINUTES}}", String(topic.minutes.aboutLabel))
    .replaceAll("<!--pep:before-->", BEFORE)
    .replaceAll("<!--pep:after-->", AFTER)
    .replaceAll("<!--pep:actions-->", ACTIONS)
    .replace("<!--pep:nav-->", NAV)
    .replace(/<!--pep:editor ([^>]*?)-->/g, (_, a) => {
      const at = attrs(a);
      return editor(at, box.TOPIC.code[at.n].starter);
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
${css}${hasCode ? `/* pep:component code-highlight@1 css */\n${hlCss}\n/* /pep:component code-highlight css */\n` : ""}</style>
</head>
`;
  const scripts = `<script>
${hasCode ? engine + jdbcchk : ""}${data.trimEnd()}
${controller}</script>
${hasCode ? `<script>\n/* pep:component code-highlight@1 js */\n${hlJs}\n/* /pep:component code-highlight js */\n</script>\n` : ""}`;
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
