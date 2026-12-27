import { type ComponentProps, useEffect, useRef } from "react";
import "./FilmBar.css";
import { FilmIcon, type FilmIconName } from "./FilmIcon";
import { FilmLine } from "./FilmLine";
import { filmClock, LENGTH, partAt } from "./filmWords";
import type { FilmControls } from "./useFilm";

interface BarButtonProps extends ComponentProps<"button"> {
  icon: FilmIconName;
  label: string;
}

function BarButton({ icon, label, ...rest }: Readonly<BarButtonProps>) {
  return (
    <button aria-label={label} {...rest}>
      <FilmIcon name={icon} />
    </button>
  );
}

interface FilmBarProps {
  controls: FilmControls;
  hasWords: boolean;
  onWords: () => void;
  isBig: boolean;
  isFullScreen: boolean;
  onFullScreen: () => void;
  zoomButton: ComponentProps<"button">;
}

/** Our own controls under the film. */
export function FilmBar({
  controls,
  hasWords,
  onWords,
  isBig,
  isFullScreen,
  onFullScreen,
  zoomButton
}: Readonly<FilmBarProps>) {
  const { time, isPaused, hasEnded, loudness } = controls.film;
  const playButton = useRef<HTMLButtonElement>(null);

  // The start button is gone now, so the keyboard goes on here.
  useEffect(() => playButton.current?.focus({ preventScroll: true }), []);

  const play: [FilmIconName, string] = hasEnded
    ? ["again", "Play again"]
    : isPaused
      ? ["play", "Play"]
      : ["pause", "Pause"];

  return (
    <div className="film-bar">
      <FilmLine time={time} onSeek={controls.seek} />
      <div>
        <BarButton ref={playButton} icon={play[0]} label={play[1]} onClick={controls.play} />
        <BarButton
          icon={loudness ? "sound" : "quiet"}
          label={loudness ? "Sound off" : "Sound on"}
          onClick={controls.mute}
        />
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={loudness}
          aria-label="Loudness"
          onChange={(event) => controls.setLoudness(Number(event.target.value))}
        />
        <span className="time digits">
          {filmClock(time)} / {filmClock(LENGTH)}
        </span>
        <span className="part">{partAt(time).name}</span>
        <button className="words" aria-label="Captions" aria-pressed={hasWords} onClick={onWords}>
          CC
        </button>
        {!isFullScreen && (
          <BarButton
            {...zoomButton}
            icon={isBig ? "zoomOut" : "zoomIn"}
            label={isBig ? "Make the video smaller" : "Make the video bigger"}
          />
        )}
        {(isBig || isFullScreen) && (
          <BarButton
            icon={isFullScreen ? "smallScreen" : "fullScreen"}
            label={isFullScreen ? "Leave full screen" : "Full screen"}
            onClick={onFullScreen}
          />
        )}
      </div>
    </div>
  );
}
