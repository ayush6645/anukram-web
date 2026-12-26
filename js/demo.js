// "Try the demo": the real pages with real answers of our AI, saved earlier by anukram-backend/try/record_demo.py.
// Nothing goes to the backend. What the visitor does stays in this tab.
const DATA = await (await fetch("media/demo.json")).json();
const READY = DATA.answers, LESSONS = DATA.plan.modules.flatMap((m) => m.lessons), LESSON = LESSONS.find((l) => l.title === DATA.lesson), SIGN_UP = "Please sign up to explore more.";
const state = JSON.parse(sessionStorage.getItem("demo") || "null") ?? { plan: null, notes: [], asked: [], liked: {}, chosen: {} };
const keep = () => sessionStorage.setItem("demo", JSON.stringify(state));
const stop = (words) => { throw new Error(`${words} ${SIGN_UP}`); };

/** Begins again, with every answer on "Create a plan" filled in. */
export function start() {
  sessionStorage.setItem("demo", "null");
  wish.set({ answers: { ...READY, start_date: TODAY } });
  location.replace("create.html");
}

const lessonsOf = (modules) => modules.flatMap((m, i) => m.lessons.map((l) => ({ ...l, lesson_id: crypto.randomUUID(), module_title: m.title, module_position: i + 1, study_date: null, done_at: null })))
  .map((l, i) => ({ ...l, day_number: i + 1 }));
const thePlan = (id) => (state.plan?.plan_id === id ? structuredClone(state.plan) : stop("This plan is not in the demo."));
const theVideo = (id) => DATA.videos.find((v) => v.youtube_id === id) ?? stop("This video is not in the demo.");
const theLesson = (id) => state.plan.lessons.find((l) => l.lesson_id === id);
const show = (question) => (question.id in state.chosen ? { ...question, chosen: state.chosen[question.id] } : { ...question, chosen: null, right_choice: null, why: null });

function makePlan({ topic, ...rest }) {
  const isReady = topic.toLowerCase() === READY.topic.toLowerCase() && rest.lessons === READY.weeks * READY.study_days.length && rest.level === READY.level && rest.minutes === READY.minutes_per_day;
  return isReady ? DATA.plan : stop(`The demo has one plan ready: "${READY.topic}", with the choices that were filled in.`);
}
/** One lesson for each study day. The lesson with videos comes on the first day, and the lessons before it are done. */
function startPlan(id, { start_date }) {
  const { study_days, lessons } = thePlan(id) && state.plan, ready = Math.max(0, lessons.findIndex((l) => l.goal === LESSON.goal));
  const day = dayOf(start_date), move = (by) => { do day.setDate(day.getDate() + by); while (!study_days.includes(day.getDay() || 7)); };
  day.setDate(day.getDate() - 1); move(1);
  lessons.slice(0, ready).forEach(() => move(-1));
  lessons.forEach((l, i) => { l.study_date = isoDay(day); l.done_at = i < ready ? day.toISOString() : null; move(1); });
  state.plan.status = "active";
}
function findVideos({ goal, language }) {
  if (goal !== LESSON.goal) stop(`In the demo, only the lesson "${LESSON.title}" has videos.`);
  if (language !== READY.video_language) stop(`The demo has only ${LANGUAGES[READY.video_language]} videos.`);
  return DATA.videos.map(({ youtube_id, title, match }) => ({ youtube_id, title, match, liked: null, comment: null, ...state.liked[youtube_id] }));
}
function ask(lesson_id, youtube_id, { question }) {
  const { answers } = theVideo(youtube_id), known = Object.keys(answers).find((words) => words.toLowerCase() === question.toLowerCase());
  if (!known) stop(`In the demo you can ask: ${Object.keys(answers).map((words) => `"${words}"`).join(", ")}.`);
  state.asked.push({ lesson_id, youtube_id, question, ...answers[known] });
  return answers[known];
}
function scores() {
  return DATA.videos.map(({ youtube_id, quiz }) => ({ youtube_id, quiz: quiz.map(show).filter((x) => x.chosen !== null), questions: quiz.length })).filter(({ quiz }) => quiz.length)
    .map(({ youtube_id, quiz, questions }) => ({ lesson_id: state.plan?.lessons.find((l) => l.goal === LESSON.goal)?.lesson_id, youtube_id, created_at: new Date().toISOString(), questions, answered: quiz.length, right: quiz.filter((x) => x.chosen === x.right_choice).length }));
}
const noteOf = ({ lesson_id, body, at_second }) => { const { title, module_position } = theLesson(lesson_id); return { note_id: crypto.randomUUID(), lesson_id, body, at_second, plan_id: state.plan.plan_id, lesson_title: title, module_position }; };

/** The same addresses as in the backend. Each gets the parts in brackets, then the body. */
const ROUTES = [
  ["GET identity/me", () => ({ name: "Demo", email: "You are in the demo" })],
  ["POST identity/sign-out", () => null],
  ["POST ai/plans", makePlan],
  ["GET learning/plans", () => (state.plan ? [{ plan_id: state.plan.plan_id }] : [])],
  ["POST learning/plans", ({ modules, ...plan }) => { state.plan = { ...plan, plan_id: crypto.randomUUID(), status: "draft", lessons: lessonsOf(modules) }; return { plan_id: state.plan.plan_id }; }],
  ["GET learning/plans/([^/]+)", thePlan],
  ["PATCH learning/plans/([^/]+)", (id, { title }) => { state.plan.title = title; }],
  ["DELETE learning/plans/([^/]+)", () => { Object.assign(state, { plan: null, notes: [], asked: [], chosen: {} }); }],
  ["POST learning/plans/([^/]+)/start", (id, body) => { startPlan(id, body); return thePlan(id); }],
  ["PATCH learning/plans/([^/]+)/lessons/([^/]+)", (id, lesson, { done }) => { theLesson(lesson).done_at = done ? new Date().toISOString() : null; state.plan.status = state.plan.lessons.every((l) => l.done_at) ? "finished" : "active"; return thePlan(id); }],
  ["GET learning/notes", () => state.notes.toReversed()],
  ["GET learning/notes\\?lesson_id=(.+)", (id) => state.notes.filter((n) => n.lesson_id === id).reverse()],
  ["POST learning/notes", (body) => { state.notes.push(noteOf(body)); }],
  ["PATCH learning/notes/([^/]+)", (id, { body }) => { state.notes.find((n) => n.note_id === id).body = body; }],
  ["DELETE learning/notes/([^/]+)", (id) => { state.notes = state.notes.filter((n) => n.note_id !== id); }],
  ["POST ai/lessons/[^/]+/videos", findVideos],
  ["PUT ai/lessons/[^/]+/videos/([^/]+)/feedback", (id, body) => { state.liked[id] = body; }],
  ["DELETE ai/lessons/[^/]+/videos/([^/]+)/feedback", (id) => { delete state.liked[id]; }],
  ["POST ai/lessons/[^/]+/videos/([^/]+)/summary", (id) => theVideo(id).summary],
  ["GET ai/lessons/([^/]+)/questions", (id) => state.asked.filter((past) => past.lesson_id === id)],
  ["POST ai/lessons/([^/]+)/videos/([^/]+)/questions", ask],
  ["POST ai/lessons/[^/]+/videos/([^/]+)/quiz", (id) => ({ id, questions: theVideo(id).quiz.map(show) })],
  ["GET ai/quizzes", scores],
  ["PUT ai/quizzes/questions/([^/]+)", (id, { chosen }) => { state.chosen[id] ??= chosen; return show(DATA.videos.flatMap((v) => v.quiz).find((x) => x.id === id)); }],
  ["DELETE ai/quizzes/([^/]+)/answers", (id) => { theVideo(id).quiz.forEach((x) => delete state.chosen[x.id]); }],
];
export function answer(method, path, body) {
  for (const [address, work] of ROUTES) {
    const found = `${method} ${path}`.match(`^${address}$`); if (!found) continue;
    const reply = work(...found.slice(1), body); keep(); return reply;
  }
  return stop("This is not part of the demo.");
}

const GUIDE = {
  create: ["Step 1 of 5", `The topic to search is "${READY.topic}". Everything is filled in, so just press "Make my plan".`],
  building: ["Step 1 of 5", "Our AI wrote this plan earlier, so you do not have to wait."],
  review: ["Step 2 of 5", 'This is the plan our AI wrote. Press "Save and start" at the bottom.'],
  plan: ["Step 3 of 5", `Your route is ready. In the demo you begin on day ${LESSONS.indexOf(LESSON) + 1}: press "Continue day ${LESSONS.indexOf(LESSON) + 1}".`],
  lesson: ["Step 4 of 5", 'Watch the video our AI picked and read its summary. Open "Ask AI" and choose a question. Then open "Quiz".'],
  quiz: ["Step 5 of 5", "Answer the questions. Each answer links to its moment in the video."],
};
const [step, words] = GUIDE[location.pathname.split("/").pop().replace(".html", "")] ?? ["Demo", "Look around. What you do here stays in this tab."];
if (document.body.dataset.page) {
  add(q(".sign"), "afterend", html`<aside class="guide" aria-label="Demo guide"><p><b>${step}</b> ${words}</p><p class="more">Please sign up if you would like to explore. <a class="btn" href="sign-up.html">Sign up</a><a href="./">Leave the demo</a></p></aside>`);
}
