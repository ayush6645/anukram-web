import { useEffect, useRef, useState } from "react";
import { lastPlace } from "./lastPlace";
import { loadYouTube } from "./youTube";

interface VideoFrameProps {
  videoId: string;
  second: number; // where it begins, or 0 for where the student stopped last time
  onPlayer: (player: YT.Player | null) => void;
}

/** YouTube's player for one video. */
export function VideoFrame({ videoId, second, onPlayer }: Readonly<VideoFrameProps>) {
  const place = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let isOpen = true;
    let player: YT.Player | undefined;

    function open() {
      if (!isOpen || !place.current) return;
      const frame = document.createElement("div"); // YouTube puts its frame here
      place.current.replaceChildren(frame);
      player = new YT.Player(frame, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: { start: second || lastPlace(videoId), rel: 0, playsinline: 1 },
        events: { onReady: ({ target }) => isOpen && onPlayer(target) }
      });
    }

    loadYouTube().then(open, (error: Error) => setProblem(error.message));
    return () => {
      isOpen = false;
      onPlayer(null);
      player?.destroy();
    };
  }, [videoId, second, onPlayer]);

  return problem ? (
    <p className="problem" role="alert">
      {problem}
    </p>
  ) : (
    <div ref={place} />
  );
}
