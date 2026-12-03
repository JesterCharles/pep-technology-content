#!/usr/bin/env node
// Assembles each html-and-css artifact.html. Metadata, the budget and {{MINUTES}} come from the catalog topic.json.
// Two engine paths, chosen per topic by its body:
// - hc-engine@2 (a body with data-pep-flow="context-first"): v2/shell.css, v2/editor.css and v2/alias.css, the
//   topic's src/<topic>.css, the code-highlight@1 component fragments, src/<topic>.topic.js and v2/engine.js.
//   The body carries its own noscript note and uses {{ICON_OBJ}}, {{ICON_QR}} and {{MINUTES}}. See ENGINE notes in
//   v2/engine.js for the TOPIC contract.
// - hc-engine@1 (every other body): engine.css and engine.js, unchanged, for pages not yet re-authored.
// Engine bytes are copied unchanged between hc-engine markers and pinned by sha256 metas. Run from the repository root:
//   node authoring/evidence/html-css-js/html-and-css/page-build/build.mjs [--check]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../../../..");
const course = "html-css-js";
const moduleId = "html-and-css";
const check = process.argv.includes("--check");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const read = (f) => readFile(path.join(here, f), "utf8");
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const nl = (s) => (s.endsWith("\n") ? s : s + "\n");

const v1 = { "engine.css": await read("engine.css"), "engine.js": await read("engine.js") };
const v2 = {
  "shell.css": await read("v2/shell.css"), "editor.css": await read("v2/editor.css"),
  "alias.css": await read("v2/alias.css"), "engine.js": await read("v2/engine.js"),
};
const component = (kind) => readFile(path.join(root, "components/code-highlight", `component.${kind}`), "utf8");
const ch = { css: await component("css"), js: await component("js") };
const chBlock = (kind) => `/* pep:component code-highlight@1 ${kind} */\n${nl(ch[kind])}/* /pep:component code-highlight ${kind} */`;
const block = (version, bytes, name) => `/* hc-engine@${version} ${name} */\n${nl(bytes[name])}/* /hc-engine ${name} */`;
const ICON_OBJ = '<svg class="pep-objectives__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><circle cx="10" cy="6.25" r="1.1" fill="currentColor"/></svg>';
const ICON_QR = '<svg class="pep-objectives__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="3.75" y="2.75" width="12.5" height="14.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const moduleManifest = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, "module.json"), "utf8"));
let stale = 0;
for (const topicId of moduleManifest.topicOrder) {
  const topic = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, topicId, "topic.json"), "utf8"));
  const body = await read(`src/${topicId}.body.html`).catch(() => null);
  if (body === null) { console.log(`skip ${topicId}: no source yet`); continue; }
  const data = await read(`src/${topicId}.topic.js`);
  const pageCss = await read(`src/${topicId}.css`);
  const flow2 = body.includes('data-pep-flow="context-first"');
  const engine = flow2 ? v2 : v1;
  const metas = [
    ["pep:course", course], ["pep:module", moduleId], ["pep:topic", topic.title], ["pep:topic-id", topic.id],
    ["pep:budget-minutes", String(topic.minutes.budget)], ["pep:source", topic.freshness.sourcesRef],
    ...Object.keys(engine).map((name) => ["hc-engine", `${name} sha256:${sha(engine[name])}`]),
  ].map(([n, c]) => `<meta name="${n}" content="${escAttr(c)}">`).join("\n");
  const minutes = (s) => s.replace(/\{\{MINUTES\}\}/g, String(topic.minutes.aboutLabel));
  const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metas}
<title>${escAttr(topic.title)} · ${escAttr(moduleManifest.title)}</title>
<script>document.documentElement.classList.add('pep-js');</script>
<style>
`;
  const html = flow2
    ? `${head}${block(2, v2, "shell.css")}
${block(2, v2, "editor.css")}
${block(2, v2, "alias.css")}
/* page */
${pageCss.trim()}
${chBlock("css")}
</style>
</head>
<body>
${minutes(body.trim()).replace(/\{\{ICON_OBJ\}\}/g, ICON_OBJ).replace(/\{\{ICON_QR\}\}/g, ICON_QR)}
<script>
${data.trim()}
${block(2, v2, "engine.js")}
</script>
<script>
${chBlock("js")}
</script>
</body>
</html>
`
    : `${head}${block(1, v1, "engine.css")}
/* page */
${pageCss.trim()}
</style>
</head>
<body>
<noscript><div class="nojs"><p>This topic needs JavaScript for its practice activities and checks. Turn JavaScript on to take part. Every activity below is still readable in order, with its task and the recap.</p></div></noscript>
${minutes(body.trim())}
<script>
${data.trim()}
${block(1, v1, "engine.js")}
</script>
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
for (const [label, bytes] of [["hc-engine@1", v1], ["hc-engine@2", v2]]) {
  for (const [name, b] of Object.entries(bytes)) console.log(`${label} ${name} sha256:${sha(b)}`);
}
if (stale) process.exitCode = 1;
