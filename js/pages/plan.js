const main = q("main");
function draw(plan) {
  if (plan.status !== "draft") store.set("plan", plan.plan_id);
  document.title = `${plan.title} | anukram`;
  const words = plan.status === "draft" ? `${plan.lessons.length} lessons. Not started yet.` : plan.here ? `${progress(plan)} done. You arrive on ${shortDate(plan.end)}.` : `${progress(plan)} done. You reached the last stop.`;
  const button = plan.status === "draft" ? html`<button class="btn" id="start">Start today</button>` : plan.here ? html`<a class="btn" href="${link(plan.here)}">${icon("play")}Continue day ${plan.here.day}</a>` : html`<a class="btn" href="create.html">Plan what comes next</a>`;
  put(main, html`<div class="head"><div><h1>${plan.title}</h1><p class="soft">${words}</p></div><div class="row">${button}</div></div>
    <div class="sheet mapbox wide"><svg class="map" role="group" aria-label="Your plan as a route map"></svg></div>
    <section class="mods">${plan.modules.map((m) => html`<div><h2 class="plate" style="--line:var(--l${m.m})">${m.title}</h2>${stops(m.lessons)}</div>`)}</section>`);
  routeMap(q(".map"), plan);
  q("#start")?.addEventListener("click", (e) => run(e.target, "Starting", async () => draw(prepare(await call("POST", `learning/plans/${plan.plan_id}/start`, { start_date: TODAY })))));
}
if (PARAMS.has("id")) show(main, async () => draw(await openPlan(PARAMS.get("id")))); else location.replace("plans.html");
