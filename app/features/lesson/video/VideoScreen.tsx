import type { ReactNode, Ref } from "react";
import { Loader } from "~/components/common/Loader";
import { LANGUAGES, type Language } from "~/utils/languages";
import type { LessonVideos } from "./useLessonVideos";
import { VideoFrame } from "./VideoFrame";
import "./VideoScreen.css";

interface VideoScreenProps {
  ref: Ref<HTMLDivElement>;
  lessonVideos: LessonVideos;
  language: Language;
  onPlayer: (player: YT.Player | null) => void;
}

/** The place of the video. Until it is found, or when there is none, it says so. */
export function VideoScreen({ ref, lessonVideos, language, onPlayer }: Readonly<VideoScreenProps>) {
  const { found, video, second } = lessonVideos;

  function content(): ReactNode {
    if (video)
      return <VideoFrame key={video.youtube_id} videoId={video.youtube_id} second={second} onPlayer={onPlayer} />;
    if (found.data)
      return (
        <div className="message">
          <h2>No {LANGUAGES[language]} video found for this lesson</h2>
          <p>Try another language.</p>
        </div>
      );
    if (found.error && !found.isFetching)
      return (
        <div className="message" role="alert">
          <h2>No video right now</h2>
          <p>{found.error.message}</p>
        </div>
      );
    return (
      <div className="waiting" role="status">
        <Loader label="Finding your video" />
        <b>Finding your video</b>
      </div>
    );
  }

  return (
    <div ref={ref} className="video-screen">
      {content()}
    </div>
  );
}
