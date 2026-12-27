import { type RefObject, useEffect, useState } from "react";

/** Full screen for one element. An iPhone can do it only for the video itself. */
export function useFullScreen(box: RefObject<HTMLElement | null>, video: RefObject<HTMLVideoElement | null>) {
  const [isFullScreen, setFullScreen] = useState(false);

  useEffect(() => {
    const look = () => setFullScreen(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", look);
    return () => document.removeEventListener("fullscreenchange", look);
  }, [box]);

  async function toggleFullScreen() {
    if (document.fullscreenElement) return document.exitFullscreen();
    const onIPhone = video.current as { webkitEnterFullscreen?: () => void } | null;
    if (!box.current?.requestFullscreen) return onIPhone?.webkitEnterFullscreen?.();
    try {
      await box.current.requestFullscreen();
      const orientation = screen.orientation as { lock?: (way: string) => Promise<void> };
      await orientation.lock?.("landscape");
    } catch {
      // The browser may refuse, for example on a computer screen that cannot turn.
    }
  }

  return { isFullScreen, toggleFullScreen };
}
