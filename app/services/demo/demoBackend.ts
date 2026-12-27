import type { NewNote } from "~/types/note";
import type { NewPlan } from "~/types/plan";
import type { Feedback, LessonTopic } from "~/types/video";
import { addNote, markLesson, planOf, savePlan, startPlan, suggestPlan } from "./demoPlans";
import { type DemoState, keepState, readState, stop } from "./demoState";
import { answerQuestion, ask, clearQuiz, findVideos, quizOf, scores, videoOf } from "./demoVideos";

type Work = (state: DemoState, values: string[], body: never) => unknown;

/** The same addresses as in the backend. The parts in brackets become the values. */
const ROUTES: [string, Work][] = [
  ["GET identity/me", () => ({ name: "Demo", email: "You are in the demo" })],
  ["POST identity/sign-out", () => null],

  ["POST ai/plans", (_state, _values, body: Parameters<typeof suggestPlan>[0]) => suggestPlan(body)],
  ["GET learning/plans", ({ plan }) => (plan ? [{ plan_id: plan.plan_id }] : [])],
  ["POST learning/plans", (state, _values, body: NewPlan) => savePlan(state, body)],
  ["GET learning/plans/([^/]+)", (state, [planId]) => planOf(state, planId)],
  [
    "PATCH learning/plans/([^/]+)",
    (state, [planId], { title }: { title: string }) => void (planOf(state, planId).title = title)
  ],
  [
    "DELETE learning/plans/([^/]+)",
    (state) => void Object.assign(state, { plan: null, notes: [], asked: [], chosen: {} })
  ],
  [
    "POST learning/plans/([^/]+)/start",
    (state, [planId], body: { start_date: string }) => startPlan(planOf(state, planId), body.start_date)
  ],
  [
    "PATCH learning/plans/([^/]+)/lessons/([^/]+)",
    (state, [planId, lessonId], { done }: { done: boolean }) => markLesson(state, planId, lessonId, done)
  ],

  ["GET learning/notes", ({ notes }) => notes.toReversed()],
  [
    "GET learning/notes\\?lesson_id=(.+)",
    ({ notes }, [lessonId]) => notes.filter((note) => note.lesson_id === lessonId).reverse()
  ],
  ["POST learning/notes", (state, _values, body: NewNote) => addNote(state, body)],
  [
    "PATCH learning/notes/([^/]+)",
    ({ notes }, [noteId], change: { body: string }) =>
      void Object.assign(notes.find((note) => note.note_id === noteId) ?? {}, change)
  ],
  [
    "DELETE learning/notes/([^/]+)",
    (state, [noteId]) => void (state.notes = state.notes.filter((note) => note.note_id !== noteId))
  ],

  ["POST ai/lessons/[^/]+/videos", (state, _values, body: LessonTopic) => findVideos(state, body)],
  [
    "PUT ai/lessons/[^/]+/videos/([^/]+)/feedback",
    (state, [videoId], body: Feedback) => void (state.feedback[videoId] = body)
  ],
  ["DELETE ai/lessons/[^/]+/videos/([^/]+)/feedback", (state, [videoId]) => void delete state.feedback[videoId]],
  ["POST ai/lessons/[^/]+/videos/([^/]+)/summary", (_state, [videoId]) => videoOf(videoId).summary],
  ["GET ai/lessons/([^/]+)/questions", ({ asked }, [lessonId]) => asked.filter((past) => past.lesson_id === lessonId)],
  [
    "POST ai/lessons/([^/]+)/videos/([^/]+)/questions",
    (state, [lessonId, videoId], { question }: { question: string }) => ask(state, lessonId, videoId, question)
  ],

  ["POST ai/lessons/[^/]+/videos/([^/]+)/quiz", (state, [videoId]) => quizOf(state, videoId)],
  ["GET ai/quizzes", scores],
  [
    "PUT ai/quizzes/questions/([^/]+)",
    (state, [questionId], { chosen }: { chosen: number }) => answerQuestion(state, questionId, chosen)
  ],
  ["DELETE ai/quizzes/([^/]+)/answers", (state, [videoId]) => clearQuiz(state, videoId)]
];

/** Answers in the browser. Nothing goes to our servers. */
export function answerInDemo(method: string, path: string, body?: object) {
  for (const [address, work] of ROUTES) {
    const found = `${method} ${path}`.match(`^${address}$`);
    if (!found) continue;
    const state = readState();
    const reply = work(state, found.slice(1), body as never);
    keepState(state);
    return reply;
  }
  return stop("This is not part of the demo.");
}
