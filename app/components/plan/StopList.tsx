import { Link } from "react-router";
import { type StudyLesson, whenOf } from "~/utils/studyPlan";
import "./StopList.css";

/** Lessons as stops, one under the other. */
export function StopList({ lessons }: Readonly<{ lessons: StudyLesson[] }>) {
  return (
    <ul className={`stop-list digits line-${lessons[0].line}`}>
      {lessons.map((lesson) => (
        <li key={lesson.day_number} className={lesson.state}>
          <Link to={lesson.link}>
            <i />
            <b>{lesson.title}</b>
            <span>{whenOf(lesson)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
