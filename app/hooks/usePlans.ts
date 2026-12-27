import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import planService from "~/services/planService";
import type { Plan } from "~/types/plan";
import { remembered } from "~/utils/storage";
import { studyPlan } from "~/utils/studyPlan";
import { PLANS, queryClient } from "./queryClient";

const keyOf = (planId: string) => [...PLANS, planId];
const toStudyPlan = (plan: Plan) => studyPlan(plan);
const toStudyPlans = (plans: Plan[]) => plans.map(toStudyPlan);

/** All plans of the student, with their lessons. */
export const usePlans = () => useQuery({ queryKey: PLANS, queryFn: planService.openAll, select: toStudyPlans });

/** One plan. Home and Calendar open the plan that was used last. */
export function usePlan(planId: string) {
  const query = useQuery({ queryKey: keyOf(planId), queryFn: () => planService.open(planId), select: toStudyPlan });
  const status = query.data?.status;
  useEffect(() => {
    if (status && status !== "draft") remembered.set("plan", planId);
  }, [planId, status]);
  return query;
}

/** After a change the backend sends the whole plan. We keep it, so that every page shows the change at once. */
export function keepPlan(plan: Plan) {
  queryClient.setQueryData(keyOf(plan.plan_id), plan);
  queryClient.setQueryData<Plan[]>(PLANS, (plans) => plans?.map((old) => (old.plan_id === plan.plan_id ? plan : old)));
}
