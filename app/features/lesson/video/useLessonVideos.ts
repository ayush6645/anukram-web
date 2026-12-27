import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { queryClient } from "~/hooks/queryClient";
import videoService, { topicOf } from "~/services/videoService";
import type { Lesson, Plan } from "~/types/plan";
import type { Feedback, Video } from "~/types/video";
import type { Language } from "~/utils/languages";

/** The video that is open, and the second where it begins. */
interface Open {
  id: string | null;
  second: number;
}

const change = (key: string[], to: (video: Video) => Video) =>
  queryClient.setQueryData<Video[]>(key, (videos) => videos?.map(to));

/** Up to 3 videos for the lesson. The first time, our AI watches them while the student can already begin. */
export function useLessonVideos(plan: Plan, lesson: Lesson, language: Language, first: Open) {
  const { lesson_id: lessonId } = lesson;
  const topic = topicOf(plan, lesson, language);
  const key = ["videos", lessonId, language];

  const found = useQuery({ queryKey: key, queryFn: () => videoService.find(lessonId, topic) });
  const videos = found.data ?? [];

  const check = useQuery({
    queryKey: ["check", ...key],
    async queryFn() {
      const checked = await videoService.check(lessonId, topic);
      const before = queryClient.getQueryData<Video[]>(key) ?? [];
      const saidMeanwhile = ({ youtube_id }: Video) => before.find((video) => video.youtube_id === youtube_id);
      const withFeedback = checked.map((video) => {
        const { liked, comment } = saidMeanwhile(video) ?? video;
        return { ...video, liked, comment };
      });
      queryClient.setQueryData(key, withFeedback);
      return withFeedback;
    },
    enabled: videos.length > 0 && videos.every((video) => video.match === null)
  });

  const [open, setOpen] = useState(first);
  const video = videos.find(({ youtube_id }) => youtube_id === open.id) ?? videos[0];
  if (video && video.youtube_id !== open.id) {
    setOpen({ id: video.youtube_id, second: open.id ? 0 : open.second }); // it stays open when the AI changes the order
  }

  return {
    found,
    check,
    videos,
    video,
    second: open.second,
    choose: (id: string) => id !== open.id && setOpen({ id, second: 0 }),
    keepFeedback: (id: string, feedback: Feedback) =>
      change(key, (other) => (other.youtube_id === id ? { ...other, ...feedback } : other))
  };
}

export type LessonVideos = ReturnType<typeof useLessonVideos>;
