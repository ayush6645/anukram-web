import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Icon } from "~/components/common/Icon";
import { SearchBox, SearchResult } from "~/components/common/SearchBox";
import { toast } from "~/components/common/toast";
import { PLANS, queryClient } from "~/hooks/queryClient";
import { placeOf, useSearch } from "~/hooks/useSearch";
import planService from "~/services/planService";
import type { StudyPlan } from "~/utils/studyPlan";
import { PlanCard } from "./PlanCard";
import { DeleteDialog, RenameDialog } from "./PlanDialogs";
import "./PlanList.css";

/** Where the word is: in the name of the plan, and in which of its lessons. */
function findIn(plan: StudyPlan, word: string) {
  const isInName = placeOf(word, plan.title) >= 0;
  const lessons = plan.lessons.filter((lesson) => placeOf(word, lesson.title) >= 0);
  return { plan, lessons, count: lessons.length + (isInName ? 1 : 0) };
}

/** All plans, with a search, and dialogs to rename and delete one. */
export function PlanList({ plans }: Readonly<{ plans: StudyPlan[] }>) {
  const search = useSearch();
  const [dialog, setDialog] = useState<{ about: "rename" | "delete"; plan: StudyPlan } | null>(null);

  const finish = (words: string) => {
    toast(words);
    return queryClient.invalidateQueries({ queryKey: PLANS });
  };
  const rename = useMutation({
    mutationFn: ({ plan, title }: { plan: StudyPlan; title: string }) => planService.rename(plan.plan_id, title),
    onSuccess: () => finish("Name saved")
  });
  const remove = useMutation({
    mutationFn: (plan: StudyPlan) => planService.remove(plan.plan_id),
    onSuccess: () => finish("Plan deleted")
  });

  const found = plans.map((plan) => findIn(plan, search.word));
  const shown = search.word ? found.filter(({ count }) => count > 0) : found;
  const close = () => setDialog(null);

  return (
    <div className="plan-list">
      <div className="find">
        <Icon name="find" />
        <SearchBox label="Search plans and lessons" search={search} />
      </div>
      <SearchResult search={search} found={found.reduce((sum, { count }) => sum + count, 0)} />

      {shown.map(({ plan, lessons }) => (
        <PlanCard
          key={plan.plan_id}
          plan={plan}
          word={search.word}
          foundLessons={lessons}
          onRename={() => setDialog({ about: "rename", plan })}
          onDelete={() => setDialog({ about: "delete", plan })}
        />
      ))}

      {dialog?.about === "rename" && (
        <RenameDialog
          title={dialog.plan.title}
          onSave={(title) => {
            close();
            rename.mutate({ plan: dialog.plan, title });
          }}
          onClose={close}
        />
      )}
      {dialog?.about === "delete" && (
        <DeleteDialog
          onDelete={() => {
            close();
            remove.mutate(dialog.plan);
          }}
          onClose={close}
        />
      )}
    </div>
  );
}
