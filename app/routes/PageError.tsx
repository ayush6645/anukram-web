import { Button } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Page } from "~/components/layout/Page";

/** Shown when a page breaks, or when its code cannot be loaded. */
export default function PageError() {
  return (
    <Page narrow title="This page did not open">
      <EmptyState title="This page did not open" text="Check your connection and try again.">
        <Button onClick={() => location.reload()}>Try again</Button>
      </EmptyState>
    </Page>
  );
}
