import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { Button } from "~/components/common/Button";
import { toast } from "~/components/common/toast";
import videoService from "~/services/videoService";
import type { Feedback, Video } from "~/types/video";
import "./VideoFeedback.css";

interface VideoFeedbackProps {
  lessonId: string;
  video: Video;
  onChange: (feedback: Feedback) => void;
}

/** Like, Dislike and a comment. A second click on Like or Dislike takes it back. */
export function VideoFeedback({ lessonId, video, onChange }: Readonly<VideoFeedbackProps>) {
  const [comment, setComment] = useState(video.comment ?? "");
  const send = useMutation({
    mutationFn: ({ liked }: { button: "like" | "dislike" | "save"; liked: boolean | null }) =>
      liked === null
        ? videoService.takeFeedbackBack(lessonId, video.youtube_id)
        : videoService.giveFeedback(lessonId, video.youtube_id, { liked, comment: comment.trim() }),
    onSuccess(_reply, { liked }) {
      const words = liked === null ? "" : comment.trim();
      onChange({ liked, comment: words || null });
      setComment(words);
      if (liked === null) toast("Taken back");
      else toast(liked ? "Thanks, saved" : "Saved. You can choose another video.");
    }
  });
  const isBusy = (button: string) => send.isPending && send.variables.button === button;

  function save(event: FormEvent) {
    event.preventDefault();
    if (video.liked === null) toast("Choose Like or Dislike first.");
    else send.mutate({ button: "save", liked: video.liked });
  }

  return (
    <form className="row video-feedback" onSubmit={save}>
      <Button
        look="plain"
        aria-pressed={video.liked === true}
        busy={isBusy("like")}
        onClick={() => send.mutate({ button: "like", liked: video.liked === true ? null : true })}
      >
        Like
      </Button>
      <Button
        look="plain"
        aria-pressed={video.liked === false}
        busy={isBusy("dislike")}
        onClick={() => send.mutate({ button: "dislike", liked: video.liked === false ? null : false })}
      >
        Dislike
      </Button>
      <input
        aria-label="Comment on this video"
        placeholder="Comment (optional)"
        maxLength={1000}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <Button type="submit" busy={isBusy("save")}>
        Save comment
      </Button>
    </form>
  );
}
