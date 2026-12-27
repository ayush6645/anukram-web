import { useState } from "react";
import { StopList } from "~/components/plan/StopList";
import { remembered } from "~/utils/storage";
import type { StudyPlan } from "~/utils/studyPlan";
import { MonthGrid } from "./MonthGrid";
import "./PlanCalendar.css";

const NEXT_LESSONS = 7;

interface PlanCalendarProps {
  plans: StudyPlan[]; // that have started
  first: StudyPlan; // the one that opens by itself
}

export function PlanCalendar({ plans, first }: Readonly<PlanCalendarProps>) {
  const [planId, setPlanId] = useState(first.plan_id);
  const plan = plans.find(({ plan_id }) => plan_id === planId) ?? first;
  const next = plan.lessons.filter((lesson) => !lesson.done_at).slice(0, NEXT_LESSONS);

  function choose(id: string) {
    setPlanId(id);
    remembered.set("plan", id);
  }

  return (
    <>
      <div className="head">
        <h1>Calendar</h1>
        <label className="calendar-plan">
          Plan{" "}
          <select value={plan.plan_id} onChange={(event) => choose(event.target.value)}>
            {plans.map(({ plan_id, title }) => (
              <option key={plan_id} value={plan_id}>
                {title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <MonthGrid plan={plan} />
      {next.length > 0 && (
        <section className="calendar-next only-phone">
          <h2>Next lessons</h2>
          <StopList lessons={next} />
        </section>
      )}
    </>
  );
}
