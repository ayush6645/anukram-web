import { useParams, useSearchParams } from "react-router";
import { Button, ButtonLink } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Page } from "~/components/layout/Page";
import { OpeningQuiz } from "~/features/quiz/OpeningQuiz";
import { QuizView } from "~/features/quiz/QuizView";
import { useLessonQuiz } from "~/features/quiz/useLessonQuiz";
import { lessonPage } from "~/utils/addresses";

export default function LessonQuiz() {
  const { planId, lessonId } = useParams();
  const [search] = useSearchParams();
  const { data, error, isFetching, dataUpdatedAt, refetch } = useLessonQuiz(planId!, lessonId!, search.get("video"));

  if (data)
    return (
      <Page narrow title={`Quiz: ${data.title}`}>
        <QuizView key={dataUpdatedAt} {...data} lessonLink={lessonPage(planId!, lessonId!)} onStartAgain={refetch} />
      </Page>
    );
  return (
    <Page narrow title="Quiz">
      {error && !isFetching ? (
        <EmptyState title="We could not open this quiz" text={error.message}>
          <Button onClick={() => refetch()}>Try again</Button>
          <ButtonLink look="plain" to="/quizzes">
            Back to quizzes
          </ButtonLink>
        </EmptyState>
      ) : (
        <OpeningQuiz />
      )}
    </Page>
  );
}
