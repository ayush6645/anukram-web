import { Page } from "~/components/layout/Page";
import { LineEnd } from "~/features/info/LineEnd";

export default function NotFound() {
  return (
    <Page className="line-end" title="Page not found">
      <LineEnd />
    </Page>
  );
}
