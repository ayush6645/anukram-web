import { useQuery } from "@tanstack/react-query";
import quizService from "~/services/quizService";
import { quizOverview } from "~/utils/quizOverview";
import type { StudyPlan } from "~/utils/studyPlan";
import { QUIZZES } from "./queryClient";

export const useQuizzes = (plans: StudyPlan[]) =>
  useQuery({
    queryKey: QUIZZES,
    queryFn: quizService.scores,
    select: (scores) => quizOverview(scores, plans)
  });
