import { useId, useState } from "react";
import { TextButton } from "~/components/common/Button";

/** Everything that is said in the film, for people who like to read. */
export function FilmWords({ parts }: Readonly<{ parts: string[] }>) {
  const [isOpen, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div className="row">
        <span>About a minute, with sound</span>
        <TextButton aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
          {isOpen ? "Hide the words" : "Read the words instead"}
        </TextButton>
      </div>
      <div id={id} className="words" hidden={!isOpen}>
        {parts.map((words) => (
          <p key={words}>{words}</p>
        ))}
      </div>
    </>
  );
}
