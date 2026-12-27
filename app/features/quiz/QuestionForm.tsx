import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "~/components/common/Button";
import type { QuizQuestion } from "~/types/quiz";
import { clock } from "~/utils/words";
import "./QuestionForm.css";
import { useAnswer } from "./useLessonQuiz";

interface QuestionFormProps {
  title: string; // of the lesson
  lessonLink: string;
  questions: QuizQuestion[];
  at: number; // the question that is open
  linkTo: (second: number) => string;
  onAnswer: (answered: QuizQuestion) => void;
  onNext: () => void;
}

export function QuestionForm(props: Readonly<QuestionFormProps>) {
  const { questions, at, linkTo, onAnswer, onNext } = props;
  const { id, question, choices, chosen, right_choice, why, at_second } = questions[at];
  const isAnswered = chosen !== null;
  const [picked, setPicked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const answer = useAnswer();

  // The next question takes the place of the last one, so the keyboard begins at it.
  useEffect(() => {
    if (at > 0) heading.current?.focus();
  }, [at]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (isAnswered) onNext();
    else if (picked !== null) answer.mutate({ questionId: id, chosen: picked }, { onSuccess: onAnswer });
  }

  const wordsFor = (choice: number) =>
    choice === right_choice ? "Right answer" : choice === chosen ? "Your answer" : null;
  const lookFor = (choice: number) => (choice === right_choice ? "right" : choice === chosen ? "wrong" : "");

  return (
    <div className="question-form">
      <p>
        <Link to={props.lessonLink}>{props.title}</Link>
      </p>
      <div className="track" aria-hidden="true">
        {questions.map((other, place) => (
          <i key={other.id} className={place <= at ? "on" : ""} />
        ))}
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={isAnswered}>
          <legend>
            <h1 ref={heading} tabIndex={-1}>
              {question}
            </h1>
          </legend>
          {choices.map((words, choice) => (
            <label key={words} className={isAnswered ? lookFor(choice) : ""}>
              <input
                type="radio"
                name="choice"
                checked={(chosen ?? picked) === choice}
                onChange={() => setPicked(choice)}
                required
              />
              <span>{words}</span>
              {isAnswered && wordsFor(choice) && <em>{wordsFor(choice)}</em>}
            </label>
          ))}
        </fieldset>
        <p className="why" role="status">
          {isAnswered ? (
            <>
              {why}
              <br />
              <Link to={linkTo(at_second)}>Watch from {clock(at_second)}</Link>
            </>
          ) : (
            `Question ${at + 1} of ${questions.length}`
          )}
        </p>
        <Button type="submit" busy={answer.isPending} busyWords="Checking">
          {!isAnswered ? "Check answer" : at + 1 < questions.length ? "Next question" : "See result"}
        </Button>
      </form>
    </div>
  );
}
