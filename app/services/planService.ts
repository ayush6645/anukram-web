import type { NewPlan, Plan, SuggestedPlan } from "~/types/plan";
import apiClient, { address } from "./apiClient";

const planService = {
  suggest: (wish: { topic: string; level: string; lessons: number; minutes: number }) =>
    apiClient.post<SuggestedPlan>("ai/plans", wish),

  open: (planId: string) => apiClient.get<Plan>(address`learning/plans/${planId}`),

  async openAll() {
    const cards = await apiClient.get<{ plan_id: string }[]>("learning/plans");
    return Promise.all(cards.map((card) => planService.open(card.plan_id)));
  },

  save: (plan: NewPlan) => apiClient.post<{ plan_id: string }>("learning/plans", plan),

  start: (planId: string, startDate: string) =>
    apiClient.post<Plan>(address`learning/plans/${planId}/start`, { start_date: startDate }),

  rename: (planId: string, title: string) => apiClient.patch(address`learning/plans/${planId}`, { title }),

  remove: (planId: string) => apiClient.delete(address`learning/plans/${planId}`),

  markLesson: (planId: string, lessonId: string, done: boolean) =>
    apiClient.patch<Plan>(address`learning/plans/${planId}/lessons/${lessonId}`, { done })
};

export default planService;
