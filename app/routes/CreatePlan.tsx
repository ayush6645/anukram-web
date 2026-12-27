import { Page } from "~/components/layout/Page";
import { PlanForm } from "~/features/create/PlanForm";

export default function CreatePlan() {
  return (
    <Page narrow title="Create a plan">
      <h1 className="page-title">What do you want to learn?</h1>
      <PlanForm />
    </Page>
  );
}
