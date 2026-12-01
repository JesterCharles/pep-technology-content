import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { ENFORCE_COVERAGE, ENFORCE_REPEATS } from "../tools/checks/T16-gift.mjs";
import {
  MIN_OPTION_SET_WORDS,
  OPTION_SIMILARITY,
  STEM_SIMILARITY,
  coverageProblems,
  normalize,
  pageQuestions,
  repeatFindings,
  similarity,
  titleObjective,
  unreadInteractions,
} from "../tools/gift/quiz-measure.mjs";
import { parseGift } from "../tools/gift/validate.mjs";

const repo = path.resolve(import.meta.dirname, "../..");
const fixture = "authoring/tests/fixtures/t16-quiz";
const topicDir = (topic) => path.join(repo, fixture, "demo-course/demo-module", topic);
const pep = (args) => spawnSync(process.execPath, [path.join(repo, "authoring/tools/pep"), ...args], { cwd: repo, encoding: "utf8" });
const question = (title, stem = "Which one?", options = ["a", "b"]) => ({
  title,
  stem,
  options: options.map((answer, index) => ({ answer, correct: index === 0 })),
});

test("titleObjective reads the oN and <topic-id> oN title prefixes only", () => {
  assert.equal(titleObjective("o1 hidden names", "ls"), "o1");
  assert.equal(titleObjective("o12 order of output", "ls"), "o12");
  assert.equal(titleObjective("big-o-basics o2 - doubling a loop", "big-o-basics"), "o2");
  assert.equal(titleObjective("other-topic o2 - doubling", "big-o-basics"), null, "another topic's id is not a prefix");
  assert.equal(titleObjective("o1/o2 both", "ls"), null);
  assert.equal(titleObjective("o0 zero", "ls"), null, "objective ids start at o1");
  assert.equal(titleObjective("hidden names o1", "ls"), null);
  assert.equal(titleObjective("o1", "ls"), "o1");
});

test("coverageProblems lists uncovered objectives, unknown ids and titles without an id", () => {
  const topic = { id: "ls", objectives: [{ id: "o1" }, { id: "o2" }, { id: "o3" }] };
  assert.deepEqual(coverageProblems([question("o1 a"), question("ls o2 b"), question("o3 c")], topic), []);
  const problems = coverageProblems([question("o1 a"), question("ls o4 b"), question("plain title")], topic);
  assert.deepEqual(problems, [
    'question 2 "ls o4 b" names o4, which is not an objective of ls (o1, o2, o3)',
    'question 3 "plain title" does not start with an objective id (oN or ls oN)',
    "objective o2 has no question",
    "objective o3 has no question",
  ]);
});

test("normalize folds case, whitespace and sentence punctuation but keeps code punctuation", () => {
  assert.equal(normalize("  Which   COMMAND lists files?  "), "which command lists files");
  assert.equal(normalize("“Quoted,” she said."), '"quoted" she said');
  assert.notEqual(normalize("cd ../notes"), normalize("cd ~/notes"));
  assert.notEqual(normalize("cd ../notes"), normalize("cd /notes"));
  assert.notEqual(normalize("O(1)"), normalize("O(n)"));
  assert.equal(similarity("Which command lists files?", "which command lists files"), 1);
  assert.equal(similarity("a b c d e", "a b c d x"), 0.8);
  assert.equal(similarity("a b", "c d"), 0);
});

test("pageQuestions reads both option families, skips confidence ratings and option feedback", () => {
  const html = readFileSync(path.join(topicDir("gap-topic"), "artifact.html"), "utf8");
  const list = pageQuestions(html);
  assert.deepEqual(
    list.map((item) => item.group),
    ["predict", "a2", "a2-retry"],
    "confidence ratings (marked, or Low/High options) and explore controls are not questions; a retry fieldset is",
  );
  assert.deepEqual(list[0].options, ["ls", "ls -a", "ls -l", "ls -R"]);
  assert.ok(
    list[0].stems.includes("You are in /home/ana/projects. Which command lists every file in the folder, including hidden ones?"),
    "the aria-describedby task lead is a stem",
  );
  assert.equal(list[1].options[0], "drwx------ 2 ana staff 64 notes, a directory only ana can open", "key letter and hidden feedback are dropped");
  assert.ok(list[1].stems.includes("Which line of a long listing describes a directory that only its owner can enter?"));
  assert.deepEqual(unreadInteractions(html), ["later"], "a question drawn only by script is reported as unread");
});

test("page text joins inline code to its neighbours and decodes hex entities", () => {
  const [item] = pageQuestions(
    '<div data-interaction="mcq"><fieldset><legend>What does <code>ResponseEntity</code>.notFound() return for the deque&#x27;s owner?</legend>' +
      '<label><input type="radio" name="q" value="a"><span><code>404</code> Not Found</span></label>' +
      '<label><input type="radio" name="q" value="b"><span>200 OK</span></label></fieldset></div>',
  );
  assert.ok(item.stems.includes("What does ResponseEntity.notFound() return for the deque's owner?"));
  assert.deepEqual(item.options, ["404 Not Found", "200 OK"]);
});

test("pageQuestions pairs a question with the code shown just before it", () => {
  const [item] = pageQuestions(
    '<section><pre><code>int x = 1;\nx++;</code></pre></section>' +
      '<div data-interaction="predict"><fieldset><legend>What is x now?</legend>' +
      '<label><input type="radio" name="p" value="a"><span>1</span></label><label><input type="radio" name="p" value="b"><span>2</span></label></fieldset></div>',
  );
  assert.ok(item.stems.includes("int x = 1; x++; What is x now?"), "the code in the reading column joins the question");
});

test("pageQuestions takes the Question part of data-static-alt as a stem", () => {
  const list = pageQuestions(readFileSync(path.join(topicDir("covered-topic"), "artifact.html"), "utf8"));
  assert.equal(list.length, 1);
  assert.ok(list[0].stems.includes("Sam wants to see file sizes and owners. Which command shows them?"));
});

test("repeatFindings flags a copied stem and a copied long option set, not shared vocabulary", () => {
  const page = [
    {
      group: "acid",
      stems: ["A transfer debits one account and the credit fails. Which property undoes the debit?"],
      options: ["Atomicity", "Consistency", "Isolation", "Durability"],
    },
    {
      group: "long",
      stems: ["Which listing line is a private folder?"],
      options: [
        "drwx------ 2 ana staff 64 notes",
        "-rwx------ 1 ana staff 64 notes",
        "drwxr-xr-x 2 ana staff 64 notes",
        "lrwx------ 1 ana staff 64 notes",
      ],
    },
  ];
  const vocabulary = question("o1 consistency", "A CHECK constraint stops a negative balance. Which property does this show?", [
    "Consistency",
    "Atomicity",
    "Isolation",
    "Durability",
  ]);
  assert.deepEqual(repeatFindings([vocabulary], page), [], "the four ACID names under a new stem are shared vocabulary");
  const sameStem = question("o1 atomicity", "A transfer debits one account and the credit fails. Which property undoes the debit?", [
    "Atomicity",
    "Durability",
    "Isolation",
    "Consistency",
  ]);
  assert.deepEqual(
    repeatFindings([sameStem], page).map((finding) => finding.kind),
    ["stem", "options"],
    "a short option set counts once the stem matches too",
  );
  const copiedOptions = question("o2 private", "Ana runs ls -l at home. Which entry can only she enter?", [
    "lrwx------ 1 ana staff 64 notes",
    "drwx------ 2 ana staff 64 notes",
    "drwxr-xr-x 2 ana staff 64 notes",
    "-rwx------ 1 ana staff 64 notes",
  ]);
  const found = repeatFindings([copiedOptions], page);
  assert.deepEqual(found.map((finding) => [finding.kind, finding.group]), [["options", "long"]], "option order does not matter");
  const reworded = question("o1 reworded", "Money leaves one account but never arrives in the other. Which property is broken?", ["Atomicity", "Durability"]);
  assert.deepEqual(repeatFindings([reworded], page), []);
});

test("the documented thresholds stay as tuned", () => {
  assert.equal(STEM_SIMILARITY, 0.8);
  assert.equal(OPTION_SIMILARITY, 0.8);
  assert.equal(MIN_OPTION_SET_WORDS, 12);
});

test("T16 enforces objective coverage and reports page repeats on the fixture", () => {
  assert.equal(ENFORCE_COVERAGE, true, "main had no coverage failure when the check landed");
  assert.equal(ENFORCE_REPEATS, false, "page repeats stay report-only until reworded questions pass critic review");
  const result = pep(["check", "--only", "T16", fixture]);
  assert.notEqual(result.status, 0);
  const gap = `${fixture}/demo-course/demo-module/gap-topic/artifact.gift`;
  const errors = result.stderr.split("\n").filter((line) => line.startsWith("T16 "));
  assert.deepEqual(errors, [
    `T16 ${gap}: objective o2 has no question`,
    `T16 ${gap}: objective o3 has no question`,
    `T16 ${gap}: question 2 "gap-topic o4 owner only" names o4, which is not an objective of gap-topic (o1, o2, o3)`,
    `T16 ${gap}: question 3 "hidden names" does not start with an objective id (oN or gap-topic oN)`,
  ]);
  assert.match(result.stdout, /T16 report: .*gap-topic\/artifact\.gift: question 1 "o1 hidden files" stem repeats page question predict/);
  assert.match(result.stdout, /T16 report: .*gap-topic\/artifact\.gift: question 2 "gap-topic o4 owner only" options repeat page question a2/);
  assert.doesNotMatch(result.stdout + result.stderr, /covered-topic/, "a covering bank with no repeats is silent");
});

test("T16 passes on the repository's topic banks", () => {
  const result = pep(["check", "--only", "T16"]);
  assert.equal(result.status, 0, result.stderr);
});

test("the fixture banks are valid GIFT", () => {
  for (const topic of ["gap-topic", "covered-topic"]) {
    assert.equal(parseGift(readFileSync(path.join(topicDir(topic), "artifact.gift"))).length, 3);
  }
});
