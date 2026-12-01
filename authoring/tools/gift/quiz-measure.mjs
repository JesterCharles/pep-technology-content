#!/usr/bin/env node
// Is a topic practice quiz (<course>/<module>/<topic>/artifact.gift) a real
// measure of the topic? Two checks, both run by T16:
//
// Objective coverage. Every question title starts with the objective it
// tests, either `oN <words>` or `<topic-id> oN <words>`, where oN is an
// objective id from the topic's topic.json (schema pattern ^o[1-9][0-9]*$).
// Every objective needs at least one question, and every title must name one
// of the topic's objectives.
//
// Page repeats. A quiz question must not repeat one of the page's own
// questions near-verbatim: its stem, or its whole set of options, copied from
// a question on the topic's artifact.html. Text is compared after
// normalizing case, whitespace and punctuation, by word-level similarity (see
// similarity() and the thresholds below).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { visibleText } from "../qa/answer-bias.mjs";
import { topicGiftPaths } from "./answer-order.mjs";
import { parseGift } from "./validate.mjs";

// ---------------------------------------------------------------------------
// Objective coverage

const OBJECTIVE_ID = "o[1-9][0-9]*";

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The objective id a question title starts with, or null when the title has
// no `oN ` or `<topic-id> oN ` prefix.
export function titleObjective(title, topicId) {
  const prefix = topicId ? `(?:${escapeRegExp(topicId)} )?` : "";
  return new RegExp(`^${prefix}(${OBJECTIVE_ID})(?=\\s|$)`).exec(title)?.[1] ?? null;
}

// Problems with a topic bank's objective coverage, as messages. `questions`
// are parsed GIFT questions; `topic` is the parsed topic.json.
export function coverageProblems(questions, topic) {
  const objectives = (topic.objectives ?? []).map((objective) => objective.id);
  const known = new Set(objectives);
  const tested = new Set();
  const problems = [];
  questions.forEach((question, index) => {
    const id = titleObjective(question.title, topic.id);
    const where = `question ${index + 1} ${JSON.stringify(question.title)}`;
    if (!id) {
      problems.push(`${where} does not start with an objective id (oN or ${topic.id} oN)`);
    } else if (!known.has(id)) {
      problems.push(`${where} names ${id}, which is not an objective of ${topic.id} (${objectives.join(", ") || "none"})`);
    } else {
      tested.add(id);
    }
  });
  for (const id of objectives) {
    if (!tested.has(id)) problems.push(`objective ${id} has no question`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Page questions

const QUESTION_INTERACTIONS = new Set(["mcq", "predict"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const RAW_TEXT = new Set(["script", "style", "template", "textarea"]);

function attributes(source) {
  const attrs = {};
  for (const [, name, , double, single, bare] of source.matchAll(/([^\s"'>\/=]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    attrs[name.toLowerCase()] = double ?? single ?? bare ?? "";
  }
  return attrs;
}

// A small, tolerant HTML tree: elements { name, attrs, children, parent } and
// text strings. Script, style, template and textarea content is dropped; a
// stray end tag closes the nearest open element of that name.
export function parseHtml(html) {
  const root = { name: "#root", attrs: {}, children: [], parent: null };
  let current = root;
  const tokens = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let cursor = 0;
  for (let match = tokens.exec(html); match; match = tokens.exec(html)) {
    if (match.index > cursor) current.children.push(html.slice(cursor, match.index));
    cursor = tokens.lastIndex;
    if (match[1]) {
      const name = match[1].toLowerCase();
      for (let node = current; node !== root; node = node.parent) {
        if (node.name === name) {
          current = node.parent;
          break;
        }
      }
    } else if (match[2]) {
      const name = match[2].toLowerCase();
      const element = { name, attrs: attributes(match[3]), children: [], parent: current };
      current.children.push(element);
      if (RAW_TEXT.has(name)) {
        const close = new RegExp(`</${name}\\s*>`, "gi");
        close.lastIndex = cursor;
        const end = close.exec(html);
        cursor = end ? close.lastIndex : html.length;
        tokens.lastIndex = cursor;
      } else if (!VOID.has(name) && !/\/\s*$/.test(match[3])) {
        current = element;
      }
    }
  }
  if (cursor < html.length) current.children.push(html.slice(cursor));
  return root;
}

function* descendants(node) {
  for (const child of node.children) {
    if (typeof child === "string") continue;
    yield child;
    yield* descendants(child);
  }
}

function isInside(node, test) {
  for (let item = node.parent; item; item = item.parent) if (test(item)) return true;
  return false;
}

function classes(node) {
  return (node.attrs.class ?? "").split(/\s+/).filter(Boolean);
}

// Option-label parts that are not the option's own words: per-option
// feedback, the letter key, verdict tags, and hidden or aria-hidden parts.
function isOptionChrome(node) {
  return (
    "hidden" in node.attrs ||
    node.attrs["aria-hidden"] === "true" ||
    classes(node).some((name) => /explain|verdict|feedback|option__key|option__tag|pep-radio/.test(name))
  );
}

const INLINE = new Set(["a", "abbr", "b", "bdi", "bdo", "cite", "code", "data", "dfn", "em", "i", "kbd", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var"]);
const NAMED = { rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…", middot: "·", times: "×", rarr: "→", larr: "←" };

// Text with tags removed and entities decoded (hex references and a few
// typographic names on top of visibleText's set).
function plainText(html) {
  return visibleText(
    String(html)
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
      .replace(/&([a-z]+);/gi, (entity, name) => NAMED[name.toLowerCase()] ?? entity),
  );
}

// The visible text of an element, without the parts `skip` rejects. Inline
// elements join their neighbours (<code>a</code>.b() reads as a.b()); every
// other element is a word break.
function text(node, skip = () => false) {
  let output = "";
  const walk = (item) => {
    if (typeof item === "string") {
      output += item;
      return;
    }
    if (item !== node && skip(item)) return;
    const gap = INLINE.has(item.name) ? "" : " ";
    output += gap;
    for (const child of item.children) walk(child);
    output += gap;
  };
  walk(node);
  return plainText(output);
}

function isConfidence(node) {
  return (
    "data-pep-confidence" in node.attrs ||
    "data-confidence-group" in node.attrs ||
    classes(node).some((name) => name === "conf" || name === "pep-conf" || /confidence/.test(name))
  );
}

// Option words of a confidence rating that carries no confidence marker.
const CONFIDENCE_WORDS = new Set(["low", "medium", "high", "guess", "guessing", "fair", "fairly sure", "sure", "not sure", "unsure", "certain"]);

function isConfidenceRating(options) {
  return options.length > 0 && options.every((option) => CONFIDENCE_WORDS.has(option.toLowerCase()));
}

// The page's own multiple-choice questions: every radio group, and the
// checkboxes of one element, under an element marked data-interaction="mcq"
// or "predict", or inside a fieldset outside every interaction element (a
// retry variant or review item). Choice groups inside another interaction
// (explore, drag, slider, terminal) are activity controls and are skipped,
// and so are confidence ratings: a fieldset or group marked as one
// (data-pep-confidence, data-confidence-group, a conf, pep-conf or
// *confidence* class), or a group whose options are all confidence words
// (Low, Medium, High; Guessing, Fairly sure, Certain). Each question has candidate
// stems and its option texts. Candidate stems are: the legend of the
// fieldset that holds the options; the elements the inputs, fieldsets or
// interaction element point to with aria-describedby or aria-labelledby; the
// nearest data-pep-task element before the first option; the lead and the
// question's code (below); and the interaction element's data-static-alt.
// For each element the whole text and each paragraph, list item, legend and
// pre block count. Questions rendered only by script are not seen.
export function pageQuestions(html) {
  const root = parseHtml(String(html));
  const byId = new Map();
  const labelFor = new Map();
  const tasks = [];
  const order = new Map();
  for (const node of descendants(root)) {
    order.set(node, order.size);
    if (node.attrs.id && !byId.has(node.attrs.id)) byId.set(node.attrs.id, node);
    if (node.name === "label" && node.attrs.for) labelFor.set(node.attrs.for, node);
    if ("data-pep-task" in node.attrs) tasks.push(node);
  }
  const groups = new Map();
  for (const input of descendants(root)) {
    const type = input.name === "input" && (input.attrs.type ?? "").toLowerCase();
    if (type !== "radio" && type !== "checkbox") continue;
    // The container is the nearest interaction element when it is mcq or
    // predict. A choice group inside any other interaction (explore, drag,
    // slider, terminal) is an activity control, not a question. A choice
    // group outside every interaction element (a retry variant, a review
    // item) uses its innermost fieldset.
    const chain = [];
    let interaction = null;
    for (let node = input.parent; node && node !== root; node = node.parent) {
      if ("data-interaction" in node.attrs) {
        interaction = node;
        break;
      }
      chain.push(node);
    }
    let container;
    if (interaction) {
      if (!QUESTION_INTERACTIONS.has(interaction.attrs["data-interaction"])) continue;
      container = interaction;
    } else {
      const at = chain.findIndex((node) => node.name === "fieldset");
      if (at < 0) continue;
      container = chain[at];
      chain.splice(at);
    }
    if (isConfidence(container) || chain.some(isConfidence)) continue;
    const label = chain.find((node) => node.name === "label") ?? labelFor.get(input.attrs.id);
    // A radio group is one question; the checkboxes of one interaction
    // element (a choose-all-that-apply question) are one question.
    const name = type === "radio" ? input.attrs.name : container.attrs.id ?? "checkboxes";
    if (!name) continue;
    const key = `${order.get(container)}:${type}:${name}`;
    if (!groups.has(key)) groups.set(key, { group: name, container, first: order.get(input), sources: new Set([container]), options: [] });
    const group = groups.get(key);
    group.last = order.get(input);
    if (label) group.options.push(text(label, isOptionChrome));
    for (const node of [input, ...chain]) {
      if (node.name === "fieldset") {
        const legend = node.children.find((child) => typeof child !== "string" && child.name === "legend");
        if (legend) group.sources.add(legend);
      }
      for (const attr of ["aria-describedby", "aria-labelledby"]) {
        for (const id of (node.attrs[attr] ?? "").split(/\s+/)) if (byId.has(id)) group.sources.add(byId.get(id));
      }
    }
  }
  const codeBlocks = [...order.keys()].filter(
    (node) => node.name === "pre" && !classes(node).includes("out") && !isInside(node, (item) => item.name === "details" || item.name === "label" || item.attrs.role === "tabpanel"),
  );
  const list = [...groups.values()].filter((group) => !isConfidenceRating(group.options));
  return list.map(({ group, container, first, sources, options }) => {
    for (const attr of ["aria-describedby", "aria-labelledby"]) {
      for (const id of (container.attrs[attr] ?? "").split(/\s+/)) if (byId.has(id)) sources.add(byId.get(id));
    }
    const task = tasks.filter((node) => order.get(node) < first).at(-1);
    if (task) sources.add(task);
    sources.delete(container);
    const stems = [];
    for (const source of sources) {
      stems.push(text(source));
      for (const node of descendants(source)) {
        if (["p", "legend", "pre", "li"].includes(node.name)) stems.push(text(node));
      }
    }
    const legend = container.name === "fieldset" && container.children.find((child) => typeof child !== "string" && child.name === "legend");
    if (legend) stems.push(text(legend));
    // The lead: code and prompt text between the task (or the interaction
    // element) and the first option, outside hints and option labels, read
    // as one stem, so a quiz stem that copies the page's code and question
    // together is compared with both.
    const start = order.get(task ?? container);
    const lead = [];
    for (const [node, at] of order) {
      if (at <= start || at >= first || !["p", "pre", "legend"].includes(node.name)) continue;
      if (isInside(node, (item) => item.name === "details" || item.name === "label" || "hidden" in item.attrs)) continue;
      if (isInside(node, (item) => ["p", "pre", "legend"].includes(item.name))) continue;
      lead.push(text(node));
      if (node.name === "pre") stems.push(text(node));
    }
    stems.push(lead.join(" "));
    // The question's code: the code blocks after the previous question's
    // options and before this question's first option, wherever they sit
    // (often the reading column). When there are none, two questions share
    // one block of code shown before the first of them, so the previous
    // question's code blocks count. A quiz stem usually copies code and
    // question together, so each block is also joined to each short prompt.
    const before = list.filter((other) => other.first < first).sort((a, b) => a.first - b.first);
    const between = (from, to) => codeBlocks.filter((node) => order.get(node) > from && order.get(node) < to);
    let codes = between(before.at(-1)?.last ?? -1, first);
    if (!codes.length && before.length) codes = between(before.at(-2)?.last ?? -1, before.at(-1).first);
    const prompts = [...new Set(stems)].filter((stem) => stem && stem.split(/\s+/).length <= 40);
    for (const code of codes) {
      const codeText = text(code);
      stems.push(codeText);
      for (const prompt of prompts) stems.push(`${codeText} ${prompt}`, `${prompt} ${codeText}`);
    }
    const alt = plainText(container.attrs["data-static-alt"] ?? "");
    if (alt) {
      const asked = /^Question:\s*(.*?)\s*(?:\.\s*)?Option [A-Z]:/.exec(alt);
      stems.push(asked ? asked[1] : alt);
    }
    return { group, stems: [...new Set(stems.filter(Boolean))], options: options.filter(Boolean) };
  });
}

// Elements marked as a page question (data-interaction="mcq" or "predict")
// that hold no radio or checkbox input this extractor can read.
export function unreadInteractions(html) {
  const root = parseHtml(String(html));
  const missing = [];
  for (const node of descendants(root)) {
    if (!QUESTION_INTERACTIONS.has(node.attrs["data-interaction"])) continue;
    const radios = [...descendants(node)].some(
      (child) => child.name === "input" && ["radio", "checkbox"].includes((child.attrs.type ?? "").toLowerCase()),
    );
    if (!radios) missing.push(node.attrs.id ?? node.attrs["data-interaction"]);
  }
  return missing;
}

// ---------------------------------------------------------------------------
// Similarity

// Lower case, curly quotes made straight, whitespace collapsed, and sentence
// punctuation (. , ; : ! ?) removed where it ends a word, also just inside a
// closing quote or bracket. Other punctuation
// stays, because in code it carries the meaning: cd ../notes, cd ~/notes and
// cd /notes stay three different options, cd "My Projects" stays apart from
// cd My Projects, and O(n) stays apart from O(1).
export function normalize(text) {
  return words(text).join(" ");
}

function words(text) {
  return String(text)
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .split(/\s+/)
    .map((word) => word.replace(/[.,;:!?]+(?=["')\]]*$)/, ""))
    .filter(Boolean);
}

function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

// Word-level similarity of two texts after normalize(): 1 minus the word edit
// distance (insert, delete or replace one word) over the longer word count.
// 1 means identical; 0.8 means one word in five changed.
export function similarity(a, b) {
  const left = words(a);
  const right = words(b);
  const longest = Math.max(left.length, right.length);
  if (!longest) return 1;
  return 1 - editDistance(left, right) / longest;
}

// Thresholds, tuned on every topic bank on main (2026-12-01; the tuning is
// recorded in authoring/docs/tools/validators.md).
// - Stem: a quiz stem repeats a page question when its similarity to one of
//   that question's candidate stems is at least STEM_SIMILARITY and both have
//   at least MIN_STEM_WORDS words.
// - Options: a quiz option set repeats a page question when every quiz option
//   pairs with a different option of that question at OPTION_SIMILARITY or
//   above. A set of fewer than MIN_OPTION_SET_WORDS words in all is shared
//   vocabulary (the four ACID properties; Step Into, Step Over, Step Out), so
//   it counts only when the quiz stem is also at least
//   SHORT_SET_STEM_SIMILARITY similar to that same page question.
export const STEM_SIMILARITY = 0.8;
export const MIN_STEM_WORDS = 5;
export const OPTION_SIMILARITY = 0.8;
export const MIN_OPTION_SET_WORDS = 12;
export const SHORT_SET_STEM_SIMILARITY = 0.5;

// Pair every quiz option with a different page option, greedily from the most
// similar pair down, and return the least similar pair's value (0 when the
// page question has fewer options than the quiz question).
function optionSetSimilarity(quizOptions, pageOptions) {
  if (!quizOptions.length || quizOptions.length > pageOptions.length) return 0;
  const pairs = [];
  quizOptions.forEach((quiz, i) => pageOptions.forEach((page, j) => pairs.push({ i, j, value: similarity(quiz, page) })));
  pairs.sort((x, y) => y.value - x.value);
  const usedQuiz = new Set();
  const usedPage = new Set();
  let lowest = 1;
  for (const pair of pairs) {
    if (usedQuiz.has(pair.i) || usedPage.has(pair.j)) continue;
    usedQuiz.add(pair.i);
    usedPage.add(pair.j);
    lowest = Math.min(lowest, pair.value);
  }
  return lowest;
}

// How close one quiz question comes to each page question: its best stem
// match and its option-set match.
export function compareQuestion(question, pageList) {
  const quizOptions = question.options.map((option) => option.answer);
  return pageList.map((page) => {
    let stem = { value: 0, text: "" };
    for (const text of page.stems) {
      if (words(text).length < MIN_STEM_WORDS) continue;
      const value = similarity(question.stem, text);
      if (value > stem.value) stem = { value, text };
    }
    return { group: page.group, stem, options: optionSetSimilarity(quizOptions, page.options) };
  });
}

// Quiz questions that repeat a page question near-verbatim, one finding per
// quiz question and kind (stem, options), naming the closest page question.
export function repeatFindings(questions, pageList) {
  const findings = [];
  questions.forEach((question, index) => {
    const where = `question ${index + 1} ${JSON.stringify(question.title)}`;
    const matches = compareQuestion(question, pageList);
    const optionWords = question.options.reduce((total, option) => total + words(option.answer).length, 0);
    const stemHits = words(question.stem).length >= MIN_STEM_WORDS ? matches.filter((match) => match.stem.value >= STEM_SIMILARITY) : [];
    const optionHits = matches.filter(
      (match) =>
        match.options >= OPTION_SIMILARITY &&
        (optionWords >= MIN_OPTION_SET_WORDS || match.stem.value >= SHORT_SET_STEM_SIMILARITY),
    );
    const best = (list, value) => list.reduce((top, match) => (value(match) > value(top) ? match : top));
    if (stemHits.length) {
      const match = best(stemHits, (item) => item.stem.value);
      findings.push({ index, kind: "stem", value: match.stem.value, group: match.group, message: `${where} stem repeats page question ${match.group} (similarity ${match.stem.value.toFixed(2)})` });
    }
    if (optionHits.length) {
      const match = best(optionHits, (item) => item.options);
      findings.push({ index, kind: "options", value: match.options, group: match.group, message: `${where} options repeat page question ${match.group} (similarity ${match.options.toFixed(2)})` });
    }
  });
  return findings;
}

// ---------------------------------------------------------------------------
// Report over every tracked topic bank

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || !(args.includes("--report") || args.includes("--pairs"))) {
    console.log("Usage: node authoring/tools/gift/quiz-measure.mjs --report|--pairs");
    console.log("--report  per-course objective-coverage and page-repeat counts for every tracked topic bank, then each finding");
    console.log("--pairs   every quiz question's closest page stem and option set, highest first (for tuning thresholds)");
    return;
  }
  const repoRoot = path.resolve(import.meta.dirname, "../../..");
  const courses = new Map();
  const lines = [];
  const pairs = [];
  for (const file of topicGiftPaths(repoRoot)) {
    const [course, module, topicId] = file.split("/");
    const counts = courses.get(course) ?? { banks: 0, questions: 0, pageQuestions: 0, noPageQuestions: 0, unread: 0, coverage: 0, stem: 0, options: 0 };
    courses.set(course, counts);
    let questions;
    let topic;
    try {
      questions = parseGift(await readFile(path.join(repoRoot, file)));
      topic = JSON.parse(await readFile(path.join(repoRoot, "authoring/catalog", course, module, topicId, "topic.json"), "utf8"));
    } catch (issue) {
      lines.push(`skipped ${file}: ${issue.message}`);
      continue;
    }
    counts.banks += 1;
    counts.questions += questions.length;
    for (const problem of coverageProblems(questions, topic)) {
      counts.coverage += 1;
      lines.push(`coverage ${file}: ${problem}`);
    }
    let html = "";
    try {
      html = await readFile(path.join(repoRoot, course, module, topicId, "artifact.html"), "utf8");
    } catch {
      html = "";
    }
    const pageList = pageQuestions(html);
    counts.pageQuestions += pageList.length;
    const unread = unreadInteractions(html);
    counts.unread += unread.length;
    if (unread.length) lines.push(`unread page questions ${file}: ${unread.join(", ")}`);
    if (!pageList.length) {
      counts.noPageQuestions += 1;
      lines.push(`no page questions ${file}`);
    }
    for (const finding of repeatFindings(questions, pageList)) {
      counts[finding.kind] += 1;
      lines.push(`repeat ${file}: ${finding.message}`);
    }
    if (args.includes("--pairs")) {
      questions.forEach((question) => {
        const matches = compareQuestion(question, pageList);
        const stem = matches.reduce((top, match) => (match.stem.value > top.value ? { ...match.stem, group: match.group } : top), { value: 0 });
        const options = matches.reduce((top, match) => (match.options > top.value ? { value: match.options, group: match.group, stem: match.stem.value } : top), { value: 0 });
        pairs.push({ file, stem, options, question });
      });
    }
  }
  if (args.includes("--pairs")) {
    for (const kind of ["stem", "options"]) {
      console.log(`== closest ${kind}`);
      for (const pair of pairs.sort((a, b) => b[kind].value - a[kind].value).slice(0, 60)) {
        console.log(`${pair[kind].value.toFixed(2)}\t${pair.file}\t${pair.question.title}`);
        if (kind === "stem") console.log(`\tquiz: ${pair.question.stem}\n\tpage: ${pair.stem.text}`);
        else console.log(`\tquiz: ${pair.question.options.map((option) => option.answer).join(" | ")}\n\tpage: ${pair.options.group} (stem similarity to it ${pair.options.stem?.toFixed(2)})`);
      }
    }
    return;
  }
  console.log("course\tbanks\tquestions\tpage-questions\tbanks-without-page-questions\tunread-page-interactions\tcoverage\tstem-repeats\toption-repeats");
  for (const [course, c] of [...courses].sort()) {
    console.log(`${course}\t${c.banks}\t${c.questions}\t${c.pageQuestions}\t${c.noPageQuestions}\t${c.unread}\t${c.coverage}\t${c.stem}\t${c.options}`);
  }
  for (const line of lines) console.log(line);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`quiz-measure: ${error.message}`);
    process.exitCode = 1;
  });
}
