import { Link } from "react-router";
import { Icon } from "~/components/common/Icon";
import { isoDay, showDay } from "~/utils/dates";
import type { StudyPlan } from "~/utils/studyPlan";
import { type CalendarDay, calendarDays } from "./calendarDays";
import "./MonthGrid.css";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Every day of the plan, with its lesson, in the colour of the module. */
export function MonthGrid({ plan }: Readonly<{ plan: StudyPlan }>) {
  return (
    <>
      <section className="month-grid digits">
        {DAY_NAMES.map((name) => (
          <div key={name} className="day-name">
            {name}
          </div>
        ))}
        {calendarDays(plan).map((cell) => (
          <DayCell key={isoDay(cell.day)} {...cell} />
        ))}
      </section>
      <div className="module-colours">
        {plan.modules.map(({ title, line }) => (
          <span key={title} className={`line-${line}`}>
            <i />
            {title}
          </span>
        ))}
      </div>
    </>
  );
}

function DayCell({ day, lesson }: Readonly<CalendarDay>) {
  const isFirst = day.getDate() === 1;
  const number = (
    <strong className={isFirst ? "first" : ""}>
      {isFirst ? showDay(day, { day: "numeric", month: "short" }) : day.getDate()}
    </strong>
  );
  if (!lesson) return <div className="no-lesson">{number}</div>;

  const { title, link, line, done_at, minutes } = lesson;
  const isToday = isoDay(day) === isoDay();
  return (
    <Link
      to={link}
      className={`line-${line} ${done_at ? "done" : ""} ${isToday ? "today" : ""}`}
      aria-label={`${showDay(day)}: ${title}, ${done_at ? "done" : `${minutes} minutes`}`}
    >
      {number}
      {done_at && <Icon name="tick" />}
      <em>{title}</em>
    </Link>
  );
}
