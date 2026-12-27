import "./PrivacyText.css";

const PARTS = {
  keep: "What we keep",
  send: "What we send to others",
  cookies: "Cookies",
  leave: "Leaving",
  terms: "Terms"
};

export function PrivacyText() {
  return (
    <article className="privacy">
      <h1>Privacy and terms</h1>
      <p className="soft">Last updated 26 December 2026. This is a draft and will be checked before a public launch.</p>
      <nav aria-label="On this page" className="row">
        {Object.entries(PARTS).map(([id, title]) => (
          <a key={id} href={`#${id}`}>
            {title}
          </a>
        ))}
      </nav>

      <h2 id="keep">{PARTS.keep}</h2>
      <p>
        Your name, email, plans, notes and quizzes, your questions to the AI with its answers, and your likes and
        comments on our videos. We also count how often you use the AI each day, and keep the internet address of
        sign-in tries for a short time to stop attacks. We do not ask for your phone number or date of birth.
      </p>
      <p>If you try the demo without an account, what you do there stays in your browser tab. We do not receive it.</p>

      <h2 id="send">{PARTS.send}</h2>
      <p>
        Your topic, and your questions with the earlier ones of the same lesson, go to Google's AI, which writes your
        plan and answers. We use Gemini's free plan, so Google may use what you type to improve its products. Please do
        not type anything private there. Videos and video search come from YouTube: see the{" "}
        <a href="https://www.youtube.com/t/terms">YouTube terms</a> and the{" "}
        <a href="https://policies.google.com/privacy">Google privacy policy</a>.
      </p>

      <h2 id="cookies">{PARTS.cookies}</h2>
      <p>We use one cookie, to keep you signed in. We do not use cookies for advertising.</p>

      <h2 id="leave">{PARTS.leave}</h2>
      <p>
        You can delete your plans and notes at any time. Deleting the whole account from Settings comes before the
        public launch.
      </p>

      <h2 id="terms">{PARTS.terms}</h2>
      <p>
        Lessons and answers are written by AI and can be wrong, so check anything important. Do not use anukram to break
        the law or to harm others.
      </p>
    </article>
  );
}
