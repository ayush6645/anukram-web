import { type KeyboardEvent, type MouseEvent, useRef, useState } from "react";
import { Icon } from "~/components/common/Icon";
import { Loader } from "~/components/common/Loader";
import { remembered } from "~/utils/storage";
import "./Film.css";
import { FilmBar } from "./FilmBar";
import { FilmStart } from "./FilmStart";
import { lineAt } from "./filmWords";
import { useFilm } from "./useFilm";
import { useFullScreen } from "./useFullScreen";
import { useIdle } from "./useIdle";
import { usePageLoaded } from "./usePageLoaded";

const PHONE = 600; // here the film is already as wide as the screen

/**
 * The film about anukram. It plays in its place, and only the zoom button opens it big over the page.
 * The video itself never moves, so it goes on from the same moment.
 */
export function Film({ label = "Play the video" }: Readonly<{ label?: string }>) {
  const controls = useFilm();
  const { film, video, look } = controls;
  const frame = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const [isFresh, setFresh] = useState(true);
  const [isBig, setBig] = useState(false);
  const [hasWords, setWords] = useState(remembered.get("captions") !== "off");
  const { isIdle, wake } = useIdle();
  const { isFullScreen, toggleFullScreen } = useFullScreen(box, video);
  const isPageLoaded = usePageLoaded();
  const words = hasWords && lineAt(film.time);

  function start() {
    setFresh(false);
    controls.play();
  }

  function toggleWords() {
    setWords(!hasWords);
    remembered.set("captions", hasWords ? "off" : "on");
  }

  function zoom() {
    if (innerWidth < PHONE) return void toggleFullScreen();
    frame.current?.close();
    if (isBig) return; // putBack() does the rest
    setBig(true);
    frame.current?.showModal();
    zoomButton.current?.focus({ preventScroll: true });
  }

  function putBack() {
    if (!frame.current || frame.current.open) return; // it was closed only to open big
    frame.current.open = true;
    setBig(false);
    zoomButton.current?.focus({ preventScroll: true });
  }

  function closeFromOutside(event: MouseEvent) {
    if (isBig && event.target === frame.current) frame.current?.close();
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    wake();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const isLoudness = target.ariaLabel === "Loudness";
    const actions: Record<string, (() => void) | false> = {
      k: isFresh ? start : controls.play,
      " ": target.tagName !== "BUTTON" && controls.play,
      m: controls.mute,
      c: toggleWords,
      f: toggleFullScreen,
      arrowleft: !isLoudness && (() => controls.jump(-5)),
      arrowright: !isLoudness && (() => controls.jump(5))
    };
    const action = actions[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  }

  return (
    <div className={`film ${isBig ? "big" : ""}`}>
      <dialog
        ref={frame}
        open
        role={isBig ? undefined : "group"}
        aria-label={isBig ? "What is anukram?" : undefined}
        onClose={putBack}
        onClick={closeFromOutside}
      >
        {isBig && (
          <button className="close" aria-label="Close the big video" onClick={zoom}>
            <Icon name="close" />
          </button>
        )}
        <div
          ref={box}
          className={`box ${isIdle && !film.isPaused ? "idle" : ""}`}
          role="group"
          aria-label="Video: what anukram is"
          onKeyDown={pressKey}
          onPointerMove={wake}
          onFocus={wake}
        >
          <video
            ref={video}
            src="/media/about.mp4"
            poster="/media/about-poster.jpg"
            preload={isPageLoaded ? "auto" : "none"} // first the page, then the film, so that it starts at once
            playsInline
            onClick={controls.play}
            onPlay={() => {
              look();
              wake();
            }}
            onWaiting={look}
            onPlaying={look}
            onPause={look}
            onEnded={look}
            onTimeUpdate={look}
            onVolumeChange={look}
          >
            <track kind="captions" src="/media/about.vtt" srcLang="en" label="English" />
          </video>
          {film.isWaiting && (
            <div className="loading" role="status">
              <Loader label="The video is loading" />
            </div>
          )}
          {isFresh ? (
            <FilmStart label={label} onStart={start} />
          ) : (
            <>
              <p className="line">{words && <span>{words}</span>}</p>
              <FilmBar
                controls={controls}
                hasWords={hasWords}
                onWords={toggleWords}
                isBig={isBig}
                isFullScreen={isFullScreen}
                onFullScreen={toggleFullScreen}
                zoomButton={{ ref: zoomButton, onClick: zoom }}
              />
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
