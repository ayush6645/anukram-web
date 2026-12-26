const made = wish.get();
if (!made?.plan) location.replace("create.html");
else {
  const { plan, answers, request_key } = made, mods = q("#mods");
  put(mods, plan.modules.map((m, i) => html`<section class="mod"><div class="plate" style="--line:var(--l${lineOf(i + 1)})">${m.title}</div><ul class="list">${m.lessons.map((l, k) => html`<li data-at="${i},${k}"><input value="${l.title}" maxlength="120" aria-label="Lesson name"><button aria-label="Remove ${l.title}">Remove</button></li>`)}</ul></section>`));
  const count = () => { const n = all("li", mods).length; q("#count").textContent = `${n} lesson${n === 1 ? "" : "s"}`; q("#save").disabled = !n; };
  count();
  mods.addEventListener("click", (e) => {
    const li = e.target.closest("li"); if (!li || !e.target.matches("button")) return;
    const next = li.nextSibling, list = li.parentNode; li.remove(); count();
    toast("Lesson removed", "Undo", () => { list.insertBefore(li, next?.parentNode === list ? next : null); count(); });
  });
  /** A renamed lesson gets a new goal too, because the goal chooses its videos. */
  const lesson = (li) => {
    const [i, k] = li.dataset.at.split(","), old = plan.modules[i].lessons[k], title = q("input", li).value.trim() || old.title;
    return { title, goal: title === old.title ? old.goal : title, minutes: answers.minutes_per_day };
  };
  q("#save").addEventListener("click", (e) => run(e.target, "Saving", async () => {
    const modules = all(".mod", mods).map((box, i) => ({ title: plan.modules[i].title, lessons: all("li", box).map(lesson) })).filter((m) => m.lessons.length);
    const { plan_id } = await call("POST", "learning/plans", { ...answers, title: plan.title, modules, request_key });
    await call("POST", `learning/plans/${plan_id}/start`, { start_date: answers.start_date });
    store.set("plan", plan_id); wish.clear(); location.assign(`plan.html?id=${plan_id}`);
  }));
}
