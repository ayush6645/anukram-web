import { FilmIcon } from "./FilmIcon";
import "./FilmStart.css";
import { filmClock, LENGTH } from "./filmWords";

/** Before the film starts: one big button on its picture. */
export function FilmStart({ label, onStart }: Readonly<{ label: string; onStart: () => void }>) {
  return (
    <button className="film-start" onClick={onStart}>
      <span>
        <i>
          <FilmIcon name="play" />
        </i>
        <b>{label}</b>
      </span>
      <small className="digits">{filmClock(LENGTH)}</small>
    </button>
  );
}
