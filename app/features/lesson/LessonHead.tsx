import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";
import { Button } from "~/components/common/Button";
import { Icon } from "~/components/common/Icon";
import { LanguageSelect } from "~/components/common/LanguageSelect";
import { toast } from "~/components/common/toast";
import { keepPlan } from "~/hooks/usePlans";
import planService from "~/services/planService";
import { planPage } from "~/utils/addresses";
import type { Language } from "~/utils/languages";
import { type StudyLesson, studyPlan, type StudyPlan } from "~/utils/studyPlan";
import "./LessonHead.css";

interface LessonHeadProps {
  plan: StudyPlan;
  lesson: StudyLesson;
  language: Language;
  onLanguage: (language: Language) => void;
}

/** What the lesson is about, the language of its video, and "Mark as done". */
export function LessonHead({ plan, lesson, language, onLanguage }: Readonly<LessonHeadProps>) {
  const { module_title, day_number, minutes } = lesson;
  return (
    <section className="lesson-head">
      <div>
        <Link className="back" to={planPage(plan.plan_id)}>
          <Icon name="back" />
          {plan.title}
        </Link>
        <h1>{lesson.title}</h1>
        <p className="soft">
          {module_title}, day {day_number} of {plan.lessons.length}, {minutes} minutes
        </p>
        <p>{lesson.goal}</p>
      </div>
      <div className="row">
        <label>
          Video in <LanguageSelect value={language} onChoose={onLanguage} />
        </label>
        {plan.status !== "draft" && <DoneButton plan={plan} lesson={lesson} />}
      </div>
    </section>
  );
}

function DoneButton({ plan, lesson }: Readonly<{ plan: StudyPlan; lesson: StudyLesson }>) {
  const isDone = lesson.done_at !== null;
  const mark = useMutation({
    mutationFn: (done: boolean) => planService.markLesson(plan.plan_id, lesson.lesson_id, done),
    onSuccess(changed, done) {
      keepPlan(changed);
      if (!done) return;
      const next = studyPlan(changed).here;
      const words = next ? `Lesson done. Next: ${next.title}` : "You reached the last stop. Well done!";
      toast(words, () => mark.mutate(false));
    }
  });
  return (
    <Button
      look={isDone ? "plain" : "main"}
      aria-pressed={isDone}
      busy={mark.isPending}
      onClick={() => mark.mutate(!isDone)}
    >
      <Icon name="tick" />
      {isDone ? "Done" : "Mark as done"}
    </Button>
  );
}
