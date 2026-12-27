import type { ReactNode } from "react";
import { ButtonLink } from "~/components/common/Button";
import { TopicForm } from "~/components/plan/TopicForm";
import "./Hero.css";

/** The top of the front page. The film stands beside the words. */
export function Hero({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <section className="hero">
      <div>
        <div>
          <h1>Type a topic. Get a day-by-day route to learn it.</h1>
          <p>
            anukram picks the lessons, finds a video for each day in your language, and quizzes you on what you watched.
          </p>
          <TopicForm label="What do you want to learn?" look="bright" />
          <ButtonLink look="plain" to="/demo">
            Try the demo, no account needed
          </ButtonLink>
        </div>
        {children}
      </div>
    </section>
  );
}
