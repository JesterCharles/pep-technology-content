#!/usr/bin/env node
// GIFT question tags for platform filtering (Moodle-style `[tag:name]` markers).
//
// Format: the line directly above each `::title::` is one comment line that holds
// only that question's tags, each in its own bracket, separated by single spaces:
//
//   // [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]
//   ::o1 - ...::Stem{ ... }
//
// Every question carries its course's tier (`foundational` for the Foundation
// courses, `standard-fast` for the five Standard/Fast courses and their checkpoint;
// see tierOf), exactly one of `graded` (assessment banks)
// or `practice` (topic artifact.gift quizzes), and the course, module and topic ids
// it belongs to (never a `*-project` milestone topic). The cumulative Standard/Fast
// checkpoint's questions also carry `final-checkpoint` right after `graded`, so the
// platform can tell them from the course finals that tag the same courses; no other
// bank may carry it. A topic quiz tags exactly its
// own course, module and topic. A graded question tags the topics it tests, and its
// course and module tags are exactly those topics' courses and modules. A tag is
// read as a module or topic only within the question's own course tags, because a
// few ids are both (java's exceptions-and-logging module is also a python topic).
// The importer reads the tags from comments and never shows them to learners.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Every course is tagged, so every bank must be. Set to false only to enforce just
// the courses whose banks already hold a [tag:].
export const REQUIRE_TAGS = true;

// The track tier every question carries first. The Standard/Fast courses (also the
// courses the cumulative checkpoint samples) are `standard-fast`; every other course
// is `foundational`.
export const FOUNDATIONAL = "foundational";
export const STANDARD_FAST = "standard-fast";
export const TIERS = [FOUNDATIONAL, STANDARD_FAST];
export const STANDARD_FAST_COURSES = ["spring-boot", "python", "html-css-js", "react", "containers-cicd"];
export const tierOf = (course) => (STANDARD_FAST_COURSES.includes(course) ? STANDARD_FAST : FOUNDATIONAL);
export const KINDS = ["graded", "practice"];
// Marks the checkpoint's questions apart from the course finals (see the header).
export const FINAL_CHECKPOINT = "final-checkpoint";
const FIXED = new Set([...TIERS, ...KINDS, FINAL_CHECKPOINT]);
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

// Catalog ids: courses, module id -> course, topic id -> { course, module }
// (without `*-project` milestone topics). Module and topic ids are each unique
// across courses.
export function catalogIndex(root = repoRoot) {
  const topics = new Map();
  const modules = new Map();
  const catalog = path.join(root, "authoring/catalog");
  const read = (file) => JSON.parse(readFileSync(file, "utf8"));
  const courses = readdirSync(catalog, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(catalog, entry.name, "course.json")))
    .map((entry) => entry.name)
    .sort();
  for (const course of courses) {
    for (const moduleId of read(path.join(catalog, course, "course.json")).moduleOrder ?? []) {
      modules.set(moduleId, course);
      for (const topicId of read(path.join(catalog, course, moduleId, "module.json")).topicOrder ?? []) {
        if (!topicId.endsWith("-project")) topics.set(topicId, { course, module: moduleId });
      }
    }
  }
  return { courses: new Set(courses), modules, topics };
}

// A question's tags split by role. Module and topic roles count only inside the
// question's own course tags. An id that is both a module and a topic of the course
// (java's classes-and-objects) is read as the module alone when another topic of
// that module is tagged.
export function tagRoles(tags, index) {
  const courses = tags.filter((tag) => index.courses.has(tag));
  const topics = tags.filter((tag) => {
    const owner = index.topics.get(tag);
    if (!courses.includes(owner?.course)) return false;
    const alsoModule = index.modules.get(tag) === owner.course;
    return !(alsoModule && tags.some((other) => other !== tag && index.topics.get(other)?.module === tag));
  });
  const modules = tags.filter((tag) => courses.includes(index.modules.get(tag)));
  return { courses, modules, topics };
}

const sameSet = (list, set) => list.length === set.size && list.every((item) => set.has(item));

// Problems with a bank's tags. options: kind ("practice" | "graded"), index
// (catalogIndex()), and for practice the bank's course, module and topic, for
// graded the course ids its topics may come from (allowedCourses) and whether it is
// the checkpoint bank (checkpoint).
export function tagProblems(text, { kind, index, course, module, topic, allowedCourses = [course], checkpoint = false }) {
  const problems = [];
  const other = KINDS.find((name) => name !== kind);
  const tier = tierOf(course);
  const otherTier = TIERS.find((name) => name !== tier);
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
    if (!tags.includes(tier)) fail(`is missing [tag:${tier}]`);
    if (tags.includes(otherTier)) fail(`must not carry [tag:${otherTier}] in a ${tier} course`);
    if (!tags.includes(kind)) fail(`is missing [tag:${kind}]`);
    if (tags.includes(other)) fail(`must not carry [tag:${other}] in a ${kind} bank`);
    if (checkpoint && !tags.includes(FINAL_CHECKPOINT)) fail(`is missing [tag:${FINAL_CHECKPOINT}]`);
    if (!checkpoint && tags.includes(FINAL_CHECKPOINT)) fail(`must not carry [tag:${FINAL_CHECKPOINT}] outside the final checkpoint`);
    const roles = tagRoles(tags, index);
    for (const tag of tags) {
      if (FIXED.has(tag) || roles.courses.includes(tag) || roles.modules.includes(tag) || roles.topics.includes(tag)) continue;
      if (!TAG_NAME.test(tag)) continue;
      const owner = index.topics.get(tag)?.course ?? index.modules.get(tag);
      fail(
        tag.endsWith("-project")
          ? `[tag:${tag}] is a project milestone, not a topic`
          : owner
            ? `[tag:${tag}] belongs to ${owner}, which is not one of its course tags`
            : `[tag:${tag}] is not ${TIERS.join(", ")}, graded, practice, ${FINAL_CHECKPOINT}, or a catalog course, module or topic id`,
      );
    }
    if (!roles.courses.length) fail("needs a course tag");
    if (!roles.topics.length) fail("needs at least one topic tag");
    for (const tag of roles.courses) {
      if (!allowedCourses.includes(tag)) fail(`[tag:${tag}] is outside ${allowedCourses.join(", ")}`);
    }
    if (kind === "practice") {
      if (roles.courses.join() !== course) fail(`course tag must be exactly [tag:${course}]`);
      if (roles.modules.join() !== module) fail(`module tag must be exactly [tag:${module}]`);
      if (roles.topics.join() !== topic) fail(`topic tag must be exactly [tag:${topic}]`);
      continue;
    }
    const owners = roles.topics.map((tag) => index.topics.get(tag));
    const courses = new Set(owners.map((owner) => owner.course));
    const modules = new Set(owners.map((owner) => owner.module));
    if (!sameSet(roles.courses, courses))
      fail(`course tags must be exactly the courses of its topic tags (${[...courses].join(", ")})`);
    if (!sameSet(roles.modules, modules))
      fail(`module tags must be exactly the modules of its topic tags (${[...modules].join(", ")})`);
  }
  const all = (text.match(TAG_TOKEN) ?? []).length;
  if (all !== counted && !problems.length) problems.push("a [tag:] appears outside a question's tag comment");
  return problems;
}

// The canonical tag line for the given topics (primary first): tier, kind,
// final-checkpoint for the checkpoint bank, their courses, their modules, then the
// topics. The tier is the bank's course's (tierOf), or the primary topic's course's
// when no course is given. An id that is both a module and a topic (java's
// classes-and-objects) is written once.
export function tagLine({ kind, topics, index, course, checkpoint = false }) {
  const owners = topics.map((topic) => index.topics.get(topic));
  if (owners.some((owner) => !owner)) throw new Error(`unknown topic in ${topics.join(", ")}`);
  const tags = [
    tierOf(course ?? owners[0].course),
    kind,
    ...(checkpoint ? [FINAL_CHECKPOINT] : []),
    ...owners.map((owner) => owner.course),
    ...owners.map((owner) => owner.module),
    ...topics,
  ];
  return `// ${[...new Set(tags)].map((tag) => `[tag:${tag}]`).join(" ")}`;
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

// The cumulative Standard/Fast final checkpoint is its own graded unit: it samples
// five courses, so it is tagged and enforced apart from containers-cicd, where it
// is stored.
export const CHECKPOINT_BANK = "containers-cicd/assessments/standard-fast-final-checkpoint/checkpoint-mcq.gift";
export const CHECKPOINT_COURSES = STANDARD_FAST_COURSES;
export const CHECKPOINT_UNIT = "standard-fast-final-checkpoint";

// Tracked GIFT banks of one course (topic quizzes and graded assessment banks,
// without the checkpoint), or of the checkpoint unit.
export function courseBanks(course, root = repoRoot) {
  if (course === CHECKPOINT_UNIT) return { practice: [], graded: [CHECKPOINT_BANK] };
  const files = execFileSync("git", ["ls-files", "--", `${course}/*.gift`], { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  return {
    practice: files.filter((file) => file.endsWith("/artifact.gift") && !file.includes("/assessments/")),
    graded: files.filter((file) => /^[^/]+\/assessments\/[^/]+\/[^/]+\.gift$/.test(file) && file !== CHECKPOINT_BANK),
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
// checkpoint, every course it samples.
export const allowedCoursesFor = (file) => (file === CHECKPOINT_BANK ? CHECKPOINT_COURSES : [file.split("/")[0]]);

export function bankProblems(file, text, index) {
  const course = file.split("/")[0];
  if (file.includes("/assessments/")) {
    return tagProblems(text, {
      kind: "graded",
      index,
      course,
      allowedCourses: allowedCoursesFor(file),
      checkpoint: file === CHECKPOINT_BANK,
    });
  }
  const [, module, topic] = file.split("/");
  return tagProblems(text, { kind: "practice", index, course, module, topic });
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const courses = args.filter((arg) => !arg.startsWith("--"));
  if (!courses.length || args.includes("--help")) {
    console.log(
      `Usage: node authoring/tools/gift/tags.mjs [--write] <course|${CHECKPOINT_UNIT}>...\n` +
        "  Checks every GIFT bank of each course against the tag format.\n" +
        "  --write  tags topic quizzes ([tag:<tier>] [tag:practice] [tag:<course>] [tag:<module>] [tag:<topic>], tier\n" +
        "           foundational or standard-fast by course) and\n" +
        `           adds [tag:${FINAL_CHECKPOINT}] after [tag:graded] in the checkpoint bank, and\n` +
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
        const bankCourse = file.split("/")[0];
        const checkpoint = file === CHECKPOINT_BANK;
        const next = writeTags(text, (title, existing) => {
          if (kind === "practice") return tagLine({ kind, topics: [file.split("/").at(-2)], index, course: bankCourse });
          const { topics } = tagRoles(existing, index);
          return topics.length
            ? tagLine({ kind, topics, index, course: bankCourse, checkpoint })
            : `// [tag:${tierOf(bankCourse)}] [tag:graded]${checkpoint ? ` [tag:${FINAL_CHECKPOINT}]` : ""}`;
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
