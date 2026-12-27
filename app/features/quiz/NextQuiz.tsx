import { ButtonLink } from "~/components/common/Button";
import type { WaitingQuiz } from "~/utils/quizOverview";
import "./NextQuiz.css";

/** The quiz that waits. */
export function NextQuiz({ quiz }: Readonly<{ quiz: WaitingQuiz }>) {
  return (
    <section className="next-quiz">
      <div>
        <h2>{quiz.lesson.title}</h2>
        <p>{quiz.about}</p>
      </div>
      <ButtonLink look="bright" to={quiz.link}>
        {quiz.button}
      </ButtonLink>
    </section>
  );
}
