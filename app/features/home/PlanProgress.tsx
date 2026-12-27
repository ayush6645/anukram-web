import { Link } from "react-router";
import { planPage } from "~/utils/addresses";
import { progressOf, type StudyPlan } from "~/utils/studyPlan";
import "./PlanProgress.css";

export function PlanProgress({ plan }: Readonly<{ plan: StudyPlan }>) {
  return (
    <section className="plan-progress">
      <h3>{plan.title}</h3>
      <div className="bar">
        <i style={{ width: `${(plan.doneCount / plan.lessons.length) * 100}%` }} />
      </div>
      <p className="soft">{progressOf(plan)} done</p>
      <p>
        <Link to={planPage(plan.plan_id)}>See the whole route</Link>
      </p>
    </section>
  );
}
