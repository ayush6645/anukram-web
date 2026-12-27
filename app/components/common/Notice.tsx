import type { ReactNode } from "react";
import { Icon } from "./Icon";
import "./Notice.css";

interface NoticeProps {
  text: string;
  bad?: boolean; // something went wrong
  children?: ReactNode; // a button beside the words
}

export function Notice({ text, bad = false, children }: Readonly<NoticeProps>) {
  return (
    <div className={`notice ${bad ? "bad" : ""}`} role={bad ? "alert" : undefined}>
      <Icon name={bad ? "warning" : "info"} />
      <span>{text}</span>
      {children}
    </div>
  );
}
