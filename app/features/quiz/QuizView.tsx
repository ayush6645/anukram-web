import { useState } from "react";
import type { Quiz } from "~/types/quiz";
import { momentPage } from "~/utils/addresses";
import { QuestionForm } from "./QuestionForm";
import { QuizResult } from "./QuizResult";

interface QuizViewProps {
  quiz: Quiz;
  title: string; // of the lesson
  lessonLink: string;
  videoId: string;
  onStartAgain: () => Promise<unknown>;
}

/** The questions one by one, from the first that has no answer, and then the result. */
export function QuizView({ quiz, title, lessonLink, videoId, onStartAgain }: Readonly<QuizViewProps>) {
  const [questions, setQuestions] = useState(quiz.questions);
  const [at, setAt] = useState(() => {
    const open = quiz.questions.findIndex(({ chosen }) => chosen === null);
    return open < 0 ? quiz.questions.length : open;
  });
  const linkTo = (second: number) => momentPage(lessonLink, second, videoId);

  if (at === questions.length)
    return (
      <QuizResult
        quizId={quiz.id}
        questions={questions}
        title={title}
        lessonLink={lessonLink}
        linkTo={linkTo}
        onStartAgain={onStartAgain}
      />
    );
  return (
    <QuestionForm
      key={at}
      title={title}
      lessonLink={lessonLink}
      questions={questions}
      at={at}
      linkTo={linkTo}
      onAnswer={(answered) => setQuestions(questions.with(at, answered))}
      onNext={() => setAt(at + 1)}
    />
  );
}
