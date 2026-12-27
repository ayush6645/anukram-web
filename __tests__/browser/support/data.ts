/** What our services send for Asha, who learns SQL. */
export const ASHA = { user_id: "asha", name: "Asha", email: "asha@example.com" };

const TITLES = [
  "What a database is",
  "Selecting columns",
  "Filtering rows",
  "Joining two tables",
  "Left joins",
  "Subqueries"
];

/** 1 is tomorrow, -1 is yesterday. */
export function dayFromToday(days: number): string {
  const day = new Date();
  day.setDate(day.getDate() + days);
  return day.toLocaleDateString("en-CA");
}

const USUAL = { plan_id: "sql", title: "SQL for a data job", status: "active", done: 2, firstDay: -2 };

/** A plan with 6 lessons in 2 modules, one lesson each day. Usually 2 are done and the third is for today. */
export function makePlan(wish: Partial<typeof USUAL> = {}) {
  const { plan_id, title, status, done, firstDay } = { ...USUAL, ...wish };
  const lessons = TITLES.map((name, i) => ({
    lesson_id: `${plan_id}-${i + 1}`,
    title: name,
    goal: `After this you know: ${name}.`,
    minutes: 25,
    day_number: i + 1,
    module_position: i < 3 ? 1 : 2,
    module_title: i < 3 ? "Reading data" : "Combining tables",
    study_date: status === "draft" ? null : dayFromToday(firstDay + i),
    done_at: i < done ? `${dayFromToday(firstDay + i)}T10:00:00Z` : null
  }));
  const answers = { topic: title, level: "new", weeks: 1, minutes_per_day: 25, study_days: [1, 2, 3, 4, 5, 6, 7] };
  return { plan_id, title, status, ...answers, start_date: dayFromToday(firstDay), video_language: "en", lessons };
}

type Plan = ReturnType<typeof makePlan>;

/** Everything our services answer to someone who is signed in and has these plans. */
export function studying(...plans: Plan[]): Record<string, unknown> {
  return {
    "GET identity/me": ASHA,
    "GET learning/plans": plans.map(({ plan_id, title, status }) => ({ plan_id, title, status })),
    ...Object.fromEntries(plans.map((plan) => [`GET learning/plans/${plan.plan_id}`, plan])),
    "GET ai/quizzes": [],
    "GET learning/notes": []
  };
}

export const VIDEOS = [
  { youtube_id: "aaaaaaaaaaa", title: "Filtering rows, video 1", match: 92, liked: null, comment: null },
  { youtube_id: "bbbbbbbbbbb", title: "Filtering rows, video 2", match: 75, liked: null, comment: null }
];

export const SUMMARY = {
  paragraphs: ["WHERE keeps only the rows you ask for."],
  points: [{ point: "Text needs quotes.", at_second: 134 }]
};

/** The address of the lesson for today, and what our services answer when it opens. */
export const LESSON = "/plans/sql/lessons/sql-3";

export function watching(plan = makePlan()): Record<string, unknown> {
  return {
    ...studying(plan),
    "GET learning/notes?lesson_id=sql-3": [],
    "GET ai/lessons/sql-3/questions": [],
    "POST ai/lessons/sql-3/videos": VIDEOS,
    "POST ai/lessons/sql-3/videos/aaaaaaaaaaa/summary": SUMMARY,
    "POST ai/lessons/sql-3/videos/bbbbbbbbbbb/summary": SUMMARY
  };
}
