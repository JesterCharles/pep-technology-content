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
  CHECKPOINT_UNIT,
  FINAL_CHECKPOINT,
  courseBanks,
  courseEnforced,
  isQuestionTagLine,
  REQUIRE_TAGS,
  stripTagLines,
  tagLine,
  tagProblems,
  tagRoles,
  tagsOf,
  tierOf,
  writeTags,
} from "../tools/gift/tags.mjs";
import { parseGift } from "../tools/gift/validate.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const index = {
  courses: new Set(["sql-jdbc-foundations", "react", "containers-cicd", "java-foundations", "python"]),
  modules: new Map([
    ["jdbc-data-access", "sql-jdbc-foundations"],
    ["crud-aggregates-and-joins", "sql-jdbc-foundations"],
    ["components-and-state", "react"],
    ["containers-and-compose", "containers-cicd"],
    ["exceptions-and-logging", "java-foundations"],
    ["classes-and-objects", "java-foundations"],
    ["python-fundamentals", "python"],
  ]),
  topics: new Map([
    ["prepared-statements-and-sql-injection", { course: "sql-jdbc-foundations", module: "jdbc-data-access" }],
    ["joins", { course: "sql-jdbc-foundations", module: "crud-aggregates-and-joins" }],
    ["usestate", { course: "react", module: "components-and-state" }],
    ["containers-and-images", { course: "containers-cicd", module: "containers-and-compose" }],
    ["classes-and-objects", { course: "java-foundations", module: "classes-and-objects" }],
    ["string-immutability", { course: "java-foundations", module: "classes-and-objects" }],
    ["exceptions-and-logging", { course: "python", module: "python-fundamentals" }],
  ]),
};

const question = (title, tagComment) =>
  `${tagComment === null ? "" : `${tagComment}\n`}::${title}::Which value?{\n=a#Correct. Yes.\n~b#Not quite. No.\n}`;
const bank = (...questions) => `// Formative practice.\n$CATEGORY: c/m/t\n\n${questions.join("\n\n")}\n`;
const practice = {
  kind: "practice",
  index,
  course: "sql-jdbc-foundations",
  module: "jdbc-data-access",
  topic: "prepared-statements-and-sql-injection",
};
const goodPractice =
  "// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:jdbc-data-access] [tag:prepared-statements-and-sql-injection]";

test("a topic quiz tagged foundational, practice, its course, module and topic passes", () => {
  assert.deepEqual(tagProblems(bank(question("o1 a", goodPractice), question("o1 b", goodPractice)), practice), []);
});

test("the tier tag follows the course: foundational for Foundation courses, standard-fast for Standard/Fast", () => {
  assert.equal(tierOf("sql-jdbc-foundations"), "foundational");
  assert.equal(tierOf("java-foundations"), "foundational");
  for (const course of ["spring-boot", "python", "html-css-js", "react", "containers-cicd"]) assert.equal(tierOf(course), "standard-fast");
  const react = { kind: "practice", index, course: "react", module: "components-and-state", topic: "usestate" };
  const reactLine = tagLine({ kind: "practice", topics: ["usestate"], index });
  assert.equal(reactLine, "// [tag:standard-fast] [tag:practice] [tag:react] [tag:components-and-state] [tag:usestate]");
  assert.deepEqual(tagProblems(bank(question("o1 a", reactLine)), react), []);
  const wrongTier = reactLine.replace("standard-fast", "foundational");
  const problems = tagProblems(bank(question("o1 a", wrongTier)), react);
  assert.ok(problems.some((problem) => /missing \[tag:standard-fast\]/.test(problem)), `${problems}`);
  assert.ok(problems.some((problem) => /must not carry \[tag:foundational\] in a standard-fast course/.test(problem)), `${problems}`);
  const both = tagProblems(bank(question("o1 a", `${goodPractice} [tag:standard-fast]`)), practice);
  assert.ok(both.some((problem) => /must not carry \[tag:standard-fast\] in a foundational course/.test(problem)), `${both}`);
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
    ["// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:jdbc-data-access] [tag:joins]", /topic tag must be exactly \[tag:prepared-statements-and-sql-injection\]/],
    ["// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:prepared-statements-and-sql-injection]", /module tag must be exactly \[tag:jdbc-data-access\]/],
    ["// [tag:foundational] [tag:practice] [tag:sql-jdbc-foundations] [tag:crud-aggregates-and-joins] [tag:prepared-statements-and-sql-injection]", /module tag must be exactly \[tag:jdbc-data-access\]/],
    [`${goodPractice} [tag:usestate]`, /\[tag:usestate\] belongs to react, which is not one of its course tags/],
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

test("graded banks tag each question's topics, with exactly those topics' courses and modules", () => {
  const graded = { kind: "graded", index, course: "sql-jdbc-foundations" };
  const line = (topics) => tagLine({ kind: "graded", topics, index });
  const ok = line(["joins", "prepared-statements-and-sql-injection"]);
  assert.equal(
    ok,
    "// [tag:foundational] [tag:graded] [tag:sql-jdbc-foundations] [tag:crud-aggregates-and-joins] [tag:jdbc-data-access] [tag:joins] [tag:prepared-statements-and-sql-injection]",
  );
  assert.deepEqual(tagProblems(bank(question("q01", ok)), graded), []);
  const failsWith = (comment, pattern, options = graded) =>
    assert.ok(tagProblems(bank(question("q01", comment)), options).some((problem) => pattern.test(problem)), comment);
  failsWith("// [tag:foundational] [tag:graded] [tag:crud-aggregates-and-joins] [tag:joins]", /needs a course tag/);
  failsWith(ok.replace(" [tag:jdbc-data-access]", ""), /module tags must be exactly the modules of its topic tags/);
  failsWith(`${line(["joins"])} [tag:react]`, /\[tag:react\] is outside sql-jdbc-foundations/);
  failsWith(line(["usestate"]), /\[tag:react\] is outside sql-jdbc-foundations/);
  const checkpoint = { ...graded, course: "containers-cicd", allowedCourses: ["react", "containers-cicd"], checkpoint: true };
  const checkpointLine = tagLine({ kind: "graded", topics: ["usestate", "containers-and-images"], index, course: "containers-cicd", checkpoint: true });
  assert.deepEqual(tagProblems(bank(question("sfcp-q01", checkpointLine)), checkpoint), []);
});

test("the checkpoint's questions carry final-checkpoint right after graded, and no other bank may", () => {
  assert.equal(FINAL_CHECKPOINT, "final-checkpoint");
  const options = { kind: "graded", index, course: "containers-cicd", allowedCourses: ["react", "containers-cicd"], checkpoint: true };
  const marked = tagLine({ kind: "graded", topics: ["usestate"], index, course: "containers-cicd", checkpoint: true });
  assert.equal(marked, "// [tag:standard-fast] [tag:graded] [tag:final-checkpoint] [tag:react] [tag:components-and-state] [tag:usestate]");
  assert.deepEqual(tagProblems(bank(question("sfcp-q01", marked)), options), []);
  const unmarked = marked.replace(" [tag:final-checkpoint]", "");
  const missing = tagProblems(bank(question("sfcp-q01", unmarked)), options);
  assert.ok(missing.some((problem) => /missing \[tag:final-checkpoint\]/.test(problem)), `${missing}`);
  const reactFinal = { kind: "graded", index, course: "react" };
  const stray = tagProblems(bank(question("q01", marked)), reactFinal);
  assert.ok(stray.some((problem) => /must not carry \[tag:final-checkpoint\] outside the final checkpoint/.test(problem)), `${stray}`);
  const practiceStray = tagProblems(bank(question("o1 a", `${goodPractice} [tag:final-checkpoint]`)), practice);
  assert.ok(practiceStray.some((problem) => /outside the final checkpoint/.test(problem)), `${practiceStray}`);
});

test("an id that is both a module and a topic is read by the question's own course", () => {
  const java = line => tagProblems(bank(question("q01", line)), { kind: "graded", index, course: "java-foundations" });
  const classes = tagLine({ kind: "graded", topics: ["classes-and-objects"], index });
  assert.equal(classes, "// [tag:foundational] [tag:graded] [tag:java-foundations] [tag:classes-and-objects]", "written once");
  assert.deepEqual(java(classes), []);
  const python = tagLine({ kind: "practice", topics: ["exceptions-and-logging"], index });
  assert.equal(python, "// [tag:standard-fast] [tag:practice] [tag:python] [tag:python-fundamentals] [tag:exceptions-and-logging]");
  const options = { kind: "practice", index, course: "python", module: "python-fundamentals", topic: "exceptions-and-logging" };
  assert.deepEqual(tagProblems(bank(question("o1 a", python)), options), [], "not mistaken for the java module");
  const strings = tagLine({ kind: "practice", topics: ["string-immutability"], index });
  assert.equal(strings, "// [tag:foundational] [tag:practice] [tag:java-foundations] [tag:classes-and-objects] [tag:string-immutability]");
  const sibling = { kind: "practice", index, course: "java-foundations", module: "classes-and-objects", topic: "string-immutability" };
  assert.deepEqual(tagProblems(bank(question("o1 a", strings)), sibling), [], "read as the module beside a sibling topic");
  assert.deepEqual(tagRoles(tagsOf(strings), index).topics, ["string-immutability"]);
  const own = { kind: "practice", index, course: "java-foundations", module: "classes-and-objects", topic: "classes-and-objects" };
  const ownLine = tagLine({ kind: "practice", topics: ["classes-and-objects"], index });
  assert.deepEqual(tagProblems(bank(question("o1 a", ownLine)), own), [], "its own topic quiz still reads it as the topic");
  assert.deepEqual(java(tagLine({ kind: "graded", topics: ["string-immutability"], index })), []);
});

test("writeTags puts one canonical line directly above each question and is idempotent", () => {
  const line = tagLine({ kind: "practice", topics: ["prepared-statements-and-sql-injection"], index });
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
  const graded = tagLine({ kind: "graded", topics: ["joins"], index });
  assert.equal((await accept(writeTags(reviewed, () => graded))).tagLinesOnly, true);
  const swapped = reviewed.replace("=a#Correct. Yes.\n~b#Not quite. No.", "~b#Not quite. No.\n=a#Correct. Yes.");
  assert.notEqual(swapped, reviewed);
  assert.notEqual((await accept(swapped)).current, true, "graded banks get no answer-order exception");
});

test("every bank of a tagged course follows the tag format", async () => {
  const catalog = catalogIndex(repo);
  for (const course of [...catalog.courses, CHECKPOINT_UNIT]) {
    if (!courseEnforced(course, repo)) continue;
    const { practice: topicBanks, graded } = courseBanks(course, repo);
    for (const file of [...topicBanks, ...graded]) {
      const text = await readFile(path.join(repo, file), "ascii");
      assert.deepEqual(bankProblems(file, text, catalog), [], file);
    }
  }
  assert.equal(typeof REQUIRE_TAGS, "boolean");
});
