import { TextButton } from "~/components/common/Button";
import { lineOf } from "~/utils/studyPlan";
import "./ReviewLessons.css";
import type { Review } from "./useReview";

/** Every module with its lessons. A lesson gets another name by typing on it. */
export function ReviewLessons({ review }: Readonly<{ review: Review }>) {
  return review.modules.map(({ title, lessons }, at) => (
    <section key={title} className="review-lessons">
      <h2 className={`plate line-${lineOf(at + 1)}`}>{title}</h2>
      <ul className="list">
        {lessons.map(({ id, name, title: oldName }) => (
          <li key={id}>
            <input
              aria-label="Lesson name"
              maxLength={120}
              value={name}
              onChange={(event) => review.rename(id, event.target.value)}
            />
            <TextButton aria-label={`Remove ${oldName}`} onClick={() => review.remove(id)}>
              Remove
            </TextButton>
          </li>
        ))}
      </ul>
    </section>
  ));
}
