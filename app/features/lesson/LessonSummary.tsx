import { useQuery } from "@tanstack/react-query";
import { Button } from "~/components/common/Button";
import { Waiting } from "~/components/common/Loader";
import videoService from "~/services/videoService";
import "./LessonSummary.css";
import { MomentButton } from "./MomentButton";

interface LessonSummaryProps {
  lessonId: string;
  videoId: string;
  onMoment: (second: number) => void;
}

/** The AI writes it once, from what the video says and shows. */
export function LessonSummary({ lessonId, videoId, onMoment }: Readonly<LessonSummaryProps>) {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["summary", lessonId, videoId],
    queryFn: () => videoService.summary(lessonId, videoId),
    staleTime: Infinity
  });
  const isWaiting = !data && (isFetching || !error);
  return (
    <section className="lesson-summary">
      <h2>Summary</h2>
      {isWaiting && <Waiting words="Our AI is writing the summary. The first time, this can take a minute." />}
      {!isWaiting && error && (
        <div role="alert">
          <p>{error.message}</p>
          <Button look="plain" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}
      {data && (
        <div className="text">
          <div>
            {data.paragraphs.map((words) => (
              <p key={words}>{words}</p>
            ))}
          </div>
          <div>
            <h3>Remember</h3>
            <ul className="list">
              {data.points.map(({ point, at_second }) => (
                <li key={point}>
                  {point}
                  <MomentButton second={at_second} onOpen={onMoment} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
