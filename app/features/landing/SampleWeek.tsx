import { dayOf, showDay } from "~/utils/dates";
import type { StudyLesson } from "~/utils/studyPlan";
import "./SampleWeek.css";

/** Some days of the sample plan. The first one is today. */
export function SampleWeek({ lessons }: Readonly<{ lessons: StudyLesson[] }>) {
  return (
    <div className="sample-week digits">
      {lessons.map(({ day_number, title, state, study_date }) => {
        const day = dayOf(study_date!);
        return (
          <div key={day_number} className={state}>
            {showDay(day, { weekday: "long" })}
            <strong>{day.getDate()}</strong>
            {title}
          </div>
        );
      })}
    </div>
  );
}
