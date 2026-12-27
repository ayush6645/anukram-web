import type { Language } from "~/utils/languages";

export type Level = "new" | "some" | "confident";

/** What the student chose on "Create a plan". */
export interface PlanAnswers {
  topic: string;
  level: Level;
  weeks: number;
  minutes_per_day: number;
  study_days: number[]; // 1 is Monday
  start_date: string;
  video_language: Language;
}

/** What the AI suggests. It becomes a plan when the student saves it. */
export interface SuggestedPlan {
  title: string;
  modules: { title: string; lessons: SuggestedLesson[] }[];
}

export interface SuggestedLesson {
  title: string;
  goal: string;
}

export interface NewPlan extends PlanAnswers {
  title: string;
  modules: { title: string; lessons: (SuggestedLesson & { minutes: number })[] }[];
  request_key: string; // the same request, sent twice, makes one plan
}

export interface Lesson extends SuggestedLesson {
  lesson_id: string;
  minutes: number;
  day_number: number;
  module_position: number;
  module_title: string;
  study_date: string | null; // null until the plan starts
  done_at: string | null;
}

export interface Plan extends PlanAnswers {
  plan_id: string;
  title: string;
  status: "draft" | "active" | "finished";
  lessons: Lesson[];
}
