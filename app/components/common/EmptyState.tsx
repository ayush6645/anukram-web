import type { ReactNode } from "react";
import "./EmptyState.css";

interface EmptyStateProps {
  title: string;
  text: string;
  children: ReactNode; // buttons
}

/** Nothing here yet, or it could not open. */
export function EmptyState({ title, text, children }: Readonly<EmptyStateProps>) {
  return (
    <section className="empty-state">
      <svg viewBox="0 0 220 40" aria-hidden="true">
        <path d="M20 20H120" stroke="var(--l1)" />
        <path d="M140 20H200" stroke="var(--rule)" strokeDasharray="1 20" />
        <circle cx="20" cy="20" r="12" fill="var(--here)" stroke="var(--ink)" />
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="row">{children}</div>
    </section>
  );
}
