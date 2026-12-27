import type { Lesson, Plan } from "~/types/plan";
import { lessonPage } from "./addresses";
import { dayOf, isoDay, showDay } from "./dates";
import { remembered } from "./storage";
import { count } from "./words";

export interface StudyLesson extends Lesson {
  link: string;
  line: number; // the colour of its module
  state: "done" | "here" | "next"; // "here" is the first lesson that is not done
  isMissed: boolean;
}

export interface Module {
  title: string;
  line: number;
  lessons: StudyLesson[];
}

/** A plan with everything that the pages show. */
export interface StudyPlan extends Plan {
  lessons: StudyLesson[];
  modules: Module[];
  here?: StudyLesson;
  doneCount: number;
}

/** There are 4 line colours. */
export const lineOf = (modulePosition: number) => (modulePosition - 1) % 4;

export function studyPlan(plan: Plan, linkOf = lessonPage): StudyPlan {
  const today = isoDay();
  const here = plan.status === "draft" ? undefined : plan.lessons.find((lesson) => !lesson.done_at);
  const lessons = plan.lessons.map((lesson): StudyLesson => ({
    ...lesson,
    link: linkOf(plan.plan_id, lesson.lesson_id),
    line: lineOf(lesson.module_position),
    state: lesson.done_at ? "done" : lesson === here ? "here" : "next",
    isMissed: !lesson.done_at && lesson.study_date !== null && lesson.study_date < today
  }));
  const modules = [...Map.groupBy(lessons, (lesson) => lesson.module_position).values()].map((group) => ({
    title: group[0].module_title,
    line: group[0].line,
    lessons: group
  }));
  return {
    ...plan,
    lessons,
    modules,
    here: lessons.find((lesson) => lesson.state === "here"),
    doneCount: lessons.filter((lesson) => lesson.done_at).length
  };
}

/** The plan that Home and Calendar open: the last one used, or else the newest that is not finished. */
export function mainPlan(plans: StudyPlan[]) {
  const open = plans.filter((plan) => plan.status === "active");
  return (
    open.find((plan) => plan.plan_id === remembered.get("plan")) ??
    open[0] ??
    plans.find((plan) => plan.status === "finished")
  );
}

/** "8 of 30 lessons" */
export const progressOf = (plan: StudyPlan) => `${plan.doneCount} of ${count(plan.lessons.length, "lesson")}`;

/** "Today", "27 Dec", or "Day 3" when the plan has not started. */
export function whenOf({ study_date, day_number }: Lesson) {
  if (!study_date) return `Day ${day_number}`;
  if (study_date === isoDay()) return "Today";
  return showDay(dayOf(study_date), { day: "numeric", month: "short" });
}
