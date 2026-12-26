const list = q("#list"), rename = q("#rename"), gone = q("#gone");
let plans = [];
const next = (p) => (p.status === "draft" ? "Not started yet" : p.here ? `Next: ${p.here.title}, ${whenOf(p.here).toLowerCase()}` : "Finished");
const card = (p) => html`<article class="sheet p" data-id="${p.plan_id}"><div><h2><a href="plan.html?id=${p.plan_id}">${p.title}</a></h2><p class="soft">${next(p)}</p></div>
  <div class="row"><a class="btn plain" href="plan.html?id=${p.plan_id}">${p.status === "draft" ? "Open" : p.here ? "Continue" : "Look back"}</a><details><summary aria-label="More for ${p.title}">${icon("more")}</summary><div><button class="ren">Rename</button><button class="del">Delete</button></div></details></div>
  <div class="track" aria-hidden="true">${p.modules.map((m) => html`<i style="--n:${m.lessons.length};--d:${(m.lessons.filter((l) => l.done_at).length / m.lessons.length) * 100}%;--line:var(--l${m.m})"></i>`)}</div><p class="soft">${progress(p)}</p></article>`;

function draw() {
  if (plans.length) return put(list, plans.map(card));
  q(".find").hidden = true; q(".find").style.display = "none";
  put(list, empty("You have no plans yet", "Name a topic and you get one short lesson for each study day.", [["Make my first plan", "create.html"], ["Look at a sample", "sample.html", "plain"]]));
}
const load = () => show(list, async () => { plans = await openPlans(); draw(); });

/** Shows only plans with the word in their name or in a lesson. */
function search(word) {
  let found = 0;
  plans.forEach((p) => {
    const el = q(`[data-id="${p.plan_id}"]`); if (!el) return; q(".hits", el)?.remove();
    const inName = highlight(q("h2 a", el), word) >= 0, hits = word ? p.lessons.filter((l) => l.title.toLowerCase().includes(word.toLowerCase())) : [];
    el.style.display = !word || inName || hits.length ? "" : "none"; found += hits.length + (inName ? 1 : 0);
    if (hits.length) { add(el, "beforeend", html`<ul class="hits">${hits.slice(0, 4).map((l) => html`<li><a href="${link(l)}">${l.title}</a> <span class="soft small">Day ${l.day}</span></li>`)}</ul>`); all(".hits a", el).forEach((a) => highlight(a, word)); }
  });
  return found;
}

let plan;
list.addEventListener("click", (e) => {
  if (!e.target.matches(".ren, .del")) return;
  plan = plans.find((p) => p.plan_id === e.target.closest("article").dataset.id); e.target.closest("details").open = false;
  const box = e.target.matches(".ren") ? rename : gone; box.returnValue = "";
  q("[name=title]").value = plan.title; box.showModal();
});
rename.addEventListener("close", () => { if (rename.returnValue === "yes") run(null, "", async () => { await call("PATCH", `learning/plans/${plan.plan_id}`, { title: q("[name=title]").value }); toast("Name saved"); await load(); }); });
gone.addEventListener("close", () => { if (gone.returnValue === "yes") run(null, "", async () => { await call("DELETE", `learning/plans/${plan.plan_id}`); toast("Plan deleted"); await load(); }); });
await load();
finder(q(".find input"), q("#none"), search);
