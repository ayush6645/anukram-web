import { showControls } from "../lesson/controls.js";
import { showNotes } from "../lesson/notes.js";
import { showTalk } from "../lesson/talk.js";
import { showVideos } from "../lesson/videos.js";

let plan, lesson;
const tab = (name) => all("[data-t]").forEach((b) => { b.setAttribute("aria-selected", b.dataset.t === name); q(`#${b.dataset.t}`).hidden = b.dataset.t !== name; q(".talk").scrollTop = q(".talk").scrollHeight; });
all("[data-t]").forEach((b) => b.addEventListener("click", () => tab(b.dataset.t)));

function drawDone() {
  const button = q("#done"), done = !!lesson.done_at;
  button.style.display = plan.status === "draft" ? "none" : ""; // a plan must start first
  q("span", button).textContent = done ? "Done" : "Mark as done"; button.classList.toggle("plain", done); button.setAttribute("aria-pressed", done);
}
async function mark(done) {
  plan = prepare(await call("PATCH", `learning/plans/${plan.plan_id}/lessons/${lesson.lesson_id}`, { done }));
  lesson = plan.lessons.find((l) => l.lesson_id === lesson.lesson_id); drawDone();
  if (done) toast(plan.here ? `Lesson done. Next: ${plan.here.title}` : "You reached the last stop. Well done!", "Undo", () => mark(false));
}

function draw() {
  const at = plan.lessons.indexOf(lesson), near = (l, words) => (l ? html`<a href="${link(l)}"><span>${words}</span><b>${l.title}</b></a>` : "");
  document.title = `${lesson.title} | anukram`; q(".stage").style.setProperty("--line", `var(--l${lesson.m})`);
  put(q("#back"), html`${icon("back")}${plan.title}`); q("#back").href = `plan.html?id=${plan.plan_id}`;
  q("h1").textContent = lesson.title; q("#about").textContent = lesson.goal;
  q("#where").textContent = `${lesson.module_title}, day ${lesson.day} of ${plan.lessons.length}, ${lesson.minutes} minutes`;
  put(q(".steps"), [near(plan.lessons[at - 1], "Previous"), near(plan.lessons[at + 1], "Next")]);
  drawDone();
  q("#done").addEventListener("click", (e) => run(e.currentTarget, "", () => mark(!lesson.done_at)));
}

try {
  plan = await openPlan(PARAMS.get("plan")); lesson = plan.lessons.find((l) => l.lesson_id === PARAMS.get("lesson"));
  if (!lesson) throw new Error("This lesson does not exist.");
  if (plan.status !== "draft") store.set("plan", plan.plan_id);
  draw(); showControls(); showNotes(lesson); showTalk(lesson); showVideos(plan, lesson, Number(PARAMS.get("at")) || 0, PARAMS.get("video"));
} catch (error) {
  q(".stage").remove(); put(q("main"), problem(error.message));
}
