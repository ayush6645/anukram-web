import type { Lesson } from "~/types/plan";
import { addDays, isoDay } from "~/utils/dates";
import { studyPlan } from "~/utils/studyPlan";

const DONE = 8;

const MODULES = {
  "Reading data": [
    "What a database is",
    "Selecting columns",
    "Filtering rows",
    "Sorting and limiting",
    "Text and dates",
    "Practice: student records",
    "Review and module quiz"
  ],
  "Combining tables": [
    "Primary and foreign keys",
    "Joining two tables",
    "Left joins and missing rows",
    "Joining three tables",
    "Practice: shop orders",
    "Subqueries",
    "Naming steps with WITH",
    "Review and module quiz"
  ],
  "Summaries and reports": [
    "Counting and adding up",
    "Grouping rows",
    "Filtering groups",
    "Dates by month",
    "Ranking rows",
    "Running totals",
    "Practice: sales report",
    "Review and module quiz"
  ],
  "Interview practice": [
    "Reading a question",
    "Common join questions",
    "Common grouping questions",
    "Timed practice, easy",
    "Timed practice, medium",
    "Explaining your answer",
    "Mock interview"
  ]
};

/** The plan on the public pages. It has the shape of a real plan, and its lessons lead to "Create a plan". */
export function samplePlan() {
  const start = addDays(new Date(), -DONE);
  const titles = Object.entries(MODULES).flatMap(([module, lessons], at) =>
    lessons.map((title) => ({ title, module_title: module, module_position: at + 1 }))
  );
  const lessons = titles.map((lesson, at): Lesson => {
    const day = isoDay(addDays(start, at));
    return {
      ...lesson,
      lesson_id: String(at + 1),
      goal: "",
      minutes: 25,
      day_number: at + 1,
      study_date: day,
      done_at: at < DONE ? day : null
    };
  });
  const plan = {
    plan_id: "sample",
    title: "Get job-ready with SQL",
    status: "active" as const,
    topic: "SQL",
    level: "new" as const,
    weeks: 5,
    minutes_per_day: 25,
    study_days: [1, 2, 3, 4, 5, 6, 7],
    start_date: isoDay(start),
    video_language: "en" as const,
    lessons
  };
  return studyPlan(plan, () => "/create");
}
