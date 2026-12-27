import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "~/components/common/Button";
import type { QuizQuestion } from "~/types/quiz";
import { clock } from "~/utils/words";
import "./QuizResult.css";
import { useStartAgain } from "./useLessonQuiz";

interface QuizResultProps {
  quizId: string;
  questions: QuizQuestion[];
  title: string; // of the lesson
  lessonLink: string;
  linkTo: (second: number) => string;
  onStartAgain: () => Promise<unknown>;
}

const isRight = ({ chosen, right_choice }: QuizQuestion) => chosen === right_choice;

const whatHappened = (question: QuizQuestion) =>
  isRight(question)
    ? "Right."
    : `You chose "${question.choices[question.chosen!]}". The answer is "${question.choices[question.right_choice!]}".`;

export function QuizResult({ quizId, questions, title, lessonLink, linkTo, onStartAgain }: Readonly<QuizResultProps>) {
  const heading = useRef<HTMLHeadingElement>(null);
  const startAgain = useStartAgain();

  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="quiz-result">
      <section>
        <h1 ref={heading} tabIndex={-1}>
          {questions.filter(isRight).length} of {questions.length} right
        </h1>
        <p>{title}</p>
      </section>
      <ul className="list">
        {questions.map((question) => (
          <li key={question.id}>
            <h3>{question.question}</h3>
            <p>
              {whatHappened(question)} {question.why}{" "}
              <Link to={linkTo(question.at_second)}>Watch from {clock(question.at_second)}</Link>
            </p>
          </li>
        ))}
      </ul>
      <div className="row">
        <ButtonLink to={lessonLink}>Back to the lesson</ButtonLink>
        <Button
          look="plain"
          busy={startAgain.isPending}
          onClick={() => startAgain.mutate(quizId, { onSuccess: () => onStartAgain() })}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
