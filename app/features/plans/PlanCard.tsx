import { Link } from "react-router";
import { ButtonLink } from "~/components/common/Button";
import { Menu } from "~/components/common/Menu";
import { Highlight } from "~/components/common/SearchBox";
import { planPage } from "~/utils/addresses";
import { progressOf, type StudyLesson, type StudyPlan, whenOf } from "~/utils/studyPlan";
import "./PlanCard.css";

const SHOWN_LESSONS = 4;

interface PlanCardProps {
  plan: StudyPlan;
  word: string; // from the search
  foundLessons: StudyLesson[];
  onRename: () => void;
  onDelete: () => void;
}

function whatIsNext({ status, here }: StudyPlan) {
  if (status === "draft") return "Not started yet";
  return here ? `Next: ${here.title}, ${whenOf(here).toLowerCase()}` : "Finished";
}

export function PlanCard({ plan, word, foundLessons, onRename, onDelete }: Readonly<PlanCardProps>) {
  const page = planPage(plan.plan_id);
  return (
    <article className="sheet plan-card">
      <div>
        <h2>
          <Link to={page}>
            <Highlight text={plan.title} word={word} />
          </Link>
        </h2>
        <p className="soft">{whatIsNext(plan)}</p>
      </div>
      <div className="row">
        <ButtonLink look="plain" to={page}>
          {plan.status === "draft" ? "Open" : plan.here ? "Continue" : "Look back"}
        </ButtonLink>
        <Menu label={`More for ${plan.title}`}>
          <button onClick={onRename}>Rename</button>
          <button className="delete" onClick={onDelete}>
            Delete
          </button>
        </Menu>
      </div>
      <Track plan={plan} />
      <p className="soft">{progressOf(plan)}</p>
      {foundLessons.length > 0 && (
        <ul className="found">
          {foundLessons.slice(0, SHOWN_LESSONS).map((lesson) => (
            <li key={lesson.lesson_id}>
              <Link to={lesson.link}>
                <Highlight text={lesson.title} word={word} />
              </Link>{" "}
              <span className="soft small">Day {lesson.day_number}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** One piece for each module, as long as its lessons, filled as far as they are done. */
function Track({ plan }: Readonly<{ plan: StudyPlan }>) {
  return (
    <div className="track" aria-hidden="true">
      {plan.modules.map(({ title, line, lessons }) => {
        const done = lessons.filter((lesson) => lesson.done_at).length;
        return (
          <i key={title} className={`line-${line}`} style={{ flexGrow: lessons.length }}>
            <b style={{ width: `${(done / lessons.length) * 100}%` }} />
          </i>
        );
      })}
    </div>
  );
}
