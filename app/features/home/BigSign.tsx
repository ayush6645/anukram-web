import type { ReactNode } from "react";
import "./BigSign.css";

interface BigSignProps {
  title: string;
  text: string;
  children: ReactNode; // what to do next
}

/** The top of Home when there is no lesson to show. */
export function BigSign({ title, text, children }: Readonly<BigSignProps>) {
  return (
    <section className="big-sign">
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </section>
  );
}
