import type { ReactNode } from "react";
import { Link } from "react-router";
import { StopList } from "~/components/plan/StopList";
import { RouteMap } from "~/components/plan/RouteMap";
import { TopicForm } from "~/components/plan/TopicForm";
import "./FrontPage.css";
import { LessonPicture } from "./LessonPicture";
import { SampleWeek } from "./SampleWeek";
import { samplePlan } from "./samplePlan";

/** Everything under the top of the front page. The common questions come from the Help page. */
export function FrontPage({ children }: Readonly<{ children: ReactNode }>) {
  const plan = samplePlan();
  return (
    <>
      <section className="sheet sample">
        <h2>Get job-ready with SQL, in 30 days</h2>
        <RouteMap modules={plan.modules} label="Sample plan" />
        <div className="only-phone">
          <StopList lessons={plan.modules[1].lessons} />
        </div>
      </section>

      <section className="split">
        <div>
          <h2>Every lesson has a date</h2>
          <p>Tell us how many minutes you have. Your plan fits those days, and you always know what comes next.</p>
          <Link to="/sample">See the sample plan</Link>
        </div>
        <SampleWeek lessons={plan.lessons.slice(8, 12)} />
      </section>

      <section className="split flip">
        <LessonPicture />
        <div>
          <h2>Watch, note, check</h2>
          <p>
            Your notes stay beside the video, marked with the moment you wrote them. Stuck? Ask a question about that
            exact lesson.
          </p>
        </div>
      </section>

      <section className="before">
        <h2>Before you start</h2>
        {children}
      </section>

      <section className="last-call">
        <div>
          <h2>What do you want to learn first?</h2>
          <p>Type it now. You see the whole plan before you save it.</p>
        </div>
        <TopicForm label="Topic" placeholder="For example, spoken English" />
      </section>
    </>
  );
}
