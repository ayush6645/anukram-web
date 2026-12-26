// What the pages know about a plan: its lessons, their days and where the student is.
const shortDate = (d, o = { day: "numeric", month: "long" }) => d.toLocaleDateString("en-IN", o);
const dayOf = (text) => text && new Date(`${text}T00:00`);
const isoDay = (d = new Date()) => d.toLocaleDateString("en-CA");
const TODAY = isoDay();
const link = (l) => (l.plan_id ? `lesson.html?plan=${l.plan_id}&lesson=${l.lesson_id}` : "create.html"); // the sample has no real lessons
const lineOf = (position) => (position - 1) % 4; // there are 4 line colours

/** Adds to each lesson what the pages show. "here" is the first lesson that is not done. */
function prepare(plan) {
  const here = plan.lessons.find((l) => !l.done_at);
  plan.lessons.forEach((l) => Object.assign(l, {
    plan_id: plan.plan_id, m: lineOf(l.module_position), date: dayOf(l.study_date), day: l.day_number,
    state: l.done_at ? "done" : l === here && plan.status !== "draft" ? "today" : "next",
    missed: !l.done_at && l.study_date && l.study_date < TODAY,
  }));
  const modules = Object.values(Object.groupBy(plan.lessons, (l) => l.module_position))
    .map((lessons) => ({ title: lessons[0].module_title, m: lessons[0].m, lessons }));
  return { ...plan, here, modules, done: plan.lessons.filter((l) => l.done_at).length, end: plan.lessons.at(-1).date };
}
const openPlan = async (id) => prepare(await call("GET", `learning/plans/${encodeURIComponent(id)}`));
const openPlans = async () => Promise.all((await call("GET", "learning/plans")).map((p) => openPlan(p.plan_id)));

/** The plan that Home and Calendar open: the last one used, or else the newest that is not finished. */
function mainPlan(plans) {
  const open = plans.filter((p) => p.status === "active");
  return open.find((p) => p.plan_id === store.get("plan")) ?? open[0] ?? plans.find((p) => p.status === "finished");
}
const progress = (plan) => `${plan.done} of ${plan.lessons.length} lesson${plan.lessons.length === 1 ? "" : "s"}`;
const whenOf = (l) => (l.study_date === TODAY ? "Today" : l.date ? shortDate(l.date, { day: "numeric", month: "short" }) : `Day ${l.day}`);
const stops = (lessons) => html`<ul class="stops" style="--line:var(--l${lessons[0].m})">${lessons.map((l) => html`<li class="${l.state}"><a href="${link(l)}"><i></i><b>${l.title}</b><span>${whenOf(l)}</span></a></li>`)}</ul>`;

/** The route map: one line for each module, joined at the ends like a snake. */
function routeMap(el, plan) {
  const left = 60, right = 1180, gap = 104, y = (row) => 60 + row * gap;
  const place = (row, k, n) => { const part = n > 1 ? k / (n - 1) : 0; return row % 2 ? right - part * (right - left - 60) : left + part * (right - left - 60); };
  const lines = plan.modules.map(({ m, lessons }, row) => {
    const from = place(row, 0, 2), to = row % 2 ? left : right, down = row < plan.modules.length - 1;
    const last = place(row, lessons.length - 1, lessons.length);
    return html`<path d="M${from} ${y(row)}H${down ? `${to}V${y(row + 1)}` : last}" fill="none" stroke="var(--l${m})" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).reverse(); // an earlier line lies on top of the next one
  const names = plan.modules.map(({ title, m }, row) => html`<text x="${row % 2 ? right : left}" y="${y(row) + 42}" text-anchor="${row % 2 ? "end" : "start"}" font-size="20" style="font-weight:var(--w-title);fill:var(--l${m})">${title}</text>`);
  const dots = plan.modules.map(({ m, lessons }, row) => lessons.map((l, k) => {
    const x = place(row, k, lessons.length), now = l.state === "today", done = l.state === "done", c = `var(--l${m})`;
    const here = now ? html`<text x="${Math.min(1010, Math.max(230, x))}" y="${y(row) - 28}" text-anchor="middle" font-size="16" style="font-weight:var(--w-title)">You are here: ${l.title}</text>` : "";
    return html`<a href="${link(l)}" data-tip="${l.title}" data-more="${whenOf(l)}, ${l.minutes} minutes" aria-label="Day ${l.day}: ${l.title}"><circle cx="${x}" cy="${y(row)}" r="${now ? 17 : 10}" fill="${now ? "var(--here)" : done ? c : "var(--sheet)"}" stroke="${now ? "var(--ink)" : done ? "var(--sheet)" : c}" stroke-width="${now ? 6 : done ? 3 : 5}"/></a>${here}`;
  }));
  el.setAttribute("viewBox", `0 0 1240 ${y(plan.modules.length - 1) + 64}`);
  put(el, [lines, names, dots]);
  mapLabels(el);
}

/** The small label beside a stop, for mouse and keyboard. */
function mapLabels(map) {
  const hide = () => q(".tip")?.remove();
  const show = (e) => {
    const a = e.target.closest("a"); hide(); if (!a) return;
    const r = q("circle", a).getBoundingClientRect();
    add(document.body, "beforeend", html`<div class="tip"><b>${a.dataset.tip}</b>${a.dataset.more}</div>`);
    const t = q(".tip"), half = t.offsetWidth / 2 + 8;
    t.style.left = `${Math.min(innerWidth - half, Math.max(half, r.left + r.width / 2))}px`; t.style.top = `${r.top + scrollY}px`;
  };
  map.addEventListener("pointerover", show); map.addEventListener("focusin", show);
  map.addEventListener("pointerleave", hide); map.addEventListener("focusout", hide);
}
/** 134 is 02:14. */
const clockOf = (s) => `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s) % 60).padStart(2, "0")}`;

/** What the AI needs to know to find the videos of a lesson. */
const aboutLesson = (plan, lesson, language = plan.video_language) => ({ topic: plan.topic, title: lesson.title, goal: lesson.goal, level: plan.level, language });
const quizLink = (l, video) => `quiz.html?plan=${l.plan_id}&lesson=${l.lesson_id}${video ? `&video=${video}` : ""}`;

/** Quizzes taken, and the one that waits: a started quiz, or else the newest finished lesson without one. */
async function openQuizzes(plans) {
  const lessons = new Map(plans.flatMap((p) => p.lessons).map((l) => [l.lesson_id, l]));
  const quizzes = (await call("GET", "ai/quizzes")).map((quiz) => ({ ...quiz, lesson: lessons.get(quiz.lesson_id) })).filter((quiz) => quiz.lesson);
  const started = quizzes.find((quiz) => quiz.answered < quiz.questions), taken = new Set(quizzes.map((quiz) => quiz.lesson_id));
  const [fresh] = [...lessons.values()].filter((l) => l.done_at && !taken.has(l.lesson_id)).sort((a, b) => b.done_at.localeCompare(a.done_at));
  const waiting = started ? { lesson: started.lesson, link: quizLink(started.lesson, started.youtube_id), about: `${started.answered} of ${started.questions} questions answered`, button: started.answered ? "Go on" : "Take the quiz" }
    : fresh && { lesson: fresh, link: quizLink(fresh), about: "A short quiz on the video of this lesson", button: "Take the quiz" };
  return { waiting, past: quizzes.filter((quiz) => quiz.answered === quiz.questions) };
}
