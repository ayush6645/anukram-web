import type { Note } from "~/types/note";
import type { Plan, PlanAnswers, SuggestedPlan } from "~/types/plan";
import type { QuizQuestion } from "~/types/quiz";
import type { Answer, AskedQuestion, Feedback, Summary } from "~/types/video";
import { isoDay } from "~/utils/dates";
import { inThisTab } from "~/utils/storage";
import { wish } from "~/utils/wish";
import answers from "./answers.json";

interface SavedVideo {
  youtube_id: string;
  title: string;
  match: number;
  summary: Summary;
  answers: Record<string, Answer>;
  quiz: Omit<QuizQuestion, "chosen">[];
}

/** Real answers of our AI, saved by anukram-backend/try/record_demo.py. */
const saved = answers as {
  answers: Omit<PlanAnswers, "start_date">;
  plan: SuggestedPlan;
  lesson: string;
  videos: SavedVideo[];
};

export const CHOICES = saved.answers;
export const PLAN = saved.plan;
export const VIDEOS = saved.videos;

const lessons = PLAN.modules.flatMap((module) => module.lessons);

/** The only lesson with videos, and its day in the plan. */
export const LESSON_DAY = lessons.findIndex((lesson) => lesson.title === saved.lesson) + 1;
export const LESSON = lessons[LESSON_DAY - 1];

/** What the visitor did. It stays in this tab. */
export interface DemoState {
  plan: Plan | null;
  notes: Note[];
  asked: (AskedQuestion & { lesson_id: string })[];
  feedback: Record<string, Feedback>; // for each video
  chosen: Record<string, number>; // for each quiz question
}

const nothingYet = (): DemoState => ({ plan: null, notes: [], asked: [], feedback: {}, chosen: {} });

export const readState = (): DemoState => JSON.parse(inThisTab.get("demo") ?? "null") ?? nothingYet();

export const keepState = (state: DemoState) => inThisTab.set("demo", JSON.stringify(state));

/** Begins again, with every answer on "Create a plan" filled in. */
export function startDemo() {
  keepState(nothingYet());
  wish.set({ answers: { ...CHOICES, start_date: isoDay() }, request_key: crypto.randomUUID() });
}

export const stop = (words: string): never => {
  throw new Error(`${words} Please sign up to explore more.`);
};
