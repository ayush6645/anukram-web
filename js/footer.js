// The footer of every public page. Change a link here and it changes on all of them.
const FOOTER = [
  ["Start", [["Make a plan", "create.html"], ["Try the demo", "demo.html"], ["Sample plan", "sample.html"], ["Sign in", "sign-in.html"], ["Create an account", "sign-up.html"]]],
  ["Help", [["Common questions", "help.html"]]],
  ["About", [["About this project", "about.html"], ["Privacy", "privacy.html"], ["Terms", "privacy.html#terms"], ["Cookies", "privacy.html#cookies"], ["Code on GitHub", "https://github.com/ayush6645/anukram-web"]]],
];
document.body.insertAdjacentHTML("beforeend", `<footer class="foot"><svg class="rail" viewBox="0 0 1216 54" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M-1400 27H1180" stroke="var(--l1)" stroke-width="12"/><circle cx="1180" cy="27" r="18" fill="var(--here)" stroke="var(--on-sign)" stroke-width="7"/></svg><div class="cols"><div><a href="./" aria-label="anukram, front page" style="display:inline-block">${logoWord()}</a><p class="about">A lesson for each day, a video in your language, and an AI to ask.</p></div>${FOOTER.map(([t, l]) => `<nav aria-label="${t}"><h2>${t}</h2><ul>${l.map(([n, h]) => `<li><a href="${h}">${n}</a></li>`).join("")}</ul></nav>`).join("")}</div><div class="last"><p>© 2026 anukram. Lessons are written with AI, so check anything important.</p><a href="#">Back to top</a></div></footer>`);
