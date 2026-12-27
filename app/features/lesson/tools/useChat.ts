import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "~/hooks/queryClient";
import videoService from "~/services/videoService";
import type { AskedQuestion } from "~/types/video";

/** The questions of one lesson. The backend keeps them, and the AI reads them before it answers. */
export function useChat(lessonId: string) {
  const key = ["chat", lessonId];
  const past = useQuery({ queryKey: key, queryFn: () => videoService.askedQuestions(lessonId) });
  const ask = useMutation({
    mutationFn: ({ videoId, question }: { videoId: string; question: string }) =>
      videoService.ask(lessonId, videoId, question),
    onSuccess: (answer, { videoId, question }) =>
      queryClient.setQueryData<AskedQuestion[]>(key, (chat = []) => [
        ...chat,
        { ...answer, question, youtube_id: videoId }
      ]),
    onError: () => {} // the chat shows the message
  });
  return { past, ask };
}
