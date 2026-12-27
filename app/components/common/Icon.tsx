import "./Icon.css";

const SHAPES = {
  back: "M12 4 6 10l6 6",
  calendar: "M3 5h14v12H3zM3 9h14M7 3v3M13 3v3",
  close: "M5 5l10 10M15 5 5 15",
  find: "M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3M14 14l4 4",
  home: "M3 9.5 10 3l7 6.5V17H3zM8 17v-5h4v5",
  info: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16M10 9.5v4.5M10 6v.01",
  more: "M4 10h.01M10 10h.01M16 10h.01",
  notes: "M4 3h12v9l-5 5H4zM16 12h-5v5M7 7h6M7 10h3",
  pause: "M7 4v12M13 4v12",
  plans: "M4 16h5a3 3 0 0 0 0-6 3 3 0 0 1 0-6h7M4 16h.01M16 4h.01",
  play: "M6 3v14l11-7z",
  quizzes: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16M6.8 10.2l2.3 2.3 4.2-4.8",
  tick: "M4 11 9 16 17 4",
  warning: "M10 3 18 17H2zM10 8.5v3.5M10 14.6v.01"
};

export type IconName = keyof typeof SHAPES;

interface IconProps {
  name: IconName;
  label?: string; // only when the icon stands alone
}

export function Icon({ name, label }: Readonly<IconProps>) {
  return (
    <svg className="icon" viewBox="0 0 20 20" role={label && "img"} aria-label={label} aria-hidden={!label}>
      <path d={SHAPES[name]} />
    </svg>
  );
}
