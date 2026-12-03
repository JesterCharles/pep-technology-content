// Assembles one microservices-and-ci-cd context-first topic page into a standalone artifact.html.
// node build.mjs <repo root> <topic> <out file>
// Shared inputs next to this file: base.css (the approved draft-10 page CSS), extra.css (editor, diagram and phone
// rules for this module) and engine.js (path engine, editor runner, practice terminal). Per topic, in src/:
// <topic>.body.html (page markup with {{editor N}} and {{ex name}} placeholders), <topic>.meta.json (build-only data:
// title, minutes, editor starters, static alternatives, reading examples), <topic>.checks.js and <topic>.topic.js
// (runtime grading and TOPIC config, shipped in the page). code-highlight@1 comes from <repo root>/components.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const [root, topicId, out] = process.argv.slice(2);
if (!out) throw new Error("usage: node build.mjs <repo root> <topic> <out file>");
const COURSE = "containers-cicd", MODULE = "microservices-and-ci-cd";
const lf = (s) => s.replace(/\r\n/g, "\n");
const read = (p) => lf(fs.readFileSync(path.join(here, p), "utf8"));
const src = (ext) => read(`src/${topicId}.${ext}`);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Starters may hold `${{ ... }}` (GitHub Actions); braces become entities so the placeholder guard passes and no-JS readers see the real code.
const escCode = (s) => esc(s).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
const css10 = read("base.css").replace(/\n$/, "");
const ch = path.join(root, "components/code-highlight");
const chPart = (f) => lf(fs.readFileSync(path.join(ch, f), "utf8")).trimEnd();
const meta = JSON.parse(src("meta.json"));
if (meta.id !== topicId) throw new Error(`meta.id ${meta.id} != ${topicId}`);
let body = src("body.html");
// Editors: {{editor N}} placeholders, built from meta.editors[N]
body = body.replace(/\{\{editor (\d+)\}\}/g, (_, n) => {
  const e = meta.editors[n];
  const ta = `<textarea class="pep-editor__input" id="ed-${n}-input" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off"${e.lang ? ` data-pep-highlight="${e.lang}"` : ""}${e.indent ? ` data-pep-indent="${e.indent}"` : ""} aria-label="${esc(e.file)} editor" aria-describedby="task-${n}-lead${e.keys ? ` ed-${n}-keys` : ""}">${escCode(e.starter)}</textarea>`;
  return `<div class="control" data-restore="${n}"><div data-interaction="terminal" data-steps="${e.steps}" data-static-alt="${esc(e.alt)}">
  <div class="pep-editor" data-ed="${n}">
    <div class="pep-editor__bar"><span class="pep-editor__file" id="ed-${n}-file">${esc(e.file)}</span>${e.keys ? `<span class="pep-editor__keys" id="ed-${n}-keys">${e.keys}</span>` : `<span class="pep-editor__secondary">Checks run offline</span>`}<button type="button" class="primary" id="ed-${n}-run" data-act="edrun" data-ed="${n}">Run checks</button><button type="button" class="ghost" id="ed-${n}-reset" data-act="edreset" data-ed="${n}">Reset code</button></div>
    <div class="pep-editor__code"><pre class="pep-editor__gutter" id="ed-${n}-gutter" aria-hidden="true">1</pre>${ta}</div>
    <div class="pep-editor__tabs" role="tablist" aria-label="Results"><button type="button" role="tab" id="ed-${n}-tab-problems" aria-selected="true" aria-controls="ed-${n}-problems" data-act="edtab" data-ed="${n}" data-tab="problems">Problems</button><button type="button" role="tab" id="ed-${n}-tab-output" aria-selected="false" tabindex="-1" aria-controls="ed-${n}-output" data-act="edtab" data-ed="${n}" data-tab="output">${e.outputLabel || "Output"}</button></div>
    <div class="pep-editor__panel" role="tabpanel" id="ed-${n}-problems" aria-labelledby="ed-${n}-tab-problems" tabindex="0">Not run yet.</div>
    <div class="pep-editor__panel" role="tabpanel" id="ed-${n}-output" aria-labelledby="ed-${n}-tab-output" tabindex="0" hidden>(no output)</div>
    <div class="pep-editor__status" id="ed-${n}-status" aria-live="polite">Not run yet.</div>
  </div>
  <noscript data-pep-no-js><div class="pep-noscript">${e.noscript}</div></noscript>
</div></div>`;
});
// Reading-column examples: {{ex name}} renders meta.examples[name] with one span per line and a hanging indent
body = body.replace(/\{\{ex (\w+)\}\}/g, (_, k) => {
  const lines = meta.examples[k].replace(/\n$/, "").split("\n");
  return `<pre class="ex"><code>${lines.map((l) => {
    const i = /^ */.exec(l)[0].length;
    const m = /^(.*?)(\s+#.*)?$/.exec(l);
    const txt = esc(m[1]) + (m[2] ? `<span class="com">${esc(m[2])}</span>` : "");
    return `<span class="ln"${i ? ` style="--i:${i}"` : ""}>${txt || " "}</span>`;
  }).join("")}</code></pre>`;
});
const left = body.match(/\{\{[^}]*\}\}/);
if (left) throw new Error(`unresolved placeholder ${left[0]}`);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="pep:course" content="${COURSE}">
<meta name="pep:module" content="${MODULE}">
<meta name="pep:topic" content="${esc(meta.title)}">
<meta name="pep:topic-id" content="${meta.id}">
<meta name="pep:budget-minutes" content="${meta.minutes}">
<meta name="pep:source" content="authoring/evidence/${COURSE}/${MODULE}/${meta.id}/sources.json">
<title>${esc(meta.title)} · Microservices and CI/CD</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
${css10}
${read("extra.css")}
/* pep:component code-highlight@1 css */
${chPart("component.css")}
/* /pep:component code-highlight css */
</style>
</head>
<body>
${body.trim()}
<script>
/* pep:component code-highlight@1 js */
${chPart("component.js")}
/* /pep:component code-highlight js */
</script>
<script>
${(meta.shared || []).map((f) => read(f).trimEnd() + "\n").join("")}${src("checks.js").trimEnd()}
${src("topic.js").trimEnd()}
${read("engine.js").trimEnd()}
</script>
</body>
</html>
`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("wrote", out, html.length, "bytes");
