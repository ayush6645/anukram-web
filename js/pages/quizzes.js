const main = q("main"), title = html`<h1 style="margin-bottom:22px">Quizzes</h1>`;
const dots = ({ right, questions }) => html`<span class="dots" role="img" aria-label="${right} of ${questions} right">${Array.from({ length: questions }, (_, i) => html`<i class="${i < right ? "y" : ""}"></i>`)}</span>`;
const row = (quiz) => html`<li><a href="${quizLink(quiz.lesson, quiz.youtube_id)}"><b>${quiz.lesson.title}</b>${dots(quiz)}<span class="soft">${shortDate(new Date(quiz.created_at), { day: "numeric", month: "short" })}</span></a></li>`;
const total = (list, name) => list.reduce((sum, quiz) => sum + quiz[name], 0);

show(main, async () => {
  const { waiting: next, past } = await openQuizzes(await openPlans());
  if (!next && !past.length) return put(main, html`${title}${empty("No quizzes yet", "Finish a lesson and its quiz appears here.", [["Go to Home", "home.html"]])}`);
  put(main, html`${title}${next ? html`<section class="wait"><div><h2>${next.lesson.title}</h2><p>${next.about}</p></div><a class="btn bright" href="${next.link}">${next.button}</a></section>` : ""}
    ${past.length ? html`<h2>Past quizzes</h2><p class="soft" style="margin:4px 0 10px">${past.length} taken, ${total(past, "right")} of ${total(past, "questions")} answers right.</p><ul class="list past">${past.map(row)}</ul>` : ""}`);
});
