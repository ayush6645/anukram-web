import type { Lesson, Plan } from "~/types/plan";
import type { Answer, AskedQuestion, Feedback, LessonTopic, Summary, Video } from "~/types/video";
import apiClient, { address } from "./apiClient";

export const topicOf = (plan: Plan, lesson: Lesson, language = plan.video_language): LessonTopic => ({
  topic: plan.topic,
  title: lesson.title,
  goal: lesson.goal,
  level: plan.level,
  language
});

const videoService = {
  /** Up to 3 videos for the lesson. */
  find: (lessonId: string, topic: LessonTopic) =>
    apiClient.post<Video[]>(address`ai/lessons/${lessonId}/videos`, topic),

  /** The AI watches these videos and says how well each one teaches the lesson. This can take minutes. */
  check: (lessonId: string, topic: LessonTopic) =>
    apiClient.post<Video[]>(address`ai/lessons/${lessonId}/videos/check`, topic),

  giveFeedback: (lessonId: string, videoId: string, feedback: Feedback) =>
    apiClient.put(address`ai/lessons/${lessonId}/videos/${videoId}/feedback`, feedback),

  takeFeedbackBack: (lessonId: string, videoId: string) =>
    apiClient.delete(address`ai/lessons/${lessonId}/videos/${videoId}/feedback`),

  summary: (lessonId: string, videoId: string) =>
    apiClient.post<Summary>(address`ai/lessons/${lessonId}/videos/${videoId}/summary`),

  askedQuestions: (lessonId: string) => apiClient.get<AskedQuestion[]>(address`ai/lessons/${lessonId}/questions`),

  ask: (lessonId: string, videoId: string, question: string) =>
    apiClient.post<Answer>(address`ai/lessons/${lessonId}/videos/${videoId}/questions`, { question })
};

export default videoService;
