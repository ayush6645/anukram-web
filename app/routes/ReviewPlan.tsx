import { useState } from "react";
import { Navigate } from "react-router";
import { Page } from "~/components/layout/Page";
import { ReviewLessons } from "~/features/create/ReviewLessons";
import { SaveBar } from "~/features/create/SaveBar";
import { useReview } from "~/features/create/useReview";
import type { SuggestedPlan } from "~/types/plan";
import { wish, type Wish } from "~/utils/wish";

export default function ReviewPlan() {
  const [made] = useState(wish.get);
  return made?.plan ? <Review made={made} plan={made.plan} /> : <Navigate to="/create" replace />;
}

function Review({ made, plan }: Readonly<{ made: Wish; plan: SuggestedPlan }>) {
  const review = useReview(made, plan);
  return (
    <Page narrow title="Check your plan">
      <h1>Check your plan</h1>
      <p className="page-intro">Rename a lesson by typing on it, or remove what you already know.</p>
      <ReviewLessons review={review} />
      <SaveBar review={review} />
    </Page>
  );
}
