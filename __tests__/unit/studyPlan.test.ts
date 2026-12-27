import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { calendarDays } from "~/features/calendar/calendarDays";
import { isoDay } from "~/utils/dates";
import { mainPlan, progressOf, studyPlan, whenOf } from "~/utils/studyPlan";
import { fakeStorage } from "./support/fakeStorage";
import { makePlan, near, TODAY } from "./support/makePlan";

beforeEach(() => {
  vi.useFakeTimers({ now: TODAY });
  vi.stubGlobal("localStorage", fakeStorage());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("the first lesson that is not done is the one to study", () => {
  const plan = studyPlan(makePlan(4, 2));
  expect(plan.lessons.map((lesson) => lesson.state)).toEqual(["done", "done", "here", "next"]);
  expect(plan.here?.title).toBe("Lesson 3");
  expect(progressOf(plan)).toBe("2 of 4 lessons");
});

test("a draft has no lesson to study yet", () => {
  expect(studyPlan(makePlan(2, 0, { status: "draft" })).here).toBeUndefined();
});

test("a lesson is missed when its day is over and it is not done", () => {
  const plan = makePlan(3, 1);
  plan.lessons[1].study_date = near(-1);
  expect(studyPlan(plan).lessons.map((lesson) => lesson.isMissed)).toEqual([false, true, false]);
});

test("each module has its own line, and the fifth has the colour of the first", () => {
  const { modules } = studyPlan(makePlan(15, 0));
  expect(modules.map(({ title, line }) => `${title}: ${line}`)).toEqual([
    "Module 1: 0",
    "Module 2: 1",
    "Module 3: 2",
    "Module 4: 3",
    "Module 5: 0"
  ]);
});

test("the day of a lesson in words", () => {
  const [yesterday, today] = makePlan(2, 1).lessons;
  expect([yesterday, today, { ...today, study_date: null }].map(whenOf)).toEqual(["26 Dec", "Today", "Day 2"]);
});

test("Home opens the plan that was used last, or else the newest that is not finished", () => {
  const plans = [
    makePlan(1, 1, { plan_id: "old", status: "finished" }),
    makePlan(1, 0, { plan_id: "new" }),
    makePlan(1, 0, { plan_id: "used" })
  ].map((plan) => studyPlan(plan));
  expect(mainPlan(plans)?.plan_id).toBe("new");
  localStorage.setItem("plan", "used");
  expect(mainPlan(plans)?.plan_id).toBe("used");
  expect(mainPlan(plans.slice(0, 1))?.plan_id).toBe("old");
});

test("the calendar has whole weeks, from Monday to Sunday", () => {
  const days = calendarDays(studyPlan(makePlan(3, 1))); // Saturday, Sunday and Monday
  expect(days).toHaveLength(14);
  expect(isoDay(days[0].day)).toBe("2026-12-21");
  expect(days.flatMap(({ lesson }, at) => (lesson ? [at] : []))).toEqual([5, 6, 7]);
});
