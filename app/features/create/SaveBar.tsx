import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { Button, ButtonLink } from "~/components/common/Button";
import { PLANS, queryClient } from "~/hooks/queryClient";
import { keepPlan } from "~/hooks/usePlans";
import planService from "~/services/planService";
import { planPage } from "~/utils/addresses";
import { count } from "~/utils/words";
import { wish } from "~/utils/wish";
import "./SaveBar.css";
import type { Review } from "./useReview";

export function SaveBar({ review }: Readonly<{ review: Review }>) {
  const navigate = useNavigate();
  const save = useMutation({
    async mutationFn() {
      const plan = review.newPlan();
      const { plan_id } = await planService.save(plan);
      return planService.start(plan_id, plan.start_date);
    },
    onSuccess(plan) {
      wish.clear();
      queryClient.removeQueries({ queryKey: PLANS });
      keepPlan(plan);
      navigate(planPage(plan.plan_id));
    }
  });

  return (
    <div className="row save-bar">
      <Button disabled={!review.count} busy={save.isPending} busyWords="Saving" onClick={() => save.mutate()}>
        Save and start
      </Button>
      <ButtonLink look="plain" to="/create">
        Change my answers
      </ButtonLink>
      <span className="soft" role="status">
        {count(review.count, "lesson")}
      </span>
    </div>
  );
}
