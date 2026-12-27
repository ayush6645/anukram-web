import "./LinesPicture.css";

const STOPS = [
  [100, 170],
  [480, 120],
  [520, 380],
  [240, 560],
  [320, 600]
];

/** Three lines that meet at one stop. */
export function LinesPicture() {
  return (
    <div className="lines-picture" aria-hidden="true">
      <svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice">
        <path d="M-20 170H200L320 290V720" stroke="var(--l0)" />
        <path d="M620 120H480L320 290L150 460V720" stroke="var(--l1)" />
        <path d="M-20 560H240L420 380H620" stroke="var(--l2)" />
        {STOPS.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="20" />
        ))}
        <circle className="meeting" cx="320" cy="290" r="36" />
      </svg>
    </div>
  );
}
