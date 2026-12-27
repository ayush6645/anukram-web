import { afterEach, beforeEach, expect, test, vi } from "vitest";
import apiClient from "~/services/apiClient";
import { endDemo } from "~/services/demo/demoMode";
import { LESSON_DAY, PLAN, startDemo } from "~/services/demo/demoState";
import planService from "~/services/planService";
import quizService from "~/services/quizService";
import videoService, { topicOf } from "~/services/videoService";
import { wish } from "~/utils/wish";
import { fakeStorage } from "./support/fakeStorage";

beforeEach(() => {
  vi.stubGlobal("sessionStorage", fakeStorage());
  vi.stubGlobal("fetch", () => {
    throw new Error("The demo asked our servers.");
  });
  startDemo();
});
afterEach(() => vi.unstubAllGlobals());

const MONDAY = "2026-12-28";

async function openPlan(startDate = MONDAY) {
  const { answers, request_key } = wish.get()!;
  const modules = PLAN.modules.map(({ title, lessons }) => ({
    title,
    lessons: lessons.map((lesson) => ({ ...lesson, minutes: answers.minutes_per_day }))
  }));
  const { plan_id } = await planService.save({ ...answers, title: PLAN.title, modules, request_key });
  return planService.start(plan_id, startDate);
}

test.each([MONDAY, "2026-12-27"])(
  "a plan from %s begins on Monday with the lesson that has videos",
  async (startDate) => {
    const plan = await openPlan(startDate);
    expect(plan.lessons[LESSON_DAY - 1].study_date).toBe(MONDAY);
    expect(plan.lessons.map((lesson) => lesson.done_at !== null).indexOf(false)).toBe(LESSON_DAY - 1);
  }
);

test("the right answer of a quiz comes only after a choice", async () => {
  const plan = await openPlan();
  const lesson = plan.lessons[LESSON_DAY - 1];
  const [video] = await videoService.find(lesson.lesson_id, topicOf(plan, lesson));
  const quiz = await quizService.open(lesson.lesson_id, video.youtube_id);
  expect(quiz.questions[0]).toMatchObject({ chosen: null, right_choice: null, why: null });
  const answered = await quizService.answer(quiz.questions[0].id, 1);
  expect(answered.chosen).toBe(1);
  expect(answered.right_choice).not.toBeNull();
  expect((await quizService.scores())[0]).toMatchObject({ answered: 1 });
});

test("what the demo does not have, it says", async () => {
  await expect(apiClient.get("learning/something")).rejects.toThrow("Please sign up to explore more.");
});

test("after the demo nothing is left", () => {
  endDemo();
  expect(wish.get()).toBeNull();
  expect(sessionStorage.getItem("demo")).toBeNull();
});
