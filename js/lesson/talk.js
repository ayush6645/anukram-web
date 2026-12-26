// The Ask AI tab. The chat of a lesson is saved, and the AI reads it before it answers. Every answer comes from the video that is open, with the moments to check it.
import { openVideo } from "./videos.js";

const IDEAS = ["Explain it with a simple example", "What are the most important points?", "What do people get wrong here?"];

export function showTalk(lesson) {
  const talk = q(".talk"), form = q("#ask form"), input = q("textarea", form), button = q("button", form);
  put(talk, html`<p>Ask about anything in this video, in your own language.</p><div class="sugg">${IDEAS.map((words) => html`<button type="button">${words}</button>`)}</div>`);
  const say = (part) => { add(talk, "beforeend", part); talk.scrollTop = talk.scrollHeight; return talk.lastElementChild; };
  const reply = ({ answer, moments }, video) => html`<div>${answer ?? "This video does not cover it."} ${moments.map((s) => html`<a href="#" data-video="${video.youtube_id}" data-at="${s}">Watch from ${clockOf(s)}</a> `)}</div>`;

  const asked = (question) => html`<div class="you">${question}</div>`;
  call("GET", `ai/lessons/${lesson.lesson_id}/questions`).then((chat) => {
    if (!chat.length) return;
    q(".sugg", talk)?.remove(); add(q("p", talk), "afterend", chat.map((past) => [asked(past.question), reply(past, past)])); talk.scrollTop = talk.scrollHeight;
  }, () => say(html`<p role="alert">We cannot show your earlier questions right now.</p>`));

  function ask(question) {
    const video = openVideo(); if (!video) return toast("Wait until a video is open.");
    run(button, "", async () => {
      q(".sugg", talk)?.remove(); say(asked(question)); input.value = "";
      const wait = say(html`<div style="--sheet:var(--sign);--ink:var(--on-sign)">${waiting("Looking through the video. The first question can take a minute.")}</div>`);
      try { const answer = await call("POST", `ai/lessons/${lesson.lesson_id}/videos/${video.youtube_id}/questions`, { question }); wait.remove(); say(reply(answer, video)); } catch (error) {
        wait.remove(); say(html`<p role="alert">${error.message}</p>`); input.value ||= question;
      }
    });
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); if (input.value.trim()) ask(input.value.trim()); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  talk.addEventListener("click", (e) => {
    if (e.target.closest(".sugg button")) ask(e.target.textContent);
    if (!e.target.dataset.at) return;
    e.preventDefault();
    if (openVideo()?.youtube_id === e.target.dataset.video) player.jump(Number(e.target.dataset.at)); else toast("This answer is about another video. Choose that one first.");
  });
}
