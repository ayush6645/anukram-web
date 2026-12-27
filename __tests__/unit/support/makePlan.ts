import type { Lesson, Plan } from "~/types/plan";
import { addDays, isoDay } from "~/utils/dates";

export const TODAY = new Date(2026, 11, 27); // a Sunday

/** A day near today, as the backend writes it. */
export const near = (days: number) => isoDay(addDays(TODAY, days));

/** A plan with a lesson for each day. The first ones are done, and one of them was for each day before today. */
export function makePlan(count: number, done: number, more: Partial<Plan> = {}): Plan {
  const lessons = Array.from({ length: count }, (_, at): Lesson => {
    const day = near(at - done);
    return {
      lesson_id: `lesson-${at + 1}`,
      title: `Lesson ${at + 1}`,
      goal: `Goal ${at + 1}`,
      minutes: 25,
      day_number: at + 1,
      module_position: Math.floor(at / 3) + 1,
      module_title: `Module ${Math.floor(at / 3) + 1}`,
      study_date: day,
      done_at: at < done ? `${day}T10:00:00Z` : null
    };
  });
  return {
    plan_id: "plan-1",
    title: "SQL",
    status: "active",
    topic: "SQL",
    level: "new",
    weeks: 1,
    minutes_per_day: 25,
    study_days: [1, 2, 3, 4, 5, 6, 7],
    start_date: near(-done),
    video_language: "en",
    lessons,
    ...more
  };
}
