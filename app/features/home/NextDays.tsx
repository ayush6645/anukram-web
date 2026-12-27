import { Link } from "react-router";
import { Icon } from "~/components/common/Icon";
import { dayOf, showDay } from "~/utils/dates";
import type { StudyLesson } from "~/utils/studyPlan";
import "./NextDays.css";

export function NextDays({ lessons }: Readonly<{ lessons: StudyLesson[] }>) {
  return (
    <section className="sheet next-days">
      <h2>Your next days</h2>
      <ul className="list">
        {lessons.map(({ lesson_id, state, link, study_date, title }) => {
          const day = dayOf(study_date!);
          return (
            <li key={lesson_id} className={state}>
              <Link to={link}>
                <span>{showDay(day, { weekday: "short" })}</span>
                <span>{day.getDate()}</span>
                <b>{title}</b>
                {state === "done" && <Icon name="tick" label="Done" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
