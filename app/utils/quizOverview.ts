import type { QuizScore } from "~/types/quiz";
import { quizPage } from "./addresses";
import type { StudyLesson, StudyPlan } from "./studyPlan";

export interface TakenQuiz extends QuizScore {
  lesson: StudyLesson;
}

export interface WaitingQuiz {
  lesson: StudyLesson;
  link: string;
  about: string;
  button: string;
}

function startedQuiz({ lesson, youtube_id, answered, questions }: TakenQuiz): WaitingQuiz {
  return {
    lesson,
    link: quizPage(lesson.link, youtube_id),
    about: `${answered} of ${questions} questions answered`,
    button: answered ? "Go on" : "Take the quiz"
  };
}

function newQuiz(lesson: StudyLesson): WaitingQuiz {
  return {
    lesson,
    link: quizPage(lesson.link),
    about: "A short quiz on the video of this lesson",
    button: "Take the quiz"
  };
}

/** The quizzes that are done, and the one that waits: a started quiz, or else the newest done lesson without one. */
export function quizOverview(scores: QuizScore[], plans: StudyPlan[]) {
  const lessons = new Map(plans.flatMap((plan) => plan.lessons).map((lesson) => [lesson.lesson_id, lesson]));
  const quizzes = scores.flatMap((score): TakenQuiz[] => {
    const lesson = lessons.get(score.lesson_id);
    return lesson ? [{ ...score, lesson }] : []; // its plan was deleted
  });
  const started = quizzes.find((quiz) => quiz.answered < quiz.questions);
  const withQuiz = new Set(quizzes.map((quiz) => quiz.lesson_id));
  const [newest] = [...lessons.values()]
    .filter((lesson) => lesson.done_at && !withQuiz.has(lesson.lesson_id))
    .sort((a, b) => b.done_at!.localeCompare(a.done_at!));
  return {
    waiting: started ? startedQuiz(started) : newest && newQuiz(newest),
    past: quizzes.filter((quiz) => quiz.answered === quiz.questions)
  };
}
