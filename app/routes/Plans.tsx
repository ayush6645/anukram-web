import { ButtonLink } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Loaded } from "~/components/common/Loaded";
import { Page } from "~/components/layout/Page";
import { PlanList } from "~/features/plans/PlanList";
import { usePlans } from "~/hooks/usePlans";

export default function Plans() {
  return (
    <Page title="Plans">
      <div className="head">
        <h1>Plans</h1>
        <ButtonLink to="/create">Make a new plan</ButtonLink>
      </div>
      <Loaded query={usePlans()}>{(plans) => (plans.length ? <PlanList plans={plans} /> : <NoPlans />)}</Loaded>
    </Page>
  );
}

function NoPlans() {
  return (
    <EmptyState title="You have no plans yet" text="Name a topic and you get one short lesson for each study day.">
      <ButtonLink to="/create">Make my first plan</ButtonLink>
      <ButtonLink look="plain" to="/sample">
        Look at a sample
      </ButtonLink>
    </EmptyState>
  );
}
