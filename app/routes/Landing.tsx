import { Questions } from "~/components/common/Questions";
import { Page } from "~/components/layout/Page";
import { Film } from "~/features/film/Film";
import { QUESTIONS } from "~/features/info/questions";
import { FrontPage } from "~/features/landing/FrontPage";
import { Hero } from "~/features/landing/Hero";

export default function Landing() {
  const hero = (
    <Hero>
      <Film label="See what anukram is" />
    </Hero>
  );
  return (
    <Page className="front-page" title="Day-by-day study plans" top={hero}>
      <FrontPage>
        <Questions list={QUESTIONS.slice(0, 4)} />
      </FrontPage>
    </Page>
  );
}
