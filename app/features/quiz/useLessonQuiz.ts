import { useMutation, useQuery } from "@tanstack/react-query";
import { QUIZZES, queryClient } from "~/hooks/queryClient";
import planService from "~/services/planService";
import quizService from "~/services/quizService";
import videoService, { topicOf } from "~/services/videoService";

/** The quiz on one video. Without a video it takes the best one of the lesson. */
export function useLessonQuiz(planId: string, lessonId: string, wantedVideo: string | null) {
  return useQuery({
    queryKey: ["quiz", planId, lessonId, wantedVideo],
    gcTime: 0, // every visit asks again, since the answers change
    async queryFn() {
      const plan = await planService.open(planId);
      const lesson = plan.lessons.find(({ lesson_id }) => lesson_id === lessonId);
      if (!lesson) throw new Error("This lesson does not exist.");
      const videoId = wantedVideo ?? (await videoService.find(lessonId, topicOf(plan, lesson)))[0]?.youtube_id;
      if (!videoId) throw new Error("This lesson has no video yet, so there is nothing to ask about.");
      const quiz = await quizService.open(lessonId, videoId);
      return { quiz, videoId, title: lesson.title };
    }
  });
}

const onSuccess = () => queryClient.removeQueries({ queryKey: QUIZZES }); // the scores are old now

/** The server knows the right answer. The page gets it only after this. */
export const useAnswer = () =>
  useMutation({
    mutationFn: ({ questionId, chosen }: { questionId: string; chosen: number }) =>
      quizService.answer(questionId, chosen),
    onSuccess
  });

export const useStartAgain = () => useMutation({ mutationFn: quizService.startAgain, onSuccess });
