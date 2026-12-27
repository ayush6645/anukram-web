import { Questions } from "~/components/common/Questions";
import { Page } from "~/components/layout/Page";
import { QUESTIONS } from "~/features/info/questions";

export default function Help() {
  return (
    <Page narrow title="Help">
      <h1 className="page-title">Help</h1>
      <Questions list={QUESTIONS} />
    </Page>
  );
}
