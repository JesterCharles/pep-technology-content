#!/usr/bin/env node
// GIFT question tags for platform filtering (Moodle-style `[tag:name]` markers).
//
// Format: the line directly above each `::title::` is one comment line that holds
// only that question's tags, each in its own bracket, separated by single spaces:
//
//   // [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]
//   ::o1 - ...::Stem{ ... }
//
// Every question carries `foundational`, exactly one of `graded` (the banks under
// <course>/assessments/) or `practice` (topic artifact.gift quizzes), at least one
// course id and at least one catalog topic id (never a `*-project` milestone topic).
// A topic quiz tags exactly its own course and topic. A graded bank tags the topics
// each question tests, and its course tags are exactly the courses of those topics.
// The importer reads the tags from comments and never shows them to learners.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// While false, only courses that already carry tags are enforced (a course whose
// banks hold any [tag:] must be fully tagged). Flip to true once every course is
// tagged; then every bank must be.
export const REQUIRE_TAGS = false;

export const FOUNDATIONAL = "foundational";
export const KINDS = ["graded", "practice"];
const FIXED = new Set([FOUNDATIONAL, ...KINDS]);
const TAG_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TAG_TOKEN = /\[tag:([^\]]*)\]/g;
const TAG_ONLY_LINE = /^[ \t]*\/\/[ \t]*(?:\[tag:[^\]]*\][ \t]*)+$/;
const TAG_LINE = /^\/\/ \[tag:[^\]]*\](?: \[tag:[^\]]*\])*$/;

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const lines = (text) => text.replaceAll("\r\n", "\n").split("\n");

// Each question's title line and the comment line directly above it (null when
// that line is not a // comment).
export function questionTagLines(text) {
  const all = lines(text);
  const out = [];
  for (const [index, line] of all.entries()) {
    if (!line.startsWith("::")) continue;
    const title = line.slice(2).split("::")[0];
    const above = index > 0 ? all[index - 1] : "";
    out.push({ title, line: index + 1, comment: above.trimStart().startsWith("//") ? above : null });
  }
  return out;
}

// A tag-only comment line directly above a question title: the one comment
// line inside the question area that GIFT import is meant to drop.
export const isQuestionTagLine = (line, next) => TAG_ONLY_LINE.test(line) && (next ?? "").startsWith("::");

export const tagsOf =(comment) => [...(comment ?? "").matchAll(TAG_TOKEN)].map((match) => match[1]);

export const hasTags = (text) => text.includes("[tag:");

// The bank with every tag-only comment line removed. A tag line is never imported
// as question content, so two banks that differ only in tag lines are the same quiz.
// Every other byte is kept exactly (no line-ending normalization), so T25 still
// sees any other drift.
export function stripTagLines(text) {
  return text
    .split("\n")
    .filter((line) => !TAG_ONLY_LINE.test(line))
    .join("\n");
}

// Catalog topic id -> course id, without `*-project` milestone topics.
export function catalogIndex(root = repoRoot) {
  const topics = new Map();
  const catalog = path.join(root, "authoring/catalog");
  const read = (file) => JSON.parse(readFileSync(file, "utf8"));
  const courses = readdirSync(catalog, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(catalog, entry.name, "course.json")))
    .map((entry) => entry.name)
    .sort();
  for (const course of courses) {
    for (const moduleId of read(path.join(catalog, course, "course.json")).moduleOrder ?? []) {
      for (const topicId of read(path.join(catalog, course, moduleId, "module.json")).topicOrder ?? []) {
        if (!topicId.endsWith("-project")) topics.set(topicId, course);
      }
    }
  }
  return { courses: new Set(courses), topics };
}

// Problems with a bank's tags. options: kind ("practice" | "graded"), index
// (catalogIndex()), and for practice the bank's course and topic, for graded the
// course ids its topics may come from (allowedCourses).
export function tagProblems(text, { kind, index, course, topic, allowedCourses = [course] }) {
  const problems = [];
  const other = KINDS.find((name) => name !== kind);
  let counted = 0;
  for (const question of questionTagLines(text)) {
    const at = `question ${JSON.stringify(question.title)}`;
    if (question.comment === null) {
      problems.push(`${at}: the line directly above it must be its // [tag:...] comment`);
      continue;
    }
    if (!TAG_LINE.test(question.comment)) {
      problems.push(`${at}: the tag comment must be "// " then [tag:...] brackets separated by single spaces, nothing else`);
      continue;
    }
    const tags = tagsOf(question.comment);
    counted += tags.length;
    const fail = (message) => problems.push(`${at}: ${message}`);
    for (const tag of tags) {
      if (!TAG_NAME.test(tag)) fail(`[tag:${tag}] must be one lowercase hyphenated name per bracket`);
    }
    if (new Set(tags).size !== tags.length) fail("repeats a tag");
    if (!tags.includes(FOUNDATIONAL)) fail(`is missing [tag:${FOUNDATIONAL}]`);
    if (!tags.includes(kind)) fail(`is missing [tag:${kind}]`);
    if (tags.includes(other)) fail(`must not carry [tag:${other}] in a ${kind} bank`);
    const courseTags = tags.filter((tag) => index.courses.has(tag));
    const topicTags = tags.filter((tag) => index.topics.has(tag));
    for (const tag of tags) {
      if (FIXED.has(tag) || index.courses.has(tag) || index.topics.has(tag) || !TAG_NAME.test(tag)) continue;
      fail(
        tag.endsWith("-project")
          ? `[tag:${tag}] is a project milestone, not a topic`
          : `[tag:${tag}] is not ${FOUNDATIONAL}, graded, practice, a course id or a catalog topic id`,
      );
    }
    if (!courseTags.length) fail("needs a course tag");
    if (!topicTags.length) fail("needs at least one topic tag");
    if (kind === "practice") {
      if (courseTags.join() !== course) fail(`course tag must be exactly [tag:${course}]`);
      if (topicTags.join() !== topic) fail(`topic tag must be exactly [tag:${topic}]`);
      continue;
    }
    const topicCourses = new Set(topicTags.map((tag) => index.topics.get(tag)));
    for (const tag of topicTags) {
      if (!allowedCourses.includes(index.topics.get(tag)))
        fail(`[tag:${tag}] belongs to ${index.topics.get(tag)}, outside ${allowedCourses.join(", ")}`);
    }
    const sameCourses =
      courseTags.length === topicCourses.size && courseTags.every((tag) => topicCourses.has(tag));
    if (!sameCourses) fail(`course tags must be exactly the courses of its topic tags (${[...topicCourses].join(", ")})`);
  }
  const all = (text.match(TAG_TOKEN) ?? []).length;
  if (all !== counted && !problems.length) problems.push("a [tag:] appears outside a question's tag comment");
  return problems;
}

// The canonical tag line: foundational, kind, course tags, then topic tags in the
// given order (primary topic first).
export function tagLine({ kind, courses, topics }) {
  return `// ${[FOUNDATIONAL, kind, ...courses, ...topics].map((tag) => `[tag:${tag}]`).join(" ")}`;
}

// Put `lineFor(title, existingTags)` directly above every question, replacing an
// existing tag-only comment line there.
export function writeTags(text, lineFor) {
  const out = [];
  for (const line of lines(text)) {
    if (line.startsWith("::")) {
      const title = line.slice(2).split("::")[0];
      const previous = out.at(-1);
      const existing = previous !== undefined && TAG_ONLY_LINE.test(previous) ? out.pop() : null;
      out.push(lineFor(title, tagsOf(existing)));
    }
    out.push(line);
  }
  return out.join("\n");
}

// Tracked GIFT banks of one course: topic quizzes and graded assessment banks.
export function courseBanks(course, root = repoRoot) {
  const files = execFileSync("git", ["ls-files", "--", `${course}/*.gift`], { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  return {
    practice: files.filter((file) => file.endsWith("/artifact.gift") && !file.includes("/assessments/")),
    graded: files.filter((file) => /^[^/]+\/assessments\/[^/]+\/[^/]+\.gift$/.test(file)),
  };
}

// Whether a course's tags are enforced: always once REQUIRE_TAGS is on, and
// before that as soon as any of its banks carries a tag.
export function courseEnforced(course, root = repoRoot) {
  if (REQUIRE_TAGS) return true;
  const { practice, graded } = courseBanks(course, root);
  return [...practice, ...graded].some((file) => hasTags(readFileSync(path.join(root, file), "ascii")));
}

// The courses a graded bank may draw topics from: its own course, or for the
// cumulative Standard/Fast checkpoint, every course it samples.
export const CHECKPOINT_BANK = "containers-cicd/assessments/standard-fast-final-checkpoint/checkpoint-mcq.gift";
export const CHECKPOINT_COURSES = ["spring-boot", "python", "html-css-js", "react", "containers-cicd"];
export const allowedCoursesFor = (file) => (file === CHECKPOINT_BANK ? CHECKPOINT_COURSES : [file.split("/")[0]]);

export function bankProblems(file, text, index) {
  const course = file.split("/")[0];
  if (file.includes("/assessments/")) {
    return tagProblems(text, { kind: "graded", index, course, allowedCourses: allowedCoursesFor(file) });
  }
  return tagProblems(text, { kind: "practice", index, course, topic: file.split("/").at(-2) });
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const courses = args.filter((arg) => !arg.startsWith("--"));
  if (!courses.length || args.includes("--help")) {
    console.log(
      "Usage: node authoring/tools/gift/tags.mjs [--write] <course>...\n" +
        "  Checks every GIFT bank of each course against the tag format.\n" +
        "  --write  tags topic quizzes ([tag:foundational] [tag:practice] [tag:<course>] [tag:<topic>]) and\n" +
        "           rewrites graded banks' existing tag lines into canonical order (their topic tags are kept;\n" +
        "           a graded question with no topic tag is reported, not invented).",
    );
    return;
  }
  const index = catalogIndex();
  let failures = 0;
  for (const course of courses) {
    const { practice, graded } = courseBanks(course);
    for (const file of [...practice, ...graded]) {
      const full = path.join(repoRoot, file);
      let text = await readFile(full, "ascii");
      if (write) {
        const kind = graded.includes(file) ? "graded" : "practice";
        const next = writeTags(text, (title, existing) => {
          if (kind === "practice") return tagLine({ kind, courses: [course], topics: [file.split("/").at(-2)] });
          const topics = existing.filter((tag) => index.topics.has(tag));
          const topicCourses = [...new Set(topics.map((tag) => index.topics.get(tag)))];
          return topics.length ? tagLine({ kind, courses: topicCourses, topics }) : `// [tag:${FOUNDATIONAL}] [tag:graded]`;
        });
        if (next !== text) await writeFile(full, next, "ascii");
        text = next;
      }
      const problems = bankProblems(file, text, index);
      failures += problems.length;
      for (const problem of problems) console.error(`${file}: ${problem}`);
    }
    console.log(`${course}: ${practice.length} topic quiz(zes), ${graded.length} graded bank(s) checked`);
  }
  if (failures) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((issue) => {
    console.error(`gift-tags: ${issue.message}`);
    process.exitCode = 1;
  });
}
