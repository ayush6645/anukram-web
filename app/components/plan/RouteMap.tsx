import { useState } from "react";
import { Link } from "react-router";
import { type Module, type StudyLesson, whenOf } from "~/utils/studyPlan";
import "./RouteMap.css";
import { StopLabel } from "./StopLabel";

const LEFT = 60;
const RIGHT = 1180;
const WIDTH = 1060; // from the first stop of a line to its last
const yOf = (row: number) => 60 + row * 104;

/** Every second line runs from right to left, so the whole route is one long snake. */
const isBackwards = (row: number) => row % 2 === 1;

function xOf(row: number, stop: number, stops: number) {
  const part = stops > 1 ? stop / (stops - 1) : 0;
  return isBackwards(row) ? RIGHT - part * WIDTH : LEFT + part * WIDTH;
}

/** One module: its line, down to the next module if there is one. */
function linePath(modules: Module[], row: number) {
  const start = `M${xOf(row, 0, 2)} ${yOf(row)}`;
  if (row === modules.length - 1) {
    const { length } = modules[row].lessons;
    return `${start}H${xOf(row, length - 1, length)}`;
  }
  return `${start}H${isBackwards(row) ? LEFT : RIGHT}V${yOf(row + 1)}`;
}

interface RouteMapProps {
  modules: Module[];
  label: string;
}

/** The plan as a route map: one line for each module, one stop for each lesson. */
export function RouteMap({ modules, label }: Readonly<RouteMapProps>) {
  const [pointed, setPointed] = useState<{ lesson: StudyLesson; stop: Element } | null>(null);
  const rows = modules.map((_, row) => row);

  return (
    <>
      <svg className="route-map" viewBox={`0 0 1240 ${yOf(rows.length - 1) + 64}`} role="group" aria-label={label}>
        {/* From the last to the first, so that an earlier line lies on top of the next one */}
        {rows.toReversed().map((row) => (
          <path key={row} className={`line-${modules[row].line}`} d={linePath(modules, row)} />
        ))}
        {modules.map(({ title, line }, row) => (
          <text
            key={title}
            className={`module line-${line}`}
            x={isBackwards(row) ? RIGHT : LEFT}
            y={yOf(row) + 42}
            textAnchor={isBackwards(row) ? "end" : "start"}
          >
            {title}
          </text>
        ))}
        {modules.map(({ lessons }, row) =>
          lessons.map((lesson, at) => (
            <Stop
              key={lesson.day_number}
              lesson={lesson}
              x={xOf(row, at, lessons.length)}
              y={yOf(row)}
              onPoint={setPointed}
            />
          ))
        )}
      </svg>
      {pointed && (
        <StopLabel stop={pointed.stop} title={pointed.lesson.title}>
          {whenOf(pointed.lesson)}, {pointed.lesson.minutes} minutes
        </StopLabel>
      )}
    </>
  );
}

interface StopProps {
  lesson: StudyLesson;
  x: number;
  y: number;
  onPoint: (pointed: { lesson: StudyLesson; stop: Element } | null) => void;
}

function Stop({ lesson, x, y, onPoint }: Readonly<StopProps>) {
  const isHere = lesson.state === "here";
  return (
    <>
      <Link
        to={lesson.link}
        className={`stop ${lesson.state} line-${lesson.line}`}
        aria-label={`Day ${lesson.day_number}: ${lesson.title}`}
        onPointerEnter={(event) => onPoint({ lesson, stop: event.currentTarget })}
        onPointerLeave={() => onPoint(null)}
        onFocus={(event) => onPoint({ lesson, stop: event.currentTarget })}
        onBlur={() => onPoint(null)}
      >
        <circle cx={x} cy={y} r={isHere ? 17 : 10} />
      </Link>
      {isHere && (
        <text className="you" x={Math.min(1010, Math.max(230, x))} y={y - 28} textAnchor="middle">
          You are here: {lesson.title}
        </text>
      )}
    </>
  );
}
