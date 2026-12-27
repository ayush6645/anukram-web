import { useEffect, useRef, useState } from "react";

const HIDE_AFTER = 2600;

/** True when nobody has moved or pressed anything for a while. */
export function useIdle() {
  const [isIdle, setIdle] = useState(false);
  const timer = useRef(0);

  function wake() {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIdle(true), HIDE_AFTER);
    setIdle(false);
  }

  useEffect(() => () => clearTimeout(timer.current), []);
  return { isIdle, wake };
}
