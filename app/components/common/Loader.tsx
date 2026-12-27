import "./Loader.css";

/** A train that calls at every stop. */
export function Loader({ label }: Readonly<{ label: string }>) {
  return (
    <svg className="loader" viewBox="0 0 180 30" role="img" aria-label={label}>
      <path d="M15 15H165" />
      {[15, 65, 115, 165].map((x) => (
        <circle key={x} className="stop" cx={x} cy="15" r="8" />
      ))}
      <circle className="train" cx="15" cy="15" r="11" />
    </svg>
  );
}

export function Waiting({ words }: Readonly<{ words: string }>) {
  return (
    <div className="waiting" role="status">
      <Loader label={words} />
      <span>{words}</span>
    </div>
  );
}
