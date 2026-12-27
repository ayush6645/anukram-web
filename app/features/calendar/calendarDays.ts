import { addDays, dayOf, isoDay } from "~/utils/dates";
import type { StudyLesson, StudyPlan } from "~/utils/studyPlan";

export interface CalendarDay {
  day: Date;
  lesson?: StudyLesson;
}

/** Whole weeks, from the Monday of the first lesson to the Sunday of the last. */
export function calendarDays({ lessons }: StudyPlan): CalendarDay[] {
  const byDay = new Map(lessons.map((lesson) => [lesson.study_date, lesson]));
  const first = dayOf(lessons[0].study_date!);
  const last = dayOf(lessons.at(-1)!.study_date!);
  const monday = addDays(first, -((first.getDay() + 6) % 7));
  const sunday = addDays(last, (7 - last.getDay()) % 7);
  const days: CalendarDay[] = [];
  for (let day = monday; day <= sunday; day = addDays(day, 1)) days.push({ day, lesson: byDay.get(isoDay(day)) });
  return days;
}
