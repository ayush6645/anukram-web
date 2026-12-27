import { ButtonLink } from "~/components/common/Button";
import { Loaded } from "~/components/common/Loaded";
import { Page } from "~/components/layout/Page";
import { BigSign } from "~/features/home/BigSign";
import { StudyDay } from "~/features/home/StudyDay";
import { Welcome } from "~/features/home/Welcome";
import { usePlans } from "~/hooks/usePlans";
import { useUser } from "~/hooks/useUser";
import { mainPlan, type StudyPlan } from "~/utils/studyPlan";

export default function Home() {
  return (
    <Page title="Home">
      <Loaded query={usePlans()}>{(plans) => <MyPlan plans={plans} />}</Loaded>
    </Page>
  );
}

function MyPlan({ plans }: Readonly<{ plans: StudyPlan[] }>) {
  const user = useUser();
  const plan = mainPlan(plans);
  if (!plan) return <Loaded query={user}>{({ name }) => <Welcome name={name} hasDraft={plans.length > 0} />}</Loaded>;
  if (plan.here) return <StudyDay plans={plans} plan={plan} lesson={plan.here} />;
  return (
    <BigSign title="You reached the last stop" text={`${plan.title}: all ${plan.lessons.length} lessons done.`}>
      <ButtonLink look="bright" to="/create">
        Plan what comes next
      </ButtonLink>
    </BigSign>
  );
}
