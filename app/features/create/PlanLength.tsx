import { Button } from "~/components/common/Button";
import { addDays, dayOf, isoDay, showDay } from "~/utils/dates";
import "./PlanLength.css";

interface PlanLengthProps {
  weeks: number;
  daysPerWeek: number;
  startDate: string;
}

/** What the choices mean, before the plan is made. */
export function PlanLength({ weeks, daysPerWeek, startDate }: Readonly<PlanLengthProps>) {
  const end = addDays(dayOf(startDate || isoDay()), weeks * 7 - 1);
  return (
    <div className="plan-length">
      <p role="status">
        {daysPerWeek
          ? `${weeks * daysPerWeek} lessons over ${weeks} weeks. You finish around ${showDay(end)}.`
          : "Pick at least one study day."}
      </p>
      <Button type="submit" disabled={!daysPerWeek}>
        Make my plan
      </Button>
    </div>
  );
}
