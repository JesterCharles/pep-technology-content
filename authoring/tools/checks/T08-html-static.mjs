import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { error, evidencePath, findCourses, readJson } from "../lib/common.mjs";

export const id = "T08";
export const gate = 8;
export const description = "static HTML contract";

const ANSWER_SCANNER = fileURLToPath(new URL("../qa/python-answer-scan.py", import.meta.url));

// Closed registry of supported answer-sensitive declarations. A language with
// scan "none" relies on matched editor shape plus the private overlay's exact
// in-memory leak comparison, so it must name a matched editor; renamed,
// reshaped, assembled or encoded leaks stay with independent review.
export const ANSWER_LANGUAGES = {
  "python-comprehension": { scan: "python", extensions: ["py"], requiresEditor: false },
  "python-scaffold": {
    scan: "none",
    extensions: ["py"],
    requiresEditor: true,
    adapter: "python-scaffold@3",
  },
  "java": { scan: "java", extensions: ["java"], requiresEditor: true },
  "sql": {
    scan: "none",
    extensions: ["sql"],
    requiresEditor: true,
    containedAdapter: "sql-practice@1",
  },
  "javascript-editor": { scan: "none", extensions: ["js", "mjs", "cjs"], requiresEditor: true },
  "jsx-editor": { scan: "none", extensions: ["jsx"], requiresEditor: true },
};
const EXTENSION_LANGUAGES = new Map();
for (const [language, entry] of Object.entries(ANSWER_LANGUAGES)) {
  for (const extension of entry.extensions) {
    const languages = EXTENSION_LANGUAGES.get(extension) ?? new Set();
    languages.add(language);
    EXTENSION_LANGUAGES.set(extension, languages);
  }
}

function metas(html) {
  const out = {};
  for (const m of html.matchAll(/<meta\s+[^>]*name=["'](pep:[^"']+)["'][^>]*>/gi)) {
    const c = m[0].match(/content=["']([^"']*)["']/i);
    if (c) out[m[1].toLowerCase()] = c[1];
  }
  return out;
}

async function launchParserBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (cause) {
    if (!/Executable doesn't exist/.test(cause.message)) throw cause;
    return chromium.launch({ channel: "chrome", headless: true });
  }
}

function decodeEscape(source, index) {
  const char = source[index];
  const simple = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", 0: "\0" };
  if (char === "\n") return { value: "", end: index + 1 };
  if (char === "\r") return { value: "", end: source[index + 1] === "\n" ? index + 2 : index + 1 };
  if (simple[char] !== undefined) return { value: simple[char], end: index + 1 };
  if (char === "x" && /^[0-9a-f]{2}$/iu.test(source.slice(index + 1, index + 3))) {
    return { value: String.fromCodePoint(Number.parseInt(source.slice(index + 1, index + 3), 16)), end: index + 3 };
  }
  if (char === "u" && source[index + 1] === "{") {
    const close = source.indexOf("}", index + 2);
    const hex = close >= 0 ? source.slice(index + 2, close) : "";
    if (/^[0-9a-f]{1,6}$/iu.test(hex) && Number.parseInt(hex, 16) <= 0x10ffff) {
      return { value: String.fromCodePoint(Number.parseInt(hex, 16)), end: close + 1 };
    }
  }
  if (char === "u" && /^[0-9a-f]{4}$/iu.test(source.slice(index + 1, index + 5))) {
    return { value: String.fromCodePoint(Number.parseInt(source.slice(index + 1, index + 5), 16)), end: index + 5 };
  }
  return { value: char ?? "", end: index + 1 };
}

function staticJsSources(source) {
  const tokens = [];
  const comments = [];
  for (let index = 0; index < source.length;) {
    if (/\s/u.test(source[index])) { index++; continue; }
    if (source[index] === "/" && source[index + 1] === "/") {
      const end = source.indexOf("\n", index + 2);
      comments.push(source.slice(index + 2, end < 0 ? source.length : end));
      index = end < 0 ? source.length : end;
      continue;
    }
    if (source[index] === "/" && source[index + 1] === "*") {
      const end = source.indexOf("*/", index + 2);
      comments.push(source.slice(index + 2, end < 0 ? source.length : end));
      index = end < 0 ? source.length : end + 2;
      continue;
    }
    const quote = source[index];
    if (quote === "'" || quote === '"' || quote === "`") {
      let value = "";
      let substitution = false;
      let cursor = index + 1;
      for (; cursor < source.length; cursor++) {
        const char = source[cursor];
        if (char === "\\") {
          const decoded = decodeEscape(source, cursor + 1);
          value += decoded.value;
          cursor = decoded.end - 1;
        } else if (quote === "`" && char === "$" && source[cursor + 1] === "{") {
          substitution = true;
          break;
        } else if (char === quote) {
          cursor++;
          break;
        } else value += char;
      }
      tokens.push({ type: "string", value, complete: !substitution });
      index = cursor;
      continue;
    }
    if ("+()".includes(source[index])) tokens.push({ type: source[index], value: source[index++] });
    else {
      let end = index + 1;
      while (end < source.length && !/[\s+'"`()]/u.test(source[end])) end++;
      tokens.push({ type: "other", value: source.slice(index, end) });
      index = end;
    }
  }
  const strings = tokens.filter((token) => token.type === "string").map((token) => token.value);
  const parseAtom = (start) => {
    const token = tokens[start];
    if (token?.type === "string" && token.complete) return { value: token.value, end: start + 1 };
    if (token?.type === "(") {
      const inner = parseChain(start + 1);
      if (inner && tokens[inner.end]?.type === ")") return { value: inner.value, end: inner.end + 1 };
    }
    return null;
  };
  const parseChain = (start) => {
    let result = parseAtom(start);
    if (!result) return null;
    while (tokens[result.end]?.type === "+") {
      const next = parseAtom(result.end + 1);
      if (!next) break;
      result = { value: result.value + next.value, end: next.end };
    }
    return result;
  };
  for (let index = 0; index < tokens.length; index++) {
    const folded = parseChain(index);
    if (folded && folded.end > index + 1) strings.push(folded.value);
  }
  return { strings, comments };
}

function recursiveSelectors(value, out = new Set()) {
  if (Array.isArray(value)) value.forEach((item) => recursiveSelectors(item, out));
  else if (value && typeof value === "object") {
    if (typeof value.selector === "string") out.add(value.selector);
    Object.values(value).forEach((item) => recursiveSelectors(item, out));
  }
  return [...out];
}

function recursiveSources(value, answerSelectors, inherited = false, out = []) {
  if (typeof value === "string") out.push({ value, answerBearing: inherited });
  else if (Array.isArray(value)) value.forEach((item) => recursiveSources(item, answerSelectors, inherited, out));
  else if (value && typeof value === "object") {
    const local = inherited || (typeof value.selector === "string" && answerSelectors.includes(value.selector));
    Object.values(value).forEach((item) => recursiveSources(item, answerSelectors, local, out));
  }
  return out;
}

function decodedSources(source) {
  const values = [source];
  const trimmed = source.trim();
  for (const match of trimmed.matchAll(/(?<![A-Za-z0-9+/])((?:[A-Za-z0-9+/]{4}){2,}(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?)(?![A-Za-z0-9+/])/gu)) {
    try { values.push(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(match[1], "base64"))); } catch {}
  }
  if (/(?:%[0-9a-f]{2}){2,}/iu.test(trimmed)) {
    try { values.push(decodeURIComponent(trimmed)); } catch {}
  }
  for (const match of trimmed.matchAll(/(?:0x[0-9a-f]{2}[\s,]*){2,}/giu)) {
    const bytes = [...match[0].matchAll(/0x([0-9a-f]{2})/giu)].map((part) => Number.parseInt(part[1], 16));
    try { values.push(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes))); } catch {}
  }
  return values;
}

function containsAnecdoteTechnical(value) {
  const syntax = /(?:=>|===|\+\+|--|\[[^\]]+\bfor\b[^\]]+\]|\b(?:print|console\.log)\s*\()/u;
  const apiCall = /\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+\s*\([^)]*\)/u;
  const pythonBuiltin = /\b(?:sorted|open)\s*\([^)]*\)/u;
  const flaggedCommand = /(?:[$>]\s*)?\b(?:curl|wget)\s+(?:https?:\/\/|--?\w|\.?\/)|(?:[$>]\s*)?\b(?:ls|git|npm|python3?|pip3?)\s+(?:--?\w|\.?\/)/iu;
  const commonCommand = /(?:[$>]\s*)?\b(?:git\s+status|npm\s+test|python3?\s+[A-Za-z0-9_.-]+\.py\b|pip3?\s+install\s+[A-Za-z0-9_.-]+\b)/iu;
  const exception = /\b(?:Traceback \(most recent call last\)|Exception in thread|File [“"'][^”"']+[”"'], line \d+|[A-Za-z_]\w*(?:Error|Exception):\s+\S)/u;
  return syntax.test(value) || apiCall.test(value) || pythonBuiltin.test(value) ||
    flaggedCommand.test(value) || commonCommand.test(value) || exception.test(value);
}

function scanPythonAnswers(sources, targets) {
  const expanded = sources.flatMap((source) => decodedSources(source.value).map((value) => ({ ...source, value })));
  const result = spawnSync("python3", [ANSWER_SCANNER], {
    input: JSON.stringify({ sources: expanded, targets }),
    encoding: "utf8",
  });
  if (result.status !== 0) throw new Error(`Python answer scanner failed: ${result.stderr.trim()}`);
  return JSON.parse(result.stdout).findings ?? [];
}

function stripJavaNoise(source) {
  let out = "";
  for (let index = 0; index < source.length;) {
    const char = source[index];
    if (char === "/" && source[index + 1] === "/") {
      const end = source.indexOf("\n", index + 2);
      index = end < 0 ? source.length : end;
      continue;
    }
    if (char === "/" && source[index + 1] === "*") {
      const end = source.indexOf("*/", index + 2);
      index = end < 0 ? source.length : end + 2;
      out += " ";
      continue;
    }
    if (char === '"' || char === "'") {
      if (char === '"' && source[index + 1] === '"' && source[index + 2] === '"') {
        const end = source.indexOf('"""', index + 3);
        index = end < 0 ? source.length : end + 3;
      } else {
        index++;
        while (index < source.length && source[index] !== char && source[index] !== "\n") {
          if (source[index] === "\\") index++;
          index++;
        }
        index++;
      }
      out += `${char}${char}`;
      continue;
    }
    out += char;
    index++;
  }
  return out;
}

function balancedSpanEnd(source, open, close, start) {
  let depth = 0;
  for (let index = start; index < source.length; index++) {
    if (source[index] === open) depth++;
    else if (source[index] === close) {
      depth--;
      if (depth === 0) return index + 1;
    }
  }
  return -1;
}

function javaBodyLooksComplete(body) {
  if ((body.match(/;/gu) ?? []).length >= 2) return true;
  if (/\b(?:for|while|if|switch|try|do)\b/u.test(body)) return true;
  return /(?:\+\+|--|[+\-*/%&|^]=|(?<![=!<>+\-*/%&|^])=(?![=>]))/u.test(body);
}

// Every declared target method declaration with a balanced body, and whether
// that body looks like a complete implementation.
function javaTargetMethods(value, targets) {
  const source = stripJavaNoise(value);
  const methods = [];
  for (const target of targets) {
    for (const match of source.matchAll(new RegExp(`(?<![.\\w$])${target}\\s*\\(`, "gu"))) {
      const parenStart = source.indexOf("(", match.index + target.length);
      const parenEnd = balancedSpanEnd(source, "(", ")", parenStart);
      if (parenEnd < 0) continue;
      let cursor = parenEnd;
      const throwsClause = source.slice(cursor).match(/^\s*throws\s+[\w$][\w$.,\s]*?(?=\{)/u);
      if (throwsClause) cursor += throwsClause[0].length;
      const opening = source.slice(cursor).match(/^\s*\{/u);
      if (!opening) continue;
      const braceStart = cursor + opening[0].length - 1;
      const braceEnd = balancedSpanEnd(source, "{", "}", braceStart);
      if (braceEnd < 0) continue;
      methods.push({ target, complete: javaBodyLooksComplete(source.slice(braceStart + 1, braceEnd - 1)) });
    }
  }
  return methods;
}

function containsJavaTargetAnswer(value, targets) {
  return javaTargetMethods(value, targets).some((method) => method.complete);
}

// Statement-body mode: targets name the variables a body-of-main task builds.
// A target statement is a member call, index, assignment, compound assignment
// or increment/decrement on a target (a declaration with an initializer is an
// assignment). One target statement is ordinary teaching or a starter line;
// two or more in one public value form a complete-looking statement body.
const JAVA_STATEMENT_BODY_USES = 2;

function javaStatementUses(value, targets) {
  const source = stripJavaNoise(value);
  let uses = 0;
  for (const target of targets) {
    const prefix = `(?:\\+\\+|--)\\s*${target}(?![\\w$])`;
    const suffix = `(?<![.\\w$])${target}\\s*(?:\\.\\s*[A-Za-z_$][\\w$]*\\s*\\(|\\[|\\+\\+|--|(?:[+\\-*/%&|^]|<<|>>>?)?=(?![=>]))`;
    uses += [...source.matchAll(new RegExp(`${prefix}|${suffix}`, "gu"))].length;
  }
  return uses;
}

const sha256Hex = (value) => createHash("sha256").update(value, "utf8").digest("hex");

// The exact bound starter: its authorized bytes, or exactly those bytes less
// one final LF (how a <pre> or static reading renders the same starter).
function isBoundStarter(value, sha256) {
  return typeof value === "string" && (sha256Hex(value) === sha256 || sha256Hex(`${value}\n`) === sha256);
}

// Java target scanning for one declaration. Only a raw public value that is
// exactly the reviewed bound starter is exempt, and only for its bound target;
// every other target, decoded form and value is still scanned.
function scanJavaAnswers(sources, declaration, starter) {
  const statements = declaration.targetMode === "statements";
  const found = { method: false, statements: false };
  for (const source of sources) {
    decodedSources(source.value).forEach((value, index) => {
      if (typeof value !== "string") return;
      const exempt = Boolean(starter) && index === 0 && isBoundStarter(value, starter.sha256);
      const targets = exempt ? declaration.targets.filter((target) => target !== starter.target) : declaration.targets;
      if (!targets.length) return;
      if (containsJavaTargetAnswer(value, targets)) found.method = true;
      if (statements && javaStatementUses(value, targets) >= JAVA_STATEMENT_BODY_USES) found.statements = true;
    });
  }
  return found;
}

async function inspectHtml(html, browser, spec) {
  const ownBrowser = browser ?? await launchParserBrowser();
  const context = await ownBrowser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.setContent(html, { waitUntil: "load" });
    const snapshot = await page.evaluate((supportedLanguages) => {
      const normalize = (value) => (value ?? "").replace(/\s+/gu, " ").trim();
      const direct = (element, selector) => [...element.querySelectorAll(selector)]
        .filter((node) => node.closest("details") === element);
      const directSummary = (details) => [...details.children].find((child) => child.tagName === "SUMMARY");
      const focusableHeading = (activity) => {
        const id = activity.getAttribute("aria-labelledby");
        const heading = id && document.getElementById(id);
        return heading && activity.contains(heading) && /^H[1-6]$/.test(heading.tagName) &&
          (heading.hasAttribute("tabindex") || /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(heading.tagName));
      };
      const problems = { optional: [], guidance: [] };
      const answerSources = [];
      const anecdoteProse = [];
      const nearestActivity = (node) => node?.closest("[data-pep-activity]") ?? null;
      const hiddenByStructure = (node, boundary) => {
        for (let current = node; current && current !== boundary; current = current.parentElement) {
          if (current.tagName === "DETAILS" || current.tagName === "TEMPLATE" || current.hidden ||
              current.getAttribute("aria-hidden") === "true" || current.hasAttribute("inert")) return true;
        }
        return false;
      };
      const ownedText = (owner, selector, ownerSelector) => [...owner.querySelectorAll(selector)]
        .filter((node) => node.closest(ownerSelector) === owner && normalize(node.textContent));

      const optionalMarkers = [...document.querySelectorAll("[data-pep-optional]")];
      const optionals = optionalMarkers.filter((node) => node.tagName === "DETAILS");
      if (optionalMarkers.length !== optionals.length) {
        problems.optional.push("every data-pep-optional marker must be on a complete native <details> disclosure");
      }
      const seenKinds = new Set();
      for (const disclosure of optionals) {
        const kind = disclosure.dataset.pepOptional?.toLowerCase() ?? "";
        if (!["anecdote", "challenge"].includes(kind)) {
          problems.optional.push(`unknown optional disclosure kind ${JSON.stringify(kind)}`);
          continue;
        }
        if (seenKinds.has(kind)) problems.optional.push(`optional ${kind} disclosure must not be duplicated`);
        seenKinds.add(kind);
        if (!disclosure.classList.contains("pep-optional") || !disclosure.classList.contains(`pep-optional--${kind}`)) {
          problems.optional.push(`optional ${kind} disclosure must use pep-optional and pep-optional--${kind} classes`);
        }
        if (!disclosure.hasAttribute("data-section-skip")) problems.optional.push(`optional ${kind} disclosure must carry data-section-skip`);
        if (disclosure.open) problems.optional.push(`optional ${kind} disclosure must be closed by default`);
        const summary = directSummary(disclosure);
        const label = normalize(summary?.textContent);
        if (!summary || !label) problems.optional.push(`optional ${kind} disclosure requires a non-empty summary`);
        if (kind === "anecdote" && (!label.includes("Another way to think about it") || !label.includes("Optional example"))) {
          problems.optional.push("optional anecdote summary must include “Another way to think about it” and “Optional example”");
        }
        if (kind === "anecdote") {
          const stories = direct(disclosure, "[data-pep-anecdote-story]");
          const maps = direct(disclosure, "[data-pep-anecdote-map]");
          if (stories.length !== 1 || !normalize(stories[0]?.textContent)) {
            problems.optional.push("optional anecdote requires exactly one non-empty data-pep-anecdote-story");
          }
          if (maps.length > 1 || maps.some((item) => !normalize(item.textContent))) {
            problems.optional.push("optional anecdote may have at most one non-empty data-pep-anecdote-map sentence");
          }
          const map = normalize(maps[0]?.textContent);
          if (map && (map.split(/\s+/u).length > 25 || (map.match(/[.!?](?:\s|$)/gu) ?? []).length > 1)) {
            problems.optional.push("optional anecdote concept mapping must be one short plain-language sentence");
          }
          if (disclosure.querySelector("pre, code, kbd, samp, textarea, output, [data-code-block], [data-command], [data-output]")) {
            problems.optional.push("optional anecdote must be code-free");
          }
          anecdoteProse.push(normalize([...stories, ...maps].map((item) => item.textContent).join(" ")));
        }
        if (kind === "challenge" && label !== "Challenge (optional)") problems.optional.push("optional challenge summary must be exactly “Challenge (optional)”");
        if (kind === "challenge" && (!disclosure.querySelector("[data-pep-optional-time]") || !disclosure.querySelector("[data-pep-success-criteria]"))) {
          problems.optional.push("optional challenge requires optional time and success criteria");
        }
        if (disclosure.querySelector("[data-interaction], [data-confidence], [data-pep-objectives], [data-pep-progress], [data-pep-complete]")) {
          problems.optional.push(`optional ${kind} disclosure must not carry required objective, interaction, progress or completion hooks`);
        }
        if (disclosure.querySelector("[data-solution], [data-pep-solution], [data-answer-key], [data-pep-answer-key], [data-rubric], [data-secret-test], [data-reference-implementation]")) {
          problems.optional.push(`optional ${kind} disclosure must not expose answer or scoring material`);
        }
      }

      const instructions = document.querySelector("[data-pep-instructions]");
      const workspace = document.querySelector("[data-pep-workspace]");
      const responsive = document.querySelector("[data-pep-responsive]");
      if (Boolean(instructions) !== Boolean(workspace) ||
          (instructions && workspace && Boolean(instructions.compareDocumentPosition(workspace) & Node.DOCUMENT_POSITION_PRECEDING)) ||
          (responsive && !instructions)) {
        problems.optional.push("data-pep-instructions and data-pep-workspace must both exist, with instructions first");
      }
      if (document.querySelector('[data-pep-workspace="code"]') && !document.querySelector("noscript[data-pep-no-js]")) {
        problems.optional.push("a code workspace requires a noscript[data-pep-no-js] reading");
      }

      const collectAnswerContract = (sensitive, guidanceRoot = null) => {
        if (!sensitive.length) return { answerDeclarations: null, answerSelectors: [] };
        const answerDeclarations = [];
        const seenTasks = new Set();
        for (const declared of sensitive) {
          const language = declared.dataset.pepAnswerSensitive ?? "";
          if (!supportedLanguages.includes(language) || !declared.id || seenTasks.has(declared.id) ||
              document.querySelectorAll(`#${CSS.escape(declared.id)}`).length !== 1) {
            problems.guidance.push("answer-sensitive task declarations require supported, uniquely identified task declarations");
            continue;
          }
          seenTasks.add(declared.id);
          const targets = (declared.dataset.pepAnswerTargets ?? "").split(/\s+/u).filter(Boolean);
          if (!targets.length) problems.guidance.push("answer-sensitive declarations require declared target names");
          const ancestorAdapters = [];
          for (let current = declared; current; current = current.parentElement) {
            if (current.hasAttribute("data-lesson-editor-adapter")) ancestorAdapters.push(current);
          }
          const descendantAdapters = [...declared.querySelectorAll("[data-lesson-editor-adapter]")];
          const adapterRoots = [...new Set([
            ...ancestorAdapters,
            ...descendantAdapters,
          ])];
          const adapterScope = ancestorAdapters[0] ?? null;
          const adapter = adapterScope?.getAttribute("data-lesson-editor-adapter") ?? "";
          const adapterIds = adapterRoots.map((node) => node.getAttribute("data-lesson-editor-adapter") ?? "");
          const scaffoldRoots = adapterRoots.filter((node) => node.getAttribute("data-lesson-editor-adapter") === "python-scaffold@3");
          if (!guidanceRoot?.contains(declared) &&
              (language !== "python-scaffold" || adapter !== "python-scaffold@3" || adapterRoots.length !== 1)) {
            problems.guidance.push("answer-sensitive declarations outside guidance require one task target inside the exact python-scaffold@3 adapter scope");
          }
          const editorNames = [
            ...[...declared.querySelectorAll(".pep-editor__file, .le-file, [data-pep-file-tab]")].map((node) => node.textContent ?? ""),
            ...[...declared.querySelectorAll("[data-file]")].map((node) => node.getAttribute("data-file") ?? ""),
          ];
          const scaffoldEditorNames = scaffoldRoots.flatMap((root) => [
            ...(root.matches(".le-file") ? [root] : []),
            ...root.querySelectorAll(".le-file"),
          ]).map((node) => node.textContent ?? "");
          // A file label is "<name>.<ext>" or, for a statement-body surface,
          // "<name>.<ext> (<qualifier>)" such as "Scores.java (body of main)".
          const files = (names) => names
            .map((name) => normalize(name).toLowerCase().match(/\.([a-z0-9]+)(?:\s+\(([^()]+)\))?$/u))
            .filter(Boolean)
            .map((match) => ({ extension: match[1], qualifier: match[2] ?? "" }));
          const extensions = (items) => [...new Set(items.map((item) => item.extension))];
          const editorFiles = files(editorNames);
          const scaffoldFiles = files(scaffoldEditorNames);
          answerDeclarations.push({
            task: `#${declared.id}`,
            language,
            targets,
            targetMode: declared.getAttribute("data-pep-answer-target-mode"),
            starterTarget: declared.getAttribute("data-pep-answer-starter"),
            adapter,
            adapterIds,
            containedAdapterIds: descendantAdapters.map((node) => node.getAttribute("data-lesson-editor-adapter") ?? ""),
            editorExtensions: extensions(editorFiles.filter((item) => !item.qualifier)),
            statementEditorExtensions: extensions(editorFiles.filter((item) => item.qualifier === "body of main")),
            scaffoldEditorExtensions: extensions(scaffoldFiles.filter((item) => !item.qualifier)),
            labelledExtensions: extensions([...editorFiles, ...scaffoldFiles]),
          });
        }
        const scopes = sensitive.map((declared) => declared.closest("[data-pep-activity]") ?? declared);
        const bearing = (node) => scopes.some((scope, index) => scope.contains(node) || sensitive[index].contains(node)) ||
          Boolean(node.closest?.("noscript, [data-static-alt]") || node.matches?.("noscript, [data-static-alt]"));
        // Declared task elements that structurally contain a node; a bound
        // starter must occur verbatim inside its own declared task.
        const owners = (node) => sensitive.filter((declared) => declared.id && declared.contains(node))
          .map((declared) => `#${declared.id}`);
        const documentRoot = document.documentElement;
        for (const node of [documentRoot, ...documentRoot.querySelectorAll("*")]) {
          for (const child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE && normalize(child.textContent)) {
              answerSources.push({
                value: child.textContent,
                answerBearing: bearing(node),
                source: node.tagName === "STYLE" ? "style-text" : "html-text",
                tasks: owners(node),
              });
            }
          }
          for (const attribute of node.attributes ?? []) {
            answerSources.push({ value: attribute.value, answerBearing: bearing(node), source: `attribute:${attribute.name}`, tasks: owners(node) });
          }
          if (node.tagName === "TEMPLATE" && normalize(node.content.textContent)) {
            answerSources.push({ value: node.content.textContent, answerBearing: bearing(node), source: "template", tasks: owners(node) });
          }
        }
        const comments = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT);
        while (comments.nextNode()) {
          const parent = comments.currentNode.parentElement;
          answerSources.push({
            value: comments.currentNode.textContent,
            answerBearing: parent ? bearing(parent) : false,
            source: "html-comment",
            tasks: parent ? owners(parent) : [],
          });
        }
        const answerSelectors = scopes.flatMap((scope) => [...scope.querySelectorAll("[id]")].map((node) => `#${CSS.escape(node.id)}`));
        return { answerDeclarations, answerSelectors };
      };

      const enrolled = [...document.querySelectorAll("main[data-pep-guidance-contract]")];
      if (!enrolled.length) {
        const answer = collectAnswerContract([...document.querySelectorAll("[data-pep-answer-sensitive]")]);
        return {
          ...problems,
          anecdoteProse,
          answerSources,
          ...answer,
          hasGuidanceMarker: false,
          hintCount: 0,
          scripts: [...document.scripts].map((script) => script.textContent ?? ""),
        };
      }
      if (enrolled.length !== 1) problems.guidance.push("guidance-contract pages require exactly one enrolled root main");
      const root = enrolled[0];
      if (!root || root.parentElement?.closest("main[data-pep-guidance-contract]")) {
        problems.guidance.push("the guidance-contract main must be the single enrolled root");
      }
      if ([...document.querySelectorAll("h1, h2, h3, p, legend")].some((node) => normalize(node.textContent) === "Goals")) {
        problems.guidance.push("guidance-contract pages must not label course objectives or activity checks as Goals");
      }

      const pathAnatomy = root?.getAttribute("data-pep-anatomy") === "path";
      const topicbar = root?.querySelector(".pep-topicbar");
      const objectives = [...root?.querySelectorAll("details[data-pep-objectives]") ?? []];
      if (objectives.length !== 1 || !topicbar?.contains(objectives[0])) {
        problems.guidance.push("guidance-contract pages require one native objectives disclosure in the topic bar");
      } else {
        const objective = objectives[0];
        const summary = directSummary(objective);
        const label = normalize(summary?.textContent);
        const controls = summary?.getAttribute("aria-controls") ?? "";
        const body = controls && document.getElementById(controls);
        if (!["Objectives", "Topic objectives", "What you’ll learn", "What you'll learn"].includes(label)) {
          problems.guidance.push("course objectives must have an accepted non-empty label");
        }
        if (!controls || !body || !objective.contains(body) || !normalize(body.textContent) ||
            ![...body.querySelectorAll("li")].some((item) => normalize(item.textContent))) {
          problems.guidance.push("objectives summary aria-controls must resolve to a non-empty descendant objective list");
        }
      }

      const activities = [...root?.querySelectorAll("section[data-pep-activity]") ?? []];
      const activityIds = activities.map((activity) => activity.id);
      if (!activities.length || activityIds.some((value) => !value) || new Set(activityIds).size !== activityIds.length) {
        problems.guidance.push("guided activities require unique non-empty ids");
      }
      const timeline = [...root?.querySelectorAll("a[data-pep-activity-link]") ?? []];
      if (timeline.length !== activities.length || timeline.some((link, index) => link.getAttribute("href") !== `#${activityIds[index]}`)) {
        problems.guidance.push("one ordered timeline anchor must resolve to each activity id");
      }
      if (pathAnatomy && timeline.some((link) => link.closest(".pep-topicbar") || !link.closest("[data-pep-path]"))) {
        problems.guidance.push("path-anatomy activity links must live in the lesson path ([data-pep-path]), not the topic bar");
      }
      // Context-first flow (html-artifact-contract.md §4, DESIGN.md "Context first"): an opt-in page
      // marker for pages authored from 2026-12-01. Unmarked pages keep every rule below unchanged.
      const flow = root?.getAttribute("data-pep-flow") ?? null;
      const contextFirst = flow === "context-first";
      if (flow !== null && !contextFirst) problems.guidance.push('data-pep-flow must be "context-first"');
      if (contextFirst && !pathAnatomy) {
        problems.guidance.push('context-first flow pages require the path anatomy (data-pep-anatomy="path")');
      }
      if (!contextFirst && root?.querySelector("[data-pep-activity-kind]")) {
        problems.guidance.push('data-pep-activity-kind requires the context-first flow marker (data-pep-flow="context-first")');
      }
      // On a guess, the one primary button is Continue; it reads Check while an option is picked.
      const nextModes = [...root?.querySelectorAll("[data-pep-next-mode]") ?? []];
      if (nextModes.some((node) => !contextFirst || !node.matches("button[data-pep-next]") ||
          !["continue", "check"].includes(node.getAttribute("data-pep-next-mode")))) {
        problems.guidance.push('data-pep-next-mode belongs only on the context-first Continue button (button[data-pep-next]) and is "continue" or "check"');
      }
      const activityKind = (activity) => contextFirst ? activity.getAttribute("data-pep-activity-kind") ?? "task" : "task";
      if (contextFirst) {
        for (const activity of activities) {
          if (!["context", "task"].includes(activityKind(activity))) {
            problems.guidance.push(`activity ${JSON.stringify(activity.id)} data-pep-activity-kind must be context or task`);
          }
        }
        if (activities.length && activityKind(activities[0]) !== "context") {
          problems.guidance.push('context-first flow pages must open with a context activity (data-pep-activity-kind="context")');
        }
      }
      const ownedBy = (activity, selector) => [...activity.querySelectorAll(selector)].filter((node) => nearestActivity(node) === activity);
      const extraButtons = (activity) => ownedBy(activity, "button")
        .filter((button) => !button.closest("details[data-pep-optional]") &&
          !["data-pep-previous", "data-pep-next", "data-pep-reset"].some((name) => button.hasAttribute(name)));
      activities.forEach((activity, index) => {
        if (!focusableHeading(activity)) problems.guidance.push(`activity ${JSON.stringify(activity.id)} requires a focusable labelled heading`);
        const kind = activityKind(activity);
        const label = JSON.stringify(activity.id);
        if (kind === "context") {
          const context = ownedBy(activity, "[data-pep-context]");
          if (context.length !== 1 || !normalize(context[0].textContent) || hiddenByStructure(context[0], activity)) {
            problems.guidance.push(`context activity ${label} requires exactly one visible non-empty data-pep-context block`);
          }
          if (ownedBy(activity, "[data-pep-task], [data-pep-activity-checks], [data-pep-hint], select, textarea").length ||
              extraButtons(activity).length) {
            problems.guidance.push(`context activity ${label} asks for nothing beyond an optional guess: no task, checklist, hint, text field or button of its own (Continue becomes Check)`);
          }
          // The optional guess: one plain radio question in the workspace, after the context in the reading column.
          const questions = ownedBy(activity, "[data-interaction]");
          const radios = questions.length === 1 ? [...questions[0].querySelectorAll('input[type="radio"]')] : [];
          const strayInputs = ownedBy(activity, "input").filter((input) => !questions[0]?.contains(input));
          if (questions.length > 1 || strayInputs.length || (questions.length === 1 &&
              (radios.length < 2 || new Set(radios.map((radio) => radio.name)).size !== 1 || !normalize(questions[0].textContent)))) {
            problems.guidance.push(`context activity ${label} allows at most one guess ([data-interaction]) with at least two radio options of one group`);
          }
          // The guess's question is its fieldset legend; it is also the visible label of the workspace that holds it.
          if (questions.length === 1 && (questions[0].tagName !== "FIELDSET" || !normalize(questions[0].querySelector(":scope > legend")?.textContent))) {
            problems.guidance.push(`context activity ${label} guess must be a fieldset whose legend states the question`);
          }
          if (questions.length === 1 && context.length === 1 &&
              Boolean(questions[0].compareDocumentPosition(context[0]) & Node.DOCUMENT_POSITION_FOLLOWING)) {
            problems.guidance.push(`context activity ${label} puts its context (reading column) before its guess (workspace)`);
          }
        }
        if (kind !== "task") return;
        const tasks = [...activity.querySelectorAll("[data-pep-task]")].filter((task) => nearestActivity(task) === activity);
        if (!tasks.length) problems.guidance.push(`activity ${JSON.stringify(activity.id)} requires a non-empty task`);
        for (const task of tasks) {
          const copy = task.cloneNode(true);
          copy.querySelectorAll("details[data-pep-hint], template, script, style").forEach((node) => node.remove());
          if (!normalize(copy.textContent)) problems.guidance.push(`task ${JSON.stringify(task.id)} requires non-empty instructional text outside hints`);
        }
        const checks = [...activity.querySelectorAll("[data-pep-activity-checks]")]
          .filter((check) => nearestActivity(check) === activity);
        if (contextFirst) {
          // One list instead of two: the task's steps and its success criteria are one checklist inside the task.
          const list = checks[0];
          const items = list ? [...list.querySelectorAll(":scope > ul > li, :scope > ol > li")].filter((item) => normalize(item.textContent)) : [];
          if (checks.length !== 1 || !tasks.length || list.closest("[data-pep-task]") !== tasks[0] || !items.length || hiddenByStructure(list, activity)) {
            problems.guidance.push(`activity ${label} context-first tasks require one visible checklist ([data-pep-activity-checks]) inside the task with at least one non-empty list item`);
          }
          if (tasks.some((task) => [...task.querySelectorAll("ol")].some((ol) => !ol.closest("[data-pep-activity-checks], details[data-pep-hint]")))) {
            problems.guidance.push(`activity ${label} context-first tasks keep their steps in the checklist: no other numbered list in the task`);
          }
        }
        const check = contextFirst ? null : checks[0];
        const heading = check && ownedText(check, "h2, h3", "[data-pep-activity-checks]")
          .find((item) => /^(What success looks like|Activity checks)$/u.test(normalize(item.textContent)));
        const criteria = check && ownedText(check, "p, li", "[data-pep-activity-checks]");
        const readingColumn = check?.closest("[data-pep-instructions]");
        const misplaced = pathAnatomy
          ? !readingColumn || nearestActivity(readingColumn) !== activity || Boolean(check.closest("[data-pep-task]"))
          : Boolean(check?.closest("[data-pep-task]")) || check?.parentElement !== tasks[0]?.parentElement;
        if (!contextFirst && (checks.length !== 1 || !heading || !criteria?.length || hiddenByStructure(check, activity) || (!pathAnatomy && misplaced))) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} requires exactly one visible peer activity-check block with direct non-empty criteria`);
        }
        if (pathAnatomy && check && misplaced) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} path-anatomy activity checks must sit in the activity's reading column (data-pep-instructions), outside the task`);
        }
        if (!pathAnatomy && tasks[0] && check && Boolean(tasks[0].compareDocumentPosition(check) & Node.DOCUMENT_POSITION_PRECEDING)) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} activity checks must follow its task`);
        }
        if (pathAnatomy && tasks[0] && check && !misplaced && Boolean(tasks[0].compareDocumentPosition(check) & Node.DOCUMENT_POSITION_FOLLOWING)) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} path-anatomy activity checks must precede its task in the reading column`);
        }
        if (!tasks.some((task) => [...task.querySelectorAll("h2, h3")].some((item) => normalize(item.textContent).includes("Your task"))) &&
            ![...activity.querySelectorAll(":scope > h2, :scope > h3")].some((item) => normalize(item.textContent).includes("Your task"))) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} requires a Your task heading naming the action and location`);
        }
        // Context-first pages go back with Previous activity and the lesson-path links, which also work without JavaScript.
        if (contextFirst) return;
        const back = [...activity.querySelectorAll("a[data-pep-back-link]")].filter((link) => nearestActivity(link) === activity);
        if (index === 0 && back.length) problems.guidance.push("the first activity must not contain a predecessor back link");
        if (index > 0 && (back.length !== 1 || back[0].getAttribute("href") !== `#${activityIds[index - 1]}`)) {
          problems.guidance.push(`activity ${JSON.stringify(activity.id)} requires exactly one back link to its predecessor`);
        }
      });
      if (contextFirst && root?.querySelector("a[data-pep-back-link]")) {
        problems.guidance.push("context-first pages have no Back to activity links (data-pep-back-link); Previous activity and the lesson-path links go back");
      }

      if (!root?.querySelector("button[data-pep-previous]") || !root?.querySelector("button[data-pep-next]")) {
        problems.guidance.push("guided activities require Previous activity and Continue/Next button actions");
      }

      const fitsByActivity = new Set();
      const fitSections = [...root?.querySelectorAll("section[data-pep-where-fits]") ?? []];
      // Path anatomy (DESIGN.md "On the job"): the card is mandatory and carries five rows in a fixed
      // order, each with text beyond its leading <strong> label. Other pages keep the optional
      // three-field Where this fits rule unchanged.
      const pathFitRows = [
        ["decision", "decision"], ["good", "Use it when"], ["boundary", "Choose something else when"],
        ["work", "At work"], ["interview", "In interviews"],
      ];
      const fitRowBody = (row) => {
        const copy = row.cloneNode(true);
        const lead = [...copy.childNodes].find((child) => child.nodeType === Node.ELEMENT_NODE ||
          (child.nodeType === Node.TEXT_NODE && normalize(child.textContent)));
        if (lead?.nodeType === Node.ELEMENT_NODE && lead.tagName === "STRONG") lead.remove();
        return normalize(copy.textContent);
      };
      if (pathAnatomy && !fitSections.length) {
        problems.guidance.push("path-anatomy pages require an On the job card (section[data-pep-where-fits])");
      }
      for (const fit of fitSections) {
        const owned = (name) => [...fit.querySelectorAll(`[data-pep-fit-${name}]`)]
          .filter((node) => node.closest("[data-pep-where-fits]") === fit);
        const headings = [...fit.querySelectorAll("h2")].filter((node) => node.closest("[data-pep-where-fits]") === fit);
        if (pathAnatomy) {
          if (headings.length !== 1 || normalize(headings[0].textContent) !== "On the job") {
            problems.guidance.push("path-anatomy On the job card requires one direct h2 heading reading On the job");
          }
          const rows = pathFitRows.map(([name, label]) => ({ name, label, items: owned(name) }));
          for (const row of rows) {
            if (row.items.length !== 1) {
              problems.guidance.push(`path-anatomy On the job card requires exactly one directly owned ${row.label} row (data-pep-fit-${row.name})`);
            } else if (!fitRowBody(row.items[0])) {
              problems.guidance.push(`path-anatomy On the job ${row.label} row (data-pep-fit-${row.name}) must have text beyond its label`);
            }
          }
          const present = rows.filter((row) => row.items.length === 1).map((row) => row.items[0]);
          if (present.some((node, index) => index > 0 &&
              Boolean(present[index - 1].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING))) {
            problems.guidance.push("path-anatomy On the job rows must appear in decision, Use it when, Choose something else when, At work, In interviews order");
          }
        } else {
          const fields = ["decision", "good", "boundary"].map(owned);
          if (headings.length !== 1 || !/^Where this fits$|^When and why$|^On the job$/u.test(normalize(headings[0].textContent)) ||
              fields.some((items) => items.length !== 1 || !normalize(items[0]?.textContent))) {
            problems.guidance.push("Where this fits requires a direct heading and one non-empty decision, good-fit and boundary field, each directly owned");
          } else if (fields.some((items, fieldIndex) => fieldIndex > 0 &&
              Boolean(fields[fieldIndex - 1][0].compareDocumentPosition(items[0]) & Node.DOCUMENT_POSITION_PRECEDING))) {
            problems.guidance.push("Where this fits fields must appear in decision, good-fit, boundary order");
          }
        }
        if (fit.closest("[data-pep-teaching], [data-pep-task], [data-pep-workspace], [data-pep-hint], [data-pep-optional]")) {
          problems.guidance.push("Where this fits must be a peer region, not nested in teaching, task, workspace, hint or optional content");
          continue;
        }
        const owner = nearestActivity(fit);
        const ownerKey = owner?.id ?? "topic";
        if (fitsByActivity.has(ownerKey)) problems.guidance.push("multiple Where this fits sections require distinct activity owners");
        fitsByActivity.add(ownerKey);
        const candidates = owner ? [...owner.querySelectorAll("[data-pep-task]")].filter((task) => nearestActivity(task) === owner) :
          [...root.querySelectorAll("[data-pep-task], [data-pep-workspace]")].filter((node) => !nearestActivity(node));
        const following = candidates.find((node) => Boolean(fit.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING));
        const teachings = [...root.querySelectorAll("[data-pep-teaching]")].filter((teaching) => {
          const teachingOwner = nearestActivity(teaching);
          return owner ? teachingOwner === owner || teachingOwner === null : teachingOwner === null;
        });
        const preceding = teachings.filter((teaching) => Boolean(teaching.compareDocumentPosition(fit) & Node.DOCUMENT_POSITION_FOLLOWING)).at(-1);
        if (!preceding || !following ||
            Boolean(fit.compareDocumentPosition(following) & Node.DOCUMENT_POSITION_PRECEDING)) {
          problems.guidance.push("Where this fits must follow its teaching and precede the relevant local task or workspace for its owner");
        }
      }

      const tasks = [...root?.querySelectorAll("[data-pep-task]") ?? []];
      const taskIds = tasks.map((task) => task.id);
      if (taskIds.some((value) => !value) || new Set(taskIds).size !== taskIds.length) {
        problems.guidance.push("guided tasks require unique non-empty ids");
      }
      const hintMarkers = [...root?.querySelectorAll("[data-pep-hint]") ?? []];
      const hints = hintMarkers.filter((node) => node.tagName === "DETAILS");
      if (hints.length !== hintMarkers.length) problems.guidance.push("every data-pep-hint must be a native details disclosure");
      const names = new Set();
      for (const task of tasks.filter((item) => item.hasAttribute("data-pep-may-stall"))) {
        const sequence = hints.filter((hint) => hint.dataset.pepHintFor === task.id && nearestActivity(hint) === nearestActivity(task));
        if (!sequence.length) {
          problems.guidance.push(`task ${JSON.stringify(task.id)} may stall and requires a native hint disclosure`);
          continue;
        }
        sequence.forEach((hint, index) => {
          const order = Number(hint.dataset.pepHintOrder);
          if (order !== index + 1) problems.guidance.push(`hints for task ${JSON.stringify(task.id)} must use 1..N in DOM order`);
          if (hint.open || !hint.hasAttribute("data-section-skip")) problems.guidance.push("hints must be closed by default and carry data-section-skip");
          if (!task.contains(hint)) problems.guidance.push(`hint ${index + 1} for task ${JSON.stringify(task.id)} must be contained by its owning task`);
          if (index > 0 && hint.parentElement?.closest("details[data-pep-hint]") !== sequence[index - 1]) {
            problems.guidance.push(`hint ${index + 1} for task ${JSON.stringify(task.id)} must be nested inside its predecessor`);
          }
          const summary = directSummary(hint);
          const name = normalize(summary?.textContent);
          const taskLabel = normalize(activityIds.map((id, activityIndex) => activities[activityIndex].contains(task) ? `Activity ${activityIndex + 1}` : "").find(Boolean));
          const expectedLead = index === 0 ? "Need a hint?" : "Another hint";
          if (!name.startsWith(expectedLead) || !name.includes(`${index + 1} of ${sequence.length}`) || !name.includes(taskLabel)) {
            problems.guidance.push(`hint ${index + 1} for task ${JSON.stringify(task.id)} requires a unique ordinal and activity label`);
          }
          if (!name || names.has(name.toLowerCase())) problems.guidance.push("hint accessible names must be non-empty and unique across the page");
          names.add(name.toLowerCase());
          const owned = (selector) => [...hint.querySelectorAll(selector)].filter((node) => node.closest("details[data-pep-hint]") === hint);
          const targets = owned("[data-pep-hint-target]");
          const steps = owned("[data-pep-hint-step]");
          if (targets.length !== 1 || steps.length !== 1 || !normalize(targets[0]?.textContent) || !normalize(steps[0]?.textContent)) {
            problems.guidance.push("each hint requires exactly one non-empty target and next reasoning step");
          }
          const clue = normalize(`${targets[0]?.textContent ?? ""} ${steps[0]?.textContent ?? ""}`).toLowerCase();
          if (sequence.slice(0, index).some((earlier) => {
            const parts = [...earlier.querySelectorAll("[data-pep-hint-target], [data-pep-hint-step]")]
              .filter((node) => node.closest("details[data-pep-hint]") === earlier);
            return normalize(parts.map((part) => part.textContent).join(" ")).toLowerCase() === clue;
          })) problems.guidance.push(`hints for task ${JSON.stringify(task.id)} must not duplicate normalized clue text`);
          if (hint.querySelector("[data-interaction], [data-confidence], [data-pep-objectives], [data-pep-progress], [data-pep-complete]")) {
            problems.guidance.push("hints must not carry required objective, interaction, progress or completion hooks");
          }
        });
      }
      if (hints.some((hint) => {
        const matches = tasks.filter((task) => task.id === (hint.dataset.pepHintFor ?? "") && nearestActivity(task) === nearestActivity(hint));
        return matches.length !== 1;
      })) problems.guidance.push("hint ownership must resolve to exactly one task in the same activity");

      const answer = collectAnswerContract([...document.querySelectorAll("[data-pep-answer-sensitive]")], root);
      const scripts = [...document.scripts].map((script) => script.textContent ?? "");
      return { ...problems, anecdoteProse, answerSources, ...answer, hasGuidanceMarker: true, hintCount: hints.length, scripts };
    }, Object.keys(ANSWER_LANGUAGES));
    if (snapshot.anecdoteProse.some((prose) => decodedSources(prose).some(containsAnecdoteTechnical))) {
      snapshot.optional.push("optional anecdote must not contain code, API calls, commands or exact exception/output text");
    }
    if (snapshot.answerDeclarations && spec) {
      for (const selector of recursiveSelectors(spec)) {
        const resolvesInsideAnswerSurface = await page.locator(selector).evaluateAll((nodes) => {
          const scopes = [...document.querySelectorAll("[data-pep-answer-sensitive]")]
            .map((declared) => declared.closest("[data-pep-activity]") ?? declared);
          return nodes.some((node) => scopes.some((scope) => scope.contains(node)) || node.closest("noscript, [data-static-alt]"));
        }).catch(() => false);
        if (resolvesInsideAnswerSurface) snapshot.answerSelectors.push(selector);
      }
      snapshot.answerSelectors = [...new Set(snapshot.answerSelectors)];
    }
    if (snapshot.hasGuidanceMarker) {
      const summaries = page.locator("details[data-pep-hint] > summary");
      const hintOpenStates = await page.locator("details[data-pep-hint]").evaluateAll((items) => items.map((item) => item.open));
      await page.locator("details[data-pep-hint]").evaluateAll((items) => items.forEach((item) => { item.open = true; }));
      const computedNames = [];
      for (let index = 0; index < await summaries.count(); index++) {
        const summary = summaries.nth(index);
        const hint = summary.locator("..");
        const order = Number(await hint.getAttribute("data-pep-hint-order"));
        const taskId = await hint.getAttribute("data-pep-hint-for");
        const activityIndex = await summary.evaluate((node) => [...document.querySelectorAll("[data-pep-activity]")].findIndex((activity) => activity.contains(node)) + 1);
        const sequenceCount = await page.locator(`details[data-pep-hint][data-pep-hint-for=${JSON.stringify(taskId)}]`).count();
        const aria = await summary.ariaSnapshot();
        const browserName = (aria.match(/^\s*-\s+[^:]+:\s+(.+)$/mu)?.[1] ?? "").replace(/^['"]|['"]$/gu, "").replace(/\s+/gu, " ").trim();
        const explicitName = await summary.evaluate((node) => {
          if (node.hasAttribute("aria-label")) return node.getAttribute("aria-label") ?? "";
          const references = (node.getAttribute("aria-labelledby") ?? "").split(/\s+/u).filter(Boolean);
          return references.map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
        });
        const name = (explicitName || browserName).replace(/\s+/gu, " ").trim();
        const lead = order === 1 ? "Need a hint?" : "Another hint";
        if (!name.startsWith(lead) || !name.includes(`${order} of ${sequenceCount}`) || !name.includes(`Activity ${activityIndex}`)) {
          snapshot.guidance.push(`hint ${order} for ${JSON.stringify(taskId)} requires its visible prefix, ordinal and activity in the browser-computed accessible name`);
        }
        if (!name || computedNames.includes(name.toLowerCase())) snapshot.guidance.push("browser-computed hint names must be non-empty and unique across the page");
        computedNames.push(name.toLowerCase());
      }
      await page.locator("details[data-pep-hint]").evaluateAll((items, states) => items.forEach((item, index) => { item.open = states[index]; }), hintOpenStates);
    }
    return snapshot;
  } finally {
    await context.close();
    if (!browser) await ownBrowser.close();
  }
}

export async function validateHtmlContracts(html, options = {}) {
  const snapshot = await inspectHtml(html, options.browser, options.spec);
  const answerProblems = [];
  const specTasks = options.spec?.answerSafety?.tasks ?? null;
  // Reviewed starter bindings that passed every check; only these exempt.
  const starterBindings = new Map();
  if (Boolean(snapshot.answerDeclarations) !== Boolean(specTasks)) {
    answerProblems.push("HTML and QA must declare answer-sensitive scanning together");
  } else if (snapshot.answerDeclarations) {
    const pageTasks = snapshot.answerDeclarations.map((declaration) => ({
      task: declaration.task,
      language: declaration.language,
      targets: declaration.targets,
      targetMode: declaration.targetMode ?? undefined,
      starter: declaration.starterTarget ?? undefined,
    }));
    const qaTasks = specTasks.map((declaration) => ({
      task: declaration.task,
      language: declaration.language,
      targets: declaration.targets,
      targetMode: declaration.targetMode,
      starter: declaration.starter?.target,
    }));
    const matched = JSON.stringify(pageTasks) === JSON.stringify(qaTasks);
    if (!matched) {
      answerProblems.push("HTML and QA answer-sensitive declarations must match one-to-one and exactly");
    }
    for (const declaration of specTasks) {
      const registered = ANSWER_LANGUAGES[declaration.language];
      const expectedScan = registered?.scan === "none" ? "none" : undefined;
      if (!registered || declaration.scan !== expectedScan) {
        answerProblems.push("answer-sensitive declarations must use a supported language and its registered scan mode");
      }
      const java = registered?.scan === "java";
      const targets = Array.isArray(declaration.targets) ? declaration.targets : [];
      if ((declaration.targetMode !== undefined && (!java || declaration.targetMode !== "statements")) ||
          (declaration.starter !== undefined && (!java || !targets.includes(declaration.starter?.target) ||
            !/^[a-f0-9]{64}$/u.test(declaration.starter?.sha256 ?? "")))) {
        answerProblems.push(`answer-sensitive task ${declaration.task} declares an unsupported target mode or starter binding`);
        continue;
      }
      if (!declaration.starter || !matched) continue;
      // The binding holds only while the exact reviewed starter bytes occur in
      // the declared task and still declare the bound target; any starter,
      // task, target or hash drift refuses and needs a reviewed re-pin.
      const statements = declaration.targetMode === "statements";
      const occurrences = snapshot.answerSources.filter((source) => source.tasks?.includes(declaration.task) &&
        isBoundStarter(source.value, declaration.starter.sha256));
      const declaresTarget = occurrences.length && occurrences.every((source) => statements ?
        javaStatementUses(source.value, [declaration.starter.target]) > 0 :
        javaTargetMethods(source.value, [declaration.starter.target]).length > 0);
      if (!declaresTarget) {
        answerProblems.push(`answer-sensitive task ${declaration.task} starter binding does not match its exact authorized starter; review and re-pin it`);
        continue;
      }
      starterBindings.set(declaration.task, declaration.starter);
    }
    for (const declaration of snapshot.answerDeclarations) {
      const registered = ANSWER_LANGUAGES[declaration.language];
      if (!registered) continue;
      if (registered.adapter) {
        if (declaration.adapter !== registered.adapter || declaration.adapterIds.length !== 1) {
          answerProblems.push(`answer-sensitive task ${declaration.task} requires the ${registered.adapter} adapter root`);
          continue;
        }
      } else if (registered.containedAdapter) {
        if (declaration.containedAdapterIds.length !== 1 || declaration.containedAdapterIds[0] !== registered.containedAdapter) {
          answerProblems.push(`answer-sensitive task ${declaration.task} requires one contained ${registered.containedAdapter} adapter root`);
          continue;
        }
      } else if (declaration.adapterIds.includes("python-scaffold@3") || declaration.adapterIds.includes("sql-practice@1")) {
        answerProblems.push(`answer-sensitive task ${declaration.task} declares a false language label for its adapter`);
        continue;
      }
      const foreign = declaration.labelledExtensions.filter((extension) =>
        EXTENSION_LANGUAGES.has(extension) && !EXTENSION_LANGUAGES.get(extension).has(declaration.language));
      if (foreign.length) {
        answerProblems.push(`answer-sensitive task ${declaration.task} declares a false language label for its editor`);
        continue;
      }
      // A statement-body task matches only a "<name>.java (body of main)"
      // surface; a method task matches only a plain "<name>.java" file.
      const statements = declaration.targetMode === "statements";
      const matchedExtensions = registered.adapter ? declaration.scaffoldEditorExtensions :
        statements ? declaration.statementEditorExtensions : declaration.editorExtensions;
      if (registered.requiresEditor &&
          !matchedExtensions.some((extension) => registered.extensions.includes(extension))) {
        answerProblems.push(`answer-sensitive task ${declaration.task} requires a matched ${declaration.language}${statements ? " statement-body" : ""} editor`);
      }
    }
  }
  if (snapshot.answerDeclarations) {
    const scriptSources = snapshot.scripts.flatMap((script) => {
      const parsed = staticJsSources(script);
      return [
        ...parsed.strings.map((value) => ({ value, answerBearing: true, source: "script-literal" })),
        ...parsed.comments.map((value) => ({ value, answerBearing: false, source: "script-comment" })),
      ];
    });
    const styleSources = snapshot.answerSources
      .filter(({ source }) => source === "style-text")
      .flatMap(({ value, answerBearing }) => {
        const parsed = staticJsSources(value);
        return [
          ...parsed.strings.map((item) => ({ value: item, answerBearing, source: "style-literal" })),
          ...parsed.comments.map((item) => ({ value: item, answerBearing, source: "style-comment" })),
        ];
      });
    const sources = [
      ...snapshot.answerSources,
      ...styleSources,
      ...scriptSources,
      ...recursiveSources(options.spec ?? {}, snapshot.answerSelectors),
    ];
    const allTargets = [];
    for (const declaration of snapshot.answerDeclarations) {
      allTargets.push(...declaration.targets);
      const registered = ANSWER_LANGUAGES[declaration.language];
      if (!registered || !declaration.targets.length) continue;
      if (registered.scan === "python" && scanPythonAnswers(sources, declaration.targets).length) {
        answerProblems.push("answer-sensitive public bytes contain a complete target comprehension expression");
      }
      if (registered.scan === "java") {
        const found = scanJavaAnswers(sources, declaration, starterBindings.get(declaration.task) ?? null);
        if (found.method) answerProblems.push("answer-sensitive public bytes contain a complete target method implementation");
        if (found.statements) answerProblems.push("answer-sensitive public bytes contain a complete target statement body");
      }
    }
    if (allTargets.length) {
      const targetPattern = new RegExp(`\\b(?:${allTargets.join("|")})\\b`, "u");
      // Raw values and their bounded decodings are both checked, so a decoder
      // or digest hidden inside an encoded target-associated value still fails.
      const obfuscation = sources.some(({ value, answerBearing }) => decodedSources(value).some((candidate) => {
        if (typeof candidate !== "string") return false;
        const associated = answerBearing || targetPattern.test(candidate);
        if (!associated) return false;
        return /\b(?:atob|b64decode|decodeURIComponent|unquote|fromhex|bytes\.fromhex|String\.fromCharCode|\bchr)\s*\(/u.test(candidate) ||
          /\b[a-f0-9]{40}(?:[a-f0-9]{24})?\b/iu.test(candidate);
      }));
      if (obfuscation) answerProblems.push("answer-sensitive public bytes must not encode, assemble or hash a completed input");
    }
  }
  return {
    optional: snapshot.optional,
    guidance: [...snapshot.guidance, ...answerProblems],
    hasGuidanceMarker: snapshot.hasGuidanceMarker,
    hintCount: snapshot.hintCount,
  };
}

export async function validateOptionalDisclosures(html) {
  return (await validateHtmlContracts(html)).optional;
}

export async function validateLearnerGuidance(html, spec) {
  return (await validateHtmlContracts(html, { spec })).guidance;
}

export async function run(ctx) {
  const out = [];
  const browser = await launchParserBrowser();
  try {
    for (const course of await findCourses(ctx)) {
      const c = course.manifest;
      const cr = course.contentRoot;
      for (const mid of c.moduleOrder ?? []) {
        const m = await readJson(path.join(course.catalogRoot, mid, "module.json")).catch(() => null);
        if (!m) continue;
        for (const tid of m.topicOrder ?? []) {
          const tf = path.join(course.catalogRoot, mid, tid, "topic.json");
          const t = await readJson(tf).catch(() => null);
          if (!t || t.artifacts?.html?.status !== "present") continue;
          const f = path.join(cr, mid, tid, "artifact.html");
          const html = await readFile(f, "utf8").catch(() => null);
          if (html == null) continue;
          if (/<(?:script|img|link|source|video|audio|iframe|object|embed)\b[^>]*(?:src|href|data)=["'](?:https?:|\/\/|data:)/i.test(html) ||
              /url\(\s*["']?(?:https?:|\/\/|data:)/i.test(html) || /@font-face/i.test(html)) {
            out.push(error(id, ctx.display(f), "remote or data resource load is forbidden"));
          }
          if (/<form\b|type=["']submit["']|\.requestSubmit\s*\(|\.submit\s*\(/i.test(html)) out.push(error(id, ctx.display(f), "form submission dependency is forbidden"));
          if (!/data-interaction(?:\s|=|>)/i.test(html)) out.push(error(id, ctx.display(f), "data-interaction marker is required"));
          const specFile = evidencePath(course.repoRoot, c.id, mid, tid, "qa-paths.json");
          const spec = await readJson(specFile).catch(() => null);
          const checked = await validateHtmlContracts(html, { browser, spec });
          for (const problem of [...checked.optional, ...checked.guidance]) out.push(error(id, ctx.display(f), problem));
          const marker = checked.hasGuidanceMarker;
          if (marker !== Boolean(spec?.guidance)) out.push(error(id, ctx.display(f), "data-pep-guidance-contract and QA guidance must be present together"));
          if (marker && Boolean(spec?.guidance?.hints) !== (checked.hintCount > 0)) out.push(error(id, ctx.display(f), "guidance.hints must be present exactly when the page contains hints"));
          const got = metas(html);
          const want = {
            "pep:course": c.id,
            "pep:module": m.id,
            "pep:topic": t.title,
            "pep:topic-id": t.id,
            "pep:budget-minutes": String(t.minutes?.budget),
            "pep:source": t.freshness?.sourcesRef,
          };
          for (const [name, val] of Object.entries(want)) if (got[name] !== val) out.push(error(id, ctx.display(f), `${name} must equal topic.json value ${JSON.stringify(val)}`));
        }
      }
    }
  } finally {
    await browser.close();
  }
  return out;
}
