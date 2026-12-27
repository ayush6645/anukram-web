import { type PointerEvent, useState } from "react";
import "./FilmLine.css";
import { filmClock, LENGTH, partAt, PARTS } from "./filmWords";

interface FilmLineProps {
  time: number;
  onSeek: (time: number) => void;
}

const shareOf = (time: number) => (time / LENGTH) * 100;

/** The route is the progress bar, and each stop is a part of the film. */
export function FilmLine({ time, onSeek }: Readonly<FilmLineProps>) {
  const [pointed, setPointed] = useState(0);

  function point({ clientX, currentTarget }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect();
    setPointed(Math.max(0, Math.min(1, (clientX - left) / width)) * LENGTH);
  }

  return (
    <div className="film-line" onPointerMove={point}>
      <div className="gone" style={{ width: `${shareOf(time)}%` }} />
      {PARTS.map(({ start }) => (
        <i key={start} className={start <= time ? "on" : ""} style={{ left: `${shareOf(start)}%` }} />
      ))}
      <u style={{ left: `${shareOf(time)}%` }} />
      <output style={{ left: `${Math.max(9, Math.min(91, shareOf(pointed)))}%` }}>
        {filmClock(pointed)} {partAt(pointed).name}
      </output>
      <input
        type="range"
        min="0"
        max={LENGTH}
        step="0.1"
        value={time}
        aria-label="Move through the video"
        aria-valuetext={`${filmClock(time)}, ${partAt(time).name}`}
        onChange={(event) => onSeek(Number(event.target.value))}
      />
    </div>
  );
}
