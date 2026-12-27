import { useRef, useState } from "react";
import { LENGTH } from "./filmWords";

const AT_START = { time: 0, isPaused: true, isWaiting: false, hasEnded: false, loudness: 1 };

/** The video, what it is doing now, and what the buttons and keys can do with it. */
export function useFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState(AT_START);

  /** Runs an action on the video, and then looks at what the video does. */
  function withVideo(action: (element: HTMLVideoElement) => void) {
    const element = video.current;
    if (!element) return;
    action(element);
    const { currentTime, paused, ended, muted, volume } = element;
    setFilm({
      time: currentTime,
      isPaused: paused,
      isWaiting: !paused && !ended && element.readyState < element.HAVE_FUTURE_DATA,
      hasEnded: ended,
      loudness: muted ? 0 : volume
    });
  }

  const seek = (time: number) =>
    withVideo((element) => {
      element.currentTime = Math.max(0, Math.min(LENGTH, time));
    });

  return {
    video,
    film,
    look: () => withVideo(() => {}),
    seek,
    jump: (seconds: number) => seek((video.current?.currentTime ?? 0) + seconds),
    play: () =>
      withVideo((element) => {
        if (element.paused)
          element.play().catch(() => {}); // the browser may refuse
        else element.pause();
      }),
    mute: () =>
      withVideo((element) => {
        element.muted = !element.muted;
        if (!element.muted && !element.volume) element.volume = 1;
      }),
    setLoudness: (loudness: number) =>
      withVideo((element) => {
        element.volume = loudness;
        element.muted = !loudness;
      })
  };
}

export type FilmControls = ReturnType<typeof useFilm>;
