// Assembles one collections-streams new-flow topic page into a standalone artifact.html.
// node build.mjs <repo root> <module> <topic> <out file>
// Inputs, next to this file: base.css, topic.css, engine.js, pepjava.js (shared), and per topic
// src/<topic>.body.html (page markup with placeholders), src/<topic>.topic.js (runtime TOPIC config, shipped in the page)
// and src/<topic>.build.mjs (build-only data: editor starters, reading versions, guess options, source titles).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const [root, mod, topicId, out] = process.argv.slice(2);
if (!out) throw new Error("usage: node build.mjs <repo root> <module> <topic> <out file>");
const COURSE = "collections-streams";
const R = (f) => readFileSync(path.join(here, f), "utf8").replace(/\r/g, "");
const W = (f) => readFileSync(path.join(root, f), "utf8").replace(/\r/g, "");
const raw = (f) => readFileSync(path.join(root, f), "utf8");
const topic = JSON.parse(W(`authoring/catalog/${COURSE}/${mod}/${topicId}/topic.json`));
const moduleJson = JSON.parse(W(`authoring/catalog/${COURSE}/${mod}/module.json`));
const sources = JSON.parse(W(`authoring/evidence/${COURSE}/${mod}/${topicId}/sources.json`));
const B = (await import(pathToFileURL(path.join(here, "src", `${topicId}.build.mjs`)).href)).default;
const MIN = String(topic.minutes.aboutLabel);
const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escA = (s) => escH(s).replace(/"/g, "&quot;");

let base = R("base.css");
const syntax = {
  light: "  --pep-syntax-keyword: #5B3FD6; --pep-syntax-string: #9C3D18; --pep-syntax-comment: #555C69;\n  --pep-syntax-number: #9E2169; --pep-syntax-type: #006570; --pep-syntax-tag: #1C59A3; --pep-syntax-attribute: #7E4D00;\n  --pep-syntax-bracket-1: #7F5300; --pep-syntax-bracket-2: #9A2696; --pep-syntax-bracket-3: #165DB5; --pep-syntax-selection: #E4DFFB;\n",
  dark: "    --pep-syntax-keyword: #A595FF; --pep-syntax-string: #F0A27A; --pep-syntax-comment: #9AA2B1;\n    --pep-syntax-number: #F59CC9; --pep-syntax-type: #4FD1C5; --pep-syntax-tag: #79B8FF; --pep-syntax-attribute: #E5C07B;\n    --pep-syntax-bracket-1: #FFD54F; --pep-syntax-bracket-2: #E07EDC; --pep-syntax-bracket-3: #5AAEFF; --pep-syntax-selection: #2E2D4D;\n",
};
let k = 0;
base = base.replace(/^( *)--pep-focus: #[0-9A-F]+;\n/gm, (m, ind) => (k++, m + (ind.length === 2 ? syntax.light : syntax.dark)));
if (k !== 3) throw new Error(`expected 3 token blocks, found ${k}`);
const chCss = raw("components/code-highlight/component.css");
const chJs = raw("components/code-highlight/component.js");
if (!chCss.endsWith("\n") || !chJs.endsWith("\n")) throw new Error("component fragments must end with a newline");

const starter = (n) => { const e = B.editors[n]; if (!e) throw new Error(`no build data for editor ${n}`); return e.starter.join("\n") + "\n"; };
const editor = (n) => {
  const e = B.editors[n];
  const cls = e.file.replace(/\.java$/, "");
  return `<div class="pep-editor">
            <div class="pep-editor__bar"><span class="pep-editor__file">${escH(e.file)}</span><button type="button" class="pep-btn primary" id="run-${n}">Run</button><button type="button" class="pep-btn ghost" id="edreset-${n}">Reset code</button></div>
            <div class="pep-editor__code"><div class="pep-editor__gutter" id="gut-${n}" aria-hidden="true"></div><textarea id="ed-${n}" class="pep-editor__input" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Java editor, ${escA(e.file)}" aria-describedby="task-${n}-lead scope-${n}" data-pep-highlight="java">${escH(starter(n))}</textarea></div>
            <p class="pep-editor__scope" id="scope-${n}">${e.scope ?? `Run does <code>javac ${escH(e.file)}</code>, then <code>java ${escH(cls)}</code>, with a practice compiler for the collections code this course teaches.`}</p>
            <div class="pep-editor__tabs" role="tablist" aria-label="Results"><button type="button" role="tab" id="tabp-${n}" aria-controls="prob-${n}" aria-selected="false" tabindex="-1">Problems</button><button type="button" role="tab" id="tabo-${n}" aria-controls="out-${n}" aria-selected="true">Output</button></div>
            <div class="pep-editor__panel" id="prob-${n}" role="tabpanel" aria-labelledby="tabp-${n}" tabindex="0" hidden></div>
            <div class="pep-editor__panel" id="out-${n}" role="tabpanel" aria-labelledby="tabo-${n}" tabindex="0" aria-live="polite"></div>
            <p class="pep-editor__status" id="st-${n}" role="status"></p>
          </div>`;
};
const coder = (n) => {
  const e = B.editors[n];
  return `<div class="pep-js-only control" data-restore="${n}">
        <fieldset class="pep-coder" data-interaction="${e.interaction || "explore"}"${e.steps ? ` data-steps="${e.steps}"` : ""} id="cf-${n}" aria-labelledby="task-${n}-lead"${e.answerSensitive ? ` data-pep-answer-sensitive="${e.answerSensitive.language}" data-pep-answer-targets="${escA(e.answerSensitive.targets)}"` : ""} data-static-alt="${escA(e.alt)}">
          <legend class="vh">${escH(e.legend)}</legend>
          ${editor(n)}
        </fieldset>
      </div>
      <noscript data-pep-no-js data-section-skip><div class="pep-expected"><p><strong>Practice editor, reading version.</strong> JavaScript is off, so nothing runs here. Work in your own editor, or on paper.</p><p><strong>Task:</strong> ${e.nojsTask}</p><p><strong>Starter, ${escH(e.file)}:</strong></p><pre><code>${escH(starter(n).replace(/\n$/, ""))}</code></pre><p><strong>How to compare:</strong> ${e.nojsCompare}</p></div></noscript>`;
};
const options = (name, list) => `<div class="opts">${list.map((o) => `<label class="opt"${o.name ? ` data-name="${escA(o.name)}"` : ""}><input type="radio" name="${name}" value="${escA(o.value)}">${o.name ? `<span class="pep-opt-name">${escH(o.name)}</span>` : ""}<span class="ot">${o.html}</span></label>`).join("")}</div>`;
const srcList = sources.sources.map((s) => {
  const t = B.sourceTitles[s.url];
  if (!t) throw new Error("no title for " + s.url);
  return `<li><a href="${escA(s.url)}" rel="noopener">${escH(t)}</a></li>`;
}).join("");
for (const url of Object.keys(B.sourceTitles)) if (!sources.sources.some((s) => s.url === url)) throw new Error("title for a source not in sources.json: " + url);

let body = R(`src/${topicId}.body.html`)
  .replace(/\{\{MINUTES\}\}/g, MIN)
  .replace("{{GUESS_OPTIONS}}", () => options("predict", B.guessOptions))
  .replace(/\{\{CHOICE_OPTIONS:(\d+)\}\}/g, (m, n) => options(`choice-${n}`, B.choices[n]))
  .replace("{{SOURCES}}", () => srcList)
  .replace(/\{\{CODER:(\d+)\}\}/g, (m, n) => coder(n));
if (/\{\{/.test(body)) throw new Error("unfilled placeholder: " + /\{\{[^}]*\}\}/.exec(body)[0]);
// Every table scrolls inside a focusable region named by its caption, so wide code never breaks inside a name.
body = body.replace(/<div class="pep-table-wrap">(\s*<table class="pep-table">\s*<caption[^>]*>)([\s\S]*?)<\/caption>/g, (m, head, cap) =>
  `<div class="pep-table-wrap" tabindex="0" role="region" aria-label="${escA(cap.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim())}">${head}${cap}</caption>`);
if (/<div class="pep-table-wrap">/.test(body)) throw new Error("a table without a caption: every .pep-table-wrap needs one");
// Lint: guess and choice explanations are inserted as HTML, so a raw generic type would vanish as a tag.
{ const vm = await import("node:vm"); const ctx = vm.createContext({});
  vm.runInContext(R(`src/${topicId}.topic.js`) + "\nthis.T=TOPIC;", ctx);
  const texts = []; const T = ctx.T;
  if (T.guess) texts.push(...Object.values(T.guess.why || {}));
  for (const c of Object.values(T.choice || {})) texts.push(...Object.values(c.why || {}), ...Object.values(c.nudge || {}));
  for (const s of texts) { const m = /<(?!\/?(code|var|em|strong|kbd|br|p|ul|li|pre)\b)[A-Za-z]/.exec(s); if (m) throw new Error("unescaped < in an explanation: " + s.slice(Math.max(0, m.index - 30), m.index + 30)); } }
for (const n of Object.keys(B.editors)) if (!body.includes(`id="ed-${n}"`)) throw new Error(`editor ${n} has build data but no {{CODER:${n}}}`);

const metas = [["pep:course", COURSE], ["pep:module", mod], ["pep:topic", topic.title], ["pep:topic-id", topic.id],
  ["pep:budget-minutes", String(topic.minutes.budget)], ["pep:source", topic.freshness.sourcesRef]]
  .map(([n, c]) => `<meta name="${n}" content="${escA(c)}">`).join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metas}
<title>${escH(topic.title)} · ${escH(moduleJson.title)}</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
${base.trim()}
${R("topic.css").trim()}
/* pep:component code-highlight@1 css */
${chCss}/* /pep:component code-highlight css */
</style>
</head>
<body>
<noscript><div class="nojs"><p>This topic needs JavaScript for its practice editors. Turn JavaScript on to take part. Every activity below is still readable in order, with its task and the recap.</p></div></noscript>
${body.trim()}
<script>
${R(`src/${topicId}.topic.js`).trim()}
${Object.values(B.editors).some((e) => !e.ported) ? R("pepjava.js").trim() : ""}
${R("engine.js").trim()}
</script>
<script>
/* pep:component code-highlight@1 js */
${chJs}/* /pep:component code-highlight js */
</script>
</body>
</html>
`;
writeFileSync(out, html);
console.log(`wrote ${out} (${html.length} bytes)`);
