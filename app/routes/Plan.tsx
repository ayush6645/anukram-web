import { useParams } from "react-router";
import { Loaded } from "~/components/common/Loaded";
import { Page } from "~/components/layout/Page";
import { WholeRoute } from "~/components/plan/WholeRoute";
import { PlanHead } from "~/features/plans/PlanHead";
import { usePlan } from "~/hooks/usePlans";

export default function Plan() {
  const { planId } = useParams();
  const query = usePlan(planId!);
  return (
    <Page title={query.data?.title ?? "Plan"}>
      <Loaded query={query}>
        {(plan) => (
          <>
            <PlanHead plan={plan} />
            <WholeRoute modules={plan.modules} label="Your plan as a route map" />
          </>
        )}
      </Loaded>
    </Page>
  );
}
