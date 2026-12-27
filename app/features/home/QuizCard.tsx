import { ButtonLink } from "~/components/common/Button";
import type { WaitingQuiz } from "~/utils/quizOverview";
import "./QuizCard.css";

export function QuizCard({ quiz }: Readonly<{ quiz: WaitingQuiz }>) {
  return (
    <section className="quiz-card">
      <h3>One quiz is waiting</h3>
      <p>
        {quiz.lesson.title}. {quiz.about}.
      </p>
      <ButtonLink to={quiz.link}>{quiz.button}</ButtonLink>
    </section>
  );
}
