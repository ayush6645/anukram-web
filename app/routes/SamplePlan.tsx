import { ButtonLink } from "~/components/common/Button";
import { Notice } from "~/components/common/Notice";
import { Page } from "~/components/layout/Page";
import { WholeRoute } from "~/components/plan/WholeRoute";
import { samplePlan } from "~/features/landing/samplePlan";
import { progressOf } from "~/utils/studyPlan";

export default function SamplePlan() {
  const plan = samplePlan();
  return (
    <Page title="Sample plan">
      <Notice text="This is a sample plan. Make your own to open its lessons.">
        <ButtonLink to="/create">Make my own plan</ButtonLink>
      </Notice>
      <div className="head">
        <div>
          <h1>{plan.title}</h1>
          <p className="soft">{progressOf(plan)} done.</p>
        </div>
      </div>
      <WholeRoute modules={plan.modules} label="Sample plan as a route map" />
    </Page>
  );
}
