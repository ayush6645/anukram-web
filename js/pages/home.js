const main = q("main");
const panel = (plan) => {
  const l = plan.here, rest = l.study_date > TODAY, isDone = plan.lessons.some((x) => x.study_date === TODAY && x.done_at);
  const about = rest ? `Next is ${l.title}, on ${shortDate(l.date, { weekday: "long", day: "numeric", month: "long" })}.` : l.goal;
  return html`<section class="today-panel"><h1>${!rest ? l.title : isDone ? "Done for today" : "No lesson today"}</h1><p class="about">${about}</p><div class="row"><a class="btn bright" href="${link(l)}">${icon("play")}${rest ? "Do it now" : l.missed ? "Catch up" : "Start today's lesson"}</a><span>${l.minutes} minutes</span></div>
    <div class="line wide">${around(plan.modules.find((m) => m.lessons.includes(l)).lessons, l, 8).map((x) => html`<a class="${x.state}" href="${link(x)}"><i></i>${x.title}</a>`)}</div></section>`;
};
/** A few lessons with the current one among them. */
const around = (lessons, l, n) => { const at = Math.max(0, Math.min(lessons.indexOf(l) - 2, lessons.length - n)); return lessons.slice(at, at + n); };
const row = (l) => html`<li class="${l.state}"><a href="${link(l)}"><span>${shortDate(l.date, { weekday: "short" })}</span><span class="num">${l.date.getDate()}</span><b>${l.title}</b>${l.state === "done" ? icon("tick", "Done") : ""}</a></li>`;
const side = (plan) => html`<section class="plan"><h3>${plan.title}</h3><div class="bar"><i style="width:${(plan.done / plan.lessons.length) * 100}%"></i></div><p class="soft">${progress(plan)} done</p><p style="margin-top:8px"><a href="plan.html?id=${plan.plan_id}">See the whole route</a></p></section>`;

const quizCard = ({ lesson, about, link: href, button }) => html`<section class="quiz"><h3>One quiz is waiting</h3><p>${lesson.title}. ${about}.</p><a class="btn" href="${href}">${button}</a></section>`;

function usual(plan, quiz) {
  const missed = plan.lessons.filter((l) => l.missed).length;
  put(main, html`${missed ? html`<p class="notice" style="margin-bottom:20px"><span>You missed ${missed} lesson${missed === 1 ? "" : "s"}. No problem: go on from here.</span></p>` : ""}${panel(plan)}
    <div class="two"><section class="sheet"><h2 style="margin-bottom:8px">Your next days</h2><ul class="list days">${around(plan.lessons, plan.here, 7).map(row)}</ul></section><div>${quiz ? quizCard(quiz) : ""}${side(plan)}</div></div>`);
}
const finished = (plan) => put(main, html`<section class="first"><h1>You reached the last stop</h1><p>${plan.title}: all ${plan.lessons.length} lessons done.</p><div class="row"><a class="btn bright" href="create.html">Plan what comes next</a></div></section>`);
const first = ({ name }, hasDraft) => put(main, html`<section class="first"><h1>Welcome, ${name}. Where to first?</h1><p>Name anything you want to learn. You will get a plan with one lesson a day.</p><form action="create.html"><input name="topic" maxlength="120" required placeholder="For example, SQL for a data job" aria-label="Topic"><button class="btn bright">Make my plan</button></form></section><p style="margin-top:22px">${hasDraft ? html`You have a plan that has not started. <a href="plans.html">Open your plans</a>` : html`Not sure yet? <a href="sample.html">Look at a sample plan</a>`}</p>`);

show(main, async () => {
  const [who, plans] = await Promise.all([user, openPlans()]), plan = mainPlan(plans);
  const { waiting: quiz } = plan ? await openQuizzes(plans).catch(() => ({})) : {}; // Home also works without it
  if (!plan) first(who, plans.length > 0); else if (plan.here) usual(plan, quiz); else finished(plan);
});
