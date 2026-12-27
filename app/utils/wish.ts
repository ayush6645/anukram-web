import type { PlanAnswers, SuggestedPlan } from "~/types/plan";
import { inThisTab } from "./storage";

/** The plan being made. It goes from "Create a plan" to "Making your plan" to "Check your plan". */
export interface Wish {
  answers: PlanAnswers;
  request_key: string;
  plan?: SuggestedPlan; // when the AI is ready
}

export const wish = {
  get: (): Wish | null => JSON.parse(inThisTab.get("wish") ?? "null"),
  set: (value: Wish) => inThisTab.set("wish", JSON.stringify(value)),
  clear: () => inThisTab.remove("wish")
};
