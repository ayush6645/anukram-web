const made = wish.get();
if (!made) location.replace("create.html");
else if (made.plan) location.replace("review.html");
else {
  const { topic, level, minutes_per_day, weeks, study_days } = made.answers, lessons = weeks * study_days.length;
  q("#topic").textContent = `${topic}. The AI is choosing ${lessons} lessons. This takes about 10 seconds, sometimes a minute.`;
  put(q(".b"), html`${loader("Making your plan")}${[70, 62, 54].map((width, i) => html`<section class="wait"><div class="plate">${i ? "Waiting" : "Choosing your lessons"}</div><p aria-hidden="true"><span class="skeleton" style="display:block;width:${width}%"></span></p></section>`)}`);
  try {
    const plan = await call("POST", "ai/plans", { topic, level, lessons, minutes: minutes_per_day });
    wish.set({ ...made, plan }); location.replace("review.html");
  } catch (error) {
    q("h1").textContent = "Your plan is not ready"; q("#topic").textContent = error.message; q(".b").replaceChildren();
    put(q("#buttons"), html`<a class="btn" href="building.html">Try again</a><a class="btn plain" href="create.html">Change my answers</a>`);
  }
}
