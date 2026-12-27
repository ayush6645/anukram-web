import { ButtonLink } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Loaded } from "~/components/common/Loaded";
import { Page } from "~/components/layout/Page";
import { NextQuiz } from "~/features/quiz/NextQuiz";
import { PastQuizzes } from "~/features/quiz/PastQuizzes";
import { usePlans } from "~/hooks/usePlans";
import { useQuizzes } from "~/hooks/useQuizzes";
import type { StudyPlan } from "~/utils/studyPlan";

export default function Quizzes() {
  return (
    <Page narrow title="Quizzes">
      <h1 className="page-title">Quizzes</h1>
      <Loaded query={usePlans()}>{(plans) => <MyQuizzes plans={plans} />}</Loaded>
    </Page>
  );
}

function MyQuizzes({ plans }: Readonly<{ plans: StudyPlan[] }>) {
  return (
    <Loaded query={useQuizzes(plans)}>
      {({ waiting, past }) =>
        waiting || past.length ? (
          <>
            {waiting && <NextQuiz quiz={waiting} />}
            {past.length > 0 && <PastQuizzes quizzes={past} />}
          </>
        ) : (
          <EmptyState title="No quizzes yet" text="Finish a lesson and its quiz appears here.">
            <ButtonLink to="/home">Go to Home</ButtonLink>
          </EmptyState>
        )
      }
    </Loaded>
  );
}
