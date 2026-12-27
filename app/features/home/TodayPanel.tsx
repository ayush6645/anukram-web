import { Link } from "react-router";
import { ButtonLink } from "~/components/common/Button";
import { Icon } from "~/components/common/Icon";
import { dayOf, isoDay, showDay } from "~/utils/dates";
import type { StudyLesson, StudyPlan } from "~/utils/studyPlan";
import { around } from "./around";
import "./TodayPanel.css";

interface TodayPanelProps {
  plan: StudyPlan;
  lesson: StudyLesson;
}

/** What to study now, or when the next lesson comes. */
export function TodayPanel({ plan, lesson }: Readonly<TodayPanelProps>) {
  const today = isoDay();
  const day = lesson.study_date!;
  const isLater = day > today;
  const isDoneToday = plan.lessons.some((other) => other.study_date === today && other.done_at);
  const module = plan.modules.find(({ lessons }) => lessons.includes(lesson))!;
  const whenNext = showDay(dayOf(day), { weekday: "long", day: "numeric", month: "long" });

  const title = !isLater ? lesson.title : isDoneToday ? "Done for today" : "No lesson today";
  const button = isLater ? "Do it now" : lesson.isMissed ? "Catch up" : "Start today's lesson";

  return (
    <section className="today-panel">
      <h1>{title}</h1>
      <p>{isLater ? `Next is ${lesson.title}, on ${whenNext}.` : lesson.goal}</p>
      <div className="row">
        <ButtonLink look="bright" to={lesson.link}>
          <Icon name="play" />
          {button}
        </ButtonLink>
        <span>{lesson.minutes} minutes</span>
      </div>
      <div className="stops">
        {around(module.lessons, lesson, 8).map((stop) => (
          <Link key={stop.lesson_id} className={stop.state} to={stop.link}>
            <i />
            {stop.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
