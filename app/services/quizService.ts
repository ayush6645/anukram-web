import type { Quiz, QuizQuestion, QuizScore } from "~/types/quiz";
import apiClient, { address } from "./apiClient";

const quizService = {
  scores: () => apiClient.get<QuizScore[]>("ai/quizzes"),

  /** The quiz on one video. The first time, the AI writes it. */
  open: (lessonId: string, videoId: string) =>
    apiClient.post<Quiz>(address`ai/lessons/${lessonId}/videos/${videoId}/quiz`),

  answer: (questionId: string, chosen: number) =>
    apiClient.put<QuizQuestion>(address`ai/quizzes/questions/${questionId}`, { chosen }),

  startAgain: (quizId: string) => apiClient.delete(address`ai/quizzes/${quizId}/answers`)
};

export default quizService;
