const main = q("main"), DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cell = (day, l) => {
  const first = day.getDate() === 1, number = html`<strong ${first ? raw('class="first"') : ""}>${first ? shortDate(day, { day: "numeric", month: "short" }) : day.getDate()}</strong>`;
  if (!l) return html`<div class="off">${number}</div>`;
  const here = isoDay(day) === TODAY ? "today" : "";
  return html`<a href="${link(l)}" class="${l.state === "done" ? "done" : ""} ${here}" style="--tint:var(--t${l.m});--line:var(--l${l.m})" aria-label="${shortDate(day)}: ${l.title}, ${l.done_at ? "done" : `${l.minutes} minutes`}">${number}${l.done_at ? icon("tick") : ""}<em>${l.title}</em></a>`;
};
/** Whole weeks, from the Monday of the first lesson to the Sunday of the last. */
function days(plan) {
  const day = new Date(plan.lessons[0].date), end = new Date(plan.end), byDate = new Map(plan.lessons.map((l) => [l.study_date, l])), cells = [];
  day.setDate(day.getDate() - (day.getDay() + 6) % 7); end.setDate(end.getDate() + (7 - end.getDay()) % 7);
  for (; day <= end; day.setDate(day.getDate() + 1)) cells.push(cell(new Date(day), byDate.get(isoDay(day))));
  return cells;
}
function draw(plans, plan) {
  const next = plan.lessons.filter((l) => !l.done_at).slice(0, 7);
  put(main, html`<div class="head"><h1>Calendar</h1><label>Plan <select style="margin-left:6px;max-width:230px">${plans.map((p) => html`<option value="${p.plan_id}" ${p === plan ? raw("selected") : ""}>${p.title}</option>`)}</select></label></div>
    <section class="grid">${DAY_NAMES.map((d) => html`<div class="wd">${d}</div>`)}${days(plan)}</section>
    <div class="key">${plan.modules.map((m) => html`<span style="--line:var(--l${m.m})"><i></i>${m.title}</span>`)}</div>
    ${next.length ? html`<section class="phone"><h2>Next lessons</h2>${stops(next)}</section>` : ""}`);
  q("select").addEventListener("change", (e) => { store.set("plan", e.target.value); draw(plans, plans.find((p) => p.plan_id === e.target.value)); });
}
show(main, async () => {
  const plans = (await openPlans()).filter((p) => p.status !== "draft"), plan = plans.find((p) => p.plan_id === store.get("plan")) ?? mainPlan(plans);
  if (plan) draw(plans, plan);
  else put(main, html`<h1 style="margin-bottom:24px">Calendar</h1>${empty("No lessons to show", "When you start a plan, each lesson gets a day here.", [["Make a plan", "create.html"]])}`);
});
