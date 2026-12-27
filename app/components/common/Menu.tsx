import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";
import { Icon } from "./Icon";
import "./Menu.css";

interface MenuProps {
  label: string;
  children: ReactNode; // buttons
}

/** Three dots with more actions. A choice, Escape and a click elsewhere close it. */
export function Menu({ label, children }: Readonly<MenuProps>) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeAfterClick(event: MouseEvent) {
      const isSummary = event.target instanceof Element && event.target.closest("summary");
      if (menu.current && !(isSummary && menu.current.contains(isSummary))) menu.current.open = false;
    }
    document.addEventListener("click", closeAfterClick);
    return () => document.removeEventListener("click", closeAfterClick);
  }, []);

  function closeWithEscape({ key, currentTarget }: KeyboardEvent<HTMLDetailsElement>) {
    if (key !== "Escape") return;
    currentTarget.open = false;
    currentTarget.querySelector("summary")?.focus();
  }

  return (
    <details ref={menu} className="menu" onKeyDown={closeWithEscape}>
      <summary aria-label={label}>
        <Icon name="more" />
      </summary>
      <div>{children}</div>
    </details>
  );
}
