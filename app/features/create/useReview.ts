import { useState } from "react";
import { toast } from "~/components/common/toast";
import type { NewPlan, SuggestedPlan } from "~/types/plan";
import type { Wish } from "~/utils/wish";

/** The plan of the AI, with the lessons that the student renamed or removed. */
export function useReview({ answers, request_key }: Wish, plan: SuggestedPlan) {
  const [names, setNames] = useState<Record<string, string>>({});
  const [removed, setRemoved] = useState<string[]>([]);

  const modules = plan.modules.map(({ title, lessons }, module) => ({
    title,
    lessons: lessons
      .map((lesson, at) => ({ ...lesson, id: `${module}.${at}` }))
      .map((lesson) => ({ ...lesson, name: names[lesson.id] ?? lesson.title }))
      .filter((lesson) => !removed.includes(lesson.id))
  }));

  function remove(id: string) {
    setRemoved((ids) => [...ids, id]);
    toast("Lesson removed", () => setRemoved((ids) => ids.filter((other) => other !== id)));
  }

  /** A renamed lesson gets a new goal too, because the goal chooses its videos. */
  function newPlan(): NewPlan {
    const filled = modules.filter(({ lessons }) => lessons.length > 0);
    return {
      ...answers,
      request_key,
      title: plan.title,
      modules: filled.map(({ title, lessons }) => ({
        title,
        lessons: lessons.map((lesson) => {
          const name = lesson.name.trim() || lesson.title;
          const goal = name === lesson.title ? lesson.goal : name;
          return { title: name, goal, minutes: answers.minutes_per_day };
        })
      }))
    };
  }

  return {
    modules,
    count: modules.reduce((sum, { lessons }) => sum + lessons.length, 0),
    rename: (id: string, name: string) => setNames((old) => ({ ...old, [id]: name })),
    remove,
    newPlan
  };
}

export type Review = ReturnType<typeof useReview>;
