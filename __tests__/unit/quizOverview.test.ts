import { expect, test } from "vitest";
import type { QuizScore } from "~/types/quiz";
import { quizOverview } from "~/utils/quizOverview";
import { studyPlan } from "~/utils/studyPlan";
import { makePlan } from "./support/makePlan";

const PLANS = [studyPlan(makePlan(3, 2))];

const score = (lesson: number, answered: number): QuizScore => ({
  lesson_id: `lesson-${lesson}`,
  youtube_id: "video",
  created_at: "2026-12-27T10:00:00Z",
  questions: 3,
  answered,
  right: 1
});

test("the newest done lesson without a quiz waits", () => {
  const { waiting, past } = quizOverview([], PLANS);
  expect(waiting).toMatchObject({ link: "/plans/plan-1/lessons/lesson-2/quiz", button: "Take the quiz" });
  expect(past).toEqual([]);
});

test("a quiz that was started comes first", () => {
  const { waiting } = quizOverview([score(1, 2)], PLANS);
  expect(waiting).toMatchObject({ about: "2 of 3 questions answered", button: "Go on" });
  expect(waiting?.link).toBe("/plans/plan-1/lessons/lesson-1/quiz?video=video");
});

test("nothing waits when every done lesson has its quiz", () => {
  const { waiting, past } = quizOverview([score(2, 3), score(1, 3)], PLANS);
  expect(waiting).toBeUndefined();
  expect(past.map(({ lesson }) => lesson.title)).toEqual(["Lesson 2", "Lesson 1"]);
});

test("a quiz of a deleted plan is not shown", () => {
  expect(quizOverview([score(1, 3)], [])).toEqual({ waiting: undefined, past: [] });
});
