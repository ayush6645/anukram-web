import { useMutation } from "@tanstack/react-query";
import { Button, ButtonLink } from "~/components/common/Button";
import { Icon } from "~/components/common/Icon";
import { keepPlan } from "~/hooks/usePlans";
import planService from "~/services/planService";
import { dayOf, isoDay, showDay } from "~/utils/dates";
import { progressOf, type StudyPlan } from "~/utils/studyPlan";

function whereYouAre(plan: StudyPlan) {
  if (plan.status === "draft") return `${plan.lessons.length} lessons. Not started yet.`;
  if (!plan.here) return `${progressOf(plan)} done. You reached the last stop.`;
  const lastDay = dayOf(plan.lessons.at(-1)!.study_date!);
  return `${progressOf(plan)} done. You arrive on ${showDay(lastDay)}.`;
}

/** The name of the plan, how far you are, and the next thing to do. */
export function PlanHead({ plan }: Readonly<{ plan: StudyPlan }>) {
  return (
    <div className="head">
      <div>
        <h1>{plan.title}</h1>
        <p className="soft">{whereYouAre(plan)}</p>
      </div>
      <NextStep plan={plan} />
    </div>
  );
}

function NextStep({ plan }: Readonly<{ plan: StudyPlan }>) {
  const start = useMutation({ mutationFn: () => planService.start(plan.plan_id, isoDay()), onSuccess: keepPlan });
  if (plan.status === "draft")
    return (
      <Button busy={start.isPending} busyWords="Starting" onClick={() => start.mutate()}>
        Start today
      </Button>
    );
  if (!plan.here) return <ButtonLink to="/create">Plan what comes next</ButtonLink>;
  return (
    <ButtonLink to={plan.here.link}>
      <Icon name="play" />
      Continue day {plan.here.day_number}
    </ButtonLink>
  );
}
