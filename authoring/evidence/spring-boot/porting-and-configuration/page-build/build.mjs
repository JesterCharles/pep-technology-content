#!/usr/bin/env node
// Assembles each topic's artifact.html in the context-first flow (contract §4) from the shared engine and the topic's
// own sources in src/. Derived from the java-foundations/java-basics page-build (jb-engine@2). Everything course- or
// module-specific lives in config.json next to this file, so another module copies this directory and edits that file:
//   course, module      where the topics live (catalog, learner tree and evidence)
//   engineTag           the marker name around each embedded engine file
//   minijava            true embeds minijava.js (the Java practice compiler; copy it from java-basics' page-build)
//   editor              default file extension and its language, Run wording (each editor's label and colouring come
//                       from its own file extension: .java, .properties, .yml/.yaml, .sql, .json); mode "rules" (Run checks the code against the
//                       topic's rules, nothing compiles) or "compile" (Run uses minijava)
//   noscript            the page-level no-JavaScript notice
// Shared, embedded between <engineTag> markers: base.css (page styles and tokens), editor.css (editor, terminal and
// quick-reference styles), optional minijava.js and engine.js (the page engine). code-highlight@1 is embedded from
// components/ at its declared version. Per topic, in src/:
//   <topic>.body.html     the main element: topic bar, path, activities, quick reference
//   <topic>.topic.js      TOPIC: the guess key and explanations, each task's goals and check (rules, canned terminal)
//   <topic>.starters.json editor starters, keyed by activity number, as arrays of lines
//   <topic>.titles.json   a display title for each source URL in the topic's sources.json
//   <topic>.topic.css     optional topic-only styles
// Body placeholders: {{MINUTES}}, {{SOURCES}}, {{EDITOR:<n>:<File>}} (an editor with Run; the starter comes from
// starters.json; <File> without an extension gets config.editor.extension) and {{STARTER:<n>}} (the escaped starter,
// for a noscript copy). Topics whose body is not in the context-first flow are skipped. Metadata comes from the
// catalog topic.json. Run from the repository root:
//   node authoring/evidence/<course>/<module>/page-build/build.mjs [--check] [topic...]
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const lf = (s) => s.replace(/\r/g, "");
const read = async (f) => lf(await readFile(path.join(here, f), "utf8"));
const optional = (f) => read(f).catch(() => null);
const config = JSON.parse(await read("config.json"));
const { course, module: moduleId, engineTag } = config;
const root = path.resolve(here, "../../../../..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));
const sha = (s) => createHash("sha256").update(s).digest("hex");
const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escA = (s) => escH(s).replace(/"/g, "&quot;");
const nl = (s) => (s.endsWith("\n") ? s : s + "\n");

const engine = { "base.css": await read("base.css"), "editor.css": await read("editor.css") };
if (config.minijava) {
  const mj = await optional("minijava.js");
  if (mj === null) throw new Error("config.minijava is true: copy minijava.js from java-foundations/java-basics/page-build");
  engine["minijava.js"] = mj;
}
engine["engine.js"] = await read("engine.js");
const block = (name, open, close) => `${open} ${engineTag} ${name} ${close}\n${nl(engine[name])}${open} /${engineTag.split("@")[0]} ${name} ${close}`;
const component = JSON.parse(await readFile(path.join(root, "components/code-highlight/component.json"), "utf8"));
const chCss = await readFile(path.join(root, "components/code-highlight/component.css"), "utf8");
const chJs = await readFile(path.join(root, "components/code-highlight/component.js"), "utf8");
if (!chCss.endsWith("\n") || !chJs.endsWith("\n")) throw new Error("component fragments must end with a newline");
const chVersion = String(component.version).split(".")[0];

const ed = config.editor;
// Each editor takes its label and colouring from its own file extension; code-highlight colours only the languages its
// component.json lists, and any other file (properties, json) is a plain editor.
const LANG_BY_EXT = { java: ["Java", "java"], properties: ["Properties", null], yml: ["YAML", "yaml"], yaml: ["YAML", "yaml"], sql: ["SQL", "sql"], json: ["JSON", null] };
const chLanguages = component.provenance?.languages ?? [];
const langOf = (file) => {
  const ext = (/\.([A-Za-z0-9]+)$/.exec(file) || [])[1]?.toLowerCase() ?? "";
  const [name, hl] = LANG_BY_EXT[ext] ?? (ext === ed.extension ? [ed.languageName, ed.language] : [ext.toUpperCase() || "Text", null]);
  return { name, hl: hl && chLanguages.includes(hl) ? hl : null };
};
const editor = (n, name, starter) => {
  const file = name.includes(".") ? name : `${name}.${ed.extension}`;
  const lang = langOf(file);
  const cls = file.replace(/\.[^.]+$/, "");
  const mode = ed.mode ?? "rules";
  if (mode === "compile" && !config.minijava) throw new Error(`editor ${n}: compile mode needs minijava`);
  const scope = (mode === "compile" ? ed.compileScope : ed.rulesScope).replace(/\{file\}/g, escH(file)).replace(/\{cls\}/g, escH(cls));
  return `<div class="pep-editor">
            <div class="pep-editor__bar"><span class="pep-editor__file">${escH(file)}</span><button type="button" class="pep-btn primary" id="run-${n}">${escH(ed.runLabel ?? "Run")}</button><button type="button" class="pep-btn ghost" id="edreset-${n}">Reset code</button></div>
            <div class="pep-editor__code"><div class="pep-editor__gutter" id="gut-${n}" aria-hidden="true"></div><textarea id="ed-${n}" class="pep-editor__input" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${escA(lang.name)} editor, ${escA(file)}" aria-describedby="task-${n}-lead scope-${n}"${lang.hl ? ` data-pep-highlight="${escA(lang.hl)}"` : ""}>${escH(starter)}</textarea></div>
            <p class="pep-editor__scope" id="scope-${n}">${scope}</p>
            <div class="pep-editor__tabs" role="tablist" aria-label="Results"><button type="button" role="tab" id="tabp-${n}" aria-controls="prob-${n}" aria-selected="false" tabindex="-1">Problems</button><button type="button" role="tab" id="tabo-${n}" aria-controls="out-${n}" aria-selected="true">Output</button></div>
            <div class="pep-editor__panel" id="prob-${n}" role="tabpanel" aria-labelledby="tabp-${n}" tabindex="0" hidden></div>
            <div class="pep-editor__panel" id="out-${n}" role="tabpanel" aria-labelledby="tabo-${n}" tabindex="0" aria-live="polite"></div>
            <p class="pep-editor__status" id="st-${n}" role="status"></p>
          </div>`;
};

const moduleManifest = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, "module.json"), "utf8"));
let stale = 0;
for (const topicId of moduleManifest.topicOrder) {
  if (only.length && !only.includes(topicId)) continue;
  const body0 = await optional(`src/${topicId}.body.html`);
  if (body0 === null || !body0.includes('data-pep-flow="context-first"')) { console.log(`skip ${topicId}: not in the context-first flow yet`); continue; }
  const topic = JSON.parse(await readFile(path.join(root, "authoring/catalog", course, moduleId, topicId, "topic.json"), "utf8"));
  const sources = JSON.parse(await readFile(path.join(root, topic.freshness.sourcesRef), "utf8"));
  const titles = JSON.parse(await read(`src/${topicId}.titles.json`));
  const starters = Object.fromEntries(Object.entries(JSON.parse((await optional(`src/${topicId}.starters.json`)) ?? "{}")).map(([k, v]) => [k, v.join("\n") + "\n"]));
  const data = await read(`src/${topicId}.topic.js`);
  const topicCss = await optional(`src/${topicId}.topic.css`);
  for (const url of Object.keys(titles)) if (!sources.sources.some((s) => s.url === url)) throw new Error(`${topicId}: title for a source not in sources.json: ${url}`);
  const srcList = sources.sources.map((s) => {
    if (!titles[s.url]) throw new Error(`${topicId}: no title for ${s.url}`);
    return `<li><a href="${escA(s.url)}" rel="noopener">${escH(titles[s.url])}</a></li>`;
  }).join("");
  const starter = (n) => { if (starters[n] === undefined) throw new Error(`${topicId}: no starter for activity ${n}`); return starters[n]; };
  const body = body0
    .replace(/\{\{MINUTES\}\}/g, String(topic.minutes.aboutLabel))
    .replace("{{SOURCES}}", () => srcList)
    .replace(/\{\{EDITOR:(\d+):([\w.-]+)\}\}/g, (m, n, f) => editor(n, f, starter(n)))
    .replace(/\{\{STARTER:(\d+)\}\}/g, (m, n) => escH(starter(n).replace(/\n$/, "")));
  if (/\{\{/.test(body)) throw new Error(`${topicId}: unfilled placeholder ${/\{\{[^}]*\}\}/.exec(body)[0]}`);
  const usesHighlight = body.includes("data-pep-highlight=");
  if (usesHighlight && topic.components?.["code-highlight"] !== chVersion) throw new Error(`${topicId}: topic.json must declare code-highlight ${chVersion}`);
  const metas = [
    ["pep:course", course], ["pep:module", moduleId], ["pep:topic", topic.title], ["pep:topic-id", topic.id],
    ["pep:budget-minutes", String(topic.minutes.budget)], ["pep:source", topic.freshness.sourcesRef],
    ...Object.keys(engine).map((name) => [engineTag.split("@")[0], `${name} sha256:${sha(engine[name])}`]),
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
<noscript><div class="nojs"><p>${escH(config.noscript)}</p></div></noscript>
${body.trim()}
<script>
${engine["minijava.js"] ? block("minijava.js", "/*", "*/") + "\n" : ""}${data.trim()}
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
  } else console.log(`unchanged ${path.relative(root, target)}`);
}
for (const [name, bytes] of Object.entries(engine)) console.log(`${name} sha256:${sha(bytes)}`);
if (stale) process.exitCode = 1;
