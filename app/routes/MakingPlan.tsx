import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Button, ButtonLink } from "~/components/common/Button";
import { Page } from "~/components/layout/Page";
import { PlanOnItsWay } from "~/features/create/PlanOnItsWay";
import planService from "~/services/planService";
import { wish, type Wish } from "~/utils/wish";

export default function MakingPlan() {
  const [made] = useState(wish.get);
  if (!made) return <Navigate to="/create" replace />;
  if (made.plan) return <Navigate to="/review" replace />;
  return <Making made={made} />;
}

function Making({ made }: Readonly<{ made: Wish }>) {
  const { topic, level, weeks, study_days, minutes_per_day } = made.answers;
  const lessons = weeks * study_days.length;
  const navigate = useNavigate();
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["suggested plan", made.request_key],
    queryFn: () => planService.suggest({ topic, level, lessons, minutes: minutes_per_day }),
    staleTime: Infinity
  });

  useEffect(() => {
    if (!data) return;
    wish.set({ ...made, plan: data });
    navigate("/review", { replace: true });
  }, [data, made, navigate]);

  if (error && !isFetching)
    return (
      <Page narrow title="Your plan is not ready">
        <h1>Your plan is not ready</h1>
        <p className="page-intro" role="alert">
          {error.message}
        </p>
        <div className="row">
          <Button onClick={() => refetch()}>Try again</Button>
          <ButtonLink look="plain" to="/create">
            Change my answers
          </ButtonLink>
        </div>
      </Page>
    );
  return (
    <Page narrow title="Making your plan">
      <h1>Making your plan</h1>
      <p className="page-intro" role="status">
        {topic}. The AI is choosing {lessons} lessons. This takes about 10 seconds, sometimes a minute.
      </p>
      <PlanOnItsWay />
      <ButtonLink look="plain" to="/create">
        Cancel
      </ButtonLink>
    </Page>
  );
}
