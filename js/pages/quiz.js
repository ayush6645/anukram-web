const main = q("main");
let lesson, video, quiz;

const watch = (question) => html`<a href="${link(lesson)}&at=${question.at_second}&video=${video}">Watch from ${clockOf(question.at_second)}</a>`;

function draw(at) {
  const { questions } = quiz, question = questions[at];
  if (!question) return finish();
  put(main, html`<p style="margin-bottom:10px"><a href="${link(lesson)}">${lesson.title}</a></p>
    <div class="track" aria-hidden="true">${questions.map((_, i) => html`<i class="${i <= at ? "on" : ""}"></i>`)}</div>
    <form><fieldset><legend><h1 style="font-size:var(--xl);margin-bottom:18px" tabindex="-1">${question.question}</h1></legend>
    ${question.choices.map((words, i) => html`<label class="opt"><input type="radio" name="choice" value="${i}" required><span>${words}</span></label>`)}</fieldset>
    <p id="why" role="status">Question ${at + 1} of ${questions.length}</p><button class="btn">Check answer</button></form>`);
  if (at) q("h1").focus();
  q("form").addEventListener("submit", (e) => { e.preventDefault(); if (questions[at].why) draw(at + 1); else run(q("form .btn"), "Checking", () => check(at)); });
}

/** The server knows the right answer. The page gets it only after this. */
async function check(at) {
  const chosen = Number(q("[name=choice]:checked").value);
  const question = quiz.questions[at] = await call("PUT", `ai/quizzes/questions/${quiz.questions[at].id}`, { chosen });
  all(".opt").forEach((option, i) => {
    q("input", option).disabled = true; q("input", option).checked = i === question.chosen;
    if (i === question.right_choice) { option.classList.add("right"); add(option, "beforeend", html`<em>Right answer</em>`); }
    else if (i === question.chosen) { option.classList.add("wrong"); add(option, "beforeend", html`<em>Your answer</em>`); }
  });
  put(q("#why"), html`${question.why}<br>${watch(question)}`);
  setTimeout(() => { q("form .btn").textContent = at + 1 < quiz.questions.length ? "Next question" : "See result"; }); // after "Checking" is gone
}

function finish() {
  const { questions } = quiz, isRight = (x) => x.chosen === x.right_choice;
  put(main, html`<section class="score"><h1 tabindex="-1">${questions.filter(isRight).length} of ${questions.length} right</h1><p>${lesson.title}</p></section>
    <ul class="list res">${questions.map((x) => html`<li><h3>${x.question}</h3><p>${isRight(x) ? "Right." : `You chose "${x.choices[x.chosen]}". The answer is "${x.choices[x.right_choice]}".`} ${x.why} ${watch(x)}</p></li>`)}</ul>
    <div class="row" style="margin-top:20px"><a class="btn" href="${link(lesson)}">Back to the lesson</a><button class="btn plain" id="again">Try again</button></div>`);
  q("h1").focus();
  q("#again").addEventListener("click", (e) => run(e.target, "", async () => { await call("DELETE", `ai/quizzes/${quiz.id}/answers`); await open(); }));
}

async function open() {
  quiz = await call("POST", `ai/lessons/${lesson.lesson_id}/videos/${encodeURIComponent(video)}/quiz`);
  const at = quiz.questions.findIndex((x) => x.chosen === null);
  draw(at < 0 ? quiz.questions.length : at);
}

put(main, html`<div role="status" style="padding-top:8vh">${loader("Opening your quiz")}<h1 style="margin:22px 0 8px">Opening your quiz</h1><p>The first time, our AI writes it from the video. That can take a minute.</p></div>`);
try {
  const plan = await openPlan(PARAMS.get("plan")); lesson = plan.lessons.find((l) => l.lesson_id === PARAMS.get("lesson"));
  if (!lesson) throw new Error("This lesson does not exist.");
  document.title = `Quiz: ${lesson.title} | anukram`;
  video = PARAMS.get("video") ?? (await call("POST", `ai/lessons/${lesson.lesson_id}/videos`, aboutLesson(plan, lesson)))[0]?.youtube_id;
  if (!video) throw new Error("This lesson has no video yet, so there is nothing to ask about.");
  await open();
} catch (error) {
  put(main, empty("We could not open this quiz", error.message, [["Try again", `quiz.html${location.search}`], ["Back to quizzes", "quizzes.html", "plain"]]));
}
