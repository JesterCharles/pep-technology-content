import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { launchChromium } from "../tools/qa/harness.mjs";

const repo = path.resolve(import.meta.dirname, "../..");
const componentDir = path.join(repo, "components", "code-highlight");
const fixtures = path.join(import.meta.dirname, "fixtures", "code-highlight");
const componentJs = await readFile(path.join(componentDir, "component.js"), "utf8");
const componentCss = await readFile(path.join(componentDir, "component.css"), "utf8");

function load() {
  const context = {};
  vm.createContext(context);
  vm.runInContext(componentJs, context);
  return context.pepCodeHighlight;
}
const raw = load();
const plain = (value) => JSON.parse(JSON.stringify(value));
const H = {
  languages: plain(raw.languages),
  language: (name) => raw.language(name),
  tokenize: (lang, src) => plain(raw.tokenize(lang, src)),
  pairs: (tokens) => plain(raw.pairs(tokens)),
};

const FIXTURES = {
  java: "Ticket.java",
  sql: "orders.sql",
  python: "routes.py",
  javascript: "cart.js",
  jsx: "Likes.jsx",
  html: "page.html",
  css: "site.css",
  yaml: "compose.yaml",
  dockerfile: "Dockerfile",
  shell: "setup.sh",
};

/* Snapshot form: «(0» is a bracket with its depth (! when unmatched), [kind:text] a coloured token, bare text is plain. */
function render(tokens) {
  const info = H.pairs(tokens);
  return tokens
    .map((token, index) => {
      if (token[0] === "br") return `«${token[1]}${info[index].depth}${info[index].bad ? "!" : ""}»`;
      return token[0] ? `[${token[0]}:${token[1]}]` : token[1];
    })
    .join("");
}
const kinds = (tokens, kind) => tokens.filter((token) => token[0] === kind).map((token) => token[1]);
const joined = (tokens) => tokens.map((token) => token[1]).join("");
const brackets = (lang, src) => {
  const tokens = H.tokenize(lang, src);
  const info = H.pairs(tokens);
  return tokens.flatMap((token, index) => (token[0] === "br" ? [`${token[1]}${info[index].depth}${info[index].bad ? "!" : ""}`] : []));
};

test("code-highlight covers the nine editor languages", () => {
  assert.deepEqual([...H.languages].sort(), ["css", "dockerfile", "html", "java", "javascript", "jsx", "python", "shell", "sql", "yaml"]);
  assert.equal(H.language("py"), "python");
  assert.equal(H.language("yml"), "yaml");
  assert.equal(H.language("bash"), "shell");
  assert.equal(H.language("cobol"), null);
  assert.deepEqual(H.tokenize("cobol", "MOVE A TO B."), [["", "MOVE A TO B."]]);
});

for (const [lang, file] of Object.entries(FIXTURES)) {
  test(`${lang} tokens are lossless and match the reviewed snapshot`, async () => {
    const src = await readFile(path.join(fixtures, file), "utf8");
    const expected = await readFile(path.join(fixtures, `${file}.tokens.txt`), "utf8");
    const tokens = H.tokenize(lang, src);
    assert.equal(joined(tokens), src);
    assert.equal(`${render(tokens)}\n`, expected);
    for (let end = 0; end <= src.length; end++) {
      const prefix = src.slice(0, end);
      assert.equal(joined(H.tokenize(lang, prefix)), prefix, `${lang} prefix of ${end} characters must stay lossless`);
    }
    const info = H.pairs(tokens);
    assert.ok(info.every((entry) => !entry || !entry.bad), `${lang} fixture brackets all match`);
  });
}

test("java: strings, text blocks, comments, annotations and types", async () => {
  const tokens = H.tokenize("java", await readFile(path.join(fixtures, FIXTURES.java), "utf8"));
  assert.ok(kinds(tokens, "str").includes('"a(b"'));
  assert.ok(kinds(tokens, "str").includes("'}'"));
  assert.ok(kinds(tokens, "str").some((s) => s.startsWith('"""') && s.includes("( and { inside")));
  assert.ok(kinds(tokens, "com").includes("// seat ) is not a bracket here"));
  assert.ok(kinds(tokens, "type").includes("@SuppressWarnings"));
  assert.ok(kinds(tokens, "type").includes("String"));
  assert.ok(!kinds(tokens, "type").includes("NOTE"), "ALL_CAPS constants are not types");
  assert.ok(kinds(tokens, "kw").includes("this"));
  assert.deepEqual(kinds(tokens, "num"), ["0x1F", "1_000", "0"]);
  assert.deepEqual(brackets("java", 'f(a[i], "(", \'[\') { g(/* ) */ x); }'), ["(0", "[1", "]1", ")0", "{0", "(1", ")1", "}0"]);
});

test("sql: doubled quotes, comments, keywords and types", async () => {
  const tokens = H.tokenize("sql", await readFile(path.join(fixtures, FIXTURES.sql), "utf8"));
  assert.ok(kinds(tokens, "str").includes("'it''s (closed'"));
  assert.ok(kinds(tokens, "com").includes("-- Totals per customer ( a comment bracket"));
  assert.ok(kinds(tokens, "kw").includes("SELECT") && kinds(tokens, "kw").includes("HAVING"));
  assert.ok(kinds(tokens, "type").includes("VARCHAR"));
  assert.deepEqual(kinds(H.tokenize("sql", "select x from t where y = 1"), "kw"), ["select", "from", "where"]);
  assert.deepEqual(kinds(H.tokenize("sql", "ORDER BY city NULLS LAST, id NULLS FIRST"), "kw"), ["ORDER", "BY", "NULLS", "LAST", "NULLS", "FIRST"]);
  assert.deepEqual(brackets("sql", "COUNT(o.id) -- )\n'('"), ["(0", ")0"]);
});

test("python: f-strings, triple quotes, decorators and prefixes", async () => {
  const tokens = H.tokenize("python", await readFile(path.join(fixtures, FIXTURES.python), "utf8"));
  const strings = kinds(tokens, "str");
  assert.ok(strings.includes('"""Return one item ( docstring brackets are text )."""'));
  assert.ok(strings.includes("rb'\\d('"));
  assert.ok(strings.includes("] {{literal}}\""), "doubled braces stay string text");
  assert.ok(strings.includes("!r") && strings.includes(":>3"), "conversion and format spec are string parts");
  assert.ok(kinds(tokens, "type").includes("@app.get"));
  assert.ok(kinds(tokens, "type").includes("int"));
  assert.ok(kinds(tokens, "kw").includes("async") && kinds(tokens, "kw").includes("not"));
  assert.deepEqual(brackets("python", 'f"{a[0]} {{x}} {b!r:>{w}}" + "("'), ["{0", "[1", "]1", "}0", "{0", "{1", "}1", "}0"]);
  assert.deepEqual(brackets("python", "'''\n(\n''' + (1)"), ["(0", ")0"]);
  assert.deepEqual(kinds(H.tokenize("python", "x = a @ b\n"), "type"), [], "matrix multiply is not a decorator");
});

test("javascript: template literals, regex literals and division", async () => {
  const tokens = H.tokenize("javascript", await readFile(path.join(fixtures, FIXTURES.javascript), "utf8"));
  const strings = kinds(tokens, "str");
  assert.ok(strings.includes("/[(\\]]+/g"));
  assert.ok(strings.includes("`Total: ") && strings.includes("`nested ") && strings.includes('"}"'));
  assert.ok(strings.includes("'say \"hi\" (later)'"));
  assert.ok(!strings.some((s) => s.startsWith("/ 2")), "division is not a regex");
  assert.deepEqual(brackets("javascript", "`a ${f(x)} (` + ')' + g)"), ["{0", "(1", ")1", "}0", ")0!"]);
  assert.deepEqual(brackets("javascript", "x = a / (b) / c; y = /\\(/;"), ["(0", ")0"]);
});

test("jsx: tags, attributes, expressions and text", async () => {
  const tokens = H.tokenize("jsx", await readFile(path.join(fixtures, FIXTURES.jsx), "utf8"));
  assert.ok(kinds(tokens, "tag").includes("section") && kinds(tokens, "tag").includes("button"));
  assert.ok(kinds(tokens, "type").includes("Counter"), "components read as types");
  assert.ok(kinds(tokens, "attr").includes("onClick") && kinds(tokens, "attr").includes("aria-live"));
  assert.ok(kinds(tokens, "str").includes('"Likes (so far)"'));
  assert.deepEqual(brackets("jsx", "const a = <p title=\"(\">Hi (there) {n}</p>;"), ["{0", "}0"]);
  assert.deepEqual(brackets("javascript", "const a = b < c;"), [], "plain JavaScript never reads < as a tag");
});

test("html: comments, attributes, entities and embedded script and style", async () => {
  const tokens = H.tokenize("html", await readFile(path.join(fixtures, FIXTURES.html), "utf8"));
  assert.ok(kinds(tokens, "com").includes("<!-- A comment with ( a bracket -->"));
  assert.ok(kinds(tokens, "tag").includes("script") && kinds(tokens, "tag").includes("style"));
  assert.ok(kinds(tokens, "attr").includes("data-count"));
  assert.ok(kinds(tokens, "kw").includes("&amp;") && kinds(tokens, "kw").includes("const"));
  assert.ok(kinds(tokens, "str").includes('"many (items)"'));
  assert.deepEqual(brackets("html", "<p>Text (aside) [x]</p><script>f(1)</script>"), ["(0", ")0"]);
});

test("css: selectors, properties, values and at-rules", async () => {
  const tokens = H.tokenize("css", await readFile(path.join(fixtures, FIXTURES.css), "utf8"));
  assert.ok(kinds(tokens, "kw").includes("@media") && kinds(tokens, "kw").includes("!important") && kinds(tokens, "kw").includes("::before"));
  assert.ok(kinds(tokens, "type").includes(".card") && kinds(tokens, "type").includes("#main"));
  assert.ok(kinds(tokens, "attr").includes("margin") && kinds(tokens, "attr").includes("--gap"));
  assert.ok(kinds(tokens, "num").includes("#fff") && kinds(tokens, "num").includes("-4px"));
  assert.ok(kinds(tokens, "str").includes('"Source Code Pro"'));
});

test("yaml: keys, scalars, block scalars and flow collections", async () => {
  const tokens = H.tokenize("yaml", await readFile(path.join(fixtures, FIXTURES.yaml), "utf8"));
  assert.ok(kinds(tokens, "attr").includes("services") && kinds(tokens, "attr").includes("condition"));
  assert.ok(kinds(tokens, "str").includes("      echo starting (literal block)"));
  assert.ok(kinds(tokens, "num").includes("5432") && kinds(tokens, "kw").includes("true"));
  assert.ok(kinds(tokens, "type").includes("&web") && kinds(tokens, "type").includes("*web"));
  assert.deepEqual(brackets("yaml", "a: [1, {b: c}]\nd: |\n  (text)\n# )"), ["[0", "{1", "}1", "]0"]);
});

test("dockerfile: instructions, variables, flags and exec form", async () => {
  const tokens = H.tokenize("dockerfile", await readFile(path.join(fixtures, FIXTURES.dockerfile), "utf8"));
  assert.deepEqual(kinds(tokens, "kw"), ["FROM", "AS", "WORKDIR", "COPY", "RUN", "ENV", "EXPOSE", "COPY", "CMD"]);
  assert.ok(kinds(tokens, "type").includes("${NODE_ENV:-dev}"));
  assert.ok(kinds(tokens, "attr").includes("--from") && kinds(tokens, "attr").includes("PORT"));
  assert.ok(kinds(tokens, "str").includes('"node"'));
  assert.deepEqual(brackets("dockerfile", 'RUN echo "(" \\\n  && f # )\nCMD ["a"]'), ["[0", "]0"]);
});

test("shell: quoting, expansions, flags and keywords", async () => {
  const tokens = H.tokenize("shell", await readFile(path.join(fixtures, FIXTURES.shell), "utf8"));
  assert.ok(kinds(tokens, "str").includes("'single (quoted) $HOME'"), "single quotes do not expand");
  assert.ok(kinds(tokens, "type").includes("${f%.txt}") && kinds(tokens, "type").includes("$NAME"));
  assert.ok(kinds(tokens, "attr").includes("-euo") && kinds(tokens, "attr").includes("--color=auto"));
  assert.ok(kinds(tokens, "kw").includes("then") && kinds(tokens, "kw").includes("done"));
  assert.deepEqual(brackets("shell", 'x=$((1 + (2))) # )\necho "(" [ -f a ]'), ["(0", "(1", "(2", ")2", ")1", ")0", "[0", "]0"]);
});

test("bracket pairs: depth, stray closers and unclosed openers", () => {
  assert.deepEqual(brackets("javascript", "f(a[b{c}])"), ["(0", "[1", "{2", "}2", "]1", ")0"]);
  assert.deepEqual(brackets("javascript", "f(]"), ["(0", "]1!"]);
  assert.deepEqual(brackets("javascript", "{ ( }"), ["{0", "(1", "}0"]);
  assert.deepEqual(brackets("javascript", ") x ("), [")0!", "(0"]);
  /* Typing a new block inside starter code pairs the starter's closer with the new opener; no opener is ever marked. */
  assert.deepEqual(brackets("java", "class Ticket {\n  Ticket(String e) {\n  int seat;\n}\n"), ["{0", "(1", ")1", "{1", "}1"]);
  assert.deepEqual(brackets("java", '"(" + x)'), [")0!"]);
  assert.deepEqual(brackets("sql", "-- (\nSELECT 1)"), [")0!"]);
  const tokens = H.tokenize("java", "a(b(c))");
  const info = H.pairs(tokens);
  const opens = tokens.map((t, i) => [t, i]).filter(([t]) => t[1] === "(").map(([, i]) => i);
  assert.equal(tokens[info[opens[0]].match][1], ")");
  assert.equal(info[info[opens[0]].match].match, opens[0]);
});

test("unterminated input stays lossless in every language", () => {
  const samples = ['"abc', "'abc", "/* abc", "`a ${b", 'f"{x', "'''abc", "<div a=\"", "a: |\n  x", "RUN echo \"", "echo $("];
  for (const lang of H.languages) for (const sample of samples) assert.equal(joined(H.tokenize(lang, sample)), sample, `${lang}: ${JSON.stringify(sample)}`);
});

/* ---- Headless overlay checks ---- */

const TOKENS = `
:root { --pep-sunken: #F6F7F9; --pep-text-strong: #171A20; --pep-text-muted: #5A616E; --pep-danger: #B42318; --pep-accent-text: #5B3FD6;
  --pep-syntax-keyword: #5B3FD6; --pep-syntax-string: #9C3D18; --pep-syntax-comment: #555C69; --pep-syntax-number: #9E2169;
  --pep-syntax-type: #006570; --pep-syntax-tag: #1C59A3; --pep-syntax-attribute: #7E4D00; --pep-syntax-bracket-1: #7F5300;
  --pep-syntax-bracket-2: #9A2696; --pep-syntax-bracket-3: #165DB5; --pep-syntax-selection: #E4DFFB; }
:root[data-theme="dark"] { --pep-sunken: #16191F; --pep-text-strong: #E7EBF1; --pep-syntax-keyword: #A595FF; }
body { margin: 16px; background: var(--pep-sunken); color: var(--pep-text-strong); font: 16px/24px system-ui, sans-serif; }
.pep-editor__code { display: grid; grid-template-columns: auto minmax(0, 1fr); width: 420px; max-height: 400px; overflow: auto; font: 400 14px/20px ui-monospace, Menlo, Consolas, monospace; }
.pep-editor__gutter { padding: 12px 8px 12px 12px; white-space: pre; color: var(--pep-text-muted); }
.pep-editor__input { margin: 0; padding: 12px; border: 0; resize: vertical; width: 100%; min-height: 160px; max-height: 400px; background: transparent; color: var(--pep-text-strong); font: inherit; caret-color: var(--pep-accent-text); white-space: pre; overflow-wrap: normal; overflow-x: auto; tab-size: 4; }
.le-main { display: flex; width: 420px; background: var(--pep-sunken); }
.le-gutter { padding: 8px; min-width: 3.2em; font: 15px/1.5 ui-monospace, monospace; white-space: pre; height: 10em; overflow: hidden; }
.le-code { flex: 1 1 auto; min-width: 0; margin: 0; padding: 8px 12px; height: 10em; border: 0; background: var(--pep-sunken); color: var(--pep-text-strong); font: 15px/1.5 ui-monospace, monospace; white-space: pre; overflow: auto; resize: none; tab-size: 4; }
.wrap { width: 300px; height: 140px; padding: 10px 14px; border: 2px solid #737C8A; font: 16px/24px ui-monospace, monospace; white-space: pre-wrap; tab-size: 2; }
`;

const STARTER = "class Ticket {\n\tString event; // (seat)\n\tint seat = 0;\n}\n";
const SQL = "SELECT name, COUNT(*) AS n\nFROM customers\nGROUP BY name;";
const PY = "def total(prices):\n\treturn sum([p * 2 for p in prices if p > 10])  # a long line that has to wrap inside the box\n";

function pageHtml({ script = true } = {}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>code-highlight fixture</title>
<style>${TOKENS}${componentCss}</style></head><body>
<div class="pep-editor__code"><div class="pep-editor__gutter" id="gut" aria-hidden="true">1</div><textarea id="java" class="pep-editor__input" rows="6" spellcheck="false" aria-label="Java editor" data-pep-highlight="java"></textarea></div>
<button type="button" id="reset">Reset code</button>
<div class="le-main"><pre class="le-gutter" aria-hidden="true">1</pre><textarea id="sql" class="le-code" wrap="off" spellcheck="false" aria-label="SQL editor" data-pep-highlight="sql"></textarea></div>
<textarea id="py" class="wrap" spellcheck="false" aria-label="Python editor" data-pep-highlight="python"></textarea>
<script>
var ed = document.getElementById('java'), gut = document.getElementById('gut'), STARTER = ${JSON.stringify(STARTER)};
function gutter() { var c = ed.value.split('\\n').length, g = []; for (var k = 1; k <= c; k++) g.push(k); gut.textContent = g.join('\\n'); ed.rows = Math.max(6, Math.min(20, c)); }
ed.addEventListener('input', gutter);
document.getElementById('reset').addEventListener('click', function () { ed.value = STARTER; gutter(); });
ed.value = STARTER; gutter();
var ta = document.getElementById('sql');
ta.addEventListener('keydown', function (e) {
  if (e.key !== 'Tab') return;
  e.preventDefault();
  var s = ta.selectionStart, v = ta.value, ls = v.lastIndexOf('\\n', s - 1) + 1;
  if (e.shiftKey) { var lead = /^ {0,4}/.exec(v.slice(ls))[0].length; if (lead) { ta.value = v.slice(0, ls) + v.slice(ls + lead); var c = Math.max(ls, s - lead); ta.setSelectionRange(c, c); } }
  else ta.setRangeText('    ', s, ta.selectionEnd, 'end');
});
ta.value = ${JSON.stringify(SQL)};
document.getElementById('py').value = ${JSON.stringify(PY)};
</script>
${script ? `<script>${componentJs}</script>` : ""}
</body></html>`;
}

async function withPage(options, run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "pep-code-highlight-"));
  const file = path.join(directory, "editor.html");
  await writeFile(file, pageHtml(options));
  const browser = await launchChromium();
  try {
    const context = await browser.newContext({ forcedColors: options.forcedColors ?? "none", reducedMotion: options.reducedMotion ?? "no-preference" });
    const page = await context.newPage();
    await page.goto(pathToFileURL(file).href);
    await run(page);
  } finally {
    await browser.close();
  }
}

const state = (page, id) => page.evaluate((id) => {
  const ta = document.getElementById(id);
  const pre = ta.nextElementSibling;
  const style = getComputedStyle(ta);
  return {
    value: ta.value,
    overlay: pre && pre.classList.contains("pep-ch") ? pre.textContent : null,
    hidden: pre ? pre.getAttribute("aria-hidden") : null,
    on: ta.classList.contains("pep-ch-on"),
    fill: style.webkitTextFillColor,
    color: style.color,
    display: pre ? getComputedStyle(pre).display : null,
  };
}, id);
const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
async function assertSynced(page, id, message) {
  await settle(page);
  const s = await state(page, id);
  assert.equal(s.overlay, s.value, message);
  return s;
}

test("overlay text equals the textarea value after typing, paste, Tab, undo and reset", { timeout: 120000 }, async () => {
  await withPage({}, async (page) => {
    for (const id of ["java", "sql", "py"]) {
      const s = await assertSynced(page, id, `${id} starts in sync`);
      assert.equal(s.on, true);
      assert.equal(s.hidden, "true");
      assert.equal(s.fill, "rgba(0, 0, 0, 0)", "textarea glyphs are hidden with text-fill only");
      assert.notEqual(s.color, "rgba(0, 0, 0, 0)", "the textarea keeps its real text colour for contrast audits");
    }
    assert.equal((await state(page, "java")).value, STARTER, "the engine's starter value is unchanged");

    await page.click("#java");
    await page.keyboard.press("Control+End");
    await page.keyboard.type("// typed (x) {y}\nint z = f(1, [2]);");
    let s = await assertSynced(page, "java", "typing keeps the overlay in sync");
    assert.ok(s.value.endsWith("int z = f(1, [2]);"));

    await page.evaluate(() => { const ta = document.getElementById("java"); const at = ta.value.indexOf("int z"); ta.setSelectionRange(at, ta.value.length); });
    await page.keyboard.press("ControlOrMeta+c");
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.press("ControlOrMeta+v");
    s = await assertSynced(page, "java", "pasted text stays in sync");
    assert.ok(s.value.endsWith("int z = f(1, [2]);\nint z = f(1, [2]);"), "the clipboard paste reached the textarea");

    await page.keyboard.press("ControlOrMeta+z");
    s = await assertSynced(page, "java", "undo stays in sync");
    assert.ok(s.value.endsWith("int z = f(1, [2]);\n"), "native undo still removes the paste");

    await page.click("#sql");
    await page.keyboard.press("Control+Home");
    await page.keyboard.press("Tab");
    s = await assertSynced(page, "sql", "Tab inserted by setRangeText stays in sync");
    assert.ok(s.value.startsWith("    SELECT"), "the page's own Tab handler still runs");
    assert.equal(await page.evaluate(() => document.activeElement.id), "sql", "Tab does not move focus away from the page's editor");
    await page.keyboard.press("Shift+Tab");
    s = await assertSynced(page, "sql", "Shift+Tab via value assignment stays in sync");
    assert.ok(s.value.startsWith("SELECT"));

    await page.click("#reset");
    s = await assertSynced(page, "java", "a programmatic reset stays in sync");
    assert.equal(s.value, STARTER);

    await page.click("#py");
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Tab");
    assert.notEqual(await page.evaluate(() => document.activeElement.id), "py", "without a page handler Tab still moves focus");
  });
});

test("overlay glyphs line up exactly with the textarea's own text", { timeout: 120000 }, async () => {
  await withPage({}, async (page) => {
    await page.evaluate(() => {
      const sql = document.getElementById("sql");
      sql.value = Array.from({ length: 30 }, (_, i) => `SELECT column_${i}, COUNT(*) FROM a_table_with_a_long_name_${i} WHERE x = ${i};`).join("\n");
      sql.scrollTop = 155;
      sql.scrollLeft = 97;
      sql.dispatchEvent(new Event("scroll"));
    });
    await settle(page);
    for (const id of ["java", "sql", "py"]) {
      const box = await page.locator(`#${id}`).boundingBox();
      const clip = { x: box.x, y: box.y, width: Math.min(box.width, 380), height: Math.min(box.height, 200) };
      await page.addStyleTag({ content: ".pep-ch *{color:inherit!important;outline:none!important;text-decoration:none!important}", }).then((h) => h.evaluate((n) => n.setAttribute("id", "mono")));
      await settle(page);
      const overlay = await page.screenshot({ clip });
      await page.addStyleTag({ content: ".pep-ch{visibility:hidden!important}textarea.pep-ch-on{-webkit-text-fill-color:currentColor!important}" }).then((h) => h.evaluate((n) => n.setAttribute("id", "native")));
      await settle(page);
      const native = await page.screenshot({ clip });
      await page.evaluate(() => { document.getElementById("mono").remove(); document.getElementById("native").remove(); });
      const diff = await inkDiff(page, overlay, native);
      assert.ok(diff.ink > 200, `${id}: the clip contains text`);
      assert.ok(diff.bad <= diff.ink * 0.02, `${id}: overlay glyphs must sit on the textarea's own glyphs (${JSON.stringify(diff)})`);
    }
  });
});

/* Counts pixels whose summed RGB differs by more than 150 between two screenshots. Calibrated 2026-12-01: an aligned
   overlay differs on 0 to 0.7% of ink pixels (antialiasing at fractional scroll offsets); a 0.5 px shift marks over 50%. */
function inkDiff(page, first, second) {
  return page.evaluate(async ([a, b]) => {
    const load = (data) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = `data:image/png;base64,${data}`;
    });
    const [x, y] = await Promise.all([load(a), load(b)]);
    const canvas = document.createElement("canvas");
    canvas.width = x.width;
    canvas.height = x.height;
    const g = canvas.getContext("2d");
    g.drawImage(x, 0, 0);
    const one = g.getImageData(0, 0, canvas.width, canvas.height).data;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(y, 0, 0);
    const two = g.getImageData(0, 0, canvas.width, canvas.height).data;
    let ink = 0;
    let bad = 0;
    for (let i = 0; i < one.length; i += 4) {
      const l1 = one[i] + one[i + 1] + one[i + 2];
      const l2 = two[i] + two[i + 1] + two[i + 2];
      if (l1 < 600 || l2 < 600) ink++;
      if (Math.abs(l1 - l2) > 150) bad++;
    }
    return { ink, bad };
  }, [first.toString("base64"), second.toString("base64")]);
}

test("caret outlines the matching bracket and a stray closer gets a non-colour cue", { timeout: 120000 }, async () => {
  await withPage({}, async (page) => {
    await page.click("#java");
    await page.evaluate(() => { const ta = document.getElementById("java"); const at = ta.value.indexOf("{") + 1; ta.setSelectionRange(at, at); });
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await settle(page);
    const lit = await page.evaluate(() => [...document.querySelectorAll(".pep-ch-match")].map((n) => n.textContent));
    assert.deepEqual(lit, ["{", "}"]);
    await page.keyboard.press("Control+End");
    await page.keyboard.type("}");
    await settle(page);
    const bad = await page.evaluate(() => {
      const node = document.querySelector(".pep-ch-bad");
      const style = getComputedStyle(node);
      return { text: node.textContent, line: style.textDecorationLine, kind: style.textDecorationStyle, mark: style.textDecorationColor };
    });
    assert.deepEqual(bad, { text: "}", line: "underline", kind: "wavy", mark: "rgb(90, 97, 110)" }, "muted, not a status colour");
    await page.click("#reset");
    await settle(page);
    assert.equal(await page.locator(".pep-ch-bad").count(), 0);
  });
});

test("theme and colour-scheme switches recolour the overlay without interaction", { timeout: 120000 }, async () => {
  await withPage({}, async (page) => {
    const colour = () => page.evaluate(() => getComputedStyle(document.querySelector("#java + .pep-ch .pep-ch-kw")).color);
    assert.equal(await colour(), "rgb(91, 63, 214)");
    const plain = () => page.evaluate(() => [getComputedStyle(document.querySelector("#java + .pep-ch")).color, getComputedStyle(document.getElementById("java")).color]);
    let [overlay, textarea] = await plain();
    assert.equal(overlay, textarea);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    assert.equal(await colour(), "rgb(165, 149, 255)");
    await settle(page);
    [overlay, textarea] = await plain();
    assert.equal(textarea, "rgb(231, 235, 241)");
    assert.equal(overlay, textarea, "plain code follows a theme switch without any interaction");
    await page.emulateMedia({ colorScheme: "dark" });
    await settle(page);
    [overlay, textarea] = await plain();
    assert.equal(overlay, textarea, "plain code follows a colour-scheme change");
  });
});

test("a revealed editor shows colours in its first frame and plain text while hidden", { timeout: 120000 }, async () => {
  await withPage({}, async (page) => {
    const hidden = await page.evaluate(async () => {
      const box = document.querySelector(".pep-editor__code");
      box.style.display = "none";
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return document.getElementById("java").classList.contains("pep-ch-on");
    });
    assert.equal(hidden, false, "a hidden editor drops the transparent-text class");
    const revealed = await page.evaluate(async () => {
      const box = document.querySelector(".pep-editor__code");
      box.style.display = "";
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      const ta = document.getElementById("java");
      const pre = ta.nextElementSibling;
      return { on: ta.classList.contains("pep-ch-on"), display: getComputedStyle(pre).display, synced: pre.textContent === ta.value };
    });
    assert.deepEqual(revealed, { on: true, display: "block", synced: true }, "colours are in place by the end of the reveal frame");
  });
});

test("forced colours and missing script fall back to the plain textarea", { timeout: 120000 }, async () => {
  await withPage({ forcedColors: "active" }, async (page) => {
    const s = await state(page, "java");
    assert.equal(s.display, "none");
    assert.notEqual(s.fill, "rgba(0, 0, 0, 0)");
  });
  await withPage({ script: false }, async (page) => {
    const s = await state(page, "java");
    assert.equal(s.overlay, null);
    assert.equal(s.on, false);
    assert.notEqual(s.fill, "rgba(0, 0, 0, 0)");
  });
});

test("composition shows the textarea's own text, and detach restores the element", { timeout: 120000 }, async () => {
  await withPage({ reducedMotion: "reduce" }, async (page) => {
    await page.click("#java");
    await page.evaluate(() => document.getElementById("java").dispatchEvent(new CompositionEvent("compositionstart", { data: "" })));
    let s = await state(page, "java");
    assert.notEqual(s.fill, "rgba(0, 0, 0, 0)");
    assert.equal(await page.evaluate(() => document.querySelector("#java + .pep-ch").style.visibility), "hidden");
    await page.evaluate(() => document.getElementById("java").dispatchEvent(new CompositionEvent("compositionend", { data: "x" })));
    s = await assertSynced(page, "java", "composition end re-syncs");
    assert.equal(s.fill, "rgba(0, 0, 0, 0)");
    const restored = await page.evaluate(() => {
      const ta = document.getElementById("java");
      ta.pepCodeHighlight.detach();
      return { own: Object.prototype.hasOwnProperty.call(ta, "value"), overlay: !!document.querySelector(".pep-ch#x, #java + .pep-ch"), on: ta.classList.contains("pep-ch-on") };
    });
    assert.deepEqual(restored, { own: false, overlay: false, on: false });
  });
});
