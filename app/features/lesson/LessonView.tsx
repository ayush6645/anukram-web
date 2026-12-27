import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "~/components/common/toast";
import { Page } from "~/components/layout/Page";
import { useLessonNotes } from "~/hooks/useNotes";
import type { StudyLesson, StudyPlan } from "~/utils/studyPlan";
import { LessonHead } from "./LessonHead";
import { LessonSteps } from "./LessonSteps";
import { LessonSummary } from "./LessonSummary";
import { LessonTools } from "./tools/LessonTools";
import "./LessonView.css";
import { useLessonVideos } from "./video/useLessonVideos";
import { VideoChoice } from "./video/VideoChoice";
import { VideoControls } from "./video/VideoControls";
import { VideoScreen } from "./video/VideoScreen";

/** One lesson: the video with its tools, and under it everything else about the lesson. */
export function LessonView({ plan, lesson }: Readonly<{ plan: StudyPlan; lesson: StudyLesson }>) {
  const { lesson_id: lessonId } = lesson;
  const [search] = useSearchParams();
  const [language, setLanguage] = useState(plan.video_language);
  const first = { id: search.get("video"), second: Number(search.get("at")) || 0 };
  const lessonVideos = useLessonVideos(plan, lesson, language, first);
  const { video } = lessonVideos;
  const notes = useLessonNotes(lessonId).data ?? [];
  const [player, setPlayer] = useState<YT.Player | null>(null);
  const screen = useRef<HTMLDivElement>(null);

  function openMoment(second: number) {
    if (!player) return toast("Wait until a video is open.");
    player.seekTo(second, true);
    player.playVideo();
    screen.current?.scrollIntoView({ block: "nearest" });
  }

  const stage = (
    <section className={`stage line-${lesson.line}`}>
      <div>
        <VideoScreen ref={screen} lessonVideos={lessonVideos} language={language} onPlayer={setPlayer} />
        <VideoControls
          key={video?.youtube_id}
          player={player}
          moments={notes.flatMap(({ at_second }) => at_second ?? [])}
        />
      </div>
      <LessonTools
        lesson={lesson}
        videoId={video?.youtube_id}
        secondNow={() => player && Math.floor(player.getCurrentTime())}
        onMoment={openMoment}
      />
    </section>
  );

  return (
    <Page title={lesson.title} top={stage}>
      <LessonHead plan={plan} lesson={lesson} language={language} onLanguage={setLanguage} />
      {video && (
        <>
          <VideoChoice lessonId={lessonId} lessonVideos={lessonVideos} video={video} />
          <LessonSummary lessonId={lessonId} videoId={video.youtube_id} onMoment={openMoment} />
        </>
      )}
      <LessonSteps plan={plan} lesson={lesson} />
    </Page>
  );
}
