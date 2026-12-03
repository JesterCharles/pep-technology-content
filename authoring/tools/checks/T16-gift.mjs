import { readFile } from "node:fs/promises";
import path from "node:path";
import { error, findCourses, loadCourse, readJson } from "../lib/common.mjs";
import { validateGift } from "../gift/validate.mjs";
import { coverageProblems, pageQuestions, repeatFindings } from "../gift/quiz-measure.mjs";
import { catalogIndex, hasTags, REQUIRE_TAGS, tagProblems } from "../gift/tags.mjs";

export const id = "T16";
export const gate = 16;
export const description = "formative GIFT syntax, policy, objective coverage, question tags and page-repeat report";

// Objective coverage is enforced: every objective of the topic has a
// question, and every question title names one of the topic's objectives.
// Main had no coverage failure when the check landed (2026-12-01).
export const ENFORCE_COVERAGE = true;
// Page repeats are reported, not enforced: rewording a quiz question that
// repeats a page question needs critic review. Flip this to true once the
// listed repeats are reworded and reviewed; then each becomes a gate failure.
export const ENFORCE_REPEATS = false;
// Question tags (authoring/tools/gift/tags.mjs) are enforced for every topic quiz
// of a course once any of its quizzes carries a tag, and for every course once
// REQUIRE_TAGS is on. Graded banks are checked by authoring/tests/gift-tags.test.mjs.

export async function run(ctx) {
  const out = [];
  const reported = [];
  for (const courseDescriptor of await findCourses(ctx)) {
    const course = await loadCourse(courseDescriptor);
    const banks = [];
    for (const module of course.modules) {
      for (const topicId of module.manifest.topicOrder ?? []) {
        const topicFile = path.join(module.catalogRoot, topicId, "topic.json");
        const topic = await readJson(topicFile).catch(() => null);
        if (!topic || topic.artifacts?.gift?.status !== "present") {
          continue;
        }
        const gift = path.join(module.contentRoot, topicId, "artifact.gift");
        let questions;
        try {
          const bytes = await readFile(gift);
          questions = validateGift(bytes, `${course.manifest.id}/${module.id}/${topic.id}`);
          banks.push({ gift, topicId, text: bytes.toString("ascii") });
        } catch (issue) {
          out.push(error(id, ctx.display(gift), issue.message));
          continue;
        }
        for (const problem of coverageProblems(questions, topic)) {
          if (ENFORCE_COVERAGE) out.push(error(id, ctx.display(gift), problem));
          else reported.push(`${ctx.display(gift)}: ${problem}`);
        }
        let html = null;
        try {
          html = await readFile(path.join(module.contentRoot, topicId, "artifact.html"), "utf8");
        } catch {
          html = null;
        }
        if (html === null) continue;
        for (const finding of repeatFindings(questions, pageQuestions(html))) {
          if (ENFORCE_REPEATS) out.push(error(id, ctx.display(gift), finding.message));
          else reported.push(`${ctx.display(gift)}: ${finding.message}`);
        }
      }
    }
    if (REQUIRE_TAGS || banks.some((bank) => hasTags(bank.text))) {
      const index = catalogIndex(course.repoRoot);
      for (const bank of banks) {
        const options = { kind: "practice", index, course: course.manifest.id, topic: bank.topicId };
        for (const problem of tagProblems(bank.text, options)) out.push(error(id, ctx.display(bank.gift), problem));
      }
    }
  }
  for (const line of reported) console.log(`${id} report: ${line}`);
  if (reported.length) {
    console.log(`${id} report: ${reported.length} report-only quiz finding(s); see node authoring/tools/gift/quiz-measure.mjs --report`);
  }
  return out;
}
