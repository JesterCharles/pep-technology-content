import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { acceptAnswerOrderPermutations } from "../tools/gift/answer-order.mjs";
import {
  bankProblems,
  catalogIndex,
  courseBanks,
  courseEnforced,
  isQuestionTagLine,
  REQUIRE_TAGS,
  stripTagLines,
  tagLine,
  tagProblems,
  writeTags,
} from "../tools/gift/tags.mjs";
import { parseGift } from "../tools/gift/validate.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const index = {
  courses: new Set(["sql-jdbc-foundations", "react", "containers-cicd"]),
  topics: new Map([
    ["prepared-statements-and-sql-injection", "sql-jdbc-foundations"],
    ["joins", "sql-jdbc-foundations"],
    ["usestate", "react"],
    ["containers-and-images", "containers-cicd"],
  ]),
};

const question = (title, tagComment) =>
  `${tagComment === null ? "" : `${tagComment}\n`}::${title}::Which value?{\n=a#Correct. Yes.\n~b#Not quite. No.\n}`;
const bank = (...questions) => `// Formative practice.\n$CATEGORY: c/m/t\n\n${questions.join("\n\n")}\n`;
const practice = { kind: "practice", index, course: "sql-jdbc-foundations", topic: "prepared-statements-and-sql-injection" };
const goodPractice =
  "// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]";

test("a topic quiz tagged foundational, practice, its course and its topic passes", () => {
  assert.deepEqual(tagProblems(bank(question("o1 a", goodPractice), question("o1 b", goodPractice)), practice), []);
});

test("tag format failures name the question and the rule", () => {
  const cases = [
    [null, /line directly above it must be its \/\/ \[tag:\.\.\.\] comment/],
    ["// first draft", /must be "\/\/ " then \[tag:\.\.\.\] brackets/],
    ["// [tag:foundational, practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /one lowercase hyphenated name per bracket/],
    ["//[tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /must be "\/\/ "/],
    ["// [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /missing \[tag:foundational\]/],
    ["// [tag:foundational] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /missing \[tag:practice\]/],
    ["// [tag:foundational] [tag:practice] [tag:graded] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /must not carry \[tag:graded\]/],
    ["// [tag:foundational] [tag:practice] [tag:prepared-statements-and-sql-injection]", /needs a course tag/],
    ["// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations]", /needs at least one topic tag/],
    ["// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:joins]", /topic tag must be exactly \[tag:prepared-statements-and-sql-injection\]/],
    [`${goodPractice} [tag:jdbc-data-access-project]`, /project milestone, not a topic/],
    [`${goodPractice} [tag:sql]`, /\[tag:sql\] is not foundational/],
    [`${goodPractice} [tag:foundational]`, /repeats a tag/],
  ];
  for (const [comment, pattern] of cases) {
    const problems = tagProblems(bank(question("o1 a", comment)), practice);
    assert.ok(problems.some((problem) => pattern.test(problem) && problem.includes('"o1 a"')), `${comment}: ${problems}`);
  }
});

test("a blank line between the tag comment and the question does not count as directly above", () => {
  const text = bank(`${goodPractice}\n\n::o1 a::Which value?{\n=a#Correct. Yes.\n~b#Not quite. No.\n}`);
  assert.ok(tagProblems(text, practice).some((problem) => /directly above/.test(problem)));
});

test("only a tag-only line directly above a title counts as a question tag line", () => {
  assert.equal(isQuestionTagLine(goodPractice, "::o1 a::Stem{"), true);
  assert.equal(isQuestionTagLine(goodPractice, ""), false);
  assert.equal(isQuestionTagLine("// reviewer note", "::o1 a::Stem{"), false);
  assert.equal(isQuestionTagLine(`${goodPractice} note`, "::o1 a::Stem{"), false);
});

test("a [tag:] outside a question's tag comment fails", () => {
  const text = `// [tag:foundational]\n${bank(question("o1 a", goodPractice)).replace("// Formative practice.\n", "")}`;
  assert.ok(tagProblems(text, practice).some((problem) => /outside a question's tag comment/.test(problem)));
});

test("graded banks tag each question's topics, and course tags are exactly those topics' courses", () => {
  const graded = { kind: "graded", index, course: "sql-jdbc-foundations" };
  const ok = "// [tag:foundational] [tag:graded] [tag:sql-jdbc-foundations] [tag:joins] [tag:prepared-statements-and-sql-injection]";
  assert.deepEqual(tagProblems(bank(question("q01", ok)), graded), []);
  const missingCourse = "// [tag:foundational] [tag:graded] [tag:joins]";
  assert.ok(tagProblems(bank(question("q01", missingCourse)), graded).some((problem) => /needs a course tag/.test(problem)));
  const extraCourse = "// [tag:foundational] [tag:graded] [tag:sql-jdbc-foundations] [tag:react] [tag:joins]";
  assert.ok(tagProblems(bank(question("q01", extraCourse)), graded).some((problem) => /exactly the courses/.test(problem)));
  const foreign = "// [tag:foundational] [tag:graded] [tag:react] [tag:usestate]";
  assert.ok(tagProblems(bank(question("q01", foreign)), graded).some((problem) => /belongs to react, outside sql-jdbc-foundations/.test(problem)));
  const checkpoint = { ...graded, course: "containers-cicd", allowedCourses: ["react", "containers-cicd"] };
  const cross = "// [tag:foundational] [tag:graded] [tag:react] [tag:containers-cicd] [tag:usestate] [tag:containers-and-images]";
  assert.deepEqual(tagProblems(bank(question("sfcp-q01", cross)), checkpoint), []);
});

test("writeTags puts one canonical line directly above each question and is idempotent", () => {
  const line = tagLine({ kind: "practice", courses: ["sql-jdbc-foundations"], topics: ["prepared-statements-and-sql-injection"] });
  assert.equal(line, goodPractice);
  const untagged = bank(question("o1 a", null), question("o2 b", null));
  const once = writeTags(untagged, () => line);
  assert.deepEqual(tagProblems(once, practice), []);
  assert.equal(writeTags(once, () => line), once);
  assert.equal(stripTagLines(once), untagged);
  assert.deepEqual(parseGift(Buffer.from(once)), parseGift(Buffer.from(untagged)), "tag lines never reach the imported question");
});

test("T25 keeps a reviewed topic quiz current when only tag lines changed, and nothing else", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "pep-gift-tags-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: dir });
  git("init", "-q");
  const file = "c/m/t/artifact.gift";
  const reviewed = bank(question("o1 a", null), question("o2 b", null));
  await mkdir(path.join(dir, "c/m/t"), { recursive: true });
  await writeFile(path.join(dir, file), reviewed, "ascii");
  git("add", ".");
  git("commit", "-q", "-m", "reviewed");
  const sha256 = createHash("sha256").update(reviewed).digest("hex");
  const binding = { artifactPath: file, sha256, current: false, historical: false };
  const accept = async (text) => {
    await writeFile(path.join(dir, file), text, "ascii");
    return (await acceptAnswerOrderPermutations(dir, [binding]))[0];
  };
  const tagged = writeTags(reviewed, () => goodPractice);
  assert.equal((await accept(tagged)).current, true);
  assert.equal((await accept(tagged)).tagLinesOnly, true);
  assert.notEqual((await accept(tagged.replace("Which value?", "Which values?"))).current, true, "a stem edit stays stale");
  assert.notEqual((await accept(tagged.replace(goodPractice, "// reviewer note"))).current, true, "a non-tag comment stays stale");
  assert.equal(await readFile(path.join(dir, file), "ascii"), tagged.replace(goodPractice, "// reviewer note"));
});

test("T25 keeps a reviewed graded bank current for tag-only changes but never for an answer-order permutation", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "pep-gift-tags-final-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: dir });
  git("init", "-q");
  const file = "c/assessments/final/final-mcq.gift";
  const reviewed = bank(question("q01", null), question("q02", null));
  await mkdir(path.join(dir, "c/assessments/final"), { recursive: true });
  await writeFile(path.join(dir, file), reviewed, "ascii");
  git("add", ".");
  git("commit", "-q", "-m", "reviewed");
  const sha256 = createHash("sha256").update(reviewed).digest("hex");
  const binding = { artifactPath: file, sha256, current: false, historical: false };
  const accept = async (text) => {
    await writeFile(path.join(dir, file), text, "ascii");
    return (await acceptAnswerOrderPermutations(dir, [binding]))[0];
  };
  const graded = "// [tag:foundational] [tag:graded] [tag:sql-jdbc-foundations] [tag:joins]";
  assert.equal((await accept(writeTags(reviewed, () => graded))).tagLinesOnly, true);
  const swapped = reviewed.replace("=a#Correct. Yes.\n~b#Not quite. No.", "~b#Not quite. No.\n=a#Correct. Yes.");
  assert.notEqual(swapped, reviewed);
  assert.notEqual((await accept(swapped)).current, true, "graded banks get no answer-order exception");
});

test("every bank of a tagged course follows the tag format", async () => {
  const catalog = catalogIndex(repo);
  for (const course of catalog.courses) {
    if (!courseEnforced(course, repo)) continue;
    const { practice: topicBanks, graded } = courseBanks(course, repo);
    for (const file of [...topicBanks, ...graded]) {
      const text = await readFile(path.join(repo, file), "ascii");
      assert.deepEqual(bankProblems(file, text, catalog), [], file);
    }
  }
  assert.equal(typeof REQUIRE_TAGS, "boolean");
});
