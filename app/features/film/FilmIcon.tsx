import "./FilmIcon.css";

const SHAPES = {
  play: "M7 4.5v15l12-7.5z",
  pause: "M8 6v12M16 6v12",
  again: "M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4",
  sound: "M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11",
  quiet: "M4 10v4h3l5 4V6L7 10zM16 10l5 5M21 10l-5 5",
  zoomIn: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8M8 10.5h5M10.5 8v5",
  zoomOut: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8M8 10.5h5",
  fullScreen: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  smallScreen: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
};

export type FilmIconName = keyof typeof SHAPES;

export function FilmIcon({ name }: Readonly<{ name: FilmIconName }>) {
  return (
    <svg className={`film-icon ${name}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={SHAPES[name]} />
    </svg>
  );
}
