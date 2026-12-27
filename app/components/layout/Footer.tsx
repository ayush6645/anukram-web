import { Link } from "react-router";
import "./Footer.css";
import { Logo } from "./Logo";

const CODE = "https://github.com/ayush6645/anukram-web";

const LINKS: Record<string, [name: string, address: string][]> = {
  Start: [
    ["Make a plan", "/create"],
    ["Try the demo", "/demo"],
    ["Sample plan", "/sample"],
    ["Sign in", "/sign-in"],
    ["Create an account", "/sign-up"]
  ],
  Help: [["Common questions", "/help"]],
  About: [
    ["About this project", "/about"],
    ["Privacy", "/privacy"],
    ["Terms", "/privacy#terms"],
    ["Cookies", "/privacy#cookies"],
    ["Code on GitHub", CODE]
  ]
};

/** The end of every public page: the route runs into its last stop. */
export function Footer() {
  return (
    <footer className="footer">
      <svg viewBox="0 0 1216 54" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <path d="M-1400 27H1180" stroke="var(--l1)" strokeWidth="12" />
        <circle cx="1180" cy="27" r="18" fill="var(--here)" stroke="var(--on-sign)" strokeWidth="7" />
      </svg>
      <div className="columns">
        <div>
          <Link to="/" aria-label="anukram, front page">
            <Logo />
          </Link>
          <p>A lesson for each day, a video in your language, and an AI to ask.</p>
        </div>
        {Object.entries(LINKS).map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([name, address]) => (
                <li key={name}>
                  <Link to={address}>{name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="last">
        <p>© 2026 anukram. Lessons are written with AI, so check anything important.</p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
