import { Link } from "react-router";
import { quizPage } from "~/utils/addresses";
import { showDay } from "~/utils/dates";
import type { TakenQuiz } from "~/utils/quizOverview";
import "./PastQuizzes.css";

export function PastQuizzes({ quizzes }: Readonly<{ quizzes: TakenQuiz[] }>) {
  const right = quizzes.reduce((sum, quiz) => sum + quiz.right, 0);
  const questions = quizzes.reduce((sum, quiz) => sum + quiz.questions, 0);
  return (
    <section className="past-quizzes">
      <h2>Past quizzes</h2>
      <p className="soft">
        {quizzes.length} taken, {right} of {questions} answers right.
      </p>
      <ul className="list">
        {quizzes.map((quiz) => (
          <li key={quiz.lesson_id + quiz.youtube_id}>
            <Link to={quizPage(quiz.lesson.link, quiz.youtube_id)}>
              <b>{quiz.lesson.title}</b>
              <Dots right={quiz.right} questions={quiz.questions} />
              <span className="soft">{showDay(new Date(quiz.created_at), { day: "numeric", month: "short" })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One dot for each question, filled when the answer was right. */
function Dots({ right, questions }: Readonly<{ right: number; questions: number }>) {
  return (
    <span className="dots" role="img" aria-label={`${right} of ${questions} right`}>
      {Array.from({ length: questions }, (_, at) => (
        <i key={at} className={at < right ? "right" : ""} />
      ))}
    </span>
  );
}
