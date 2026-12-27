import { useParams } from "react-router";
import { ButtonLink } from "~/components/common/Button";
import { Loaded } from "~/components/common/Loaded";
import { Notice } from "~/components/common/Notice";
import { Page } from "~/components/layout/Page";
import { LessonView } from "~/features/lesson/LessonView";
import { usePlan } from "~/hooks/usePlans";
import { planPage } from "~/utils/addresses";

export default function Lesson() {
  const { planId, lessonId } = useParams();
  const query = usePlan(planId!);
  const lesson = query.data?.lessons.find(({ lesson_id }) => lesson_id === lessonId);
  if (query.data && lesson) return <LessonView key={lessonId} plan={query.data} lesson={lesson} />;
  return (
    <Page title="Lesson">
      <Loaded query={query}>
        {() => (
          <Notice bad text="This lesson does not exist.">
            <ButtonLink look="plain" to={planPage(planId!)}>
              See the plan
            </ButtonLink>
          </Notice>
        )}
      </Loaded>
    </Page>
  );
}
