import type { ReactNode } from "react";
import "./SettingsPart.css";

export function SettingsPart({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className="settings-part">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
