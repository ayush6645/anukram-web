import type { QuizQuestion, QuizScore } from "~/types/quiz";
import type { LessonTopic, Video } from "~/types/video";
import { LANGUAGES } from "~/utils/languages";
import { CHOICES, type DemoState, LESSON, stop, VIDEOS } from "./demoState";

export const videoOf = (videoId: string) =>
  VIDEOS.find((video) => video.youtube_id === videoId) ?? stop("This video is not in the demo.");

export function findVideos(state: DemoState, { goal, language }: LessonTopic): Video[] {
  if (goal !== LESSON.goal) stop(`In the demo, only the lesson "${LESSON.title}" has videos.`);
  if (language !== CHOICES.video_language) stop(`The demo has only ${LANGUAGES[CHOICES.video_language]} videos.`);
  return VIDEOS.map(({ youtube_id, title, match }) => ({
    youtube_id,
    title,
    match,
    ...(state.feedback[youtube_id] ?? { liked: null, comment: null })
  }));
}

export function ask(state: DemoState, lessonId: string, videoId: string, question: string) {
  const { answers } = videoOf(videoId);
  const ready = Object.keys(answers);
  const asked =
    ready.find((words) => words.toLowerCase() === question.toLowerCase()) ??
    stop(`In the demo you can ask: ${ready.map((words) => `"${words}"`).join(", ")}.`);
  state.asked.push({ lesson_id: lessonId, youtube_id: videoId, question, ...answers[asked] });
  return answers[asked];
}

/** The right choice and the reason come only after the visitor has chosen. */
function questionOf(state: DemoState, question: Omit<QuizQuestion, "chosen">): QuizQuestion {
  const chosen = state.chosen[question.id] ?? null;
  return chosen === null ? { ...question, chosen, right_choice: null, why: null } : { ...question, chosen };
}

export const quizOf = (state: DemoState, videoId: string) => ({
  id: videoId,
  questions: videoOf(videoId).quiz.map((question) => questionOf(state, question))
});

export function answerQuestion(state: DemoState, questionId: string, chosen: number) {
  state.chosen[questionId] ??= chosen;
  const question = VIDEOS.flatMap((video) => video.quiz).find(({ id }) => id === questionId);
  return question ? questionOf(state, question) : stop("This question is not in the demo.");
}

export function clearQuiz(state: DemoState, videoId: string) {
  for (const { id } of videoOf(videoId).quiz) delete state.chosen[id];
}

export function scores(state: DemoState): QuizScore[] {
  const lesson = state.plan?.lessons.find(({ goal }) => goal === LESSON.goal);
  if (!lesson) return [];
  return VIDEOS.map(({ youtube_id }) => {
    const { questions } = quizOf(state, youtube_id);
    return {
      lesson_id: lesson.lesson_id,
      youtube_id,
      created_at: new Date().toISOString(),
      questions: questions.length,
      answered: questions.filter(({ chosen }) => chosen !== null).length,
      right: questions.filter(({ chosen, right_choice }) => chosen !== null && chosen === right_choice).length
    };
  }).filter(({ answered }) => answered > 0);
}
