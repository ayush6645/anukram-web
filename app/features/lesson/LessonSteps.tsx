import { Link } from "react-router";
import type { StudyLesson, StudyPlan } from "~/utils/studyPlan";
import "./LessonSteps.css";

/** To the lesson before this one, and to the one after it. */
export function LessonSteps({ plan, lesson }: Readonly<{ plan: StudyPlan; lesson: StudyLesson }>) {
  const at = plan.lessons.indexOf(lesson);
  const steps: [string, StudyLesson | undefined][] = [
    ["Previous", plan.lessons[at - 1]],
    ["Next", plan.lessons[at + 1]]
  ];
  return (
    <nav className="lesson-steps" aria-label="Lessons">
      {steps.map(
        ([words, near]) =>
          near && (
            <Link key={words} className={words.toLowerCase()} to={near.link}>
              <span>{words}</span> <b>{near.title}</b>
            </Link>
          )
      )}
    </nav>
  );
}
