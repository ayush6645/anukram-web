import { ButtonLink } from "~/components/common/Button";
import "./LineEnd.css";

/** For an address that does not exist: a line that stops, with only dots after it. */
export function LineEnd() {
  return (
    <>
      <svg viewBox="0 0 1000 190" aria-hidden="true">
        <path d="M20 95H560" stroke="var(--l1)" />
        <path d="M640 95H980" stroke="var(--rule)" strokeDasharray="1 44" />
        <circle cx="120" cy="95" r="17" />
        <circle cx="320" cy="95" r="17" />
        <circle className="end" cx="560" cy="95" r="34" />
      </svg>
      <h1>The line ends here</h1>
      <p>This page does not exist, or it was moved.</p>
      <ButtonLink to="/home">Go to Home</ButtonLink>
    </>
  );
}
