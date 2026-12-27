import type { Video } from "~/types/video";
import type { LessonVideos } from "./useLessonVideos";
import "./VideoChoice.css";
import { VideoFeedback } from "./VideoFeedback";

/** How far our AI is with watching the videos. */
function whatTheAiDid({ check, videos }: LessonVideos) {
  if (check.isFetching)
    return "Our AI is checking how well these videos teach your lesson. It can take some minutes, but you can already watch.";
  if (check.error) return check.error.message;
  if (!check.data) return "Our AI watched the videos with a match %.";
  const [best] = videos;
  return best.match === null
    ? "Our AI could not check the videos now. Open the lesson again later."
    : `Checked. The best match is "${best.title}".`;
}

interface VideoChoiceProps {
  lessonId: string;
  lessonVideos: LessonVideos;
  video: Video; // the open one
}

/** Up to 3 videos to choose from, and what the student thinks of the open one. */
export function VideoChoice({ lessonId, lessonVideos, video }: Readonly<VideoChoiceProps>) {
  const { videos, choose, keepFeedback } = lessonVideos;
  const { youtube_id: openId } = video;
  return (
    <section className="video-choice">
      <h2>Choose your video</h2>
      <p className="soft" role="status">
        {whatTheAiDid(lessonVideos)}
      </p>
      <div className="videos">
        {videos.map(({ youtube_id, title, match }) => (
          <button key={youtube_id} aria-pressed={youtube_id === openId} onClick={() => choose(youtube_id)}>
            <b>{title}</b>
            <span>{match === null ? "Not checked by our AI" : `${match}% match with this lesson`}</span>
          </button>
        ))}
      </div>
      <VideoFeedback
        key={openId}
        lessonId={lessonId}
        video={video}
        onChange={(feedback) => keepFeedback(openId, feedback)}
      />
      <p className="soft small">
        Likes and comments go only to anukram, not to YouTube. Videos and search come from YouTube:{" "}
        <a href="https://www.youtube.com/t/terms">terms</a>,{" "}
        <a href="https://policies.google.com/privacy">Google privacy</a>.
      </p>
    </section>
  );
}
