import { ButtonLink } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Loaded } from "~/components/common/Loaded";
import { Page } from "~/components/layout/Page";
import { PlanCalendar } from "~/features/calendar/PlanCalendar";
import { usePlans } from "~/hooks/usePlans";
import { remembered } from "~/utils/storage";
import { mainPlan, type StudyPlan } from "~/utils/studyPlan";

export default function Calendar() {
  return (
    <Page title="Calendar">
      <Loaded query={usePlans()}>{(plans) => <MyCalendar plans={plans} />}</Loaded>
    </Page>
  );
}

function MyCalendar({ plans }: Readonly<{ plans: StudyPlan[] }>) {
  const started = plans.filter((plan) => plan.status !== "draft");
  const first = started.find((plan) => plan.plan_id === remembered.get("plan")) ?? mainPlan(started);
  if (first) return <PlanCalendar plans={started} first={first} />;
  return (
    <>
      <h1 className="page-title">Calendar</h1>
      <EmptyState title="No lessons to show" text="When you start a plan, each lesson gets a day here.">
        <ButtonLink to="/create">Make a plan</ButtonLink>
      </EmptyState>
    </>
  );
}
