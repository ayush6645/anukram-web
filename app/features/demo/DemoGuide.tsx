import { Link, matchPath, useLocation } from "react-router";
import { ButtonLink } from "~/components/common/Button";
import { CHOICES, LESSON_DAY } from "~/services/demo/demoState";
import "./DemoGuide.css";

const LOOK_AROUND = { step: "Demo", words: "Look around. What you do here stays in this tab." };

/** What to do on each page. */
const GUIDE: Record<string, typeof LOOK_AROUND> = {
  "/create": {
    step: "Step 1 of 5",
    words: `The topic to search is "${CHOICES.topic}". Everything is filled in, so just press "Make my plan".`
  },
  "/building": { step: "Step 1 of 5", words: "Our AI wrote this plan earlier, so you do not have to wait." },
  "/review": {
    step: "Step 2 of 5",
    words: 'This is the plan our AI wrote. Press "Save and start" at the bottom.'
  },
  "/plans/:planId": {
    step: "Step 3 of 5",
    words: `Your route is ready. In the demo you begin on day ${LESSON_DAY}: press "Continue day ${LESSON_DAY}".`
  },
  "/plans/:planId/lessons/:lessonId": {
    step: "Step 4 of 5",
    words: 'Watch the video our AI picked and read its summary. Open "Ask AI" and choose a question. Then open "Quiz".'
  },
  "/plans/:planId/lessons/:lessonId/quiz": {
    step: "Step 5 of 5",
    words: "Answer the questions. Each answer links to its moment in the video."
  }
};

/** Under the header while someone tries the demo. */
export default function DemoGuide() {
  const { pathname } = useLocation();
  const page = Object.keys(GUIDE).find((address) => matchPath(address, pathname));
  const { step, words } = page ? GUIDE[page] : LOOK_AROUND;
  return (
    <aside className="demo-guide" aria-label="Demo guide">
      <p>
        <b>{step}</b> {words}
      </p>
      <div>
        Please sign up if you would like to explore. <ButtonLink to="/sign-up">Sign up</ButtonLink>
        <Link to="/">Leave the demo</Link>
      </div>
    </aside>
  );
}
