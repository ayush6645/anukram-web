import { clock } from "~/utils/words";
import "./MomentButton.css";

interface MomentButtonProps {
  second: number;
  onOpen: (second: number) => void;
  short?: boolean; // only the time
}

/** Plays the video from one moment. It looks like a link. */
export function MomentButton({ second, onOpen, short = false }: Readonly<MomentButtonProps>) {
  const words = `Watch from ${clock(second)}`;
  return (
    <button type="button" className="moment" aria-label={short ? words : undefined} onClick={() => onOpen(second)}>
      {short ? clock(second) : words}
    </button>
  );
}
