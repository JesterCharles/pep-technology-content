#!/usr/bin/env node
// Assembles one react/components-and-state artifact.html from the shared engine and the topic's own sources.
//   shared:    shell/shell.css   context-first shell CSS, byte-equal to the <style> of the merged reference page
//                                git-linux-ai-foundations/linux-foundations/navigating-the-shell (checked on every build)
//              shell/editor.css  editor frame, tabs, Problems and status line
//              shell/jsx-preview.css  the component preview and the read-only companion file
//              shell/path-sync.js     lesson-path rows and the navigation group follow the current activity
//              kit.js            PEP_KIT, the bounded JSX practice runtime shared by this module's pages
//              engine.js         the context-first controller: guess, editors, MCQs, navigation, Restart, Quick ref
//              components/code-highlight  embedded at the version components/code-highlight/component.json names
//   per topic: src/<topic>/body.html (main element, with @@ placeholders), acts.js (PEP_GUESS, PEP_ACTIVITIES),
//              meta.json (editors, read-only files, Topic complete line, optional topic CSS), starters/*
// Title, metadata and minutes come from the catalog topic.json and module.json.
// Run from the repository root:
//   node authoring/evidence/react/components-and-state/page-build/build.mjs <topic-id> [--check] [--out <file>]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "react";
const moduleId = "components-and-state";
const args = process.argv.slice(2);
const check = args.includes("--check");
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : null;
const topicId = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out");
if (!topicId) {
  console.error("Usage: build.mjs <topic-id> [--check] [--out <file>]");
  process.exit(2);
}
const sha = (s) => createHash("sha256").update(s).digest("hex");
const read = (f) => readFile(path.join(here, f), "utf8");
const readRoot = (f) => readFile(path.join(root, f), "utf8");
const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const noFinalLf = (s) => s.replace(/\r\n/g, "\n").replace(/\n$/, "");
function replaceCount(source, from, to, count) {
  const parts = source.split(from);
  if (parts.length - 1 !== count) throw new Error(`expected ${count} of ${JSON.stringify(from)}, found ${parts.length - 1}`);
  return parts.join(to);
}

// Syntax tokens from DESIGN.md's token reference (code-highlight@1); light, then dark for both dark blocks.
const LIGHT = { keyword: "#5B3FD6", string: "#9C3D18", comment: "#555C69", number: "#9E2169", type: "#006570", tag: "#1C59A3", attribute: "#7E4D00", "bracket-1": "#7F5300", "bracket-2": "#9A2696", "bracket-3": "#165DB5", selection: "#E4DFFB" };
const DARK = { keyword: "#A595FF", string: "#F0A27A", comment: "#9AA2B1", number: "#F59CC9", type: "#4FD1C5", tag: "#79B8FF", attribute: "#E5C07B", "bracket-1": "#FFD54F", "bracket-2": "#E07EDC", "bracket-3": "#5AAEFF", selection: "#2E2D4D" };
const tokens = (p, ind) =>
  `${ind}--pep-syntax-keyword: ${p.keyword}; --pep-syntax-string: ${p.string}; --pep-syntax-comment: ${p.comment};\n` +
  `${ind}--pep-syntax-number: ${p.number}; --pep-syntax-type: ${p.type}; --pep-syntax-tag: ${p.tag}; --pep-syntax-attribute: ${p.attribute};\n` +
  `${ind}--pep-syntax-bracket-1: ${p["bracket-1"]}; --pep-syntax-bracket-2: ${p["bracket-2"]}; --pep-syntax-bracket-3: ${p["bracket-3"]}; --pep-syntax-selection: ${p.selection};\n`;

const ICONS = {
  OBJ: '<svg class="pep-objectives__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><circle cx="10" cy="6.25" r="1.1" fill="currentColor"/></svg>',
  QR: '<svg class="pep-objectives__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="3.75" y="2.75" width="12.5" height="14.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
};

const donePanel = (summary) => `<section class="pep-callout pep-done q" id="done-panel" aria-labelledby="done-h" hidden>
        <h3 id="done-h" tabindex="-1"><svg class="pep-done__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 10.5l2.8 2.8L14.2 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Topic complete</h3>
        <p>${summary}</p>
        <p><strong>Next:</strong> take the topic quiz.</p>
      </section>`;

// Editable editor: Preview tab first (UI engine), Problems second, a separate Check, Reset code, live status.
// data-steps feeds the frozen timing estimator (one terminal_step per checklist item).
// Optional per meta.json entry: panelLabel names the first tab (default "Preview"; a static-check editor uses
// "Output", and its acts.js def sets the matching previewName); dataFile is the textarea's data-file when the bar
// label is not a file name (default: file).
const editor = ({ n, file, dataFile = file, code, steps, staticAlt, language = "jsx", panelLabel = "Preview" }) => `<div class="pep-editor" data-interaction="terminal" data-steps="${steps}"${staticAlt ? ` data-static-alt="${escAttr(staticAlt)}"` : ""}>
        <div class="pep-editor__bar">
          <div class="pep-editor__files"><span class="pep-editor__file" id="a${n}-file-1">${file}</span></div>
          <button class="pep-btn pep-btn--primary pep-needs-js" type="button" id="a${n}-run" data-pep-run data-pep-submit>Check</button>
          <button class="pep-btn pep-needs-js" type="button" id="a${n}-reset-code" data-pep-reset-code>Reset code</button>
        </div>
        <div class="pep-editor__code"><div class="pep-editor__gutter" aria-hidden="true">1</div><textarea class="pep-editor__input" id="a${n}-editor" data-file="${escAttr(dataFile)}" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Code editor for ${file}" aria-describedby="task-${n}-lead" data-section-skip data-pep-highlight="${language}">${escH(code)}</textarea></div>
        <div class="pep-needs-js">
          <div class="pep-editor__tabs" role="tablist" aria-label="${panelLabel === "Preview" ? "Run results" : "Check results"}">
            <button type="button" role="tab" id="a${n}-tab-preview" data-tab="preview" aria-controls="a${n}-panel-preview" aria-selected="true">${escH(panelLabel)}</button>
            <button type="button" role="tab" id="a${n}-tab-problems" data-tab="problems" aria-controls="a${n}-panel-problems" aria-selected="false" tabindex="-1">Problems</button>
          </div>
          <div class="pep-editor__panel pep-editor__panel--preview" role="tabpanel" id="a${n}-panel-preview" data-panel="preview" aria-labelledby="a${n}-tab-preview" tabindex="0"><div class="pep-editor__preview"></div><p class="pep-editor__log" aria-live="polite"></p></div>
          <div class="pep-editor__panel" role="tabpanel" id="a${n}-panel-problems" data-panel="problems" aria-labelledby="a${n}-tab-problems" tabindex="0" hidden></div>
          <div class="pep-editor__status" role="status" aria-live="polite">Ready: the ${escH(panelLabel.toLowerCase())} updates as you type; press Check to check it.</div>
        </div>
      </div>`;

// Read-only companion file shown above an editable one: same frame, no Check, tabs or status.
const readonlyFile = ({ id, file, code, language = "jsx", codeBlock = false }) => {
  const count = code.split("\n").length;
  return `      <div class="pep-editor pep-editor--readonly">
        <div class="pep-editor__bar"><div class="pep-editor__files"><span class="pep-editor__file">${file}</span></div><span class="pep-editor__ro">Read-only</span></div>
        <div class="pep-editor__code"><div class="pep-editor__gutter" aria-hidden="true">${Array.from({ length: count }, (_, i) => i + 1).join("\n")}</div><textarea class="pep-editor__input" id="${id}" readonly rows="${count + 1}" spellcheck="false" aria-label="${file}, read-only" data-section-skip data-pep-highlight="${language}"${codeBlock ? " data-code-block" : ""}>${escH(code)}</textarea></div>
      </div>
`;
};

// ---- shared parts ----
const reference = await readRoot("git-linux-ai-foundations/linux-foundations/navigating-the-shell/artifact.html");
let shell = await read("shell/shell.css");
const refStyle = reference.slice(reference.indexOf("<style>\n") + "<style>\n".length, reference.indexOf("</style>"));
if (refStyle !== shell) console.warn("warning: shell/shell.css differs from the merged navigating-the-shell <style>; rebase it");
shell = replaceCount(shell, "  --pep-focus: #5B3FD6;\n}\n", "  --pep-focus: #5B3FD6;\n" + tokens(LIGHT, "  ") + "}\n", 1);
shell = replaceCount(shell, "    --pep-focus: #8B78FF;\n  }\n", "    --pep-focus: #8B78FF;\n" + tokens(DARK, "    ") + "  }\n", 2);
const ch = JSON.parse(await readRoot("components/code-highlight/component.json"));
const chCss = await readRoot(`components/code-highlight/${ch.fragments.css}`);
const chJs = await readRoot(`components/code-highlight/${ch.fragments.js}`);
const shared = {
  "shell/editor.css": await read("shell/editor.css"),
  "shell/jsx-preview.css": await read("shell/jsx-preview.css"),
  "shell/path-sync.js": await read("shell/path-sync.js"),
  "kit.js": await read("kit.js"),
  "engine.js": await read("engine.js"),
};

// ---- topic ----
const topicDir = `src/${topicId}`;
const topic = JSON.parse(await readRoot(`authoring/catalog/${course}/${moduleId}/${topicId}/topic.json`));
const moduleManifest = JSON.parse(await readRoot(`authoring/catalog/${course}/${moduleId}/module.json`));
const meta = JSON.parse(await read(`${topicDir}/meta.json`));
const acts = await read(`${topicDir}/acts.js`);
const topicCss = meta.css ? await read(`${topicDir}/${meta.css}`) : "";
let body = await read(`${topicDir}/body.html`);
for (const e of meta.editors ?? []) {
  const code = noFinalLf(await read(`${topicDir}/${e.starter}`));
  body = replaceCount(body, `@@EDITOR:${e.n}@@`, editor({ ...e, code }), 1);
}
for (const r of meta.readonly ?? []) {
  const code = noFinalLf(await read(`${topicDir}/${r.source}`));
  body = replaceCount(body, `      @@READONLY:${r.id}@@\n`, readonlyFile({ ...r, code }), 1);
}
if (meta.done) body = replaceCount(body, "@@DONE_PANEL@@", donePanel(meta.done), 1);
const minutes = topic.minutes.aboutLabel;
body = body.replace(/@@MINUTES@@/g, String(minutes)).replace("@@ICON_OBJ@@", ICONS.OBJ).replace("@@ICON_QR@@", ICONS.QR);
const left = body.match(/@@[A-Z_:0-9a-z-]+@@/g);
if (left) throw new Error(`unreplaced placeholders: ${left.join(", ")}`);
if (topic.components?.["code-highlight"] !== ch.version) console.warn(`warning: topic.json components must declare "code-highlight": "${ch.version}" (T24)`);

const metas = [
  ["pep:course", course], ["pep:module", moduleId], ["pep:topic", topic.title], ["pep:topic-id", topic.id],
  ["pep:budget-minutes", String(topic.minutes.budget)], ["pep:source", topic.freshness.sourcesRef],
].map(([n, c]) => `<meta name="${n}" content="${escAttr(c)}">`).join("\n");
const css = `${shell}\n${shared["shell/editor.css"]}\n${shared["shell/jsx-preview.css"]}${topicCss ? `\n${topicCss}` : ""}\n/* pep:component code-highlight@${ch.version} css */\n${chCss}/* /pep:component code-highlight css */\n`;
const scripts = [shared["kit.js"], acts, shared["engine.js"], shared["shell/path-sync.js"]].map((s) => `<script>\n${s}\n</script>`).join("\n");
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metas}
<title>${escH(topic.title)} · ${escH(moduleManifest.title)}</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
${css}</style>
</head>
${body}
${scripts}
<script>
/* pep:component code-highlight@${ch.version} js */
${chJs}/* /pep:component code-highlight js */
</script>
</body>
</html>
`;

const target = outFile ?? path.join(root, course, moduleId, topicId, "artifact.html");
const current = await readFile(target, "utf8").catch(() => null);
if (check) {
  if (current !== html) { console.log(`stale: ${path.relative(root, target)}`); process.exitCode = 1; }
  else console.log(`fresh: ${path.relative(root, target)}`);
} else if (current !== html) {
  await writeFile(target, html);
  console.log(`wrote ${path.relative(root, target)} sha256:${sha(html)}`);
} else console.log(`unchanged ${path.relative(root, target)}`);
for (const [name, bytes] of Object.entries(shared)) console.log(`${name} sha256:${sha(bytes)}`);
