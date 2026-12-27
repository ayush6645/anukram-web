import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import "./StopLabel.css";

interface StopLabelProps {
  stop: Element;
  title: string;
  children: ReactNode;
}

/** The small label above a stop, for mouse and keyboard. It stays inside the window. */
export function StopLabel({ stop, title, children }: Readonly<StopLabelProps>) {
  function place(label: HTMLDivElement | null) {
    if (!label) return;
    const { left, width, top } = stop.getBoundingClientRect();
    const half = label.offsetWidth / 2 + 8;
    label.style.left = `${Math.min(innerWidth - half, Math.max(half, left + width / 2))}px`;
    label.style.top = `${top + scrollY}px`;
  }
  return createPortal(
    <div ref={place} className="tip">
      <b>{title}</b>
      {children}
    </div>,
    document.body
  );
}
