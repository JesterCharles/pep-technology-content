#!/usr/bin/env node
// Assembles each inheritance-and-design artifact.html in the context-first flow (contract §4) from the shared engine and the
// topic's own sources in src/. Shared, embedded between ji-engine@1 markers: base.css (page styles and tokens),
// editor.css (editor, terminal and quick-reference styles), ji-runner.js (the module's practice runner, byte for byte
// from main's pages; wrapped here as JI(P) so each editor gets its own instance), ji-shell.js (javac/java over it),
// ji-tasks.js (main's multiple-choice and lane-sort tasks as TOPIC.code entries), engine.js (the page engine). code-highlight@1 is embedded from components/ at its declared version. Per topic:
//   src/<topic>.body.html     the main element: topic bar, path, activities, quick reference
//   src/<topic>.topic.js      TOPIC: the guess key and explanations, each code activity's goals and check
//   src/<topic>.starters.json editor starters, keyed by activity number, as arrays of lines
//   src/<topic>.titles.json   a display title for each source URL in the topic's sources.json
//   src/<topic>.topic.css     optional topic-only styles
// Body placeholders: {{MINUTES}}, {{SOURCES}}, {{EDITOR:<n>:<File>}} or {{EDITOR:<n>:<File>:<Entry>}} (a Run editor
// for <File>.java; with <Entry>, Run compiles <Entry>.java, which also compiles <File>.java and the support classes shown
// beside the task, then runs java <Entry>; the starter comes from starters.json) and {{STARTER:<n>}} (the escaped starter, for a hand-built editor). Topics whose body is not yet
// in the context-first flow are skipped. Metadata comes from the catalog topic.json. Run from the repository root:
//   node authoring/evidence/java-foundations/inheritance-and-design/page-build/build.mjs [--check]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "java-foundations";
const moduleId = "inheritance-and-design";
const check = process.argv.includes("--check");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const lf = (s) => s.replace(/\r/g, "");
const read = async (f) => lf(await readFile(path.join(here, f), "utf8"));
const optional = (f) => read(f).catch(() => null);
const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escA = (s) => escH(s).replace(/"/g, "&quot;");
const nl = (s) => (s.endsWith("\n") ? s : s + "\n");

const engine = {
  "base.css": await read("base.css"),
  "editor.css": await read("editor.css"),
  "ji-runner.js": await read("ji-runner.js"),
  "ji-shell.js": await read("ji-shell.js"),
  "ji-tasks.js": await read("ji-tasks.js"),
  "engine.js": await read("engine.js"),
};
const block = (name, open, close) => `${open} ji-engine@1 ${name} ${close}\n${nl(engine[name])}${open} /ji-engine ${name} ${close}`;
/* The runner was one part of main's page script, reading its task from P.code; JI(P) gives each editor its own copy. */
const runner = `var JI = function (P) {
"use strict";
${block("ji-runner.js", "/*", "*/")}
return { Problem: Problem, lex: lex, balance: balance, vocab: vocab, starter: starter, typed: typed, depths: depths, DECL: DECL, NS: NS, build: build, parse: parse, keep: keep, note: note, exec: exec, holds: holds, analyse: analyse };
};`;
const component = JSON.parse(await readFile(path.join(root, "components/code-highlight/component.json"), "utf8"));
const chCss = await readFile(path.join(root, "components/code-highlight/component.css"), "utf8");
const chJs = await readFile(path.join(root, "components/code-highlight/component.js"), "utf8");
if (!chCss.endsWith("\n") || !chJs.endsWith("\n")) throw new Error("component fragments must end with a newline");
const chVersion = String(component.version).split(".")[0];

/* With an entry class, javac compiles <entry>.java, which pulls in the editor's file and the support classes beside the task. */
const scope = (cls, entry) => entry
  ? `Run does <code>javac ${entry}.java</code>, which also compiles <code>${cls}.java</code> and the classes shown beside the task, then <code>java ${entry}</code>. A practice compiler models the Java this task uses.`
  : `Run does <code>javac ${cls}.java</code>, then <code>java ${cls}</code>, with a practice compiler for small programs that print.`;
const editor = (n, cls, starter, entry) => `<div class="pep-editor">
            <div class="pep-editor__bar"><span class="pep-editor__file">${cls}.java</span><button type="button" class="pep-btn primary" id="run-${n}">Run</button><button type="button" class="pep-btn ghost" id="edreset-${n}">Reset code</button></div>
            <div class="pep-editor__code"><div class="pep-editor__gutter" id="gut-${n}" aria-hidden="true"></div><textarea id="ed-${n}" class="pep-editor__input" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Java editor, ${cls}.java" aria-describedby="task-${n}-lead scope-${n}" data-pep-highlight="java">${escH(starter)}</textarea></div>
            <p class="pep-editor__scope" id="scope-${n}">${scope(cls, entry)}</p>
            <div class="pep-editor__tabs" role="tablist" aria-label="Results"><button type="button" role="tab" id="tabp-${n}" aria-controls="prob-${n}" aria-selected="false" tabindex="-1">Problems</button><button type="button" role="tab" id="tabo-${n}" aria-controls="out-${n}" aria-selected="true">Output</button></div>
            <div class="pep-editor__panel" id="prob-${n}" role="tabpanel" aria-labelledby="tabp-${n}" tabindex="0" hidden></div>
            <div class="pep-editor__panel" id="out-${n}" role="tabpanel" aria-labelledby="tabo-${n}" tabindex="0" aria-live="polite"></div>
            <p class="pep-editor__status" id="st-${n}" role="status"></p>
          </div>`;

const moduleManifest = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, "module.json"), "utf8"));
let stale = 0;
for (const topicId of moduleManifest.topicOrder) {
  const body0 = await optional(`src/${topicId}.body.html`);
  if (body0 === null || !body0.includes('data-pep-flow="context-first"')) { console.log(`skip ${topicId}: not in the context-first flow yet`); continue; }
  const topic = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, topicId, "topic.json"), "utf8"));
  const sources = JSON.parse(await readFile(path.join(root, topic.freshness.sourcesRef), "utf8"));
  const titles = JSON.parse(await read(`src/${topicId}.titles.json`));
  const starters = Object.fromEntries(Object.entries(JSON.parse((await optional(`src/${topicId}.starters.json`)) ?? "{}")).map(([k, v]) => [k, v.join("\n") + "\n"]));
  const data = await read(`src/${topicId}.topic.js`);
  const topicCss = await optional(`src/${topicId}.topic.css`);
  const srcList = sources.sources.map((s) => {
    if (!titles[s.url]) throw new Error(`${topicId}: no title for ${s.url}`);
    return `<li><a href="${escA(s.url)}" rel="noopener">${escH(titles[s.url])}</a></li>`;
  }).join("");
  const starter = (n) => { if (starters[n] === undefined) throw new Error(`${topicId}: no starter for activity ${n}`); return starters[n]; };
  const body = body0
    .replace(/\{\{MINUTES\}\}/g, String(topic.minutes.aboutLabel))
    .replace("{{SOURCES}}", () => srcList)
    .replace(/\{\{EDITOR:(\d+):(\w+)(?::(\w+))?\}\}/g, (m, n, c, e) => editor(n, c, starter(n), e))
    .replace(/\{\{STARTER:(\d+)\}\}/g, (m, n) => escH(starter(n)));
  if (/\{\{/.test(body)) throw new Error(`${topicId}: unfilled placeholder ${/\{\{[^}]*\}\}/.exec(body)[0]}`);
  const usesHighlight = body.includes("data-pep-highlight=");
  if (usesHighlight && topic.components?.["code-highlight"] !== chVersion) throw new Error(`${topicId}: topic.json must declare code-highlight ${chVersion}`);
  const metas = [
    ["pep:course", course], ["pep:module", moduleId], ["pep:topic", topic.title], ["pep:topic-id", topic.id],
    ["pep:budget-minutes", String(topic.minutes.budget)], ["pep:source", topic.freshness.sourcesRef],
    ...Object.keys(engine).map((name) => ["ji-engine", `${name} sha256:${sha(engine[name])}`]),
  ].map(([n, c]) => `<meta name="${n}" content="${escA(c)}">`).join("\n");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metas}
<title>${escH(topic.title)} · ${escH(moduleManifest.title)}</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
${block("base.css", "/*", "*/")}
${block("editor.css", "/*", "*/")}${topicCss === null ? "" : `\n${topicCss.trim()}`}${usesHighlight ? `\n/* pep:component code-highlight@${chVersion} css */\n${chCss}/* /pep:component code-highlight css */` : ""}
</style>
</head>
<body>
<noscript><div class="nojs"><p>This topic needs JavaScript for its practice editors and terminal. Turn JavaScript on to take part. Every activity below is still readable in order, with its task and the recap.</p></div></noscript>
${body.trim()}
<script>
${runner}
${block("ji-shell.js", "/*", "*/")}
${block("ji-tasks.js", "/*", "*/")}
${data.trim()}
${block("engine.js", "/*", "*/")}
</script>${usesHighlight ? `\n<script>\n/* pep:component code-highlight@${chVersion} js */\n${chJs}/* /pep:component code-highlight js */\n</script>` : ""}
</body>
</html>
`;
  const target = path.join(root, course, moduleId, topicId, "artifact.html");
  const current = await readFile(target, "utf8").catch(() => null);
  if (check) {
    if (current !== html) { stale++; console.log(`stale: ${path.relative(root, target)}`); }
  } else if (current !== html) {
    await writeFile(target, html);
    console.log(`wrote ${path.relative(root, target)} sha256:${sha(html)}`);
  }
}
for (const [name, bytes] of Object.entries(engine)) console.log(`${name} sha256:${sha(bytes)}`);
if (stale) process.exitCode = 1;
