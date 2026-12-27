import { ButtonLink } from "~/components/common/Button";

const BUILT_WITH = {
  Website: "React and TypeScript",
  Services: "Python with FastAPI: one for accounts, one for lessons, one for AI",
  Database: "PostgreSQL",
  AI: "Google Gemini"
};

export function AboutText() {
  return (
    <>
      <section>
        <h2>The problem</h2>
        <p>
          Good free lessons are everywhere, but they come in no order. Many people stop because they do not know what to
          learn next.
        </p>
      </section>
      <section>
        <h2>The idea</h2>
        <p>
          anukram means "order" in Hindi. You name a topic, and it makes a plan with one lesson for each day. Each
          lesson has a video, a place for notes, and a short quiz.
        </p>
      </section>
      <section>
        <h2>Why a route map</h2>
        <p>
          A metro map shows a long trip in one look: where you are, what comes next, and where it ends. A learning plan
          needs the same three things.
        </p>
      </section>
      <section>
        <h2>How it is built</h2>
        <dl>
          {Object.entries(BUILT_WITH).map(([part, tools]) => (
            <div key={part}>
              <dt>{part}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>See for yourself</h2>
        <div className="row">
          <ButtonLink to="/demo">Try the demo</ButtonLink>
          <a href="https://github.com/ayush6645/anukram-web">Code on GitHub</a>
        </div>
      </section>
    </>
  );
}
