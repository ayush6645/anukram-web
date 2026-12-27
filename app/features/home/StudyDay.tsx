import { Notice } from "~/components/common/Notice";
import { useQuizzes } from "~/hooks/useQuizzes";
import type { StudyLesson, StudyPlan } from "~/utils/studyPlan";
import { count } from "~/utils/words";
import { around } from "./around";
import { NextDays } from "./NextDays";
import { PlanProgress } from "./PlanProgress";
import { QuizCard } from "./QuizCard";
import "./StudyDay.css";
import { TodayPanel } from "./TodayPanel";

interface StudyDayProps {
  plans: StudyPlan[];
  plan: StudyPlan; // the main one
  lesson: StudyLesson; // where the student is
}

/** Home on a usual day. It also works when the quizzes do not load. */
export function StudyDay({ plans, plan, lesson }: Readonly<StudyDayProps>) {
  const { data: quizzes } = useQuizzes(plans);
  const missed = plan.lessons.filter((other) => other.isMissed).length;
  return (
    <>
      {missed > 0 && <Notice text={`You missed ${count(missed, "lesson")}. No problem: go on from here.`} />}
      <TodayPanel plan={plan} lesson={lesson} />
      <div className="study-day">
        <NextDays lessons={around(plan.lessons, lesson, 7)} />
        <div>
          {quizzes?.waiting && <QuizCard quiz={quizzes.waiting} />}
          <PlanProgress plan={plan} />
        </div>
      </div>
    </>
  );
}
