import type { NewNote, Note } from "~/types/note";
import type { Lesson, NewPlan, Plan } from "~/types/plan";
import { addDays, dayOf, isoDay } from "~/utils/dates";
import { CHOICES, type DemoState, LESSON, PLAN, stop } from "./demoState";

export const planOf = (state: DemoState, planId: string) =>
  state.plan?.plan_id === planId ? state.plan : stop("This plan is not in the demo.");

const lessonOf = (state: DemoState, lessonId: string) =>
  state.plan?.lessons.find((lesson) => lesson.lesson_id === lessonId) ?? stop("This lesson is not in the demo.");

export function suggestPlan(wish: { topic: string; level: string; lessons: number; minutes: number }) {
  const isReady =
    wish.topic.toLowerCase() === CHOICES.topic.toLowerCase() &&
    wish.level === CHOICES.level &&
    wish.lessons === CHOICES.weeks * CHOICES.study_days.length &&
    wish.minutes === CHOICES.minutes_per_day;
  return isReady
    ? PLAN
    : stop(`The demo has one plan ready: "${CHOICES.topic}", with the choices that were filled in.`);
}

export function savePlan(state: DemoState, { modules, request_key, ...plan }: NewPlan) {
  const lessons = modules.flatMap((module, at) =>
    module.lessons.map((lesson) => ({ ...lesson, module_title: module.title, module_position: at + 1 }))
  );
  state.plan = {
    ...plan,
    plan_id: request_key,
    status: "draft",
    lessons: lessons.map((lesson, at) => ({
      ...lesson,
      lesson_id: crypto.randomUUID(),
      day_number: at + 1,
      study_date: null,
      done_at: null
    }))
  };
  return { plan_id: state.plan.plan_id };
}

/** One lesson for each study day. The lesson with videos comes on the first day, and the lessons before it are done. */
export function startPlan(plan: Plan, startDate: string) {
  const nextStudyDay = (day: Date, step: number) => {
    do day = addDays(day, step);
    while (!plan.study_days.includes(day.getDay() || 7));
    return day;
  };
  const doneCount = Math.max(
    0,
    plan.lessons.findIndex((lesson) => lesson.goal === LESSON.goal)
  );
  let day = nextStudyDay(addDays(dayOf(startDate), -1), 1);
  for (let back = 0; back < doneCount; back++) day = nextStudyDay(day, -1);
  plan.lessons.forEach((lesson, at) => {
    lesson.study_date = isoDay(day);
    lesson.done_at = at < doneCount ? day.toISOString() : null;
    day = nextStudyDay(day, 1);
  });
  plan.status = "active";
  return plan;
}

export function markLesson(state: DemoState, planId: string, lessonId: string, done: boolean) {
  const plan = planOf(state, planId);
  lessonOf(state, lessonId).done_at = done ? new Date().toISOString() : null;
  plan.status = plan.lessons.every((lesson: Lesson) => lesson.done_at) ? "finished" : "active";
  return plan;
}

export function addNote(state: DemoState, note: NewNote) {
  const { title, module_position } = lessonOf(state, note.lesson_id);
  const more = { note_id: crypto.randomUUID(), plan_id: state.plan!.plan_id, lesson_title: title, module_position };
  state.notes.push({ ...note, ...more } satisfies Note);
}
